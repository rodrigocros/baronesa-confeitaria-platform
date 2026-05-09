import type { ITool, ToolDefinition, ValidationResult } from '../../types/tools.js';
import type { ToolInput, ToolOutput } from '../../types/common.js';

export class RollbackTool implements ITool {
  readonly definition: ToolDefinition = {
    name: 'rollback',
    category: 'deployment',
    description: 'Rollback para versão anterior (simulado)',
    async: true,
    timeout: 120000,
    inputSchema: {
      deploymentId: { type: 'string', description: 'ID do deployment anterior', required: true },
      reason: { type: 'string', description: 'Motivo do rollback', required: true },
    },
  };

  async execute(input: ToolInput): Promise<ToolOutput> {
    return {
      success: true,
      data: {
        rolledBackTo: input['deploymentId'],
        reason: input['reason'],
        duration: '45s',
        podsReady: '3/3',
        message: `Rollback para ${input['deploymentId']} concluído com sucesso`,
      },
    };
  }

  validate(input: ToolInput): ValidationResult {
    const errors: string[] = [];
    if (!input['deploymentId']) errors.push('deploymentId é obrigatório');
    if (!input['reason']) errors.push('reason é obrigatório');
    return { valid: errors.length === 0, errors };
  }
}
