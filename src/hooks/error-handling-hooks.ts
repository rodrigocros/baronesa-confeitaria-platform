import type { HookHandler, HookContext } from '../types/common.js';
import { logger } from '../utils/logger.js';
import { metrics } from '../utils/metrics.js';

/**
 * Hooks de tratamento de erros: centralizam a captura e resposta a erros.
 * Garantem que erros de agentes sejam logados e métricas atualizadas.
 */

const handleAgentError: HookHandler = async (context: HookContext) => {
  if (context.event !== 'on-error') return context;

  const error = context.data as Error | undefined;
  logger.error('[ErrorHook] Erro capturado no pipeline', {
    agent: context.agentRole,
    tool: context.toolName,
    workflow: context.workflowName,
    error: error?.message ?? 'Erro desconhecido',
  });

  metrics.increment('hooks.errors', {
    agent: context.agentRole ?? 'unknown',
    type: error?.constructor?.name ?? 'Error',
  });

  return context;
};

const retryOnRateLimit: HookHandler = async (context: HookContext) => {
  if (context.event !== 'on-error') return context;

  const error = context.data as Error | undefined;
  if (error?.message?.includes('rate_limit') || error?.message?.includes('429')) {
    logger.warn('[ErrorHook] Rate limit detectado. Aguardando 60s antes de retry...');
    await new Promise((resolve) => setTimeout(resolve, 60000));
  }

  return context;
};

export const errorHandlingHooks: HookHandler[] = [
  handleAgentError,
  retryOnRateLimit,
];
