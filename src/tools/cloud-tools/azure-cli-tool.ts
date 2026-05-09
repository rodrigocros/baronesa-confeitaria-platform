import type { ITool, ToolDefinition, ValidationResult } from '../../types/tools.js';
import type { ToolInput, ToolOutput } from '../../types/common.js';

export class AzureCliTool implements ITool {
  readonly definition: ToolDefinition = {
    name: 'azure-cli',
    category: 'cloud',
    description: 'Comandos az CLI do Azure (simulados)',
    async: true,
    inputSchema: {
      command: { type: 'string', description: 'Comando az', required: true },
    },
  };

  async execute(input: ToolInput): Promise<ToolOutput> {
    return { success: true, data: { command: input['command'], output: `az ${input['command']} executado (simulado)`, exitCode: 0 } };
  }

  validate(input: ToolInput): ValidationResult {
    return { valid: !!input['command'], errors: [] };
  }
}
