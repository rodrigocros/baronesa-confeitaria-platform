import type { IWorkflow, WorkflowDefinition, WorkflowExecution, WorkflowInput } from '../../types/workflows.js';
import type { AgentContext } from '../../types/common.js';
import { defaultExecutor } from '../workflow-executor.js';
import { logger } from '../../utils/logger.js';

export class CapacityPlanningWorkflow implements IWorkflow {
  readonly definition: WorkflowDefinition = {
    name: 'capacity-planning',
    description: 'Planejamento de capacidade: análise de crescimento, projeções e recomendações de escalonamento',
    version: '1.0.0',
    steps: [
      {
        name: 'current-usage-analysis',
        agentRole: 'monitoring-expert',
        promptTemplate: 'Analise o uso atual de recursos para {{service}}.\nColete métricas de CPU, memória, I/O e tráfego dos últimos {{period}}.',
      },
      {
        name: 'growth-projection',
        agentRole: 'cloud-architect',
        promptTemplate: 'Projete crescimento de {{service}} para os próximos 6-12 meses.\nBaseado em tendências históricas e planos de negócio.',
        dependsOn: ['current-usage-analysis'],
      },
      {
        name: 'bottleneck-identification',
        agentRole: 'performance-optimizer',
        promptTemplate: 'Identifique gargalos de capacidade em {{service}}.\nDetermine quais recursos atingirão limites primeiro.',
        dependsOn: ['growth-projection'],
      },
      {
        name: 'scaling-strategy',
        agentRole: 'cloud-architect',
        promptTemplate: 'Defina estratégia de escalonamento para {{service}}.\nHorizontal vs vertical, auto-scaling policies e custos projetados.',
        dependsOn: ['bottleneck-identification'],
      },
      {
        name: 'cost-projection',
        agentRole: 'cost-optimizer',
        promptTemplate: 'Projete custos de infraestrutura para {{service}} com o plano de scaling.\nCompare opções e recomende a mais custo-efetiva.',
        dependsOn: ['scaling-strategy'],
      },
    ],
    timeout: 240000,
    retryPolicy: { maxAttempts: 1, backoffMs: 3000, backoffMultiplier: 1 },
  };

  async execute(input: WorkflowInput, context: AgentContext): Promise<WorkflowExecution> {
    logger.info(`[CapacityPlanningWorkflow] Serviço: ${input['service']}`);
    return defaultExecutor.execute(this, input, context);
  }

  async cancel(executionId: string): Promise<void> {
    logger.warn(`[CapacityPlanningWorkflow] Cancelando: ${executionId}`);
  }
}
