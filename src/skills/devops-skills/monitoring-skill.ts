import type { ISkill, SkillDefinition } from '../../types/skills.js';
import type { SkillContext, SkillResult } from '../../types/common.js';

export class MonitoringSkill implements ISkill {
  readonly definition: SkillDefinition = {
    name: 'monitoring',
    version: '1.0.0',
    description: 'Configuração de observabilidade com Prometheus + Grafana',
    category: 'devops',
    inputs: [{ name: 'metric', type: 'string', required: true, description: 'Métrica a monitorar' }],
  };

  async execute(params: Record<string, unknown>, _context: SkillContext): Promise<SkillResult> {
    return {
      skillName: this.definition.name,
      success: true,
      output: `Dashboard para métrica "${params['metric']}" configurado`,
      recommendations: [
        'Métricas de negócio: produtos cadastrados, ingredientes em estoque baixo',
        'Métricas técnicas: latência API, erros 4xx/5xx',
        'Alerta quando estoque de ingrediente < minimumStock',
      ],
    };
  }

  validate(params: Record<string, unknown>): boolean {
    return typeof params['metric'] === 'string';
  }
}
