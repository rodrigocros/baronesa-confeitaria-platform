# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Install dependencies (root + frontend)
npm install && cd frontend && npm install && cd ..

# Development (backend port 3001 + frontend port 5173)
npm run dev

# Backend only
npm run dev:api

# Frontend only
npm run dev:frontend

# Claude multi-agent platform demo
npm run platform

# Tests
npm test                  # all tests
npm run test:unit         # unit tests (tests/unit/)
npm run test:integration  # integration tests (tests/integration/)

# Lint
npm run lint

# Build
npm run build
```

## Architecture

### Two Layers

**Business Layer** (`src/api/` + `frontend/`): A functional confectionery management system.
- Express REST API with in-memory storage (`Map<string, Entity>`)
- React + Vite frontend
- Entities: `Ingredient`, `Product`, `Category`, `RecipeItem`
- Pricing: `pricingService.calculate()` auto-runs on every product create/update

**Agent Layer** (`src/orchestrators/`, `src/agents/`, etc.): Claude multi-agent platform for studying architecture patterns.

### Data Flow

```
POST /api/products
  → validate (Zod)
  → productsStore.create(dto)
    → pricingService.calculate({ recipe, yieldQty, markup, laborCost, overheadCost })
      → ingredientsStore.findById() for each recipe item
      → returns { costPrice, unitCostPrice, salePrice, profitMargin, breakdown[] }
  → persist in Map<string, Product>
```

### Agent Hierarchy

```
OrchestrationPipeline
  ├── DevelopmentOrchestrator  uses tool_use loop to call specialized agents
  │   └── Agents: BackendArchitect, FrontendDeveloper, QualityAssurance, ...
  └── DeploymentOrchestrator   simulates CI/CD stages (all return success)
```

### Key Invariants

- All agent files extend `BaseAgent` in `src/agents/base-agent.ts`
- When `ANTHROPIC_API_KEY` is not set, agents return simulated responses — the API and frontend still work fully
- Deploy methods always return simulated success (educational project)
- Soft delete: records keep `active: false` instead of being removed from Maps
- Pricing recalculates automatically whenever a product is updated

### Pricing Formula

```
ingredientsCost = Σ (ingredient.unitCost × quantity)
totalCostPrice = ingredientsCost + laborCost + overheadCost
unitCostPrice = totalCostPrice / yieldQuantity
salePrice = unitCostPrice × (1 + markupPercentage / 100)
profitMargin = (salePrice - unitCostPrice) / salePrice × 100
```

### In-Memory Store Pattern

All stores use `Map<string, Entity>` keyed by UUID v4. The three stores in `src/api/store/` are singleton instances exported from `src/api/store/index.ts`. `productsStore` depends on `pricingService` which depends on `ingredientsStore` — so ingredient cost changes require calling `productsStore.recalculateAll()`.

### Frontend API Client

`frontend/src/api/client.ts` — all HTTP calls go through the `/api` Vite proxy to `localhost:3001`.

### Adding New Agents

1. Create file in the appropriate `src/agents/<category>/` directory
2. Extend `BaseAgent` with a specialized `systemPrompt` for the confectionery domain
3. Export from `src/agents/index.ts`
4. Add the new `AgentRole` value to the union type in `src/types/common.ts`

### Concepts (claude.md for study context)

See `claude.md` for conceptual documentation: orchestrators, agents, skills, tools, workflows, pipelines, and hooks. See `ARCHITECTURE.md` for system design and data model diagrams.
