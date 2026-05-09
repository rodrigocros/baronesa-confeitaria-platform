import type { ITool, ToolDefinition, ValidationResult } from '../../types/tools.js';
import type { ToolInput, ToolOutput } from '../../types/common.js';

export class AzureDevOpsMcpTool implements ITool {
  readonly definition: ToolDefinition = {
    name: 'azure-devops-mcp',
    category: 'mcp',
    description: 'Integração com Azure DevOps Pipelines e Boards',
    async: true,
    inputSchema: {
      action: { type: 'string', description: 'trigger-pipeline, create-work-item', required: true },
      organization: { type: 'string', description: 'Organização Azure DevOps', required: true },
    },
  };

  async execute(input: ToolInput): Promise<ToolOutput> {
    return { success: true, data: { action: input['action'], result: 'success' }, metadata: { simulated: true } };
  }

  validate(input: ToolInput): ValidationResult {
    const errors: string[] = [];
    if (!input['action']) errors.push('action é obrigatório');
    return { valid: errors.length === 0, errors };
  }
}
