import type { ITool, ToolDefinition, ValidationResult } from '../../types/tools.js';
import type { ToolInput, ToolOutput } from '../../types/common.js';

export class GrafanaTool implements ITool {
  readonly definition: ToolDefinition = {
    name: 'grafana',
    category: 'monitoring',
    description: 'Gestão de dashboards Grafana (simulado)',
    async: true,
    inputSchema: {
      action: { type: 'string', description: 'create-dashboard, get-dashboard, create-alert', required: true },
      name: { type: 'string', description: 'Nome do dashboard/alerta', required: true },
    },
  };

  async execute(input: ToolInput): Promise<ToolOutput> {
    return {
      success: true,
      data: {
        action: input['action'],
        name: input['name'],
        url: `http://localhost:3002/d/baronesa-${Date.now()}/${input['name']}`,
        panels: ['API Latency', 'Error Rate', 'Agent Calls', 'Ingredientes Estoque Baixo'],
      },
    };
  }

  validate(input: ToolInput): ValidationResult {
    return { valid: !!input['action'] && !!input['name'], errors: [] };
  }
}
