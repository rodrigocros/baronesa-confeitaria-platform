import type { IWorkflow, WorkflowDefinition, WorkflowExecution, WorkflowInput } from '../../types/workflows.js';
import type { AgentContext } from '../../types/common.js';
import { defaultExecutor } from '../workflow-executor.js';
import { logger } from '../../utils/logger.js';

export class RefactoringWorkflow implements IWorkflow {
  readonly definition: WorkflowDefinition = {
    name: 'refactoring',
    description: 'Refactoring seguro com análise de impacto, implementação e validação',
    version: '1.0.0',
    steps: [
      {
        name: 'impact-analysis',
        agentRole: 'backend-architect',
        promptTemplate: 'Analise o impacto do refactoring: {{refactoringGoal}}\nMódulo: {{module}}\nIdentifique dependências e riscos.',
      },
      {
        name: 'refactoring-plan',
        agentRole: 'project-manager',
        promptTemplate: 'Crie plano incremental para: {{refactoringGoal}}\nDetalhe etapas, estimativas e critérios de rollback.',
        dependsOn: ['impact-analysis'],
      },
      {
        name: 'implementation',
        agentRole: 'backend-architect',
        promptTemplate: 'Implemente o refactoring: {{refactoringGoal}}\nMantenha compatibilidade retroativa e código limpo.',
        dependsOn: ['refactoring-plan'],
      },
      {
        name: 'test-validation',
        agentRole: 'quality-assurance',
        promptTemplate: 'Valide o refactoring: {{refactoringGoal}}\nConfirme que o comportamento existente foi preservado.',
        dependsOn: ['implementation'],
      },
      {
        name: 'docs-update',
        agentRole: 'documentation-expert',
        promptTemplate: 'Atualize documentação após: {{refactoringGoal}}\nDescreva mudanças arquiteturais.',
        dependsOn: ['test-validation'],
      },
    ],
    timeout: 240000,
    retryPolicy: { maxAttempts: 2, backoffMs: 2000, backoffMultiplier: 2 },
  };

  async execute(input: WorkflowInput, context: AgentContext): Promise<WorkflowExecution> {
    logger.info(`[RefactoringWorkflow] Objetivo: ${input['refactoringGoal']}`);
    return defaultExecutor.execute(this, input, context);
  }

  async cancel(executionId: string): Promise<void> {
    logger.warn(`[RefactoringWorkflow] Cancelando: ${executionId}`);
  }
}
