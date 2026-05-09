import type { IWorkflow, WorkflowDefinition, WorkflowExecution, WorkflowInput } from '../../types/workflows.js';
import type { AgentContext } from '../../types/common.js';
import { defaultExecutor } from '../workflow-executor.js';
import { logger } from '../../utils/logger.js';

export class BugFixWorkflow implements IWorkflow {
  readonly definition: WorkflowDefinition = {
    name: 'bug-fix',
    description: 'Coordena investigação, correção e validação de um bug',
    version: '1.0.0',
    steps: [
      {
        name: 'bug-diagnosis',
        agentRole: 'backend-architect',
        promptTemplate: 'Diagnostique o bug: "{{bugDescription}}".\nAmbiente: {{environment}}\nIdentifique a causa raiz no sistema Baronesa Confeitaria.',
      },
      {
        name: 'security-impact',
        agentRole: 'security',
        promptTemplate: 'Analise impacto de segurança do bug: "{{bugDescription}}".\nVerifique exposição de dados ou vetores de ataque.',
        dependsOn: ['bug-diagnosis'],
      },
      {
        name: 'fix-implementation',
        agentRole: 'backend-architect',
        promptTemplate: 'Implemente a correção para: "{{bugDescription}}".\nEscreva código TypeScript limpo baseado no diagnóstico.',
        dependsOn: ['bug-diagnosis', 'security-impact'],
      },
      {
        name: 'regression-tests',
        agentRole: 'quality-assurance',
        promptTemplate: 'Escreva testes de regressão para: "{{bugDescription}}".\nGaranta que o problema não reaparece.',
        dependsOn: ['fix-implementation'],
      },
      {
        name: 'code-review',
        agentRole: 'code-reviewer-backend',
        promptTemplate: 'Revise a correção do bug: "{{bugDescription}}".\nVerifique que a solução não introduz novos problemas.',
        dependsOn: ['fix-implementation', 'regression-tests'],
      },
    ],
    timeout: 180000,
    retryPolicy: { maxAttempts: 2, backoffMs: 1000, backoffMultiplier: 2 },
  };

  async execute(input: WorkflowInput, context: AgentContext): Promise<WorkflowExecution> {
    logger.info(`[BugFixWorkflow] Bug: ${input['bugDescription']}`);
    return defaultExecutor.execute(this, input, context);
  }

  async cancel(executionId: string): Promise<void> {
    logger.warn(`[BugFixWorkflow] Cancelando: ${executionId}`);
  }
}
