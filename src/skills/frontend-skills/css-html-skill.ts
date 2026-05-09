import type { ISkill, SkillDefinition } from '../../types/skills.js';
import type { SkillContext, SkillResult } from '../../types/common.js';

export class CssHtmlSkill implements ISkill {
  readonly definition: SkillDefinition = {
    name: 'css-html',
    version: '1.0.0',
    description: 'Estilização com CSS moderno e HTML semântico',
    category: 'frontend',
    inputs: [{ name: 'element', type: 'string', required: true, description: 'Elemento a estilizar' }],
  };

  async execute(params: Record<string, unknown>, context: SkillContext): Promise<SkillResult> {
    return {
      skillName: this.definition.name,
      success: true,
      output: `Estilização CSS para "${params['element']}" - ${context.projectName}`,
      recommendations: [
        'CSS Custom Properties para a paleta da Baronesa (bege, marrom, rosa)',
        'CSS Grid para layouts de tabelas de ingredientes',
        'Flexbox para formulários e cards de produtos',
        'CSS Modules para evitar conflitos de classe',
      ],
    };
  }

  validate(params: Record<string, unknown>): boolean {
    return typeof params['element'] === 'string';
  }
}
