import * as dotenv from 'dotenv';
import { ConfigurationError } from '../types/errors.js';

dotenv.config();

export interface PlatformConfig {
  nodeEnv: string;
  port: number;
  anthropicApiKey: string;
  claudeModelPrimary: string;
  claudeModelFast: string;
  platformName: string;
  logLevel: string;
  metricsEnabled: boolean;
}

function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new ConfigurationError(`Variável de ambiente obrigatória não definida: ${key}`);
  }
  return value;
}

function getEnv(key: string, defaultValue: string): string {
  return process.env[key] ?? defaultValue;
}

export function loadConfig(): PlatformConfig {
  return {
    nodeEnv: getEnv('NODE_ENV', 'development'),
    port: parseInt(getEnv('PORT', '3001'), 10),
    anthropicApiKey: getEnv('ANTHROPIC_API_KEY', ''),
    claudeModelPrimary: getEnv('CLAUDE_MODEL_PRIMARY', 'claude-sonnet-4-6'),
    claudeModelFast: getEnv('CLAUDE_MODEL_FAST', 'claude-haiku-4-5-20251001'),
    platformName: getEnv('PLATFORM_NAME', 'baronesa-confeitaria-platform'),
    logLevel: getEnv('LOG_LEVEL', 'info'),
    metricsEnabled: getEnv('METRICS_ENABLED', 'true') === 'true',
  };
}

export const config = loadConfig();
