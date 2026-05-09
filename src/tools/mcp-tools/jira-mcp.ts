import type { ITool, ToolDefinition, ValidationResult } from '../../types/tools.js';
import type { ToolInput, ToolOutput } from '../../types/common.js';

export class JiraMcpTool implements ITool {
  readonly definition: ToolDefinition = {
    name: 'jira-mcp',
    category: 'mcp',
    description: 'Gerenciamento de tickets Jira',
    async: true,
    inputSchema: {
      action: { type: 'string', description: 'create-ticket, update-status, get-sprint', required: true },
      project: { type: 'string', description: 'Chave do projeto Jira', required: true },
    },
  };

  async execute(input: ToolInput): Promise<ToolOutput> {
    return { success: true, data: { key: `BC-${Math.floor(Math.random() * 100)}`, action: input['action'], status: 'done' }, metadata: { simulated: true } };
  }

  validate(input: ToolInput): ValidationResult {
    const errors: string[] = [];
    if (!input['action']) errors.push('action é obrigatório');
    return { valid: errors.length === 0, errors };
  }
}
