import type { ITool, ToolDefinition, ValidationResult } from '../../types/tools.js';
import type { ToolInput, ToolOutput } from '../../types/common.js';

export class GcpCliTool implements ITool {
  readonly definition: ToolDefinition = {
    name: 'gcp-cli',
    category: 'cloud',
    description: 'Comandos gcloud CLI (simulados)',
    async: true,
    inputSchema: {
      command: { type: 'string', description: 'Comando gcloud', required: true },
    },
  };

  async execute(input: ToolInput): Promise<ToolOutput> {
    return { success: true, data: { command: input['command'], output: `gcloud ${input['command']} executado (simulado)`, exitCode: 0 } };
  }

  validate(input: ToolInput): ValidationResult {
    return { valid: !!input['command'], errors: [] };
  }
}
