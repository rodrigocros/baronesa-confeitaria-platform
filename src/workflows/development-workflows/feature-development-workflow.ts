import type { IWorkflow, WorkflowDefinition, WorkflowExecution, WorkflowInput } from '../../types/workflows.js';
import type { AgentContext } from '../../types/common.js';
import { defaultExecutor } from '../workflow-executor.js';
import { logger } from '../../utils/logger.js';

/**
 * Workflow de desenvolvimento de nova feature.
 * Fluxo: arquitetura → API design → backend → frontend → code review → QA
 * Cada step chama o agente especializado via WorkflowExecutor.
 */
export class FeatureDevelopmentWorkflow implements IWorkflow {
  readonly definition: WorkflowDefinition = {
    name: 'feature-development',
    description: 'Coordena o desenvolvimento completo de uma nova feature da Baronesa Confeitaria',
    version: '1.0.0',
    steps: [
      {
        name: 'architecture-design',
        agentRole: 'backend-architect',
        promptTemplate: 'Projete a arquitetura para a feature "{{featureName}}" no sistema Baronesa Confeitaria.\nContexto: {{context}}\nDetalhe: estrutura de dados, serviços e padrões a usar.',
      },
      {
        name: 'api-design',
        agentRole: 'api-design',
        promptTemplate: 'Defina os endpoints REST para a feature "{{featureName}}".\nEsquema de request/response, validações Zod e contratos da API.',
        dependsOn: ['architecture-design'],
      },
      {
        name: 'backend-implementation',
        agentRole: 'backend-architect',
        promptTemplate: 'Implemente o backend TypeScript para "{{featureName}}".\nUse Express, armazenamento em Map em memória e o design da API definido anteriormente.',
        dependsOn: ['api-design'],
      },
      {
        name: 'frontend-implementation',
        agentRole: 'frontend-developer',
        promptTemplate: 'Implemente os componentes React/TypeScript para "{{featureName}}".\nIntegre com os endpoints definidos, use os padrões de UI da Baronesa Confeitaria.',
        dependsOn: ['api-design'],
      },
      {
        name: 'code-review',
        agentRole: 'code-reviewer-backend',
        promptTemplate: 'Revise o código da feature "{{featureName}}".\nVerifique qualidade, segurança, performance e conformidade com padrões TypeScript.',
        dependsOn: ['backend-implementation', 'frontend-implementation'],
      },
      {
        name: 'qa-validation',
        agentRole: 'quality-assurance',
        promptTemplate: 'Valide a qualidade da feature "{{featureName}}".\nCrie casos de teste, verifique critérios de aceite e identifique edge cases.',
        dependsOn: ['code-review'],
      },
    ],
    timeout: 300000,
    retryPolicy: { maxAttempts: 2, backoffMs: 2000, backoffMultiplier: 2 },
  };

  async execute(input: WorkflowInput, context: AgentContext): Promise<WorkflowExecution> {
    logger.info(`[FeatureDevelopmentWorkflow] Iniciando para: ${input['featureName']}`);
    return defaultExecutor.execute(this, input, context);
  }

  async cancel(executionId: string): Promise<void> {
    logger.warn(`[FeatureDevelopmentWorkflow] Cancelando: ${executionId}`);
  }
}
