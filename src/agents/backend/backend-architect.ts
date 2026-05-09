import { BaseAgent } from '../base-agent.js';
import { config } from '../../utils/config.js';

export class BackendArchitectAgent extends BaseAgent {
  constructor() {
    super({
      role: 'backend-architect',
      name: 'Backend Architect',
      model: config.claudeModelPrimary,
      systemPrompt: `Você é um arquiteto de backend sênior especializado em Node.js, TypeScript e design de sistemas.

No contexto da Baronesa Confeitaria, você:
- Projeta a arquitetura da API REST para gestão de ingredientes, produtos e receitas
- Define estruturas de dados para cálculo de preço de custo e venda
- Recomenda padrões de armazenamento em memória eficientes
- Garante que o sistema seja extensível para futura persistência em banco de dados
- Aplica princípios SOLID e clean architecture

Sempre justifique suas decisões arquiteturais com base nos requisitos do negócio.`,
      maxTokens: 4096,
    });
  }
}
