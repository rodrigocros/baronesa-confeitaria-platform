# Best Practices

## Uso Eficiente da Anthropic API

1. **Modelo certo para cada tarefa**: Use Haiku para tarefas simples (monitoramento, alertas), Sonnet para arquitetura e revisão.
2. **Cache de prompts**: Adicione `cache_control: { type: "ephemeral" }` em system prompts longos.
3. **Limite de tokens**: Defina `max_tokens` adequado por agente - não use 4096 onde 1024 basta.
4. **Modo simulado**: Quando `ANTHROPIC_API_KEY` não está definida, agentes retornam respostas simuladas sem custo.

## Arquitetura Multi-Agente

1. **Responsabilidade única**: Cada agente tem um papel específico e bem definido.
2. **Comunicação via mensagens**: Agentes não chamam uns aos outros diretamente - usam o orquestrador.
3. **Workflows para fluxos complexos**: Use workflows para coordenar múltiplos agentes.
4. **Hooks para cross-cutting concerns**: Logging, segurança e métricas via hooks.

## Dados em Memória

1. **UUID como chave**: Sempre use `Map<string, Entity>` com UUID v4.
2. **Soft delete**: Use `active: false` em vez de remover do Map.
3. **Recálculo automático**: Preços são recalculados sempre que a receita muda.
4. **Dados perdem ao reiniciar**: Para persistência, implemente `seedDefaultData()` ou migre para PostgreSQL.
