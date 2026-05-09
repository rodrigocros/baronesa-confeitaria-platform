import type { HookHandler, HookContext } from '../types/common.js';
import { metrics } from '../utils/metrics.js';
import { logger } from '../utils/logger.js';

/**
 * Hooks de monitoramento: coletam métricas de todas as operações da plataforma.
 * Rastreiam latência, erros e uso de tokens dos agentes Claude.
 */

const trackAgentMetrics: HookHandler = async (context: HookContext) => {
  if (context.event === 'before-agent-call') {
    metrics.increment('hooks.agent.calls', { agent: context.agentRole ?? 'unknown' });
  }

  if (context.event === 'after-agent-call') {
    metrics.increment('hooks.agent.completions', { agent: context.agentRole ?? 'unknown' });
    logger.debug('[MonitoringHook] Agent call tracked', { agent: context.agentRole });
  }

  return context;
};

const trackToolMetrics: HookHandler = async (context: HookContext) => {
  if (context.event === 'before-tool-call') {
    metrics.increment('hooks.tool.calls', { tool: context.toolName ?? 'unknown' });
  }
  return context;
};

const trackWorkflowMetrics: HookHandler = async (context: HookContext) => {
  if (context.event === 'before-workflow') {
    metrics.increment('hooks.workflow.started', { workflow: context.workflowName ?? 'unknown' });
  }

  if (context.event === 'after-workflow') {
    metrics.increment('hooks.workflow.completed', { workflow: context.workflowName ?? 'unknown' });
  }

  return context;
};

export const monitoringHooks: HookHandler[] = [
  trackAgentMetrics,
  trackToolMetrics,
  trackWorkflowMetrics,
];
