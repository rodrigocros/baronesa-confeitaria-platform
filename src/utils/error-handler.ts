import { PlatformError } from '../types/errors.js';
import { logger } from './logger.js';

export interface ErrorResponse {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

export function handleError(error: unknown): ErrorResponse {
  if (error instanceof PlatformError) {
    logger.error(`[${error.code}] ${error.message}`, error.details);
    return {
      code: error.code,
      message: error.message,
      details: error.details,
    };
  }

  if (error instanceof Error) {
    logger.error(`Erro inesperado: ${error.message}`, { stack: error.stack });
    return {
      code: 'INTERNAL_ERROR',
      message: error.message,
    };
  }

  logger.error('Erro desconhecido', { error });
  return {
    code: 'UNKNOWN_ERROR',
    message: 'Ocorreu um erro desconhecido',
  };
}

export function withRetry<T>(
  fn: () => Promise<T>,
  maxAttempts: number = 3,
  backoffMs: number = 1000
): Promise<T> {
  return fn().catch(async (err) => {
    if (maxAttempts <= 1) throw err;
    logger.warn(`Tentativa falhou, retrying em ${backoffMs}ms...`, { error: String(err) });
    await new Promise((resolve) => setTimeout(resolve, backoffMs));
    return withRetry(fn, maxAttempts - 1, backoffMs * 2);
  });
}
