import type { ISkill, SkillDefinition } from '../../types/skills.js';
import type { SkillContext, SkillResult } from '../../types/common.js';

export class NodejsSkill implements ISkill {
  readonly definition: SkillDefinition = {
    name: 'nodejs',
    version: '1.0.0',
    description: 'Habilidade de desenvolvimento Node.js com Express e TypeScript',
    category: 'backend',
    inputs: [
      { name: 'feature', type: 'string', required: true, description: 'Feature a implementar' },
      { name: 'framework', type: 'string', required: false, description: 'Framework (express/fastify)', defaultValue: 'express' },
    ],
  };

  async execute(params: Record<string, unknown>, context: SkillContext): Promise<SkillResult> {
    const feature = params['feature'] as string;
    const framework = (params['framework'] as string | undefined) ?? 'express';

    return {
      skillName: this.definition.name,
      success: true,
      output: `Implementação Node.js (${framework}) para "${feature}" no projeto ${context.projectName}`,
      recommendations: [
        'Use ts-node-dev para hot reload em desenvolvimento',
        'Configure strict: true no tsconfig.json',
        'Use express-async-errors para tratamento de erros assíncronos',
        'Implemente graceful shutdown para não perder dados in-memory',
      ],
    };
  }

  validate(params: Record<string, unknown>): boolean {
    return typeof params['feature'] === 'string' && params['feature'].length > 0;
  }
}
