import type { ISkill, SkillDefinition } from '../../types/skills.js';
import type { SkillContext, SkillResult } from '../../types/common.js';

export class CodeReviewSkill implements ISkill {
  readonly definition: SkillDefinition = {
    name: 'code-review',
    version: '1.0.0',
    description: 'Revisão de código TypeScript com checklist padronizado',
    category: 'shared',
    inputs: [
      { name: 'code', type: 'string', required: true, description: 'Código a revisar' },
      { name: 'context', type: 'string', required: false, description: 'Contexto da revisão' },
    ],
  };

  async execute(params: Record<string, unknown>, _context: SkillContext): Promise<SkillResult> {
    const code = params['code'] as string;
    const issues: string[] = [];

    if (code.includes('any')) issues.push('⚠️  Evite usar "any" - use tipos específicos');
    if (code.includes('console.log')) issues.push('⚠️  Substitua console.log pelo logger utilitário');
    if (!code.includes('try') && code.includes('async')) issues.push('⚠️  Funções async sem try/catch');

    return {
      skillName: this.definition.name,
      success: true,
      output: issues.length === 0 ? '✅ Código aprovado na revisão básica' : `Encontrados ${issues.length} pontos:\n${issues.join('\n')}`,
      recommendations: issues,
    };
  }

  validate(params: Record<string, unknown>): boolean {
    return typeof params['code'] === 'string' && params['code'].length > 0;
  }
}
