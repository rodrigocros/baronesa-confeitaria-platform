import type { IWorkflow, WorkflowDefinition, WorkflowExecution, WorkflowInput } from '../../types/workflows.js';
import type { AgentContext } from '../../types/common.js';
import { defaultExecutor } from '../workflow-executor.js';
import { logger } from '../../utils/logger.js';

export class DatabaseMigrationWorkflow implements IWorkflow {
  readonly definition: WorkflowDefinition = {
    name: 'database-migration',
    description: 'Migration segura com backup, validação, execução e rollback em caso de falha',
    version: '1.0.0',
    steps: [
      {
        name: 'migration-analysis',
        agentRole: 'database-expert',
        promptTemplate: 'Analise a migration: {{migrationDescription}}\nIdentifique impactos, locks necessários e estimativa de duração.',
      },
      {
        name: 'backup',
        agentRole: 'database-administrator',
        promptTemplate: 'Execute backup completo antes da migration: {{migrationDescription}}\nAmbiente: {{environment}}\nConfirme integridade do backup.',
        dependsOn: ['migration-analysis'],
      },
      {
        name: 'dry-run',
        agentRole: 'database-expert',
        promptTemplate: 'Execute dry-run da migration em ambiente de teste: {{migrationDescription}}\nValide sintaxe e comportamento sem alterar dados de produção.',
        dependsOn: ['backup'],
      },
      {
        name: 'execute-migration',
        agentRole: 'database-administrator',
        promptTemplate: 'Execute a migration em {{environment}}: {{migrationDescription}}\nMonitore locks, duração e impacto em queries ativas.',
        dependsOn: ['dry-run'],
      },
      {
        name: 'post-migration-validation',
        agentRole: 'database-expert',
        promptTemplate: 'Valide a migration em {{environment}}: {{migrationDescription}}\nVerifique integridade dos dados, constraints e índices.',
        dependsOn: ['execute-migration'],
      },
    ],
    timeout: 300000,
    retryPolicy: { maxAttempts: 1, backoffMs: 5000, backoffMultiplier: 1 },
  };

  async execute(input: WorkflowInput, context: AgentContext): Promise<WorkflowExecution> {
    logger.info(`[DatabaseMigrationWorkflow] Migration: ${input['migrationDescription']}`);
    return defaultExecutor.execute(this, input, context);
  }

  async cancel(executionId: string): Promise<void> {
    logger.warn(`[DatabaseMigrationWorkflow] Cancelando: ${executionId}`);
  }
}
