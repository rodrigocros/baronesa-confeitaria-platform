import type { AgentConfig } from '../src/types/common.js';

export const agentsConfig: Record<string, Partial<AgentConfig>> = {
  default: {
    model: 'claude-sonnet-4-6',
    maxTokens: 2048,
    temperature: 0.7,
  },
  architect: {
    model: 'claude-sonnet-4-6',
    maxTokens: 4096,
    temperature: 0.3,
  },
  reviewer: {
    model: 'claude-sonnet-4-6',
    maxTokens: 3072,
    temperature: 0.2,
  },
  fast: {
    model: 'claude-haiku-4-5-20251001',
    maxTokens: 1024,
    temperature: 0.5,
  },
};

export const agentRoleModels: Record<string, string> = {
  'backend-architect': 'claude-sonnet-4-6',
  'api-design': 'claude-sonnet-4-6',
  'database-expert': 'claude-sonnet-4-6',
  'security': 'claude-sonnet-4-6',
  'ui-ux-designer': 'claude-sonnet-4-6',
  'frontend-developer': 'claude-sonnet-4-6',
  'accessibility-expert': 'claude-haiku-4-5-20251001',
  'performance-optimizer': 'claude-haiku-4-5-20251001',
  'deployment-engineer': 'claude-haiku-4-5-20251001',
  'monitoring-expert': 'claude-haiku-4-5-20251001',
  'cost-optimizer': 'claude-haiku-4-5-20251001',
  'quality-assurance': 'claude-sonnet-4-6',
  'project-manager': 'claude-haiku-4-5-20251001',
};
