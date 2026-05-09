import type { ISkill, SkillDefinition } from '../../types/skills.js';
import type { SkillContext, SkillResult } from '../../types/common.js';

export class GithubActionsSkill implements ISkill {
  readonly definition: SkillDefinition = {
    name: 'github-actions',
    version: '1.0.0',
    description: 'Pipelines CI/CD com GitHub Actions',
    category: 'devops',
    inputs: [{ name: 'pipeline', type: 'string', required: true, description: 'Tipo de pipeline: ci, cd, release' }],
  };

  async execute(params: Record<string, unknown>, _context: SkillContext): Promise<SkillResult> {
    return {
      skillName: this.definition.name,
      success: true,
      output: `Pipeline GitHub Actions "${params['pipeline']}" gerado`,
      recommendations: [
        'CI: on push/PR → lint → typecheck → test → build',
        'CD: on tag → build image → push ECR → deploy (simulado)',
        'Use actions/cache para node_modules',
        'Secrets: ANTHROPIC_API_KEY no GitHub Secrets',
      ],
    };
  }

  validate(params: Record<string, unknown>): boolean {
    return ['ci', 'cd', 'release'].includes(params['pipeline'] as string);
  }
}
