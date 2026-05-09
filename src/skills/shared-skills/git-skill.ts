import type { ISkill, SkillDefinition } from '../../types/skills.js';
import type { SkillContext, SkillResult } from '../../types/common.js';

export class GitSkill implements ISkill {
  readonly definition: SkillDefinition = {
    name: 'git',
    version: '1.0.0',
    description: 'Boas práticas de Git e branching strategy',
    category: 'shared',
    inputs: [{ name: 'operation', type: 'string', required: true, description: 'Operação: commit, branch, pr, release' }],
  };

  async execute(params: Record<string, unknown>, _context: SkillContext): Promise<SkillResult> {
    return {
      skillName: this.definition.name,
      success: true,
      output: `Git ${params['operation']} configurado`,
      recommendations: [
        'Conventional Commits: feat(produtos): adicionar cálculo de margem',
        'Branch: feature/adicionar-exportacao-pdf',
        'PRs pequenos e focados em uma mudança',
        'main sempre deployável',
      ],
    };
  }

  validate(params: Record<string, unknown>): boolean {
    return typeof params['operation'] === 'string';
  }
}
