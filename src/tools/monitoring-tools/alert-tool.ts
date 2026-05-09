import type { ITool, ToolDefinition, ValidationResult } from '../../types/tools.js';
import type { ToolInput, ToolOutput } from '../../types/common.js';

export class AlertTool implements ITool {
  readonly definition: ToolDefinition = {
    name: 'alert',
    category: 'monitoring',
    description: 'Criação e gestão de alertas de monitoramento',
    async: true,
    inputSchema: {
      type: { type: 'string', description: 'low-stock, high-error-rate, deployment-failed', required: true },
      severity: { type: 'string', description: 'info, warning, critical', required: true },
      message: { type: 'string', description: 'Mensagem do alerta', required: true },
    },
  };

  async execute(input: ToolInput): Promise<ToolOutput> {
    return {
      success: true,
      data: {
        alertId: `alert-${Date.now()}`,
        type: input['type'],
        severity: input['severity'],
        message: input['message'],
        notified: ['#alerts-baronesa', 'admin@baronesa.com.br'],
        timestamp: new Date().toISOString(),
      },
    };
  }

  validate(input: ToolInput): ValidationResult {
    const errors: string[] = [];
    if (!input['type']) errors.push('type é obrigatório');
    if (!input['message']) errors.push('message é obrigatório');
    return { valid: errors.length === 0, errors };
  }
}
