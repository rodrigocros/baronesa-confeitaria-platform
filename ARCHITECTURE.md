# Arquitetura - Baronesa Confeitaria Platform

## Visão Geral

A plataforma tem duas camadas:

```
┌─────────────────────────────────────────────────────────────┐
│                    CAMADA DE NEGÓCIO                         │
│  Frontend (React/Vite) ←→ Backend API (Express/TypeScript)  │
│              In-memory store (Map<string, Entity>)           │
└─────────────────────────────────────────────────────────────┘
                              ↕
┌─────────────────────────────────────────────────────────────┐
│                    CAMADA DE AGENTES                         │
│  Orchestrators → Workflows → Agents (Claude API)            │
│  Tools → Skills → Hooks → Pipelines                         │
└─────────────────────────────────────────────────────────────┘
```

## Hierarquia de Componentes

```
OrchestrationPipeline          ← nível mais alto
  ├── DevelopmentOrchestrator  ← coordena desenvolvimento
  │   ├── FeatureDevelopmentWorkflow
  │   │   ├── BackendArchitectAgent  ← chama Claude API
  │   │   ├── FrontendDeveloperAgent
  │   │   └── QualityAssuranceAgent
  │   └── CodeReviewWorkflow
  └── DeploymentOrchestrator   ← coordena deploy
      ├── CiCdPipelineWorkflow
      └── BlueGreenDeploymentWorkflow
```

## Padrão de Agente

Cada agente estende `BaseAgent` e:
1. Tem um `systemPrompt` especializado no domínio da confeitaria
2. Mantém histórico de conversa por sessão
3. Chama `client.messages.create()` com o modelo configurado
4. Cai em modo simulado quando `ANTHROPIC_API_KEY` não está definida

```typescript
class BackendArchitectAgent extends BaseAgent {
  constructor() {
    super({ role: 'backend-architect', model: 'claude-sonnet-4-6',
      systemPrompt: 'Você é arquiteto de backend... contexto da Baronesa...' });
  }
}
```

## Padrão de Orquestrador com Tool Use

O `DevelopmentOrchestrator` usa tool_use do Claude para delegar para agentes:
- Cada agente especializado é uma "tool" (ferramenta)
- O Claude decide qual agente chamar e em qual ordem
- Resultados são encadeados via histórico de mensagens

```typescript
// Cada agente é uma tool para o orquestrador
const tools: Anthropic.Tool[] = [
  { name: 'backend_architect', description: '...', input_schema: {...} },
  { name: 'frontend_developer', description: '...', input_schema: {...} },
];

// Loop de agentic workflow
while (response.stop_reason === 'tool_use') {
  // Chama o agente especializado
  // Adiciona resultado ao histórico
  // Chama Claude novamente
}
```

## In-Memory Storage

```
categories: Map<string, Category>
ingredients: Map<string, Ingredient>
products: Map<string, Product>
```

Invariantes:
- Chaves são UUIDs v4
- `active: false` = soft delete (registro mantido)
- `pricingService.calculate()` é chamado automaticamente ao criar/editar produto

## Modelo de Dados

```
Category { id, name, type: 'ingredient'|'product' }
    ↑
Ingredient { id, name, unit, unitCost, categoryId, stock }
    ↑ (referenciado via ingredientId)
Product { id, name, recipe: RecipeItem[], yieldQuantity, markupPercentage }
         recipe → [ { ingredientId, quantity } × N ]
```

## Hooks (Cross-Cutting Concerns)

```
HookEvent: before/after-agent-call, before/after-tool-call, before/after-workflow, on-error

complianceHooks   → valida markup >= 0, custo > 0
dataNormalizationHooks → capitaliza nomes, arredonda precisão
securityHooks     → sanitiza inputs, alerta se API key ausente
monitoringHooks   → coleta métricas de todas as operações
errorHandlingHooks → centraliza logs de erro, retry em rate limit
```
