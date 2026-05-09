import type { ITool, ToolDefinition, ValidationResult } from '../../types/tools.js';
import type { ToolInput, ToolOutput } from '../../types/common.js';
import { metrics } from '../../utils/metrics.js';

export class PrometheusTool implements ITool {
  readonly definition: ToolDefinition = {
    name: 'prometheus',
    category: 'monitoring',
    description: 'Coleta e consulta de métricas Prometheus',
    async: true,
    inputSchema: {
      query: { type: 'string', description: 'PromQL query', required: true },
    },
  };

  async execute(input: ToolInput): Promise<ToolOutput> {
    const query = input['query'] as string;
    const internalMetric = metrics.getCounter('agent.calls');

    return {
      success: true,
      data: {
        query,
        result: [{ metric: { job: 'baronesa-api' }, value: [Date.now() / 1000, String(internalMetric)] }],
        internalMetrics: { agentCalls: internalMetric },
      },
    };
  }

  validate(input: ToolInput): ValidationResult {
    return { valid: typeof input['query'] === 'string', errors: [] };
  }
}
