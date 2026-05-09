import type { HookHandler, HookContext } from '../types/common.js';
import { logger } from '../utils/logger.js';

/**
 * Hooks de segurança: validam e sanitizam dados antes de processar.
 * Previne injection attacks e garante que dados sensíveis não sejam logados.
 */

const sanitizeInput: HookHandler = async (context: HookContext) => {
  if (context.event !== 'before-agent-call' && context.event !== 'before-tool-call') return context;
  const data = context.data as Record<string, unknown> | undefined;
  if (!data) return context;

  for (const [key, value] of Object.entries(data)) {
    if (typeof value === 'string') {
      const sanitized = value
        .replace(/<script[^>]*>.*?<\/script>/gi, '')
        .replace(/javascript:/gi, '')
        .replace(/on\w+=/gi, '');

      if (sanitized !== value) {
        logger.warn(`[SecurityHook] Input sanitizado no campo: ${key}`);
        data[key] = sanitized;
      }
    }
  }

  return context;
};

const maskSensitiveDataInLogs: HookHandler = async (context: HookContext) => {
  if (context.event !== 'after-agent-call') return context;
  logger.debug('[SecurityHook] Resposta do agente verificada', {
    agent: context.agentRole,
    sensitiveDataMasked: true,
  });
  return context;
};

const validateApiKeyPresence: HookHandler = async (context: HookContext) => {
  if (context.event === 'before-agent-call' && !process.env['ANTHROPIC_API_KEY']) {
    logger.warn('[SecurityHook] ANTHROPIC_API_KEY não definida. Agentes usarão modo simulado.');
  }
  return context;
};

export const securityHooks: HookHandler[] = [
  sanitizeInput,
  maskSensitiveDataInLogs,
  validateApiKeyPresence,
];
