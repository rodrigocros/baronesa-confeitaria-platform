# 🍰 Baronesa Confeitaria - Software Development Platform

Sistema de gestão de produtos para a **Baronesa Confeitaria**, construído como estudo de arquitetura multi-agente com Claude (Anthropic SDK).

## O Projeto

Este projeto tem **dois propósitos**:

1. **Sistema de Gestão** (backend + frontend): Cadastro de ingredientes, produtos, receitas e cálculo automático de preços de custo e venda.

2. **Plataforma de Agentes Claude**: Demonstração de como usar orquestradores, agentes, skills, tools, workflows, pipelines e hooks para coordenar IA em projetos de software.

## Quick Start

```bash
# Instalar dependências
npm install && cd frontend && npm install && cd ..

# Copiar e configurar variáveis de ambiente
cp .env.example .env
# Adicione ANTHROPIC_API_KEY para ativar os agentes de IA (opcional)

# Iniciar sistema completo (backend + frontend)
npm run dev

# Acessar:
# Frontend: http://localhost:5173
# API:      http://localhost:3001/api/health
```

## Funcionalidades do Sistema

### Ingredientes
- Cadastrar com nome, unidade de medida (g, kg, ml, l, un...) e custo unitário
- Controle de estoque com alertas de estoque baixo
- Categorização (Farinhas, Laticínios, Chocolates, etc.)

### Produtos
- Cadastrar com receita (lista de ingredientes + quantidades)
- Definir rendimento (ex: 12 fatias), markup e custos extras
- **Cálculo automático de preço de custo e venda**
- Ficha técnica com breakdown de custo por ingrediente

### Fórmula de Precificação
```
Custo Total = Σ(ingrediente × quantidade) + mão_de_obra + overhead
Custo Unitário = Custo Total ÷ Rendimento
Preço de Venda = Custo Unitário × (1 + Markup/100)
Margem de Lucro = (Preço - Custo) ÷ Preço × 100%
```

## Arquitetura de Agentes (Estudo)

```bash
# Executar demo da plataforma multi-agente
npm run platform

# Executar exemplos
npx ts-node examples/feature-development-example.ts
npx ts-node examples/full-deployment-example.ts
```

## Comandos

```bash
npm run dev         # Backend + Frontend simultâneo
npm run dev:api     # Só backend (porta 3001)
npm run dev:frontend # Só frontend (porta 5173)
npm run platform    # Demo dos agentes Claude
npm test            # Todos os testes
npm run test:unit   # Testes unitários
npm run lint        # ESLint
```

## Estrutura

```
src/
├── api/           # Backend Express (rotas, store, services)
├── orchestrators/ # Coordenadores multi-agente
├── agents/        # Agentes especializados (backend, frontend, devops, infra, shared)
├── skills/        # Habilidades dos agentes
├── tools/         # Ferramentas (MCP, dev, deploy, cloud, monitoring)
├── workflows/     # Fluxos de trabalho multi-step
├── pipelines/     # Pipelines de execução
├── hooks/         # Cross-cutting concerns
└── types/         # TypeScript types

frontend/
├── src/
│   ├── pages/      # Dashboard, Ingredientes, Produtos, Categorias
│   ├── components/ # Layout, Navbar
│   └── api/        # Client HTTP
```

## Tecnologias

- **Backend**: Node.js + Express + TypeScript (in-memory storage)
- **Frontend**: React 18 + Vite + TypeScript
- **Agentes IA**: `@anthropic-ai/sdk` (Claude Sonnet + Haiku)
- **Validação**: Zod
- **Deploy**: Simulado (retorna sucesso)
