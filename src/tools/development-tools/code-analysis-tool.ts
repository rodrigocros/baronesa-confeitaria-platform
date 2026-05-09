import type { ITool, ToolDefinition, ValidationResult } from '../../types/tools.js';
import type { ToolInput, ToolOutput } from '../../types/common.js';

export class CodeAnalysisTool implements ITool {
  readonly definition: ToolDefinition = {
    name: 'code-analysis',
    category: 'development',
    description: 'Análise estática de código TypeScript',
    async: false,
    inputSchema: {
      code: { type: 'string', description: 'Código a analisar', required: true },
      rules: { type: 'array', description: 'Regras de análise', required: false },
    },
  };

  async execute(input: ToolInput): Promise<ToolOutput> {
    const code = input['code'] as string;
    const issues: string[] = [];
    if (code.includes(': any')) issues.push('Uso de "any" detectado');
    if (code.includes('== ')) issues.push('Use === em vez de ==');
    if (code.includes('var ')) issues.push('Use const/let em vez de var');

    return {
      success: true,
      data: { issuesFound: issues.length, issues, score: Math.max(0, 100 - issues.length * 10) },
    };
  }

  validate(input: ToolInput): ValidationResult {
    return { valid: typeof input['code'] === 'string', errors: typeof input['code'] !== 'string' ? ['code é obrigatório'] : [] };
  }
}
