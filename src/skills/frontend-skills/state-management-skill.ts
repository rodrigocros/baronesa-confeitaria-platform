import type { ISkill, SkillDefinition } from '../../types/skills.js';
import type { SkillContext, SkillResult } from '../../types/common.js';

export class StateManagementSkill implements ISkill {
  readonly definition: SkillDefinition = {
    name: 'state-management',
    version: '1.0.0',
    description: 'Gerenciamento de estado em aplicações React',
    category: 'frontend',
    inputs: [
      { name: 'complexity', type: 'string', required: true, description: 'Complexidade: simple, medium, complex' },
    ],
  };

  async execute(params: Record<string, unknown>, _context: SkillContext): Promise<SkillResult> {
    const complexity = params['complexity'] as string;
    const solutions: Record<string, string> = {
      simple: 'useState + props drilling (adequado para Baronesa Confeitaria)',
      medium: 'useContext + useReducer para estado compartilhado (ingredientes globais)',
      complex: 'Zustand ou Jotai para estado complexo com múltiplos slices',
    };

    return {
      skillName: this.definition.name,
      success: true,
      output: solutions[complexity] ?? solutions['simple']!,
      recommendations: [
        'A confeitaria usa estado simples: useState por página é suficiente',
        'Context apenas para: user settings, theme, lista global de ingredientes',
        'Não use Redux para projetos pequenos/médios',
        'React Query para cache de dados da API',
      ],
    };
  }

  validate(params: Record<string, unknown>): boolean {
    return ['simple', 'medium', 'complex'].includes(params['complexity'] as string);
  }
}
