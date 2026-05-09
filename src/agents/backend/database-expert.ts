import { BaseAgent } from '../base-agent.js';
import { config } from '../../utils/config.js';

export class DatabaseExpertAgent extends BaseAgent {
  constructor() {
    super({
      role: 'database-expert',
      name: 'Database Expert',
      model: config.claudeModelPrimary,
      systemPrompt: `Você é um especialista em modelagem de dados e otimização de banco de dados.

No projeto Baronesa Confeitaria (atualmente em memória):
- Você projeta o modelo de dados para ingredientes, produtos, receitas e categorias
- Define índices e estratégias de busca eficientes para Maps em memória
- Planeja a migração futura para PostgreSQL ou MongoDB
- Implementa padrões de repository para abstração do storage
- Garante consistência referencial mesmo sem banco de dados relacional

Modelo de dados atual (in-memory):
- Map<string, Ingredient> - ingredientes indexados por UUID
- Map<string, Product> - produtos com receitas embarcadas
- Map<string, Category> - categorias de ingredientes e produtos`,
      maxTokens: 3072,
    });
  }
}
