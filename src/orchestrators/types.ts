import type { AgentRole, AgentContext, WorkflowResult } from '../types/common.js';

export interface OrchestratorConfig {
  name: string;
  maxConcurrentAgents: number;
  defaultTimeout: number;
  retryPolicy: {
    maxAttempts: number;
    backoffMs: number;
  };
}

export interface OrchestratorTask {
  id: string;
  name: string;
  description: string;
  requiredAgents: AgentRole[];
  priority: 'low' | 'medium' | 'high' | 'critical';
  context: AgentContext;
  input: Record<string, unknown>;
}

export interface OrchestratorResult {
  taskId: string;
  taskName: string;
  orchestratorName: string;
  workflowResults: WorkflowResult[];
  summary: string;
  success: boolean;
  startedAt: Date;
  completedAt: Date;
}

export interface IOrchestrator {
  readonly config: OrchestratorConfig;
  execute(task: OrchestratorTask): Promise<OrchestratorResult>;
  getStatus(): OrchestratorStatus;
}

export interface OrchestratorStatus {
  name: string;
  activeTasks: number;
  completedTasks: number;
  failedTasks: number;
  uptime: number;
}
