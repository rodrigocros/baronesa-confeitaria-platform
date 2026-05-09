import type { ITool, ToolDefinition, ValidationResult } from '../../types/tools.js';
import type { ToolInput, ToolOutput } from '../../types/common.js';

export class LintTool implements ITool {
  readonly definition: ToolDefinition = {
    name: 'lint',
    category: 'development',
    description: 'ESLint para TypeScript (simulado)',
    async: false,
    inputSchema: {
      path: { type: 'string', description: 'Caminho a analisar', required: false, default: 'src/**/*.ts' },
    },
  };

  async execute(input: ToolInput): Promise<ToolOutput> {
    return { success: true, data: { path: input['path'] ?? 'src/**/*.ts', errors: 0, warnings: 2, fixable: 2, message: 'Lint passou com 2 warnings menores' } };
  }

  validate(_input: ToolInput): ValidationResult { return { valid: true, errors: [] }; }
}
