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
 * Orquestrador de Desenvolvimento.
 *
 * Padrão multi-agente Claude: o orquestrador envia a tarefa ao Claude junto com
 * as definições de todos os 24 agentes especializados como "tools". Claude decide
 * quais agentes chamar e em que ordem — o orquestrador apenas executa as chamadas
 * e devolve os resultados para o próximo passo do loop.
 */

interface AgentToolDef {
  toolName: string;
  role: string;
  description: string;
}

const AGENT_TOOLS: AgentToolDef[] = [
  // Backend
  { toolName: 'backend_architect', role: 'backend-architect', description: 'Arquiteto de backend sênior. Projeta APIs REST, serviços, padrões SOLID e estrutura de dados para a Baronesa Confeitaria (ingredientes, produtos, receitas, precificação).' },
  { toolName: 'api_design', role: 'api-design', description: 'Especialista em design de APIs REST. Define contratos de endpoints, schemas de request/response, versionamento e documentação OpenAPI.' },
  { toolName: 'database_expert', role: 'database-expert', description: 'Especialista em modelagem de dados. Projeta schemas, índices, relacionamentos e estratégias de migração para sistemas de confeitaria.' },
  { toolName: 'security', role: 'security', description: 'Especialista em segurança de aplicações. Analisa OWASP Top 10, autenticação, autorização, validação de inputs e proteção de dados sensíveis.' },
  { toolName: 'code_reviewer_backend', role: 'code-reviewer-backend', description: 'Revisor de código backend. Avalia qualidade, performance, manutenibilidade, cobertura de testes e conformidade com padrões TypeScript/Node.js.' },
  // Frontend
  { toolName: 'ui_ux_designer', role: 'ui-ux-designer', description: 'Designer de UI/UX. Cria interfaces intuitivas para gestão de confeitaria com foco em usabilidade e identidade visual da Baronesa.' },
  { toolName: 'frontend_developer', role: 'frontend-developer', description: 'Desenvolvedor frontend sênior React/TypeScript. Implementa componentes, estado, formulários e integração com APIs REST.' },
  { toolName: 'accessibility_expert', role: 'accessibility-expert', description: 'Especialista em acessibilidade web. Garante conformidade WCAG 2.1 AA, navegação por teclado e leitores de tela.' },
  { toolName: 'performance_optimizer', role: 'performance-optimizer', description: 'Especialista em performance frontend. Otimiza bundle size, lazy loading, memoização e Core Web Vitals.' },
  { toolName: 'code_reviewer_frontend', role: 'code-reviewer-frontend', description: 'Revisor de código frontend. Avalia componentização React, hooks, performance, acessibilidade e testes.' },
  // DevOps
  { toolName: 'deployment_engineer', role: 'deployment-engineer', description: 'Engenheiro de deploy. Planeja e executa deploys, rollbacks, estratégias de release e automação de infraestrutura.' },
  { toolName: 'ci_cd_specialist', role: 'ci-cd-specialist', description: 'Especialista em CI/CD. Configura pipelines automatizados de build, test, lint e deploy para o projeto.' },
  { toolName: 'kubernetes_expert', role: 'kubernetes-expert', description: 'Especialista em Kubernetes. Gerencia pods, deployments, services, ingress e estratégias de escalonamento.' },
  { toolName: 'cloud_architect', role: 'cloud-architect', description: 'Arquiteto de nuvem. Projeta infraestrutura em cloud (AWS/GCP/Azure), alta disponibilidade e disaster recovery.' },
  { toolName: 'monitoring_expert', role: 'monitoring-expert', description: 'Especialista em observabilidade. Configura métricas Prometheus/Grafana, logs, alertas e dashboards operacionais.' },
  // Infrastructure
  { toolName: 'infrastructure_as_code', role: 'infrastructure-as-code', description: 'Especialista em IaC. Escreve Terraform/Ansible para provisionar infraestrutura de forma reprodutível e versionada.' },
  { toolName: 'database_administrator', role: 'database-administrator', description: 'Administrador de banco de dados. Gerencia backups, tuning de queries, migração de dados e estratégias de escalabilidade.' },
  { toolName: 'security_architect', role: 'security-architect', description: 'Arquiteto de segurança. Define políticas de segurança, threat modeling, compliance e proteção de dados da confeitaria.' },
  { toolName: 'cost_optimizer', role: 'cost-optimizer', description: 'Especialista em otimização de custos. Analisa uso de recursos, recomenda rightsizing e estratégias de redução de gastos em cloud.' },
  // Shared
  { toolName: 'project_manager', role: 'project-manager', description: 'Gerente de projeto. Coordena sprints, prioriza backlog, comunica riscos e garante alinhamento entre equipes da Baronesa Confeitaria.' },
  { toolName: 'quality_assurance', role: 'quality-assurance', description: 'Especialista em QA. Planeja estratégias de teste, escreve casos de teste, valida critérios de aceite e garante qualidade.' },
  { toolName: 'documentation_expert', role: 'documentation-expert', description: 'Especialista em documentação técnica. Escreve READMEs, guias de API, arquitetura e documentação de processos.' },
  { toolName: 'technical_writer', role: 'technical-writer', description: 'Redator técnico. Cria documentação clara para usuários finais, tutoriais, changelogs e materiais de treinamento.' },
];

