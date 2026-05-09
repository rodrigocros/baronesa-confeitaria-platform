import type { IWorkflow, WorkflowDefinition, WorkflowExecution, WorkflowInput } from '../../types/workflows.js';
import type { AgentContext } from '../../types/common.js';
import { defaultExecutor } from '../workflow-executor.js';
import { logger } from '../../utils/logger.js';

export class PerformanceOptimizationWorkflow implements IWorkflow {
  readonly definition: WorkflowDefinition = {
    name: 'performance-optimization',
    description: 'Otimização de performance: profiling, análise, implementação e validação de melhorias',
    version: '1.0.0',
    steps: [
      {
        name: 'profiling',
        agentRole: 'performance-optimizer',
        promptTemplate: 'Execute profiling de performance em: {{target}}\nIdentifique gargalos, queries lentas e hot paths no código.',
      },
      {
        name: 'backend-optimization',
        agentRole: 'backend-architect',
        promptTemplate: 'Otimize o backend para: {{target}}\nBaseie-se no profiling. Foque em: caching, algoritmos, I/O assíncrono.',
        dependsOn: ['profiling'],
      },
      {
        name: 'frontend-optimization',
        agentRole: 'performance-optimizer',
        promptTemplate: 'Otimize o frontend para: {{target}}\nBundle splitting, lazy loading, memoização React e Core Web Vitals.',
        dependsOn: ['profiling'],
      },
      {
        name: 'database-optimization',
        agentRole: 'database-expert',
        promptTemplate: 'Otimize queries e estrutura de dados para: {{target}}\nÍndices, N+1 problems e estratégias de cache.',
        dependsOn: ['profiling'],
      },
      {
        name: 'load-testing',
        agentRole: 'quality-assurance',
        promptTemplate: 'Execute load tests pós-otimização para: {{target}}\nCompare métricas antes/depois. Valide SLOs de performance.',
        dependsOn: ['backend-optimization', 'frontend-optimization', 'database-optimization'],
      },
    ],
    timeout: 300000,
    retryPolicy: { maxAttempts: 1, backoffMs: 3000, backoffMultiplier: 1 },
  };

  async execute(input: WorkflowInput, context: AgentContext): Promise<WorkflowExecution> {
    logger.info(`[PerformanceOptimizationWorkflow] Target: ${input['target']}`);
    return defaultExecutor.execute(this, input, context);
  }

  async cancel(executionId: string): Promise<void> {
    logger.warn(`[PerformanceOptimizationWorkflow] Cancelando: ${executionId}`);
  }
}
