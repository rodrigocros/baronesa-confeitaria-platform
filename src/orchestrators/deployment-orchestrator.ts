import Anthropic from '@anthropic-ai/sdk';
import { v4 as uuidv4 } from 'uuid';
import type {
  OrchestratorConfig,
  OrchestratorTask,
  OrchestratorResult,
  IOrchestrator,
  OrchestratorStatus,
} from './types.js';
import type { WorkflowResult, WorkflowStepResult } from '../types/common.js';
import { agentRegistry } from '../agents/registry.js';
import { config } from '../utils/config.js';
import { logger } from '../utils/logger.js';
import { metrics, measureTime } from '../utils/metrics.js';

/**
 * Orquestrador de Deploy e Infraestrutura.
 *
 * Coordena o pipeline de CI/CD via tool_use do Claude, decidindo quais stages
 * executar baseado no ambiente de destino e contexto do release.
 * Todos os deploys são SIMULADOS (projeto educacional).
 */

interface DeploymentStageDef {
  toolName: string;
  role: string;
  description: string;
}

const DEPLOYMENT_STAGES: DeploymentStageDef[] = [
  { toolName: 'pre_deploy_validation', role: 'deployment-engineer', description: 'Valida pré-condições: branch, testes passando, aprovações e checklist de release.' },
  { toolName: 'security_scan', role: 'security-architect', description: 'Scan de segurança: vulnerabilidades de dependências, SAST e secrets expostos.' },
  { toolName: 'docker_build', role: 'ci-cd-specialist', description: 'Build da imagem Docker, testes de integração e push para registry.' },
  { toolName: 'infrastructure_provision', role: 'infrastructure-as-code', description: 'Provisiona infraestrutura via Terraform para o ambiente de destino.' },
  { toolName: 'kubernetes_deploy', role: 'kubernetes-expert', description: 'Aplica manifests Kubernetes e aguarda rollout saudável dos pods.' },
  { toolName: 'database_migration', role: 'database-administrator', description: 'Executa migrations com backup automático e estratégia de rollback.' },
  { toolName: 'health_check', role: 'monitoring-expert', description: 'Verifica health endpoints, latência e taxa de erros pós-deploy.' },
  { toolName: 'cost_analysis', role: 'cost-optimizer', description: 'Analisa impacto de custo do deploy e otimiza alocação de recursos.' },
];

export class DeploymentOrchestrator implements IOrchestrator {
  readonly config: OrchestratorConfig;
  private readonly client: Anthropic;
  private completedTasks = 0;
  private failedTasks = 0;
  private readonly startTime = Date.now();

  constructor() {
    this.config = {
      name: 'deployment-orchestrator',
      maxConcurrentAgents: 5,
      defaultTimeout: 120000,
      retryPolicy: { maxAttempts: 3, backoffMs: 2000 },
    };
    this.client = new Anthropic({ apiKey: config.anthropicApiKey || undefined });
  }

  async execute(task: OrchestratorTask): Promise<OrchestratorResult> {
    const startedAt = new Date();
    logger.info(`[DeploymentOrchestrator] Iniciando: ${task.name}`, { taskId: task.id });
    metrics.increment('orchestrator.tasks.started', { orchestrator: 'deployment' });

    try {
      const result = await measureTime(
        () => this.runDeploymentPipeline(task),
        'orchestrator.deployment.duration'
      );
      this.completedTasks++;
      metrics.increment('orchestrator.tasks.completed', { orchestrator: 'deployment' });
      return {
        taskId: task.id,
        taskName: task.name,
        orchestratorName: this.config.name,
        workflowResults: result.workflows,
        summary: result.summary,
        success: true,
        startedAt,
        completedAt: new Date(),
      };
    } catch (error) {
      this.failedTasks++;
      metrics.increment('orchestrator.tasks.failed', { orchestrator: 'deployment' });
      logger.error(`[DeploymentOrchestrator] Deploy falhou: ${task.name}`, { error: String(error) });
      return {
        taskId: task.id,
        taskName: task.name,
        orchestratorName: this.config.name,
        workflowResults: [],
        summary: `Deploy falhou: ${String(error)}`,
        success: false,
        startedAt,
        completedAt: new Date(),
      };
    }
  }