export class DevelopmentOrchestrator implements IOrchestrator {
  readonly config: OrchestratorConfig;
  private readonly client: Anthropic;
  private completedTasks = 0;
  private failedTasks = 0;
  private readonly startTime = Date.now();

  constructor() {
    this.config = {
      name: 'development-orchestrator',
      maxConcurrentAgents: 3,
      defaultTimeout: 60000,
      retryPolicy: { maxAttempts: 2, backoffMs: 1000 },
    };
    this.client = new Anthropic({ apiKey: config.anthropicApiKey || undefined });
  }

  async execute(task: OrchestratorTask): Promise<OrchestratorResult> {
    const startedAt = new Date();
    logger.info(`[DevelopmentOrchestrator] Iniciando: ${task.name}`, { taskId: task.id });
    metrics.increment('orchestrator.tasks.started', { orchestrator: 'development' });

    try {
      const result = await measureTime(
        () => this.runDevelopmentWorkflow(task),
        'orchestrator.development.duration'
      );

      this.completedTasks++;
      metrics.increment('orchestrator.tasks.completed', { orchestrator: 'development' });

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
      metrics.increment('orchestrator.tasks.failed', { orchestrator: 'development' });
      logger.error(`[DevelopmentOrchestrator] Tarefa falhou: ${task.name}`, { error: String(error) });
      return {
        taskId: task.id,
        taskName: task.name,
        orchestratorName: this.config.name,
        workflowResults: [],
        summary: `Falha na execução: ${String(error)}`,
        success: false,
        startedAt,
        completedAt: new Date(),
      };
    }
  }

  private async runDevelopmentWorkflow(
    task: OrchestratorTask
  ): Promise<{ workflows: WorkflowResult[]; summary: string }> {
    if (!config.anthropicApiKey) {
      return this.simulateDevelopmentWorkflow(task);
    }

    const tools: Anthropic.Tool[] = AGENT_TOOLS.map((def) => ({
      name: def.toolName,
      description: def.description,
      input_schema: {
        type: 'object' as const,
        properties: {
          task: { type: 'string', description: 'Descrição detalhada da tarefa para este agente' },
          context: { type: 'string', description: 'Contexto adicional ou saída de agentes anteriores' },
          priority: { type: 'string', description: 'Prioridade: low | medium | high | critical' },
        },
        required: ['task'],
      },
    }));

    const systemPrompt = `Você é o Orquestrador de Desenvolvimento da Baronesa Confeitaria Platform.

Seu papel é coordenar agentes especializados para completar tarefas de desenvolvimento de software.
Você tem acesso a 23 agentes especializados via tools.

Diretrizes:
1. Analise a tarefa e identifique quais agentes são necessários
2. Chame os agentes na ordem mais lógica (ex: arquitetura antes de implementação)
3. Passe o contexto relevante de agentes anteriores para os seguintes
4. Só chame um agente se ele for realmente necessário para a tarefa
5. Após todos os agentes necessários responderem, forneça um resumo consolidado

Sistema: Baronesa Confeitaria — gestão de ingredientes, produtos, receitas e precificação automática`;

    const messages: Anthropic.MessageParam[] = [
      {
        role: 'user',
        content: `**Tarefa:** ${task.name}

**Descrição:** ${task.description}

**Ambiente:** ${task.context.environment}

**Input:**
${JSON.stringify(task.input, null, 2)}

**Agentes preferidos:** ${task.requiredAgents.join(', ')}

Por favor, coordene os agentes necessários para completar esta tarefa.`,
      },
    ];

    const workflowResults: WorkflowResult[] = [];
    let continueLoop = true;
    let iterations = 0;
    const maxIterations = 10;

    while (continueLoop && iterations < maxIterations) {
      iterations++;
      const response = await this.client.messages.create({
        model: config.claudeModelPrimary,
        max_tokens: 4096,
        system: systemPrompt,
        tools,
        messages,
      });

      if (response.stop_reason !== 'tool_use') {
        continueLoop = false;
        const textContent = response.content.find((c) => c.type === 'text');
        const summary = textContent?.type === 'text' ? textContent.text : 'Workflow concluído';
        return { workflows: workflowResults, summary };
      }

      const toolResultContent: Anthropic.ToolResultBlockParam[] = [];

      for (const block of response.content) {
        if (block.type !== 'tool_use') continue;

        logger.info(`[DevelopmentOrchestrator] Chamando agente: ${block.name}`);
        const agentResult = await this.callAgentByToolName(
          block.name,
          block.input as Record<string, unknown>,
          task
        );
        workflowResults.push(agentResult);

        toolResultContent.push({
          type: 'tool_result',
          tool_use_id: block.id,
          content: agentResult.steps.map((s) => s.output?.content ?? '').join('\n'),
        });
      }

      messages.push({ role: 'assistant', content: response.content });
      messages.push({ role: 'user', content: toolResultContent });
    }

    return { workflows: workflowResults, summary: 'Workflow concluído' };
  }

