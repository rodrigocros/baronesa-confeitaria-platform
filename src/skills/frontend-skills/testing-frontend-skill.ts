import type { ISkill, SkillDefinition } from '../../types/skills.js';
import type { SkillContext, SkillResult } from '../../types/common.js';

export class TestingFrontendSkill implements ISkill {
  readonly definition: SkillDefinition = {
    name: 'testing-frontend',
    version: '1.0.0',
    description: 'Testes de componentes React com Testing Library',
    category: 'frontend',
    inputs: [{ name: 'component', type: 'string', required: true, description: 'Componente a testar' }],
  };

  async execute(params: Record<string, unknown>, _context: SkillContext): Promise<SkillResult> {
    return {
      skillName: this.definition.name,
      success: true,
      output: `Testes para componente "${params['component']}"`,
      recommendations: [
        'Vitest + React Testing Library para testes de componente',
        'Teste o formulário de produto: preencher receita → verificar preço calculado',
        'Mock da API com msw (Mock Service Worker)',
        'Playwright para testes E2E do fluxo de cadastro',
      ],
    };
  }

  validate(params: Record<string, unknown>): boolean {
    return typeof params['component'] === 'string';
  }
}
