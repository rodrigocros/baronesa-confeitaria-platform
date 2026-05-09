import type { IWorkflow, WorkflowDefinition, WorkflowExecution, WorkflowInput } from '../../types/workflows.js';
import type { AgentContext } from '../../types/common.js';
import { defaultExecutor } from '../workflow-executor.js';
import { logger } from '../../utils/logger.js';

export class TestSuiteCreationWorkflow implements IWorkflow {
  readonly definition: WorkflowDefinition = {
    name: 'test-suite-creation',
    description: 'Cria suite de testes completa: unitários, integração, E2E e performance',
    version: '1.0.0',
    steps: [
      {
        name: 'test-strategy',
        agentRole: 'quality-assurance',
        promptTemplate: 'Defina estratégia de testes para: {{component}}\nSistema: Baronesa Confeitaria\nIdentifique tipos de teste necessários e cobertura mínima (>80%).',
      },
      {
        name: 'unit-tests',
        agentRole: 'quality-assurance',
        promptTemplate: 'Escreva testes unitários Jest para: {{component}}\nFoque em: PricingService, stores, validações e edge cases.',
        dependsOn: ['test-strategy'],
      },
      {
        name: 'integration-tests',
        agentRole: 'backend-architect',
        promptTemplate: 'Escreva testes de integração para: {{component}}\nTeste endpoints Express com supertest, incluindo casos de erro.',
        dependsOn: ['test-strategy'],
      },
      {
        name: 'frontend-tests',
        agentRole: 'frontend-developer',
        promptTemplate: 'Escreva testes React Testing Library para: {{component}}\nForme de produto, listagem de ingredientes e cálculo de preço.',
        dependsOn: ['test-strategy'],
      },
      {
        name: 'performance-tests',
        agentRole: 'performance-optimizer',
        promptTemplate: 'Crie testes de performance para: {{component}}\nDefina SLOs de latência e throughput aceitáveis.',
        dependsOn: ['integration-tests'],
      },
    ],
    timeout: 300000,
    retryPolicy: { maxAttempts: 2, backoffMs: 2000, backoffMultiplier: 2 },
  };

  async execute(input: WorkflowInput, context: AgentContext): Promise<WorkflowExecution> {
    logger.info(`[TestSuiteCreationWorkflow] Componente: ${input['component']}`);
    return defaultExecutor.execute(this, input, context);
  }

  async cancel(executionId: string): Promise<void> {
    logger.warn(`[TestSuiteCreationWorkflow] Cancelando: ${executionId}`);
  }
}
