import type { ISkill, SkillDefinition } from '../../types/skills.js';
import type { SkillContext, SkillResult } from '../../types/common.js';

export class DatabaseDesignSkill implements ISkill {
  readonly definition: SkillDefinition = {
    name: 'database-design',
    version: '1.0.0',
    description: 'Design de modelos de dados e estruturas de armazenamento',
    category: 'backend',
    inputs: [
      { name: 'entity', type: 'string', required: true, description: 'Entidade a modelar' },
      { name: 'storageType', type: 'string', required: false, description: 'Tipo de storage', defaultValue: 'memory' },
    ],
  };

  async execute(params: Record<string, unknown>, context: SkillContext): Promise<SkillResult> {
    const entity = params['entity'] as string;
    const storageType = (params['storageType'] as string | undefined) ?? 'memory';

    return {
      skillName: this.definition.name,
      success: true,
      output: `Modelo de dados para ${entity} (${storageType}) - ${context.projectName}`,
      recommendations: [
        storageType === 'memory'
          ? 'Use Map<string, Entity> com UUID como chave para O(1) lookup'
          : 'Crie índices em campos de busca frequente',
        'Sempre inclua createdAt e updatedAt',
        'Use soft delete (active: boolean) para manter histórico',
        'Valide referências (categoryId, ingredientId) antes de salvar',
      ],
    };
  }

  validate(params: Record<string, unknown>): boolean {
    return typeof params['entity'] === 'string';
  }
}
