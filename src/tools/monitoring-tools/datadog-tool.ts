import type { ITool, ToolDefinition, ValidationResult } from '../../types/tools.js';
import type { ToolInput, ToolOutput } from '../../types/common.js';

export class DatadogTool implements ITool {
  readonly definition: ToolDefinition = {
    name: 'datadog',
    category: 'monitoring',
    description: 'APM e monitoramento Datadog (simulado)',
    async: true,
    inputSchema: {
      action: { type: 'string', description: 'get-metrics, create-monitor, get-traces', required: true },
    },
  };

  async execute(input: ToolInput): Promise<ToolOutput> {
    return {
      success: true,
      data: { action: input['action'], service: 'baronesa-confeitaria-api', metrics: { p95: 85, errorRate: 0.02, apdex: 0.98 } },
    };
  }

  validate(input: ToolInput): ValidationResult {
    return { valid: !!input['action'], errors: [] };
  }
}
