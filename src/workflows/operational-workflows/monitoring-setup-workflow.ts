import type { IWorkflow, WorkflowDefinition, WorkflowExecution, WorkflowInput } from '../../types/workflows.js';
import type { AgentContext } from '../../types/common.js';
import { defaultExecutor } from '../workflow-executor.js';
import { logger } from '../../utils/logger.js';

export class MonitoringSetupWorkflow implements IWorkflow {
  readonly definition: WorkflowDefinition = {
    name: 'monitoring-setup',
    description: 'Configura stack de observabilidade: Prometheus, Grafana, alertas e dashboards',
    version: '1.0.0',
    steps: [
      {
        name: 'metrics-design',
        agentRole: 'monitoring-expert',
        promptTemplate: 'Projete as métricas de observabilidade para {{service}}.\nDefina SLIs, SLOs, alertas críticos e dashboards necessários.',
      },
      {
        name: 'prometheus-config',
        agentRole: 'monitoring-expert',
        promptTemplate: 'Configure Prometheus para {{service}}.\nDefina scrape configs, recording rules e alerting rules.',
        dependsOn: ['metrics-design'],
      },
      {
        name: 'grafana-dashboards',
        agentRole: 'monitoring-expert',
        promptTemplate: 'Crie dashboards Grafana para {{service}}.\nPainéis: HTTP metrics, business KPIs (produtos/ingredientes), agent performance.',
        dependsOn: ['prometheus-config'],
      },
      {
        name: 'alerting-setup',
        agentRole: 'monitoring-expert',
        promptTemplate: 'Configure alertas para {{service}}.\nCanais: Slack #alertas e PagerDuty. Defina on-call rotations e escalation policies.',
        dependsOn: ['prometheus-config'],
      },
      {
        name: 'runbook-creation',
        agentRole: 'documentation-expert',
        promptTemplate: 'Crie runbooks para os alertas de {{service}}.\nInclua: diagnóstico, steps de remediação e contatos de escalação.',
        dependsOn: ['alerting-setup'],
      },
    ],
    timeout: 240000,
    retryPolicy: { maxAttempts: 2, backoffMs: 2000, backoffMultiplier: 2 },
  };

  async execute(input: WorkflowInput, context: AgentContext): Promise<WorkflowExecution> {
    logger.info(`[MonitoringSetupWorkflow] Serviço: ${input['service']}`);
    return defaultExecutor.execute(this, input, context);
  }

  async cancel(executionId: string): Promise<void> {
    logger.warn(`[MonitoringSetupWorkflow] Cancelando: ${executionId}`);
  }
}