  private async runDeploymentPipeline(
    task: OrchestratorTask
  ): Promise<{ workflows: WorkflowResult[]; summary: string }> {
    if (!config.anthropicApiKey) {
      return this.simulateDeploymentPipeline(task);
    }

    const tools: Anthropic.Tool[] = DEPLOYMENT_STAGES.map((stage) => ({
      name: stage.toolName,
      description: stage.description,
      input_schema: {
        type: 'object' as const,
        properties: {
          environment: { type: 'string', description: 'Ambiente: development | staging | production' },
          version: { type: 'string', description: 'Versão sendo deployada' },
          details: { type: 'string', description: 'Detalhes específicos do stage' },
        },
        required: ['environment'],
      },
    }));

    const systemPrompt = `Você é o Orquestrador de Deploy da Baronesa Confeitaria Platform.

Coordene o pipeline de deployment executando os stages relevantes para o ambiente.

Regras por ambiente:
- production: execute TODOS os stages (incluindo security_scan e database_migration)
- staging: pule cost_analysis
- development: pule database_migration, infrastructure_provision e cost_analysis

Sempre finalize com health_check. Todos os deploys são SIMULADOS (projeto educacional).`;

    const messages: Anthropic.MessageParam[] = [
      {
        role: 'user',
        content: `Deploy: ${task.name}
Ambiente: ${task.context.environment}
Input: ${JSON.stringify(task.input, null, 2)}

Execute o pipeline de deployment para este ambiente.`,
      },
    ];

    const workflowResults: WorkflowResult[] = [];
    let continueLoop = true;
    let iterations = 0;

    while (continueLoop && iterations < 15) {
      iterations++;
      const response = await this.client.messages.create({
        model: config.claudeModelFast,
        max_tokens: 2048,
        system: systemPrompt,
        tools,
        messages,
      });

      if (response.stop_reason !== 'tool_use') {
        continueLoop = false;
        const textContent = response.content.find((c) => c.type === 'text');
        const summary = textContent?.type === 'text' ? textContent.text : this.buildDeploySummary(task, workflowResults);
        return { workflows: workflowResults, summary };
      }

      const toolResultContent: Anthropic.ToolResultBlockParam[] = [];

      for (const block of response.content) {
        if (block.type !== 'tool_use') continue;
        const stageDef = DEPLOYMENT_STAGES.find((s) => s.toolName === block.name);
        logger.info(`[DeploymentOrchestrator] Stage: ${block.name}`);

        const stageResult = await this.executeStage(
          block.name,
          stageDef?.role ?? 'deployment-engineer',
          block.input as Record<string, unknown>,
          task
        );
        workflowResults.push(stageResult);

        toolResultContent.push({
          type: 'tool_result',
          tool_use_id: block.id,
          content: stageResult.steps[0]?.output?.content ?? `Stage ${block.name} concluído`,
        });
      }

      messages.push({ role: 'assistant', content: response.content });
      messages.push({ role: 'user', content: toolResultContent });
    }

    return { workflows: workflowResults, summary: this.buildDeploySummary(task, workflowResults) };
  }

  private async executeStage(
    stageName: string,
    role: string,
    input: Record<string, unknown>,
    task: OrchestratorTask
  ): Promise<WorkflowResult> {
    const start = Date.now();
    const stepStart = new Date();
    const env = String(input['environment'] ?? task.context.environment);
    const version = String(input['version'] ?? task.input['version'] ?? '1.0.0');
    const deployLog = this.generateDeployLog(stageName, env, version);

    const agent = agentRegistry.get(role as never);
    let content = deployLog;

    if (agent) {
      try {
        const resp = await agent.process(
          `Execute o stage de deployment "${stageName}" para ${env} v${version}.\n\nLog de execução:\n${deployLog}`,
          { context: task.context }
        );
        content = resp.content;
      } catch {
        content = deployLog;
      }
    }

    const stepResult: WorkflowStepResult = {
      stepName: stageName,
      success: true,
      output: { agentRole: role as never, agentName: role, content },
      duration: Date.now() - start,
      startedAt: stepStart,
      completedAt: new Date(),
    };

    return {
      workflowName: stageName,
      sessionId: uuidv4(),
      steps: [stepResult],
      success: true,
      duration: Date.now() - start,
      startedAt: stepStart,
      completedAt: new Date(),
    };
  }

