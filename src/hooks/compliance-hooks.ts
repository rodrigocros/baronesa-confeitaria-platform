import type { HookHandler, HookContext } from '../types/common.js';
import { logger } from '../utils/logger.js';

/**
 * Hooks de compliance: garantem que o sistema opera dentro das regras do negócio.
 * Ex: preço de venda nunca pode ser menor que o custo, markup mínimo aplicado.
 */

const validatePricingCompliance: HookHandler = async (context: HookContext) => {
  if (context.event !== 'before-tool-call') return context;
  const data = context.data as Record<string, unknown> | undefined;
  if (!data) return context;

  if (typeof data['markupPercentage'] === 'number' && data['markupPercentage'] < 0) {
    logger.warn('[ComplianceHook] Markup negativo detectado e corrigido para 0');
    data['markupPercentage'] = 0;
  }

  if (typeof data['unitCost'] === 'number' && data['unitCost'] < 0) {
    throw new Error('ComplianceError: Custo unitário não pode ser negativo');
  }

  return context;
};

const logBusinessOperation: HookHandler = async (context: HookContext) => {
  if (context.event === 'after-tool-call') {
    logger.info('[ComplianceHook] Operação de negócio registrada', {
      tool: context.toolName,
      event: context.event,
    });
  }
  return context;
};

export const complianceHooks: HookHandler[] = [
  validatePricingCompliance,
  logBusinessOperation,
];
