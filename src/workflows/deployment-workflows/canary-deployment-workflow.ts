import type { IWorkflow, WorkflowDefinition, WorkflowExecution, WorkflowInput } from '../../types/workflows.js';
import type { AgentContext } from '../../types/common.js';
import { defaultExecutor } from '../workflow-executor.js';
import { logger } from '../../utils/logger.js';

export class CanaryDeploymentWorkflow implements IWorkflow {
  readonly definition: WorkflowDefinition = {
    name: 'canary-deployment',
    description: 'Deploy canary progressivo: 5% → 25% → 50% → 100% com análise de métricas em cada etapa',
    version: '1.0.0',
    steps: [
      {
        name: 'canary-5pct',
        agentRole: 'deployment-engineer',
        promptTemplate: 'Inicie canary com 5% do tráfego para v{{version}} em {{environment}}.\nMantenha 95% na versão estável.',
      },
      {
        name: 'analyze-5pct',
        agentRole: 'monitoring-expert',
        promptTemplate: 'Analise métricas do canary 5% (v{{version}}).\nCompare latência, taxa de erros e conversão com baseline. Aprovação para avançar.',
        dependsOn: ['canary-5pct'],
      },
      {
        name: 'canary-25pct',
        agentRole: 'deployment-engineer',
        promptTemplate: 'Avance canary para 25% do tráfego (v{{version}}).\nCondição: análise de 5% aprovada.',
        dependsOn: ['analyze-5pct'],
      },
      {
        name: 'analyze-25pct',
        agentRole: 'monitoring-expert',
        promptTemplate: 'Analise métricas do canary 25% (v{{version}}).\nVerifique estabilidade e performance antes de avançar.',
        dependsOn: ['canary-25pct'],
      },
      {
        name: 'canary-100pct',
        agentRole: 'deployment-engineer',
        promptTemplate: 'Complete o canary deployment para 100% (v{{version}}).\nRemova a versão anterior após confirmação.',
        dependsOn: ['analyze-25pct'],
      },
      {
        name: 'final-validation',
        agentRole: 'monitoring-expert',
        promptTemplate: 'Validação final do canary completo v{{version}} em {{environment}}.\nConfirme estabilidade de todos os SLOs.',
        dependsOn: ['canary-100pct'],
      },
    ],
    timeout: 900000,
    retryPolicy: { maxAttempts: 1, backoffMs: 10000, backoffMultiplier: 1 },
  };

  async execute(input: WorkflowInput, context: AgentContext): Promise<WorkflowExecution> {
    logger.info(`[CanaryDeploymentWorkflow] Versão: ${input['version']} → ${input['environment']}`);
    return defaultExecutor.execute(this, input, context);
  }

  async cancel(executionId: string): Promise<void> {
    logger.warn(`[CanaryDeploymentWorkflow] Cancelando canary: ${executionId}`);
  }
}
