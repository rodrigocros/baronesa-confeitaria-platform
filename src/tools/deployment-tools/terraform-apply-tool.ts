import type { ITool, ToolDefinition, ValidationResult } from '../../types/tools.js';
import type { ToolInput, ToolOutput } from '../../types/common.js';

export class TerraformApplyTool implements ITool {
  readonly definition: ToolDefinition = {
    name: 'terraform-apply',
    category: 'deployment',
    description: 'Aplica infraestrutura Terraform (simulado)',
    async: true,
    timeout: 300000,
    inputSchema: {
      workspace: { type: 'string', description: 'Workspace Terraform (dev/staging/prod)', required: true },
      autoApprove: { type: 'boolean', description: 'Auto aprovar plan', required: false },
    },
  };

  async execute(input: ToolInput): Promise<ToolOutput> {
    return {
      success: true,
      data: {
        workspace: input['workspace'],
        resourcesCreated: 5,
        resourcesModified: 2,
        resourcesDestroyed: 0,
        plan: 'Sem mudanças destrutivas',
        applied: true,
        outputs: { api_url: 'https://api.baronesa-confeitaria.com.br', db_endpoint: 'rds.simulated.amazonaws.com' },
      },
    };
  }

  validate(input: ToolInput): ValidationResult {
    return { valid: typeof input['workspace'] === 'string', errors: [] };
  }
}
