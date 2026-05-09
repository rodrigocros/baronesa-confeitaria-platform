import type { ITool, ToolDefinition, ValidationResult } from '../../types/tools.js';
import type { ToolInput, ToolOutput } from '../../types/common.js';

export class GitlabMcpTool implements ITool {
  readonly definition: ToolDefinition = {
    name: 'gitlab-mcp',
    category: 'mcp',
    description: 'Interação com GitLab API',
    async: true,
    inputSchema: {
      action: { type: 'string', description: 'create-mr, trigger-pipeline', required: true },
      project: { type: 'string', description: 'namespace/project', required: true },
    },
  };

  async execute(input: ToolInput): Promise<ToolOutput> {
    return { success: true, data: { message: `GitLab ${input['action']} executado (simulado)` }, metadata: { simulated: true } };
  }

  validate(input: ToolInput): ValidationResult {
    const errors: string[] = [];
    if (!input['action']) errors.push('action é obrigatório');
    if (!input['project']) errors.push('project é obrigatório');
    return { valid: errors.length === 0, errors };
  }
}
