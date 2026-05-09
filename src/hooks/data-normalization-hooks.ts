import type { HookHandler, HookContext } from '../types/common.js';

/**
 * Hooks de normalização de dados: padronizam entrada antes de processar.
 * Ex: trimmar strings, normalizar unidades, capitalizar nomes de produtos.
 */

const normalizeStringFields: HookHandler = async (context: HookContext) => {
  if (context.event !== 'before-tool-call') return context;
  const data = context.data as Record<string, unknown> | undefined;
  if (!data) return context;

  if (typeof data['name'] === 'string') {
    const trimmed = data['name'].trim();
    data['name'] = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
  }

  if (typeof data['supplier'] === 'string') {
    data['supplier'] = data['supplier'].trim();
  }

  return context;
};

const normalizeNumericPrecision: HookHandler = async (context: HookContext) => {
  if (context.event !== 'before-tool-call') return context;
  const data = context.data as Record<string, unknown> | undefined;
  if (!data) return context;

  if (typeof data['unitCost'] === 'number') {
    data['unitCost'] = Math.round(data['unitCost'] * 10000) / 10000;
  }

  if (typeof data['quantity'] === 'number') {
    data['quantity'] = Math.round(data['quantity'] * 1000) / 1000;
  }

  return context;
};

export const dataNormalizationHooks: HookHandler[] = [
  normalizeStringFields,
  normalizeNumericPrecision,
];
