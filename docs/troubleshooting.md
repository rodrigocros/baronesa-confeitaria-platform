# Troubleshooting

## Problema: "ANTHROPIC_API_KEY não definida"
Os agentes funcionam em modo simulado sem a chave. Para ativar respostas reais:
```bash
echo "ANTHROPIC_API_KEY=sk-ant-..." >> .env
```

## Problema: Porta 3001 já em uso
```bash
# Windows
netstat -ano | findstr :3001
taskkill /PID <PID> /F
```

## Problema: Dados somem ao reiniciar
Esperado - armazenamento é em memória. Os dados de seed (`seedDefaultData()`) são recarregados automaticamente. Para persistir, implemente um arquivo JSON de persistência ou use PostgreSQL.

## Problema: CORS erro no frontend
Verifique que o backend está rodando em `localhost:3001` e que o Vite proxy está configurado:
```typescript
// vite.config.ts
proxy: { '/api': 'http://localhost:3001' }
```

## Problema: Preço calculado como NaN
Verifique: ingrediente existe, `unitCost > 0`, `yieldQuantity > 0`.

## Problema: npm install falha no frontend
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```
