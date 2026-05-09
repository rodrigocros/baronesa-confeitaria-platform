import type { IWorkflow, WorkflowDefinition, WorkflowExecution, WorkflowInput } from '../../types/workflows.js';
import type { AgentContext } from '../../types/common.js';
import { defaultExecutor } from '../workflow-executor.js';
import { logger } from '../../utils/logger.js';

export class DependencyAuditWorkflow implements IWorkflow {
  readonly definition: WorkflowDefinition = {
    name: 'dependency-audit',
    description: 'Auditoria de dependências: vulnerabilidades, licenças, atualizações e impacto de upgrades',
    version: '1.0.0',
    steps: [
      {
        name: 'dependency-inventory',
        agentRole: 'backend-architect',
        promptTemplate: 'Inventarie todas as dependências de {{projectName}}.\nClassifique por: produção, desenvolvimento, diretas e transitivas.',
      },
      {
        name: 'vulnerability-scan',
        agentRole: 'security',
        promptTemplate: 'Execute scan de vulnerabilidades nas dependências de {{projectName}}.\nIdentifique CVEs, CVSS scores e dependências sem suporte.',
        dependsOn: ['dependency-inventory'],
      },
      {
        name: 'license-check',
        agentRole: 'security-architect',
        promptTemplate: 'Verifique licenças das dependências de {{projectName}}.\nIdentifique licenças incompatíveis (GPL em software comercial, etc.).',
        dependsOn: ['dependency-inventory'],
      },
      {
        name: 'upgrade-plan',
        agentRole: 'backend-architect',
        promptTemplate: 'Crie plano de atualização para {{projectName}}.\nPriorize por severidade de CVEs e breaking changes. Inclua estratégia de rollback.',
        dependsOn: ['vulnerability-scan', 'license-check'],
      },
      {
        name: 'audit-report',
        agentRole: 'documentation-expert',
        promptTemplate: 'Gere relatório de auditoria de dependências de {{projectName}}.\nResuma riscos, ações recomendadas e cronograma de remediação.',
        dependsOn: ['upgrade-plan'],
      },
    ],
    timeout: 180000,
    retryPolicy: { maxAttempts: 1, backoffMs: 2000, backoffMultiplier: 1 },
  };

  async execute(input: WorkflowInput, context: AgentContext): Promise<WorkflowExecution> {
    logger.info(`[DependencyAuditWorkflow] Projeto: ${input['projectName']}`);
    return defaultExecutor.execute(this, input, context);
  }

  async cancel(executionId: string): Promise<void> {
    logger.warn(`[DependencyAuditWorkflow] Cancelando: ${executionId}`);
  }
}
