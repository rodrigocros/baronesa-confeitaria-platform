import type { IWorkflow, WorkflowDefinition, WorkflowExecution, WorkflowInput } from '../../types/workflows.js';
import type { AgentContext } from '../../types/common.js';
import { defaultExecutor } from '../workflow-executor.js';
import { logger } from '../../utils/logger.js';

export class DisasterRecoveryWorkflow implements IWorkflow {
  readonly definition: WorkflowDefinition = {
    name: 'disaster-recovery',
    description: 'Recuperação de desastre: avaliação, ativação do DR e validação pós-recovery',
    version: '1.0.0',
    steps: [
      {
        name: 'incident-assessment',
        agentRole: 'monitoring-expert',
        promptTemplate: 'Avalie o incidente que ativou o DR: {{incidentDescription}}\nEscopo do impacto, sistemas afetados e RTO/RPO esperados.',
      },
      {
        name: 'dr-activation',
        agentRole: 'cloud-architect',
        promptTemplate: 'Ative o ambiente de disaster recovery para: {{incidentDescription}}\nRegião DR: {{drRegion}}\nRedirecione tráfego e ative réplicas.',
        dependsOn: ['incident-assessment'],
      },
      {
        name: 'data-recovery',
        agentRole: 'database-administrator',
        promptTemplate: 'Recupere dados do último backup disponível.\nIncidente: {{incidentDescription}}\nValide integridade e sincronização com DR.',
        dependsOn: ['dr-activation'],
      },
      {
        name: 'service-validation',
        agentRole: 'monitoring-expert',
        promptTemplate: 'Valide todos os serviços no ambiente DR.\nConfirme que API, frontend e integrações estão operacionais.',
        dependsOn: ['data-recovery'],
      },
      {
        name: 'post-mortem-prep',
        agentRole: 'project-manager',
        promptTemplate: 'Prepare o post-mortem do incidente: {{incidentDescription}}\nTimeline, causa raiz, impacto e ações preventivas.',
        dependsOn: ['service-validation'],
      },
    ],
    timeout: 1800000,
    retryPolicy: { maxAttempts: 3, backoffMs: 10000, backoffMultiplier: 2 },
  };

  async execute(input: WorkflowInput, context: AgentContext): Promise<WorkflowExecution> {
    logger.info(`[DisasterRecoveryWorkflow] Incidente: ${input['incidentDescription']}`);
    return defaultExecutor.execute(this, input, context);
  }

  async cancel(executionId: string): Promise<void> {
    logger.warn(`[DisasterRecoveryWorkflow] Cancelando DR: ${executionId}`);
  }
}
