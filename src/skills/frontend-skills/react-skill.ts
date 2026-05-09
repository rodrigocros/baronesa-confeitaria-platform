import type { ISkill, SkillDefinition } from '../../types/skills.js';
import type { SkillContext, SkillResult } from '../../types/common.js';

export class ReactSkill implements ISkill {
  readonly definition: SkillDefinition = {
    name: 'react',
    version: '1.0.0',
    description: 'Desenvolvimento de componentes React 18 com TypeScript',
    category: 'frontend',
    inputs: [
      { name: 'component', type: 'string', required: true, description: 'Nome do componente' },
      { name: 'type', type: 'string', required: false, description: 'Tipo: page, component, hook', defaultValue: 'component' },
    ],
  };

  async execute(params: Record<string, unknown>, context: SkillContext): Promise<SkillResult> {
    const component = params['component'] as string;
    const type = (params['type'] as string | undefined) ?? 'component';

    return {
      skillName: this.definition.name,
      success: true,
      output: `Componente React "${component}" (${type}) para ${context.projectName}`,
      recommendations: [
        'Use React.FC<Props> com interface Props tipada',
        'Prefira useState + useEffect para estado simples',
        'useMemo para cálculos de preço (evitar recalcular no render)',
        'Separe lógica de dados em custom hooks (useIngredients, useProducts)',
      ],
    };
  }

  validate(params: Record<string, unknown>): boolean {
    return typeof params['component'] === 'string' && params['component'].length > 0;
  }
}
