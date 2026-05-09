import type { ITool, ToolDefinition, ValidationResult } from '../../types/tools.js';
import type { ToolInput, ToolOutput } from '../../types/common.js';

export class AwsCliTool implements ITool {
  readonly definition: ToolDefinition = {
    name: 'aws-cli',
    category: 'cloud',
    description: 'Comandos AWS CLI (simulados)',
    async: true,
    inputSchema: {
      service: { type: 'string', description: 'Serviço AWS (ecs, rds, s3)', required: true },
      command: { type: 'string', description: 'Comando a executar', required: true },
    },
  };

  async execute(input: ToolInput): Promise<ToolOutput> {
    return { success: true, data: { service: input['service'], command: input['command'], output: `aws ${input['service']} ${input['command']} executado (simulado)`, exitCode: 0 } };
  }

  validate(input: ToolInput): ValidationResult {
    return { valid: !!input['service'] && !!input['command'], errors: [] };
  }
}
