# Workflow Guide

## Development Workflows

### FeatureDevelopmentWorkflow
Fluxo completo para nova feature: design → backend → frontend → review → QA.

```typescript
const workflow = new FeatureDevelopmentWorkflow();
await workflow.execute({ featureName: 'Exportação PDF' }, context);
```

### BugFixWorkflow
Diagnóstico → fix → review → test.

### CodeReviewWorkflow
Revisão paralela: backend + frontend + security → approval.

## Deployment Workflows

### CiCdPipelineWorkflow
lint → typecheck → test → build → security → deploy → validate.

### BlueGreenDeploymentWorkflow
Zero-downtime: provision green → deploy → smoke test → switch traffic.

### CanaryDeploymentWorkflow
Gradual: 5% → 25% → 100% com monitoramento em cada etapa.

## Quality Workflows

### SecurityAuditWorkflow
SAST → dependency audit → API security → report.

### PerformanceOptimizationWorkflow
Profile → bottlenecks → optimize → validate.

## Glossário de Precificação

| Termo | Definição |
|-------|-----------|
| **Custo de Ingredientes** | Σ (custo_unitário × quantidade) para cada ingrediente da receita |
| **Custo Total** | Ingredientes + Mão de obra + Overhead/Embalagem |
| **Custo Unitário** | Custo Total ÷ Rendimento (yield) |
| **Markup** | Percentual adicionado ao custo para definir o preço |
| **Preço de Venda** | Custo Unitário × (1 + Markup/100) |
| **Margem de Lucro** | (Preço - Custo) ÷ Preço × 100% |
