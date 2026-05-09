import { useEffect, useState } from 'react';
import { api } from '../api/client';
import type { DashboardStats, Ingredient } from '../types';

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [lowStock, setLowStock] = useState<Ingredient[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      api.get<DashboardStats>('/dashboard'),
      api.get<Ingredient[]>('/ingredients/low-stock'),
    ])
      .then(([s, ls]) => { setStats(s); setLowStock(ls); })
      .catch((e: Error) => setError(e.message));
  }, []);

  const fmt = (n: number) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(n);

  if (error) return <div className="alert alert-error">{error}</div>;
  if (!stats) return <div className="loading">Carregando...</div>;

  const statCards = [
    { label: 'Ingredientes', value: stats.totalIngredients, icon: '🧂', color: 'var(--color-brown)' },
    { label: 'Produtos', value: stats.totalProducts, icon: '🎂', color: 'var(--color-rose)' },
    { label: 'Categorias', value: stats.totalCategories, icon: '🏷️', color: 'var(--color-gold)' },
    { label: 'Estoque Baixo', value: stats.lowStockIngredients, icon: '⚠️', color: stats.lowStockIngredients > 0 ? 'var(--color-error)' : 'var(--color-success)' },
  ];

  return (
    <div>
      <h1 style={{ marginBottom: '1.5rem' }}>🍰 Dashboard</h1>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        {statCards.map((card) => (
          <div key={card.label} className="card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{card.icon}</div>
            <div style={{ fontSize: '2rem', fontWeight: 700, color: card.color }}>{card.value}</div>
            <div style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>{card.label}</div>
          </div>
        ))}
      </div>

      {lowStock.length > 0 && (
        <div className="card">
          <h2 style={{ marginBottom: '1rem' }}>⚠️ Ingredientes com Estoque Baixo</h2>
          <table>
            <thead>
              <tr>
                <th>Ingrediente</th>
                <th>Estoque Atual</th>
                <th>Estoque Mínimo</th>
                <th>Custo Unitário</th>
              </tr>
            </thead>
            <tbody>
              {lowStock.map((ing) => (
                <tr key={ing.id}>
                  <td>{ing.name}</td>
                  <td><span className="badge badge-red">{ing.stock} {ing.unit}</span></td>
                  <td>{ing.minimumStock} {ing.unit}</td>
                  <td className="currency">{fmt(ing.unitCost)}/{ing.unit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {lowStock.length === 0 && (
        <div className="card">
          <div className="alert alert-success">✅ Todos os ingredientes estão com estoque adequado.</div>
        </div>
      )}
    </div>
  );
}
