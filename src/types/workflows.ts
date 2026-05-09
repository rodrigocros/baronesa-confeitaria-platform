import type { AgentRole, AgentContext, AgentResponse } from './common.js';

export type WorkflowStatus = 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';

export interface WorkflowDefinition {
  name: string;
  description: string;
  version: string;
  steps: WorkflowStepDefinition[];
  timeout?: number;
  retryPolicy?: RetryPolicy;
}

export interface WorkflowStepDefinition {
  name: string;
  agentRole: AgentRole;
  promptTemplate: string;
  dependsOn?: string[];
  condition?: StepCondition;
  timeout?: number;
  retryOnFailure?: boolean;
}

export interface StepCondition {
  field: string;
  operator: 'equals' | 'contains' | 'exists' | 'not-exists';
  value?: unknown;
}

export interface RetryPolicy {
  maxAttempts: number;
  backoffMs: number;
  backoffMultiplier: number;
}

export interface WorkflowExecution {
  id: string;
  workflowName: string;
  status: WorkflowStatus;
  context: AgentContext;
  startedAt: Date;
  completedAt?: Date;
  steps: WorkflowStepExecution[];
  outputs: Record<string, AgentResponse>;
  error?: string;
}

export interface WorkflowStepExecution {
  stepName: string;
  agentRole: AgentRole;
  status: WorkflowStatus;
  startedAt: Date;
  completedAt?: Date;
  input: string;
  output?: AgentResponse;
  attempts: number;
  error?: string;
}

export interface IWorkflow {
  readonly definition: WorkflowDefinition;
  execute(input: WorkflowInput, context: AgentContext): Promise<WorkflowExecution>;
  cancel(executionId: string): Promise<void>;
}

export interface WorkflowInput {
  [key: string]: unknown;
}
