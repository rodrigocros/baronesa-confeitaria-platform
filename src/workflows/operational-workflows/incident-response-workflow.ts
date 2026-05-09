import type { IWorkflow, WorkflowDefinition, WorkflowExecution, WorkflowInput } from '../../types/workflows.js';
import type { AgentContext } from '../../types/common.js';
import { defaultExecutor } from '../workflow-executor.js';
import { logger } from '../../utils/logger.js';

export class IncidentResponseWorkflow implements IWorkflow {
  readonly definition: WorkflowDefinition = {
    name: 'incident-response',
    description: 'Resposta a incidentes: triagem, contenção, remediação e post-mortem',
    version: '1.0.0',
    steps: [
      {
        name: 'incident-triage',
        agentRole: 'monitoring-expert',
        promptTemplate: 'Faça triagem do incidente: {{incidentTitle}}\nSeveridade: {{severity}}\nIdentifique sistemas impactados e usuários afetados.',
      },
      {
        name: 'immediate-containment',
        agentRole: 'deployment-engineer',
        promptTemplate: 'Implemente contenção imediata para: {{incidentTitle}}\nAções disponíveis: rollback, feature flag, rate limiting, circuit breaker.',
        dependsOn: ['incident-triage'],
      },
      {
        name: 'root-cause-analysis',
        agentRole: 'backend-architect',
        promptTemplate: 'Analise causa raiz de: {{incidentTitle}}\nUse logs, métricas e traces para identificar o componente causador.',
        dependsOn: ['immediate-containment'],
      },
      {
        name: 'remediation',
        agentRole: 'backend-architect',
        promptTemplate: 'Implemente remediação definitiva para: {{incidentTitle}}\nCorreção que elimina a causa raiz identificada.',
        dependsOn: ['root-cause-analysis'],
      },
      {
        name: 'post-mortem',
        agentRole: 'project-manager',
        promptTemplate: 'Escreva post-mortem para: {{incidentTitle}}\nTimeline, causa raiz, impacto, ações tomadas e melhorias preventivas.',
        dependsOn: ['remediation'],
      },
    ],
    timeout: 600000,
    retryPolicy: { maxAttempts: 3, backoffMs: 5000, backoffMultiplier: 2 },
  };

  async execute(input: WorkflowInput, context: AgentContext): Promise<WorkflowExecution> {
    logger.info(`[IncidentResponseWorkflow] Incidente: ${input['incidentTitle']} (${input['severity']})`);
    return defaultExecutor.execute(this, input, context);
  }

  async cancel(executionId: string): Promise<void> {
    logger.warn(`[IncidentResponseWorkflow] Cancelando resposta ao incidente: ${executionId}`);
  }
}
