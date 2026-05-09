import type { ISkill, SkillDefinition } from '../../types/skills.js';
import type { SkillContext, SkillResult } from '../../types/common.js';

export class DockerSkill implements ISkill {
  readonly definition: SkillDefinition = {
    name: 'docker',
    version: '1.0.0',
    description: 'Containerização com Docker e Docker Compose',
    category: 'devops',
    inputs: [{ name: 'service', type: 'string', required: true, description: 'Serviço a containerizar' }],
  };

  async execute(params: Record<string, unknown>, _context: SkillContext): Promise<SkillResult> {
    return {
      skillName: this.definition.name,
      success: true,
      output: `Dockerfile multi-stage para "${params['service']}"`,
      recommendations: [
        'Multi-stage: builder (node:20) → runner (node:20-alpine)',
        'COPY package*.json antes do código para cache de layers',
        '.dockerignore: node_modules, dist, .env',
        'NODE_ENV=production no container de produção',
      ],
    };
  }

  validate(params: Record<string, unknown>): boolean {
    return typeof params['service'] === 'string';
  }
}
