import type { IWorkflow, WorkflowDefinition, WorkflowExecution, WorkflowInput } from '../../types/workflows.js';
import type { AgentContext } from '../../types/common.js';
import { defaultExecutor } from '../workflow-executor.js';
import { logger } from '../../utils/logger.js';

export class InfrastructureSetupWorkflow implements IWorkflow {
  readonly definition: WorkflowDefinition = {
    name: 'infrastructure-setup',
    description: 'Provisiona infraestrutura completa: cloud, Kubernetes, monitoramento e segurança',
    version: '1.0.0',
    steps: [
      {
        name: 'cloud-design',
        agentRole: 'cloud-architect',
        promptTemplate: 'Projete a infraestrutura cloud para {{environment}}.\nAmbiente: {{cloudProvider}}\nDefina VPC, subnets, segurança de rede e custos estimados.',
      },
      {
        name: 'iac-scripts',
        agentRole: 'infrastructure-as-code',
        promptTemplate: 'Escreva scripts Terraform/IaC para {{environment}}.\nBaseie-se no design cloud definido. Inclua state management e módulos reutilizáveis.',
        dependsOn: ['cloud-design'],
      },
      {
        name: 'kubernetes-setup',
        agentRole: 'kubernetes-expert',
        promptTemplate: 'Configure o cluster Kubernetes para {{environment}}.\nDefina namespaces, RBAC, resource limits e autoscaling.',
        dependsOn: ['iac-scripts'],
      },
      {
        name: 'security-hardening',
        agentRole: 'security-architect',
        promptTemplate: 'Configure security hardening para {{environment}}.\nPolicies de rede, secrets management, mTLS e audit logging.',
        dependsOn: ['kubernetes-setup'],
      },
      {
        name: 'monitoring-setup',
        agentRole: 'monitoring-expert',
        promptTemplate: 'Configure observabilidade para {{environment}}.\nPrometheus, Grafana, alertas e dashboards operacionais.',
        dependsOn: ['kubernetes-setup'],
      },
      {
        name: 'cost-optimization',
        agentRole: 'cost-optimizer',
        promptTemplate: 'Otimize custos da infraestrutura {{environment}}.\nAnálise de rightsizing, reserved instances e savings plans.',
        dependsOn: ['monitoring-setup'],
      },
    ],
    timeout: 600000,
    retryPolicy: { maxAttempts: 2, backoffMs: 5000, backoffMultiplier: 2 },
  };

  async execute(input: WorkflowInput, context: AgentContext): Promise<WorkflowExecution> {
    logger.info(`[InfrastructureSetupWorkflow] Ambiente: ${input['environment']}`);
    return defaultExecutor.execute(this, input, context);
  }

  async cancel(executionId: string): Promise<void> {
    logger.warn(`[InfrastructureSetupWorkflow] Cancelando: ${executionId}`);
  }
}
