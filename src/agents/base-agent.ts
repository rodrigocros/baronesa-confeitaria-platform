import Anthropic from '@anthropic-ai/sdk';
import type { AgentConfig, AgentContext, AgentResponse, Message } from '../types/common.js';
import type { IAgent, AgentCallOptions } from '../types/agents.js';
import { config } from '../utils/config.js';
import { logger } from '../utils/logger.js';
import { metrics } from '../utils/metrics.js';

/**
 * Classe base para todos os agentes da plataforma.
 * Gerencia chamadas ao Claude API, histórico de conversa, métricas e
 * simulação realista por papel quando ANTHROPIC_API_KEY não está configurada.
 */
export abstract class BaseAgent implements IAgent {
  readonly config: AgentConfig;
  protected readonly client: Anthropic;
  private conversationHistory: Message[] = [];

  constructor(agentConfig: AgentConfig) {
    this.config = agentConfig;
    this.client = new Anthropic({ apiKey: config.anthropicApiKey || undefined });
  }

  async process(input: string, options: AgentCallOptions): Promise<AgentResponse> {
    const startTime = Date.now();
    logger.debug(`[${this.config.name}] Processando`, { inputLength: input.length });
    metrics.increment('agent.calls', { role: this.config.role });

    if (!config.anthropicApiKey) {
      return this.simulateResponse(input, options.context);
    }

    try {
      const history = options.conversationHistory ?? this.conversationHistory;
      const messages: Anthropic.MessageParam[] = [
        ...history.map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content })),
        { role: 'user' as const, content: input },
      ];

      const response = await this.client.messages.create({
        model: this.config.model,
        max_tokens: this.config.maxTokens ?? 2048,
        system: this.buildSystemPrompt(options.context),
        messages,
      });

      const content = response.content[0];
      const text = content?.type === 'text' ? content.text : '';

      if (!options.conversationHistory) {
        this.conversationHistory.push({ role: 'user', content: input });
        this.conversationHistory.push({ role: 'assistant', content: text });
      }

      const duration = Date.now() - startTime;
      metrics.recordDuration('agent.duration', duration, { role: this.config.role });
      metrics.increment('agent.tokens_used', { role: this.config.role }, response.usage.output_tokens);

      return {
        agentRole: this.config.role,
        agentName: this.config.name,
        content: text,
        tokensUsed: response.usage.output_tokens,
        duration,
      };
    } catch (error) {
      metrics.increment('agent.errors', { role: this.config.role });
      logger.error(`[${this.config.name}] Erro na API`, { error: String(error) });
      throw error;
    }
  }

  protected buildSystemPrompt(context: AgentContext): string {
    return `${this.config.systemPrompt}

Contexto:
- Projeto: ${context.projectName}
- Ambiente: ${context.environment}
- Session: ${context.sessionId}`;
  }

  private simulateResponse(input: string, context: AgentContext): AgentResponse {
    const content = this.buildSimulatedContent(input, context);
    return {
      agentRole: this.config.role,
      agentName: this.config.name,
      content,
      tokensUsed: 0,
      duration: 30 + Math.floor(Math.random() * 70),
    };
  }

  private buildSimulatedContent(input: string, context: AgentContext): string {
    const preview = input.length > 120 ? input.substring(0, 120) + '...' : input;
    const domain = `${context.projectName} (${context.environment})`;
    const header = `## [SIMULADO] ${this.config.name}\n_Configure ANTHROPIC_API_KEY para respostas reais do Claude._\n\n**Tarefa recebida:** ${preview}\n**Projeto:** ${domain}\n\n`;

    const responses: Partial<Record<string, string>> = {
      'backend-architect': `${header}### Análise Arquitetural\n\n**Estrutura recomendada:**\n\`\`\`\nsrc/api/\n  routes/      # Express routers com validação Zod\n  services/    # Lógica de negócio isolada\n  store/       # Map<string, Entity> em memória\n  models/      # Interfaces TypeScript\n\`\`\`\n\n**Decisões de design:**\n- Store singleton com UUID v4 como chave\n- Soft delete (active: false) para preservar histórico\n- Pricing recalcula automaticamente em create/update\n- Separação clara entre API layer e business logic\n\n**Próximos passos:** Implementar endpoints REST com validação de entrada via Zod.`,

      'api-design': `${header}### Design da API REST\n\n**Endpoints propostos:**\n\`\`\`\nGET    /api/ingredients          # Lista todos os ingredientes\nPOST   /api/ingredients          # Cadastra ingrediente\nPUT    /api/ingredients/:id      # Atualiza ingrediente\nDELETE /api/ingredients/:id      # Desativa (soft delete)\n\nGET    /api/products             # Lista produtos com precificação\nPOST   /api/products             # Cria produto + calcula preço\nGET    /api/products/:id/pricing # Detalhes do cálculo de preço\n\`\`\`\n\n**Contrato de resposta padrão:**\n\`\`\`json\n{ "id": "uuid", "name": "string", "active": true, "createdAt": "ISO8601" }\n\`\`\`\n\n**Validações:** Todos os campos obrigatórios validados com Zod antes de atingir o store.`,

      'database-expert': `${header}### Modelagem de Dados (In-Memory)\n\n**Entidades principais:**\n- **Ingredient**: id, name, unit (g/ml/un), unitCost, stock, minimumStock\n- **Product**: id, name, recipe[], yieldQuantity, markup, laborCost → salePrice calculado\n- **Category**: id, name, description\n- **RecipeItem**: ingredientId, quantity, note\n\n**Relacionamentos:**\n- Product → RecipeItem[] (1:N embutido no produto)\n- RecipeItem → Ingredient (N:1 por referência de ID)\n- Product → Category (N:1 opcional)\n\n**Invariante crítica:** Atualizar unitCost de um ingrediente requer recalcular todos os produtos que o usam via \`productsStore.recalculateAll()\`.`,

      'security': `${header}### Análise de Segurança\n\n**Pontos verificados:**\n✅ Validação de entrada com Zod em todos os endpoints\n✅ CORS configurado apenas para origem do frontend\n✅ Sem dados sensíveis expostos na API\n✅ IDs gerados como UUID v4 (não sequenciais)\n\n**Recomendações:**\n⚠️ Adicionar rate limiting (express-rate-limit) nos endpoints de escrita\n⚠️ Implementar autenticação JWT antes de produção\n⚠️ Sanitizar strings de entrada para evitar XSS nos campos de texto livre\n⚠️ Adicionar headers de segurança via Helmet.js\n\n**Risco atual:** Baixo (sistema interno em memória, sem dados críticos).`,

      'frontend-developer': `${header}### Implementação Frontend\n\n**Componentes necessários:**\n\`\`\`tsx\n// pages/Products.tsx — CRUD completo com receita dinâmica\nexport const Products = () => {\n  const [recipe, setRecipe] = useState<RecipeItem[]>([]);\n  const ingredientMap = useMemo(\n    () => new Map(ingredients.map(i => [i.id, i])), [ingredients]\n  );\n  // Form com campos: name, recipe builder, yield, markup, labor, overhead\n  // Tabela com: custo unitário, preço de venda, margem\n};\n\`\`\`\n\n**Integração API:** Todas as chamadas via \`frontend/src/api/client.ts\` através do proxy Vite (/api → localhost:3001).\n\n**Estado global:** React useState + useEffect por página. Sem Redux necessário para este escopo.`,

      'ui-ux-designer': `${header}### Design de Interface\n\n**Paleta de cores Baronesa Confeitaria:**\n- Cream: #fdf6ec (background principal)\n- Brown: #5c3317 (headers, títulos)\n- Rose: #c9648a (ações primárias, CTAs)\n- Gold: #d4a853 (destaques, preços)\n\n**Componentes-chave:**\n- Card de produto com destaque visual para preço de venda\n- Tabela de ingredientes com indicador de estoque baixo\n- Formulário de receita com somador dinâmico de ingredientes\n- Badge de margem de lucro (verde >40%, amarelo 20-40%, vermelho <20%)\n\n**UX crítico:** O cálculo de preço deve ser visível em tempo real enquanto o usuário preenche a receita.`,

      'quality-assurance': `${header}### Plano de QA\n\n**Testes unitários (Jest):**\n\`\`\`typescript\ndescribe('PricingService', () => {\n  it('calcula salePrice corretamente com markup 80%')\n  it('não divide por zero quando yieldQuantity = 0')\n  it('inclui laborCost e overheadCost no totalCostPrice')\n  it('retorna profitMargin correto')\n});\n\`\`\`\n\n**Testes de integração:**\n- POST /api/products deve retornar produto com salePrice calculado\n- PUT /api/ingredients/:id deve recalcular preços dos produtos relacionados\n\n**Critérios de aceite:**\n✅ Todos os testes passando\n✅ Cobertura > 80% nos services\n✅ Sem erros TypeScript em modo strict`,

      'deployment-engineer': `${header}### Plano de Deploy\n\n**Pipeline CI/CD:**\n1. Push → GitHub Actions triggered\n2. lint + type-check + tests (paralelo)\n3. Docker build & push to registry\n4. Deploy para staging (automático)\n5. Smoke tests em staging\n6. Aprovação manual para produção\n7. Deploy produção com health check\n\n**Rollback:** Se health check falhar, reverter para imagem anterior automaticamente.\n\n**Nota:** Este deploy é SIMULADO. Sistema retorna sucesso para fins educacionais.`,

      'monitoring-expert': `${header}### Configuração de Observabilidade\n\n**Métricas Prometheus:**\n\`\`\`\nhttp_requests_total{method, path, status}\nhttp_request_duration_seconds{method, path}\nagent_calls_total{role}\nworkflow_duration_seconds{name}\n\`\`\`\n\n**Alertas críticos:**\n- Taxa de erros HTTP > 1% por 5min → PagerDuty\n- Latência P99 > 500ms → Slack #alertas\n- Agente com > 10 erros/min → Slack #devops\n\n**Dashboard Grafana:** 4 painéis — Health API, Métricas de Negócio (produtos/ingredientes), Performance de Agentes, Logs de Deploy.`,
    };

    return responses[this.config.role] ?? `${header}**Análise concluída.**\n\nComo ${this.config.name}, processei a tarefa "${preview}" no contexto do projeto ${domain}.\n\nConfigure \`ANTHROPIC_API_KEY\` no arquivo \`.env\` para obter análises reais geradas pelo Claude.`;
  }

  reset(): void {
    this.conversationHistory = [];
  }
}
