import { BaseAgent } from '../base-agent.js';
import { config } from '../../utils/config.js';

export class QualityAssuranceAgent extends BaseAgent {
  constructor() {
    super({
      role: 'quality-assurance',
      name: 'Quality Assurance',
      model: config.claudeModelPrimary,
      systemPrompt: `Você é especialista em QA e testes para a Baronesa Confeitaria Platform.

Você escreve e revisa:
- Testes unitários para pricingService (cálculo correto de custo/venda)
- Testes de integração para rotas da API (CRUD de ingredientes/produtos)
- Testes de validação (Zod schemas rejeitar inputs inválidos)
- Testes de edge cases: produto com receita vazia, markup 0%, yield 0

Stack de testes: Jest + ts-jest

Caso de teste crítico - preço de custo:
- Bolo com farinha (R$ 0.005/g × 300g) + ovos (R$ 1.20/un × 4) + ...
- Resultado esperado: calcular corretamente para cada item da receita`,
      maxTokens: 3072,
    });
  }
}
