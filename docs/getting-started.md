# Getting Started - Baronesa Confeitaria Platform

## Pré-requisitos
- Node.js 20+
- npm 10+

## Setup em 5 Passos

```bash
# 1. Instalar dependências
npm install
cd frontend && npm install && cd ..

# 2. Configurar variáveis de ambiente
cp .env.example .env
# Edite .env e adicione sua ANTHROPIC_API_KEY (opcional para usar agentes IA)

# 3. Iniciar backend (porta 3001)
npm run dev:api

# 4. Iniciar frontend (porta 5173) - em outro terminal
npm run dev:frontend

# 5. OU iniciar ambos simultaneamente
npm run dev
```

## URLs
- Frontend: http://localhost:5173
- API: http://localhost:3001
- Health: http://localhost:3001/api/health

## Funcionalidades
- **Ingredientes**: Cadastrar com unidade de medida e custo unitário
- **Produtos**: Cadastrar com receita (ingredientes + quantidades)
- **Preços**: Cálculo automático de custo e preço de venda
- **Ficha Técnica**: Breakdown detalhado de custos por ingrediente

## Demo da Plataforma Multi-Agente
```bash
npm run platform
```
