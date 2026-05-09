import type { ISkill, SkillDefinition } from '../../types/skills.js';
import type { SkillContext, SkillResult } from '../../types/common.js';

export class TerraformSkill implements ISkill {
  readonly definition: SkillDefinition = {
    name: 'terraform',
    version: '1.0.0',
    description: 'Infrastructure as Code com Terraform',
    category: 'devops',
    inputs: [{ name: 'resource', type: 'string', required: true, description: 'Recurso cloud a provisionar' }],
  };

  async execute(params: Record<string, unknown>, _context: SkillContext): Promise<SkillResult> {
    return {
      skillName: this.definition.name,
      success: true,
      output: `Módulo Terraform para "${params['resource']}" (apply simulado)`,
      recommendations: ['terraform fmt + validate no CI', 'Remote state em S3 + DynamoDB lock', 'workspaces por environment'],
    };
  }

  validate(params: Record<string, unknown>): boolean {
    return typeof params['resource'] === 'string';
  }
}
