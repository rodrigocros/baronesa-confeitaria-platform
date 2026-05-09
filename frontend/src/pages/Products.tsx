import { useEffect, useState, useCallback, useMemo } from 'react';
import { api } from '../api/client';
import type { Product, Ingredient, Category, PriceCalculation, RecipeItem } from '../types';

const emptyForm = {
  name: '',
  description: '',
  categoryId: '',
  yieldQuantity: '',
  yieldUnit: 'unidades',
  markupPercentage: '80',
  laborCost: '0',
  overheadCost: '0',
};

export default function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [recipe, setRecipe] = useState<RecipeItem[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<string | null>(null);
  const [pricing, setPricing] = useState<PriceCalculation | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const fmt = (n: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(n);

  const load = useCallback(async () => {
    try {
      const [prods, ings, cats] = await Promise.all([
        api.get<Product[]>('/products'),
        api.get<Ingredient[]>('/ingredients'),
        api.get<Category[]>('/categories?type=product'),
      ]);
      setProducts(prods);
      setIngredients(ings);
      setCategories(cats);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Erro ao carregar');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const showSuccess = (msg: string) => {
    setSuccess(msg);
    setTimeout(() => setSuccess(null), 3000);
  };

  const addRecipeItem = () => {
    if (ingredients.length === 0) return;
    setRecipe([...recipe, { ingredientId: ingredients[0]!.id, quantity: 1 }]);
  };

  const updateRecipeItem = (index: number, field: keyof RecipeItem, value: string | number) => {
    setRecipe(recipe.map((item, i) =>
      i === index ? { ...item, [field]: field === 'quantity' ? parseFloat(String(value)) : value } : item
    ));
  };

  const removeRecipeItem = (index: number) => setRecipe(recipe.filter((_, i) => i !== index));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (recipe.length === 0) { setError('Adicione pelo menos um ingrediente à receita'); return; }
    try {
      const payload = {
        name: form.name,
        description: form.description || undefined,
        categoryId: form.categoryId || undefined,
        recipe,
        yieldQuantity: parseFloat(form.yieldQuantity),
        yieldUnit: form.yieldUnit,
        markupPercentage: parseFloat(form.markupPercentage),
        laborCost: parseFloat(form.laborCost) || 0,
        overheadCost: parseFloat(form.overheadCost) || 0,
      };

      if (editing) {
        await api.put(`/products/${editing}`, payload);
        showSuccess('Produto atualizado!');
      } else {
        await api.post('/products', payload);
        showSuccess('Produto cadastrado!');
      }

      setForm(emptyForm);
      setRecipe([]);
      setEditing(null);
      await load();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Erro ao salvar');
    }
  };

  const handleEdit = (p: Product) => {
    setEditing(p.id);
    setForm({
      name: p.name,
      description: p.description ?? '',
      categoryId: p.categoryId ?? '',
      yieldQuantity: String(p.yieldQuantity),
      yieldUnit: p.yieldUnit,
      markupPercentage: String(p.markupPercentage),
      laborCost: String(p.laborCost),
      overheadCost: String(p.overheadCost),
    });
    setRecipe(p.recipe);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Excluir produto?')) return;
    try {
      await api.delete(`/products/${id}`);
      showSuccess('Produto removido!');
      if (selectedProduct === id) setSelectedProduct(null);
      await load();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Erro ao excluir');
    }
  };

  const viewPricing = async (id: string) => {
    try {
      const p = await api.get<PriceCalculation>(`/products/${id}/pricing`);
      setPricing(p);
      setSelectedProduct(id);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Erro ao carregar preços');
    }
  };

  const ingredientMap = useMemo(
    () => new Map(ingredients.map((i) => [i.id, i])),
    [ingredients]
  );

  if (loading) return <div className="loading">Carregando...</div>;

  return (
    <div>
      <h1 style={{ marginBottom: '1.5rem' }}>🎂 Produtos</h1>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ marginBottom: '1rem' }}>{editing ? 'Editar Produto' : 'Novo Produto'}</h2>
        <form onSubmit={(e) => { void handleSubmit(e); }}>
          <div className="form-row">
            <div className="form-group">
              <label>Nome *</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required placeholder="Ex: Bolo de Chocolate Baronesa" />
            </div>
            <div className="form-group">
              <label>Categoria</label>
              <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
                <option value="">Sem categoria</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Descrição</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} placeholder="Descrição opcional do produto" />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Rendimento (quantidade) *</label>
              <input type="number" step="0.01" min="0.01" value={form.yieldQuantity} onChange={(e) => setForm({ ...form, yieldQuantity: e.target.value })} required placeholder="12" />
            </div>
            <div className="form-group">
              <label>Unidade do Rendimento *</label>
              <input value={form.yieldUnit} onChange={(e) => setForm({ ...form, yieldUnit: e.target.value })} required placeholder="fatias, unidades, kg..." />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Markup % *</label>
              <input type="number" step="0.1" min="0" value={form.markupPercentage} onChange={(e) => setForm({ ...form, markupPercentage: e.target.value })} required placeholder="80" />
            </div>
            <div className="form-group">
              <label>Custo de Mão de Obra (R$)</label>
              <input type="number" step="0.01" min="0" value={form.laborCost} onChange={(e) => setForm({ ...form, laborCost: e.target.value })} />
            </div>
          </div>

          <div className="form-group" style={{ maxWidth: 300 }}>
            <label>Custo de Embalagem/Overhead (R$)</label>
            <input type="number" step="0.01" min="0" value={form.overheadCost} onChange={(e) => setForm({ ...form, overheadCost: e.target.value })} />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <label style={{ fontWeight: 600, color: 'var(--color-brown)', fontSize: '0.85rem' }}>Receita (Ingredientes) *</label>
              <button type="button" className="btn-secondary btn-sm" onClick={addRecipeItem}>+ Adicionar Ingrediente</button>
            </div>
            {recipe.length === 0 && <div style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', padding: '0.75rem', border: '1px dashed var(--color-border)', borderRadius: 'var(--radius)' }}>Nenhum ingrediente adicionado</div>}
            {recipe.map((item, i) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr auto auto', gap: '0.5rem', marginBottom: '0.5rem', alignItems: 'center' }}>
                <select value={item.ingredientId} onChange={(e) => updateRecipeItem(i, 'ingredientId', e.target.value)}>
                  {ingredients.map((ing) => <option key={ing.id} value={ing.id}>{ing.name} ({ing.unit})</option>)}
                </select>
                <input type="number" step="0.001" min="0.001" value={item.quantity} onChange={(e) => updateRecipeItem(i, 'quantity', e.target.value)} style={{ width: 100 }} placeholder="Qtd" />
                <button type="button" className="btn-danger btn-sm" onClick={() => removeRecipeItem(i)}>✕</button>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button type="submit" className="btn-primary">{editing ? 'Atualizar' : 'Cadastrar'}</button>
            {editing && <button type="button" className="btn-secondary" onClick={() => { setEditing(null); setForm(emptyForm); setRecipe([]); }}>Cancelar</button>}
          </div>
        </form>
      </div>

      {selectedProduct && pricing && (
        <div className="card" style={{ marginBottom: '1.5rem', borderLeft: '4px solid var(--color-gold)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <h2>💰 Ficha Técnica de Preços</h2>
            <button className="btn-secondary btn-sm" onClick={() => { setSelectedProduct(null); setPricing(null); }}>Fechar</button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
            {[
              { label: 'Custo Ingredientes', value: fmt(pricing.ingredientsCost) },
              { label: 'Mão de Obra', value: fmt(pricing.laborCost) },
              { label: 'Embalagem/Overhead', value: fmt(pricing.overheadCost) },
              { label: 'Custo Total', value: fmt(pricing.totalCostPrice) },
              { label: 'Custo Unitário', value: fmt(pricing.unitCostPrice) },
              { label: 'Markup', value: `${pricing.markup}%` },
              { label: 'Preço de Venda', value: fmt(pricing.salePrice), highlight: true },
              { label: 'Margem de Lucro', value: `${pricing.profitMargin.toFixed(1)}%` },
            ].map((item) => (
              <div key={item.label} style={{ textAlign: 'center', padding: '0.75rem', background: item.highlight ? 'var(--color-brown)' : 'var(--color-cream)', borderRadius: 'var(--radius)', color: item.highlight ? 'white' : 'inherit' }}>
                <div style={{ fontSize: item.highlight ? '1.25rem' : '1rem', fontWeight: 700 }}>{item.value}</div>
                <div style={{ fontSize: '0.75rem', opacity: 0.8 }}>{item.label}</div>
              </div>
            ))}
          </div>

          <h3 style={{ marginBottom: '0.75rem' }}>Breakdown por Ingrediente</h3>
          <table>
            <thead>
              <tr><th>Ingrediente</th><th>Quantidade</th><th>Custo Unit.</th><th>Total</th></tr>
            </thead>
            <tbody>
              {pricing.breakdown.map((item) => {
                const ing = ingredientMap.get(item.ingredientId);
                return (
                  <tr key={item.ingredientId}>
                    <td>{item.ingredientName}</td>
                    <td>{item.quantity} {ing?.unit ?? ''}</td>
                    <td>{fmt(item.unitCost)}</td>
                    <td className="currency">{fmt(item.totalCost)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="card">
        <h2 style={{ marginBottom: '1rem' }}>Produtos Cadastrados ({products.length})</h2>
        {products.length === 0 ? (
          <div className="empty-state">Nenhum produto cadastrado ainda.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Nome</th>
                <th>Rendimento</th>
                <th>Custo Unit.</th>
                <th>Markup</th>
                <th>Preço Venda</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>
                    <strong>{p.name}</strong>
                    {p.description && <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>{p.description}</div>}
                  </td>
                  <td>{p.yieldQuantity} {p.yieldUnit}</td>
                  <td className="currency">{fmt(p.unitCostPrice)}</td>
                  <td>{p.markupPercentage}%</td>
                  <td className="currency" style={{ fontWeight: 700 }}>{fmt(p.salePrice)}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
                      <button className="btn-secondary btn-sm" onClick={() => { void viewPricing(p.id); }}>Preços</button>
                      <button className="btn-secondary btn-sm" onClick={() => handleEdit(p)}>Editar</button>
                      <button className="btn-danger btn-sm" onClick={() => { void handleDelete(p.id); }}>Excluir</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
