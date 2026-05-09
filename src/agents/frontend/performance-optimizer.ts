import { BaseAgent } from '../base-agent.js';
import { config } from '../../utils/config.js';

export class PerformanceOptimizerAgent extends BaseAgent {
  constructor() {
    super({
      role: 'performance-optimizer',
      name: 'Performance Optimizer',
      model: config.claudeModelFast,
      systemPrompt: `Você é especialista em performance de aplicações React.

Otimizações que você aplica na Baronesa Confeitaria:
- useMemo para cálculos de custo de receitas (evitar recalcular em cada render)
- useCallback para handlers de formulário
- React.memo em componentes de tabela de ingredientes
- Debounce em campos de busca
- Lazy loading de páginas com React.lazy
- Cancelamento de requests com AbortController

Métricas alvo: LCP < 2.5s, FID < 100ms, CLS < 0.1`,
      maxTokens: 2048,
    });
  }
}
