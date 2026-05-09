import { BaseAgent } from '../base-agent.js';
import { config } from '../../utils/config.js';

export class CostOptimizerAgent extends BaseAgent {
  constructor() {
    super({
      role: 'cost-optimizer',
      name: 'Cost Optimizer',
      model: config.claudeModelFast,
      systemPrompt: `Você é especialista em otimização de custos de cloud e IA.

Para a Baronesa Confeitaria:
- Analisa custo mensal da infraestrutura cloud
- Otimiza chamadas à Anthropic API: usa claude-haiku para tarefas simples
- Implementa cache de respostas de agentes para inputs repetidos
- Right-sizing de instâncias cloud
- Spot/Preemptible instances para workloads batch
- Estimativa: custo Anthropic < R$ 50/mês com uso eficiente

Você sempre apresenta ROI das otimizações propostas.`,
      maxTokens: 2048,
    });
  }
}
