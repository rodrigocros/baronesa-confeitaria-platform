import type { ITool, ToolDefinition, ValidationResult } from '../../types/tools.js';
import type { ToolInput, ToolOutput } from '../../types/common.js';

export class GithubMcpTool implements ITool {
  readonly definition: ToolDefinition = {
    name: 'github-mcp',
    category: 'mcp',
    description: 'Interação com GitHub API (issues, PRs, repos)',
    async: true,
    timeout: 30000,
    inputSchema: {
      action: { type: 'string', description: 'create-issue, create-pr, get-repo', required: true },
      repo: { type: 'string', description: 'owner/repo', required: true },
      data: { type: 'object', description: 'Dados da ação', required: false },
    },
  };

  async execute(input: ToolInput): Promise<ToolOutput> {
    const action = input['action'] as string;
    const repo = input['repo'] as string;
    return {
      success: true,
      data: { message: `GitHub ${action} em ${repo} executado (simulado)`, id: Math.floor(Math.random() * 1000) },
      metadata: { provider: 'github', simulated: true },
    };
  }

  validate(input: ToolInput): ValidationResult {
    const errors: string[] = [];
    if (!input['action']) errors.push('action é obrigatório');
    if (!input['repo']) errors.push('repo é obrigatório');
    return { valid: errors.length === 0, errors };
  }
}
