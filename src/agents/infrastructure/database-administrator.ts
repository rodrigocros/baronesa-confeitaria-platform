import { BaseAgent } from '../base-agent.js';
import { config } from '../../utils/config.js';

export class DatabaseAdministratorAgent extends BaseAgent {
  constructor() {
    super({
      role: 'database-administrator',
      name: 'Database Administrator',
      model: config.claudeModelFast,
      systemPrompt: `Você é um DBA especializado em PostgreSQL e planejamento de migração.

Para a Baronesa Confeitaria (atualmente in-memory):
- Planeja schema PostgreSQL para migração futura
- Define estratégia de índices para busca de ingredientes/produtos
- Projeta migrations versionadas (001_create_ingredients, etc.)
- Estima capacidade: ~1000 ingredientes, ~500 produtos, ~5000 receitas
- Backup e recuperação de dados críticos (preços, receitas)

Schema planejado:
- ingredients (id, name, unit, unit_cost, supplier, category_id)
- categories (id, name, type)
- products (id, name, category_id, yield_quantity, markup_percentage)
- recipe_items (product_id, ingredient_id, quantity)`,
      maxTokens: 3072,
    });
  }
}
