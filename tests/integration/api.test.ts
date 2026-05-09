/**
 * Testes de integração para a API da Baronesa Confeitaria.
 * Execute com: npm run test:integration
 *
 * Requer o servidor rodando em localhost:3001
 * OU utilize supertest para testar sem servidor (recomendado):
 * npm install --save-dev supertest @types/supertest
 */

describe('API Integration Tests', () => {
  const BASE = 'http://localhost:3001/api';

  it('GET /health retorna ok', async () => {
    const res = await fetch(`${BASE}/health`);
    expect(res.status).toBe(200);
    const data = await res.json() as { status: string };
    expect(data.status).toBe('ok');
  });

  it('GET /ingredients retorna lista', async () => {
    const res = await fetch(`${BASE}/ingredients`);
    expect(res.status).toBe(200);
    const data = await res.json() as unknown[];
    expect(Array.isArray(data)).toBe(true);
  });

  it('POST /ingredients cria ingrediente', async () => {
    const res = await fetch(`${BASE}/ingredients`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Teste Ingrediente', unit: 'g', unitCost: 0.01 }),
    });
    expect(res.status).toBe(201);
    const data = await res.json() as { id: string; name: string };
    expect(data.name).toBe('Teste Ingrediente');
    expect(data.id).toBeDefined();
  });

  it('POST /products cria produto com preço calculado', async () => {
    const ings = await fetch(`${BASE}/ingredients`).then((r) => r.json()) as Array<{ id: string }>;
    if (ings.length === 0) return;

    const res = await fetch(`${BASE}/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Produto Teste', recipe: [{ ingredientId: ings[0]!.id, quantity: 100 }],
        yieldQuantity: 10, yieldUnit: 'unidades', markupPercentage: 80,
      }),
    });
    expect(res.status).toBe(201);
    const data = await res.json() as { salePrice: number; costPrice: number };
    expect(data.salePrice).toBeGreaterThan(0);
    expect(data.costPrice).toBeGreaterThan(0);
  });
});
