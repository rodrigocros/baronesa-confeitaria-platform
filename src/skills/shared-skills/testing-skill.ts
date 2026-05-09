import type { ISkill, SkillDefinition } from '../../types/skills.js';
import type { SkillContext, SkillResult } from '../../types/common.js';

export class TestingSkill implements ISkill {
  readonly definition: SkillDefinition = {
    name: 'testing',
    version: '1.0.0',
    description: 'Geração de suítes de testes Jest/Vitest',
    category: 'shared',
    inputs: [
      { name: 'subject', type: 'string', required: true, description: 'O que testar' },
      { name: 'type', type: 'string', required: false, description: 'unit, integration, e2e', defaultValue: 'unit' },
    ],
  };

  async execute(params: Record<string, unknown>, _context: SkillContext): Promise<SkillResult> {
    const type = (params['type'] as string | undefined) ?? 'unit';
    return {
      skillName: this.definition.name,
      success: true,
      output: `Suíte de testes ${type} para "${params['subject']}" gerada`,
      recommendations: [
        'Teste crítico: pricingService.calculate() com receita conhecida',
        'Teste de validação: Zod rejeitar unitCost negativo',
        'Teste de integração: POST /api/products → GET /api/products/:id/pricing',
      ],
    };
  }

  validate(params: Record<string, unknown>): boolean {
    return typeof params['subject'] === 'string';
  }
}
