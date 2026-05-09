export type AgentRole =
  | 'backend-architect'
  | 'api-design'
  | 'database-expert'
  | 'security'
  | 'code-reviewer-backend'
  | 'ui-ux-designer'
  | 'frontend-developer'
  | 'accessibility-expert'
  | 'performance-optimizer'
  | 'code-reviewer-frontend'
  | 'deployment-engineer'
  | 'ci-cd-specialist'
  | 'kubernetes-expert'
  | 'cloud-architect'
  | 'monitoring-expert'
  | 'infrastructure-as-code'
  | 'database-administrator'
  | 'security-architect'
  | 'cost-optimizer'
  | 'project-manager'
  | 'quality-assurance'
  | 'documentation-expert'
  | 'technical-writer';

export type Environment = 'development' | 'staging' | 'production';

export type MessageRole = 'user' | 'assistant';

export interface Message {
  role: MessageRole;
  content: string;
}

export interface AgentConfig {
  role: AgentRole;
  name: string;
  model: string;
  systemPrompt: string;
  maxTokens?: number;
  temperature?: number;
}

export interface AgentContext {
  projectName: string;
  environment: Environment;
  sessionId: string;
  metadata?: Record<string, unknown>;
}

export interface AgentResponse {
  agentRole: AgentRole;
  agentName: string;
  content: string;
  metadata?: Record<string, unknown>;
  tokensUsed?: number;
  duration?: number;
}

export interface ToolInput {
  [key: string]: unknown;
}

export interface ToolOutput<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  metadata?: Record<string, unknown>;
}

export interface SkillContext {
  projectName: string;
  environment: Environment;
  language?: string;
  framework?: string;
  metadata?: Record<string, unknown>;
}

export interface SkillResult {
  skillName: string;
  success: boolean;
  output: string;
  recommendations?: string[];
}

export interface WorkflowStepResult {
  stepName: string;
  success: boolean;
  output?: AgentResponse;
  error?: string;
  duration: number;
  startedAt: Date;
  completedAt: Date;
}

export interface WorkflowResult {
  workflowName: string;
  sessionId: string;
  steps: WorkflowStepResult[];
  success: boolean;
  duration: number;
  startedAt: Date;
  completedAt: Date;
}

export interface PipelineStage {
  name: string;
  steps: string[];
  parallel: boolean;
  timeout?: number;
}

export interface PipelineResult {
  pipelineName: string;
  stages: PipelineStageResult[];
  success: boolean;
  duration: number;
}

export interface PipelineConfig {
  name: string;
  stages: PipelineStage[];
}

export interface PipelineStageResult {
  stageName: string;
  success: boolean;
  outputs: Record<string, unknown>;
  duration: number;
}

export type HookEvent =
  | 'before-agent-call'
  | 'after-agent-call'
  | 'before-tool-call'
  | 'after-tool-call'
  | 'before-workflow'
  | 'after-workflow'
  | 'on-error';

export interface HookContext {
  event: HookEvent;
  agentRole?: AgentRole;
  toolName?: string;
  workflowName?: string;
  data?: unknown;
}

export type HookHandler = (context: HookContext) => Promise<HookContext | void>;
