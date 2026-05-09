import type { ISkill, SkillDefinition } from '../../types/skills.js';
import type { SkillContext, SkillResult } from '../../types/common.js';

export class DocumentationSkill implements ISkill {
  readonly definition: SkillDefinition = {
    name: 'documentation',
    version: '1.0.0',
    description: 'Geração de documentação técnica e de usuário',
    category: 'shared',
    inputs: [{ name: 'type', type: 'string', required: true, description: 'api, user-guide, architecture' }],
  };

  async execute(params: Record<string, unknown>, context: SkillContext): Promise<SkillResult> {
    return {
      skillName: this.definition.name,
      success: true,
      output: `Documentação "${params['type']}" gerada para ${context.projectName}`,
      recommendations: [
        'OpenAPI 3.0 para documentação de API (auto-gerada)',
        'README.md: setup em 5 passos',
        'Glossário: markup ≠ margem (explicação para confeiteiros)',
      ],
    };
  }

  validate(params: Record<string, unknown>): boolean {
    return ['api', 'user-guide', 'architecture'].includes(params['type'] as string);
  }
}