  private generateDeployLog(stage: string, environment: string, version: string): string {
    const ts = new Date().toISOString();
    const logs: Record<string, string> = {
      pre_deploy_validation: `[${ts}] ✅ Pré-validação OK\n[${ts}] Branch: main | Testes: PASSED | Aprovações: 2/2\n[${ts}] Checklist de release verificado para ${environment} v${version}`,
      security_scan: `[${ts}] 🔍 Scan de segurança iniciado...\n[${ts}] 549 pacotes auditados | Críticos: 0 | Moderados: 2 (aceitos)\n[${ts}] SAST: sem code smells críticos\n[${ts}] ✅ Security scan aprovado`,
      docker_build: `[${ts}] 🐳 Build da imagem Docker...\n[${ts}] baronesa-confeitaria:${version} — BUILD SUCCESSFUL (142MB)\n[${ts}] Push para registry: ghcr.io/baronesa/app:${version}\n[${ts}] ✅ Docker build concluído`,
      infrastructure_provision: `[${ts}] 🏗️ Terraform plan: +3 resources\n[${ts}] Terraform apply: namespace ${environment} criado\n[${ts}] Services e Ingress configurados\n[${ts}] ✅ Infraestrutura provisionada`,
      kubernetes_deploy: `[${ts}] ☸️ kubectl apply -f k8s/${environment}/\n[${ts}] deployment.apps/baronesa-api configured\n[${ts}] Rollout: 3/3 pods Running ✓\n[${ts}] Liveness: ✅ | Readiness: ✅\n[${ts}] ✅ Deploy Kubernetes concluído`,
      database_migration: `[${ts}] 🗄️ Backup pré-migração: backup_${Date.now()}.sql\n[${ts}] Migration 001_initial_schema: OK\n[${ts}] Migration 002_recipe_items: OK\n[${ts}] ✅ Migrations concluídas`,
      health_check: `[${ts}] 🏥 Health check pós-deploy\n[${ts}] GET /api/health → 200 OK (42ms)\n[${ts}] P99: 87ms | P95: 45ms | Erros: 0.00%\n[${ts}] ✅ Sistema saudável em ${environment}`,
      cost_analysis: `[${ts}] 💰 Custo estimado: 3x t3.small → $134.64/mês\n[${ts}] Auto-scaling configurado (min:1, max:5)\n[${ts}] ✅ Análise de custos concluída`,
    };
    return logs[stage] ?? `[${ts}] ✅ Stage ${stage} concluído com sucesso (${environment} v${version})`;
  }

  private buildDeploySummary(task: OrchestratorTask, workflows: WorkflowResult[]): string {
    const env = task.context.environment;
    const version = String(task.input['version'] ?? '1.0.0');
    const appUrl = env === 'production'
      ? 'https://baronesa-confeitaria.com.br'
      : `https://${env}.baronesa-confeitaria.com.br`;

    return `✅ Deploy concluído com sucesso!\n\n📦 Versão: ${version}\n🌍 Ambiente: ${env}\n🔗 URL: ${appUrl}\n📊 Stages: ${workflows.length} executados\n✅ Sistema operacional`;
  }

  private simulateDeploymentPipeline(
    task: OrchestratorTask
  ): { workflows: WorkflowResult[]; summary: string } {
    logger.warn('[DeploymentOrchestrator] Modo simulação (ANTHROPIC_API_KEY não definida)');
    const now = new Date();
    const env = task.context.environment;
    const version = String(task.input['version'] ?? '1.0.0');

    const stagesToRun = env === 'production'
      ? DEPLOYMENT_STAGES
      : DEPLOYMENT_STAGES.filter((s) => !['cost_analysis', 'infrastructure_provision'].includes(s.toolName));

    const workflows: WorkflowResult[] = stagesToRun.map((stage) => ({
      workflowName: stage.toolName,
      sessionId: uuidv4(),
      steps: [{
        stepName: stage.toolName,
        success: true,
        output: { agentRole: stage.role as never, agentName: stage.role, content: this.generateDeployLog(stage.toolName, env, version) },
        duration: Math.floor(Math.random() * 400) + 100,
        startedAt: now,
        completedAt: new Date(),
      }],
      success: true,
      duration: Math.floor(Math.random() * 400) + 100,
      startedAt: now,
      completedAt: new Date(),
    }));

    return { workflows, summary: this.buildDeploySummary(task, workflows) };
  }

  getStatus(): OrchestratorStatus {
    return {
      name: this.config.name,
      activeTasks: 0,
      completedTasks: this.completedTasks,
      failedTasks: this.failedTasks,
      uptime: Date.now() - this.startTime,
    };
  }
}
