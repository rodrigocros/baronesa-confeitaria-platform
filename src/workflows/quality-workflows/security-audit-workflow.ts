import type { IWorkflow, WorkflowDefinition, WorkflowExecution, WorkflowInput } from '../../types/workflows.js';
import type { AgentContext } from '../../types/common.js';
import { defaultExecutor } from '../workflow-executor.js';
import { logger } from '../../utils/logger.js';

export class SecurityAuditWorkflow implements IWorkflow {
  readonly definition: WorkflowDefinition = {
    name: 'security-audit',
    description: 'Auditoria de segurança completa: código, dependências, infraestrutura e compliance',
    version: '1.0.0',
    steps: [
      {
        name: 'threat-modeling',
        agentRole: 'security-architect',
        promptTemplate: 'Realize threat modeling para: {{auditScope}}\nIdentifique ativos, ameaças, vulnerabilidades e riscos prioritários.',
      },
      {
        name: 'code-security-audit',
        agentRole: 'security',
        promptTemplate: 'Audite o código para: {{auditScope}}\nVerifique OWASP Top 10, injeção SQL, XSS, autenticação e autorização.',
        dependsOn: ['threat-modeling'],
      },
      {
        name: 'dependency-audit',
        agentRole: 'security',
        promptTemplate: 'Audite dependências de {{auditScope}}.\nIdentifique CVEs conhecidas e recomende atualizações.',
        dependsOn: ['threat-modeling'],
      },
      {
        name: 'infrastructure-audit',
        agentRole: 'security-architect',
        promptTemplate: 'Audite a infraestrutura de {{auditScope}}.\nVerifique configurações de rede, IAM, secrets e encryption.',
        dependsOn: ['threat-modeling'],
      },
      {
        name: 'audit-report',
        agentRole: 'documentation-expert',
        promptTemplate: 'Compile relatório de auditoria de segurança para {{auditScope}}.\nPriorize por severidade (Critical/High/Medium/Low) com plano de remediação.',
        dependsOn: ['code-security-audit', 'dependency-audit', 'infrastructure-audit'],
      },
    ],
    timeout: 300000,
    retryPolicy: { maxAttempts: 1, backoffMs: 2000, backoffMultiplier: 1 },
  };

  async execute(input: WorkflowInput, context: AgentContext): Promise<WorkflowExecution> {
    logger.info(`[SecurityAuditWorkflow] Escopo: ${input['auditScope']}`);
    return defaultExecutor.execute(this, input, context);
  }

  async cancel(executionId: string): Promise<void> {
    logger.warn(`[SecurityAuditWorkflow] Cancelando: ${executionId}`);
  }
}
