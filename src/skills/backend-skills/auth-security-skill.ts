import type { ISkill, SkillDefinition } from '../../types/skills.js';
import type { SkillContext, SkillResult } from '../../types/common.js';

export class AuthSecuritySkill implements ISkill {
  readonly definition: SkillDefinition = {
    name: 'auth-security',
    version: '1.0.0',
    description: 'Implementação de autenticação e segurança em APIs',
    category: 'backend',
    inputs: [
      { name: 'authType', type: 'string', required: true, description: 'Tipo: jwt, api-key, basic' },
    ],
  };

  async execute(params: Record<string, unknown>, context: SkillContext): Promise<SkillResult> {
    const authType = params['authType'] as string;
    return {
      skillName: this.definition.name,
      success: true,
      output: `Segurança ${authType} configurada para ${context.projectName}`,
      recommendations: [
        'JWT com expiração curta (15min) + refresh token',
        'Rate limiting: 100 req/min por IP',
        'Helmet.js para headers de segurança',
        'Validar todos os inputs com Zod antes de processar',
      ],
    };
  }

  validate(params: Record<string, unknown>): boolean {
    return ['jwt', 'api-key', 'basic'].includes(params['authType'] as string);
  }
}
