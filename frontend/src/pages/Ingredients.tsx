import { useEffect, useState, useCallback } from 'react';
import { api } from '../api/client';
import type { Ingredient, Category, Fornecedor } from '../types';
import { UNIT_LABELS } from '../types';
import type { IngredientUnit } from '../types';

const UNITS: IngredientUnit[] = ['g', 'kg', 'ml', 'l', 'un', 'colher_sopa', 'colher_cha', 'xicara'];

const emptyForm = { name: '', unit: 'g' as IngredientUnit, unitCost: '', supplierId: '', categoryId: '', stock: '', minimumStock: '' };

export default function Ingredients() {
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [fornecedores, setFornecedores] = useState<Fornecedor[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const fmt = (n: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(n);

  const load = useCallback(async () => {
    try {
      const [ings, cats, forn] = await Promise.all([
        api.get<Ingredient[]>('/ingredients'),
        api.get<Category[]>('/categories?type=ingredient'),
        api.get<Fornecedor[]>('/fornecedores'),
      ]);
      setIngredients(ings);
      setCategories(cats);
      setFornecedores(forn);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const payload = {
        name: form.name,
        unit: form.unit,
        unitCost: parseFloat(form.unitCost),
        supplierId: form.supplierId || undefined,
        categoryId: form.categoryId || undefined,
        stock: form.stock ? parseFloat(form.stock) : undefined,
        minimumStock: form.minimumStock ? parseFloat(form.minimumStock) : undefined,
      };

      if (editing) {
        await api.put(`/ingredients/${editing}`, payload);
        showSuccess('Ingrediente atualizado!');
      } else {
        await api.post('/ingredients', payload);
        showSuccess('Ingrediente cadastrado!');
      }

      setForm(emptyForm);
      setEditing(null);
      await load();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Erro ao salvar');
    }
  };

  const handleEdit = (ing: Ingredient) => {
    setEditing(ing.id);
    setForm({
      name: ing.name,
      unit: ing.unit,
      unitCost: String(ing.unitCost),
      supplierId: ing.supplierId ?? '',
      categoryId: ing.categoryId ?? '',
      stock: ing.stock !== undefined ? String(ing.stock) : '',
      minimumStock: ing.minimumStock !== undefined ? String(ing.minimumStock) : '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Excluir ingrediente?')) return;
    try {
      await api.delete(`/ingredients/${id}`);
      showSuccess('Ingrediente removido!');
      await load();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Erro ao excluir');
    }
  };

  if (loading) return <div className="loading">Carregando...</div>;

  return (
    <div>
      <h1 style={{ marginBottom: '1.5rem' }}>🧂 Ingredientes</h1>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ marginBottom: '1rem' }}>{editing ? 'Editar Ingrediente' : 'Novo Ingrediente'}</h2>
        <form onSubmit={(e) => { void handleSubmit(e); }}>
          <div className="form-row">
            <div className="form-group">
              <label>Nome *</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required placeholder="Ex: Farinha de Trigo" />
            </div>
            <div className="form-group">
              <label>Unidade *</label>
              <select value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value as IngredientUnit })}>
                {UNITS.map((u) => <option key={u} value={u}>{UNIT_LABELS[u]} ({u})</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Custo por Unidade (R$) *</label>
              <input type="number" step="0.0001" min="0" value={form.unitCost} onChange={(e) => setForm({ ...form, unitCost: e.target.value })} required placeholder="0.0050" />
            </div>
            <div className="form-group">
              <label>Fornecedor</label>
              <select value={form.supplierId} onChange={(e) => setForm({ ...form, supplierId: e.target.value })}>
                <option value="">Sem fornecedor</option>
                {fornecedores.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Categoria</label>
              <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
                <option value="">Sem categoria</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Estoque Atual</label>
              <input type="number" step="0.001" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} placeholder="Opcional" />
            </div>
          </div>
          <div className="form-group" style={{ maxWidth: 300 }}>
            <label>Estoque Mínimo</label>
            <input type="number" step="0.001" min="0" value={form.minimumStock} onChange={(e) => setForm({ ...form, minimumStock: e.target.value })} placeholder="Para alertas de estoque baixo" />
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button type="submit" className="btn-primary">{editing ? 'Atualizar' : 'Cadastrar'}</button>
            {editing && <button type="button" className="btn-secondary" onClick={() => { setEditing(null); setForm(emptyForm); }}>Cancelar</button>}
          </div>
        </form>
      </div>

      <div className="card">
        <h2 style={{ marginBottom: '1rem' }}>Ingredientes Cadastrados ({ingredients.length})</h2>
        {ingredients.length === 0 ? (
          <div className="empty-state">Nenhum ingrediente cadastrado ainda.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Nome</th>
                <th>Unidade</th>
                <th>Custo Unitário</th>
                <th>Fornecedor</th>
                <th>Estoque</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {ingredients.map((ing) => {
                const isLow = ing.stock !== undefined && ing.minimumStock !== undefined && ing.stock <= ing.minimumStock;
                return (
                  <tr key={ing.id}>
                    <td>{ing.name}</td>
                    <td>{ing.unit}</td>
                    <td className="currency">{fmt(ing.unitCost)}/{ing.unit}</td>
                    <td>{fornecedores.find((f) => f.id === ing.supplierId)?.name ?? '—'}</td>
                    <td>
                      {ing.stock !== undefined ? (
                        <span className={`badge ${isLow ? 'badge-red' : 'badge-green'}`}>
                          {ing.stock} {ing.unit}
                        </span>
                      ) : '—'}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <button className="btn-secondary btn-sm" onClick={() => handleEdit(ing)}>Editar</button>
                        <button className="btn-danger btn-sm" onClick={() => { void handleDelete(ing.id); }}>Excluir</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