  private async callAgentByToolName(
    toolName: string,
    input: Record<string, unknown>,
    task: OrchestratorTask
  ): Promise<WorkflowResult> {
    const toolDef = AGENT_TOOLS.find((t) => t.toolName === toolName);
    const roleName = toolDef?.role ?? toolName.replace(/_/g, '-');
    const start = Date.now();
    const stepStart = new Date();

    const agent = agentRegistry.get(roleName as never);
    if (!agent) {
      logger.warn(`[DevelopmentOrchestrator] Agente não encontrado: ${roleName}`);
      const stepResult: WorkflowStepResult = {
        stepName: toolName,
        success: false,
        output: { agentRole: roleName as never, agentName: roleName, content: `Agente ${roleName} não registrado` },
        duration: 10,
        startedAt: stepStart,
        completedAt: new Date(),
      };
      return {
        workflowName: `${toolName}-workflow`,
        sessionId: uuidv4(),
        steps: [stepResult],
        success: false,
        duration: 10,
        startedAt: stepStart,
        completedAt: new Date(),
      };
    }

    const taskDescription = String(input['task'] ?? JSON.stringify(input));
    const contextInfo = input['context'] ? `\n\nContexto adicional:\n${input['context']}` : '';
    const prompt = `${taskDescription}${contextInfo}\n\nProjeto: ${task.context.projectName} | Ambiente: ${task.context.environment}`;

    try {
      const agentResponse = await agent.process(prompt, { context: task.context });
      const stepResult: WorkflowStepResult = {
        stepName: toolName,
        success: true,
        output: agentResponse,
        duration: Date.now() - start,
        startedAt: stepStart,
        completedAt: new Date(),
      };
      return {
        workflowName: `${toolName}-workflow`,
        sessionId: uuidv4(),
        steps: [stepResult],
        success: true,
        duration: Date.now() - start,
        startedAt: stepStart,
        completedAt: new Date(),
      };
    } catch (error) {
      const stepResult: WorkflowStepResult = {
        stepName: toolName,
        success: false,
        output: { agentRole: roleName as never, agentName: roleName, content: `Erro: ${String(error)}` },
        duration: Date.now() - start,
        startedAt: stepStart,
        completedAt: new Date(),
      };
      return {
        workflowName: `${toolName}-workflow`,
        sessionId: uuidv4(),
        steps: [stepResult],
        success: false,
        duration: Date.now() - start,
        startedAt: stepStart,
        completedAt: new Date(),
      };
    }
  }

  private simulateDevelopmentWorkflow(
    task: OrchestratorTask
  ): { workflows: WorkflowResult[]; summary: string } {
    logger.warn('[DevelopmentOrchestrator] Modo simulação (ANTHROPIC_API_KEY não definida)');
    const now = new Date();

    const agentsToUse = task.requiredAgents.length > 0
      ? task.requiredAgents
      : ['backend-architect', 'frontend-developer', 'quality-assurance'];

    const workflows: WorkflowResult[] = agentsToUse.map((role) => {
      const agent = agentRegistry.get(role as never);
      const agentName = agent?.config.name ?? role;
      return {
        workflowName: `${role}-workflow`,
        sessionId: uuidv4(),
        steps: [{
          stepName: role,
          success: true,
          output: {
            agentRole: role as never,
            agentName,
            content: agent
              ? `[SIMULADO] ${agentName} analisou a tarefa "${task.name}" para o projeto ${task.context.projectName}. Configure ANTHROPIC_API_KEY para respostas reais.`
              : `[SIMULADO] ${role} processou: ${task.name}`,
          },
          duration: 50,
          startedAt: now,
          completedAt: new Date(),
        }],
        success: true,
        duration: 50,
        startedAt: now,
        completedAt: new Date(),
      };
    });

    return {
      workflows,
      summary: `[SIMULADO] Tarefa "${task.name}" coordenada. ${agentsToUse.length} agentes envolvidos: ${agentsToUse.join(', ')}`,
    };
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
