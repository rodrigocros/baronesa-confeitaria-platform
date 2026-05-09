import type { ISkill, SkillDefinition } from '../../types/skills.js';
import type { SkillContext, SkillResult } from '../../types/common.js';

export class CdnSkill implements ISkill {
  readonly definition: SkillDefinition = {
    name: 'cdn',
    version: '1.0.0',
    description: 'Configuração de CDN para assets estáticos',
    category: 'cloud',
    inputs: [{ name: 'provider', type: 'string', required: true, description: 'CloudFront, CloudFlare, Fastly' }],
  };

  async execute(params: Record<string, unknown>, _context: SkillContext): Promise<SkillResult> {
    return {
      skillName: this.definition.name,
      success: true,
      output: `CDN ${params['provider']} configurado (simulado)`,
      recommendations: ['Cache de assets do Vite build (JS/CSS) com max-age longo', 'HTML sem cache para SPA', 'Invalidação automática no deploy'],
    };
  }

  validate(params: Record<string, unknown>): boolean {
    return typeof params['provider'] === 'string';
  }
}
