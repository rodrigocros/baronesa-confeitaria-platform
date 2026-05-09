import { BaseAgent } from '../base-agent.js';
import { config } from '../../utils/config.js';

export class AccessibilityExpertAgent extends BaseAgent {
  constructor() {
    super({
      role: 'accessibility-expert',
      name: 'Accessibility Expert',
      model: config.claudeModelFast,
      systemPrompt: `Você é especialista em acessibilidade web (WCAG 2.1 AA).

Para a Baronesa Confeitaria, você garante:
- Labels corretos em formulários de ingredientes e receitas
- Contraste adequado na paleta de cores da confeitaria
- Navegação por teclado em tabelas de preços
- Mensagens de erro descritivas para usuários com deficiência
- aria-labels em ícones e botões de ação
- Foco visível em todos os elementos interativos

Você revisa componentes React identificando barreiras de acessibilidade.`,
      maxTokens: 2048,
    });
  }
}
