import type { IWorkflow, WorkflowDefinition, WorkflowExecution, WorkflowInput } from '../../types/workflows.js';
import type { AgentContext } from '../../types/common.js';
import { defaultExecutor } from '../workflow-executor.js';
import { logger } from '../../utils/logger.js';

export class CodeReviewWorkflow implements IWorkflow {
  readonly definition: WorkflowDefinition = {
    name: 'code-review',
    description: 'Revisão multi-perspectiva: backend, frontend, segurança e qualidade',
    version: '1.0.0',
    steps: [
      {
        name: 'backend-review',
        agentRole: 'code-reviewer-backend',
        promptTemplate: 'Revise o código backend: {{codeDescription}}\nPR: {{prUrl}}\nFoque em: TypeScript, performance, tratamento de erros, testes.',
      },
      {
        name: 'frontend-review',
        agentRole: 'code-reviewer-frontend',
        promptTemplate: 'Revise o código frontend: {{codeDescription}}\nFoque em: componentes React, hooks, acessibilidade e performance.',
        dependsOn: ['backend-review'],
      },
      {
        name: 'security-review',
        agentRole: 'security',
        promptTemplate: 'Revise segurança: {{codeDescription}}\nVerifique OWASP Top 10, validações de input, XSS e injection.',
        dependsOn: ['backend-review'],
      },
      {
        name: 'consolidated-report',
        agentRole: 'quality-assurance',
        promptTemplate: 'Consolide a revisão de {{codeDescription}}.\nGere relatório final com aprovação ou lista de blockers.',
        dependsOn: ['backend-review', 'frontend-review', 'security-review'],
      },
    ],
    timeout: 120000,
    retryPolicy: { maxAttempts: 1, backoffMs: 1000, backoffMultiplier: 1 },
  };

  async execute(input: WorkflowInput, context: AgentContext): Promise<WorkflowExecution> {
    logger.info(`[CodeReviewWorkflow] PR: ${input['prUrl'] ?? input['codeDescription']}`);
    return defaultExecutor.execute(this, input, context);
  }

  async cancel(executionId: string): Promise<void> {
    logger.warn(`[CodeReviewWorkflow] Cancelando: ${executionId}`);
  }
}
