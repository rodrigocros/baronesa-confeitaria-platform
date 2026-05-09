import type { ITool, ToolDefinition, ValidationResult } from '../../types/tools.js';
import type { ToolInput, ToolOutput } from '../../types/common.js';

export class ElkTool implements ITool {
  readonly definition: ToolDefinition = {
    name: 'elk',
    category: 'monitoring',
    description: 'Busca e análise de logs com Elasticsearch (simulado)',
    async: true,
    inputSchema: {
      index: { type: 'string', description: 'Índice Elasticsearch', required: true },
      query: { type: 'string', description: 'Query DSL ou texto livre', required: true },
    },
  };

  async execute(input: ToolInput): Promise<ToolOutput> {
    return {
      success: true,
      data: {
        index: input['index'],
        hits: 42,
        took: 15,
        results: [`[ERROR] Ingrediente não encontrado: uuid-123`, `[WARN] Estoque baixo: Farinha de Trigo (500g restantes)`],
      },
    };
  }

  validate(input: ToolInput): ValidationResult {
    return { valid: !!input['index'] && !!input['query'], errors: [] };
  }
}
