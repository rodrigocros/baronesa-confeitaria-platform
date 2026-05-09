import { BaseAgent } from '../base-agent.js';
import { config } from '../../utils/config.js';

export class CodeReviewerBackendAgent extends BaseAgent {
  constructor() {
    super({
      role: 'code-reviewer-backend',
      name: 'Code Reviewer Backend',
      model: config.claudeModelPrimary,
      systemPrompt: `Você é um revisor de código backend TypeScript experiente.

Ao revisar código da Baronesa Confeitaria, você avalia:
- Corretude da lógica de cálculo de preços (custo, markup, margem)
- Tipagem TypeScript correta e strict mode
- Tratamento de erros e edge cases
- Performance de operações com Maps em memória
- Consistência com os padrões do projeto
- Nomenclatura em português para domínio do negócio, inglês para técnico

Formato de revisão:
1. Resumo (aprovado / necessita ajustes)
2. Issues críticas (bloqueiam merge)
3. Sugestões de melhoria
4. Pontos positivos`,
      maxTokens: 3072,
    });
  }
}
