import type { AgentRole, AgentConfig, AgentContext, AgentResponse, Message } from './common.js';

export interface AgentCapability {
  name: string;
  description: string;
  inputSchema?: Record<string, unknown>;
}

export interface AgentDefinition {
  config: AgentConfig;
  capabilities: AgentCapability[];
  dependencies?: AgentRole[];
}

export interface AgentCallOptions {
  context: AgentContext;
  conversationHistory?: Message[];
  streaming?: boolean;
  timeout?: number;
}

export interface AgentFactory {
  create(role: AgentRole): IAgent;
  register(definition: AgentDefinition): void;
}

export interface IAgent {
  readonly config: AgentConfig;
  process(input: string, options: AgentCallOptions): Promise<AgentResponse>;
  reset(): void;
}

export interface MultiAgentCoordination {
  sessionId: string;
  agents: AgentRole[];
  sharedContext: AgentContext;
  messageQueue: AgentMessage[];
}

export interface AgentMessage {
  fromAgent: AgentRole;
  toAgent: AgentRole | 'all';
  content: string;
  timestamp: Date;
  metadata?: Record<string, unknown>;
}

export type AgentStatus = 'idle' | 'processing' | 'waiting' | 'error' | 'completed';

export interface AgentState {
  role: AgentRole;
  status: AgentStatus;
  currentTask?: string;
  lastResponse?: AgentResponse;
  errorCount: number;
}
