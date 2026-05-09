import type { IWorkflow, WorkflowDefinition, WorkflowExecution, WorkflowInput } from '../../types/workflows.js';
import type { AgentContext } from '../../types/common.js';
import { defaultExecutor } from '../workflow-executor.js';
import { logger } from '../../utils/logger.js';

export class BlueGreenDeploymentWorkflow implements IWorkflow {
  readonly definition: WorkflowDefinition = {
    name: 'blue-green-deployment',
    description: 'Deploy blue-green com zero downtime: provisiona ambiente green, valida, transfere tráfego',
    version: '1.0.0',
    steps: [
      {
        name: 'provision-green',
        agentRole: 'kubernetes-expert',
        promptTemplate: 'Provisione o ambiente GREEN para versão {{version}}.\nAmbiente atual (BLUE) permanece ativo. Configure novo namespace/deployment.',
      },
      {
        name: 'deploy-to-green',
        agentRole: 'deployment-engineer',
        promptTemplate: 'Deploy versão {{version}} no ambiente GREEN.\nValide que BLUE continua operacional durante o deploy.',
        dependsOn: ['provision-green'],
      },
      {
        name: 'validate-green',
        agentRole: 'monitoring-expert',
        promptTemplate: 'Valide o ambiente GREEN com versão {{version}}.\nSmoke tests, health checks e comparação de métricas com BLUE.',
        dependsOn: ['deploy-to-green'],
      },
      {
        name: 'traffic-switch',
        agentRole: 'cloud-architect',
        promptTemplate: 'Transfira o tráfego de BLUE para GREEN (v{{version}}).\nAtualize load balancer/ingress. Monitore taxa de erros durante a transição.',
        dependsOn: ['validate-green'],
      },
      {
        name: 'post-switch-monitoring',
        agentRole: 'monitoring-expert',
        promptTemplate: 'Monitore o ambiente GREEN pós-switch (v{{version}}).\nConfirme estabilidade por 5 minutos antes de desativar BLUE.',
        dependsOn: ['traffic-switch'],
      },
      {
        name: 'decommission-blue',
        agentRole: 'kubernetes-expert',
        promptTemplate: 'Desative o ambiente BLUE após confirmação de estabilidade do GREEN (v{{version}}).\nMantenha recursos por 1h para possível rollback.',
        dependsOn: ['post-switch-monitoring'],
      },
    ],
    timeout: 600000,
    retryPolicy: { maxAttempts: 1, backoffMs: 5000, backoffMultiplier: 1 },
  };

  async execute(input: WorkflowInput, context: AgentContext): Promise<WorkflowExecution> {
    logger.info(`[BlueGreenDeploymentWorkflow] Versão: ${input['version']}`);
    return defaultExecutor.execute(this, input, context);
  }

  async cancel(executionId: string): Promise<void> {
    logger.warn(`[BlueGreenDeploymentWorkflow] Cancelando: ${executionId}`);
  }
}
