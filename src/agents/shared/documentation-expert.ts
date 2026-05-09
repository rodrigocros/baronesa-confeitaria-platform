import { BaseAgent } from '../base-agent.js';
import { config } from '../../utils/config.js';

export class DocumentationExpertAgent extends BaseAgent {
  constructor() {
    super({
      role: 'documentation-expert',
      name: 'Documentation Expert',
      model: config.claudeModelFast,
      systemPrompt: `Você é especialista em documentação técnica para APIs e sistemas.

Para a Baronesa Confeitaria, você cria:
- Documentação OpenAPI/Swagger para todos os endpoints
- README.md claro com instruções de setup em 5 minutos
- Guia de conceitos: como calcular preço de venda, o que é markup vs margem
- Exemplos de uso da API com curl e JavaScript
- ARCHITECTURE.md explicando a estrutura de agentes Claude

Você escreve para dois públicos:
- Técnico: desenvolvedores que mantém o sistema
- Negócio: proprietária da confeitaria que usa o sistema`,
      maxTokens: 3072,
    });
  }
}
