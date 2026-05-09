import type { ITool, ToolDefinition, ValidationResult } from '../../types/tools.js';
import type { ToolInput, ToolOutput } from '../../types/common.js';

export class DockerBuildTool implements ITool {
  readonly definition: ToolDefinition = {
    name: 'docker-build',
    category: 'deployment',
    description: 'Build e push de imagens Docker (simulado)',
    async: true,
    timeout: 120000,
    inputSchema: {
      image: { type: 'string', description: 'Nome da imagem', required: true },
      tag: { type: 'string', description: 'Tag da imagem', required: false, default: 'latest' },
    },
  };

  async execute(input: ToolInput): Promise<ToolOutput> {
    const image = input['image'] as string;
    const tag = (input['tag'] as string | undefined) ?? 'latest';
    return {
      success: true,
      data: {
        image: `${image}:${tag}`,
        size: '124MB',
        layers: 8,
        pushed: true,
        registry: 'ghcr.io/baronesa-confeitaria',
        digest: `sha256:${Math.random().toString(36).substring(2, 15)}`,
      },
    };
  }

  validate(input: ToolInput): ValidationResult {
    return { valid: typeof input['image'] === 'string', errors: typeof input['image'] !== 'string' ? ['image é obrigatório'] : [] };
  }
}
