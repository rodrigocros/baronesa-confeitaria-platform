import type { IWorkflow, WorkflowDefinition, WorkflowExecution, WorkflowInput } from '../../types/workflows.js';
import type { AgentContext } from '../../types/common.js';
import { defaultExecutor } from '../workflow-executor.js';
import { logger } from '../../utils/logger.js';

export class CostOptimizationWorkflow implements IWorkflow {
  readonly definition: WorkflowDefinition = {
    name: 'cost-optimization',
    description: 'Otimização de custos cloud: análise de gastos, rightsizing e recomendações de savings',
    version: '1.0.0',
    steps: [
      {
        name: 'cost-audit',
        agentRole: 'cost-optimizer',
        promptTemplate: 'Audite os custos de cloud para {{environment}}.\nPeríodo: {{period}}\nIdentifique top 10 recursos mais caros e anomalias.',
      },
      {
        name: 'rightsizing-analysis',
        agentRole: 'cloud-architect',
        promptTemplate: 'Analise oportunidades de rightsizing em {{environment}}.\nCompare utilização média com tamanho das instâncias.',
        dependsOn: ['cost-audit'],
      },
      {
        name: 'waste-identification',
        agentRole: 'cost-optimizer',
        promptTemplate: 'Identifique recursos ociosos em {{environment}}.\nIPs não usados, snapshots antigos, instâncias paradas.',
        dependsOn: ['cost-audit'],
      },
      {
        name: 'savings-recommendations',
        agentRole: 'cost-optimizer',
        promptTemplate: 'Recomende savings plans e reserved instances para {{environment}}.\nProjeção de economia de 1-3 anos.',
        dependsOn: ['rightsizing-analysis', 'waste-identification'],
      },
      {
        name: 'optimization-report',
        agentRole: 'documentation-expert',
        promptTemplate: 'Compile relatório de otimização de custos para {{environment}}.\nPotencial de economia, prioridade de implementação e ROI estimado.',
        dependsOn: ['savings-recommendations'],
      },
    ],
    timeout: 180000,
    retryPolicy: { maxAttempts: 1, backoffMs: 2000, backoffMultiplier: 1 },
  };

  async execute(input: WorkflowInput, context: AgentContext): Promise<WorkflowExecution> {
    logger.info(`[CostOptimizationWorkflow] Ambiente: ${input['environment']}`);
    return defaultExecutor.execute(this, input, context);
  }

  async cancel(executionId: string): Promise<void> {
    logger.warn(`[CostOptimizationWorkflow] Cancelando: ${executionId}`);
  }
}
