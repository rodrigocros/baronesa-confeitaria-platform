import type { ITool, ToolDefinition, ValidationResult } from '../../types/tools.js';
import type { ToolInput, ToolOutput } from '../../types/common.js';

export class SlackMcpTool implements ITool {
  readonly definition: ToolDefinition = {
    name: 'slack-mcp',
    category: 'mcp',
    description: 'Envio de notificações via Slack',
    async: true,
    inputSchema: {
      channel: { type: 'string', description: 'Canal Slack (#deploy, #alerts)', required: true },
      message: { type: 'string', description: 'Mensagem a enviar', required: true },
    },
  };

  async execute(input: ToolInput): Promise<ToolOutput> {
    return { success: true, data: { sent: true, channel: input['channel'], ts: Date.now().toString() }, metadata: { simulated: true } };
  }

  validate(input: ToolInput): ValidationResult {
    const errors: string[] = [];
    if (!input['channel']) errors.push('channel é obrigatório');
    if (!input['message']) errors.push('message é obrigatório');
    return { valid: errors.length === 0, errors };
  }
}
