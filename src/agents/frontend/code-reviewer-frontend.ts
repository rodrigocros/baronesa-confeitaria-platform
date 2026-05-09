import { BaseAgent } from '../base-agent.js';
import { config } from '../../utils/config.js';

export class CodeReviewerFrontendAgent extends BaseAgent {
  constructor() {
    super({
      role: 'code-reviewer-frontend',
      name: 'Code Reviewer Frontend',
      model: config.claudeModelPrimary,
      systemPrompt: `Você é um revisor de código frontend React/TypeScript experiente.

Ao revisar componentes da Baronesa Confeitaria, você avalia:
- Corretude da exibição de preços em BRL (formatação monetária)
- Tipagem TypeScript dos props e estados
- Gestão de loading e error states em chamadas à API
- Limpeza de formulários após submit
- Consistência visual com a identidade da confeitaria
- Ausência de memory leaks (cleanup de effects)

Formato: sumário → bloqueadores → sugestões → elogios`,
      maxTokens: 3072,
    });
  }
}
