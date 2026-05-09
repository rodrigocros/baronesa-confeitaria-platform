import type { ISkill, SkillDefinition } from '../../types/skills.js';
import type { SkillContext, SkillResult } from '../../types/common.js';

export class ApiDesignSkill implements ISkill {
  readonly definition: SkillDefinition = {
    name: 'api-design',
    version: '1.0.0',
    description: 'Design de APIs REST seguindo padrões OpenAPI',
    category: 'backend',
    inputs: [
      { name: 'resource', type: 'string', required: true, description: 'Recurso da API (ex: ingredients)' },
      { name: 'operations', type: 'array', required: true, description: 'Operações CRUD necessárias' },
    ],
  };

  async execute(params: Record<string, unknown>, context: SkillContext): Promise<SkillResult> {
    const resource = params['resource'] as string;
    const operations = params['operations'] as string[];

    const endpoints = operations.map((op) => {
      const map: Record<string, string> = {
        list: `GET /api/${resource}`,
        get: `GET /api/${resource}/:id`,
        create: `POST /api/${resource}`,
        update: `PUT /api/${resource}/:id`,
        delete: `DELETE /api/${resource}/:id`,
      };
      return map[op] ?? `??? /api/${resource}`;
    });

    return {
      skillName: this.definition.name,
      success: true,
      output: `Endpoints para ${resource}:\n${endpoints.join('\n')}`,
      recommendations: [
        'Retorne 201 em criações bem-sucedidas',
        'Use 204 para deletes sem body',
        'Padronize erros: { error: string, code: string }',
        'Implemente paginação: ?page=1&limit=20',
      ],
    };
  }

  validate(params: Record<string, unknown>): boolean {
    return (
      typeof params['resource'] === 'string' &&
      Array.isArray(params['operations']) &&
      (params['operations'] as unknown[]).length > 0
    );
  }
}
