import { useEffect, useState, useCallback } from 'react';
import { api } from '../api/client';
import type { Category, CategoryType } from '../types';

const emptyForm = { name: '', description: '', type: 'ingredient' as CategoryType };

export default function Categories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const cats = await api.get<Category[]>('/categories');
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const payload = { name: form.name, description: form.description || undefined, type: form.type };
      if (editing) {
        await api.put(`/categories/${editing}`, payload);
        showSuccess('Categoria atualizada!');
      } else {
        await api.post('/categories', payload);
        showSuccess('Categoria cadastrada!');
      }
      setForm(emptyForm);
      setEditing(null);
      await load();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Erro ao salvar');
    }
  };

  const handleEdit = (cat: Category) => {
    setEditing(cat.id);
    setForm({ name: cat.name, description: cat.description ?? '', type: cat.type });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Excluir categoria?')) return;
    try {
      await api.delete(`/categories/${id}`);
      showSuccess('Categoria removida!');
      await load();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Erro ao excluir');
    }
  };

  if (loading) return <div className="loading">Carregando...</div>;

  const ingredientCats = categories.filter((c) => c.type === 'ingredient');
  const productCats = categories.filter((c) => c.type === 'product');

  return (
    <div>
      <h1 style={{ marginBottom: '1.5rem' }}>🏷️ Categorias</h1>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ marginBottom: '1rem' }}>{editing ? 'Editar Categoria' : 'Nova Categoria'}</h2>
        <form onSubmit={(e) => { void handleSubmit(e); }}>
          <div className="form-row">
            <div className="form-group">
              <label>Nome *</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required placeholder="Ex: Farinhas e Amidos" />
            </div>
            <div className="form-group">
              <label>Tipo *</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as CategoryType })}>
                <option value="ingredient">Ingrediente</option>
                <option value="product">Produto</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Descrição</label>
            <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Opcional" />
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button type="submit" className="btn-primary">{editing ? 'Atualizar' : 'Cadastrar'}</button>
            {editing && <button type="button" className="btn-secondary" onClick={() => { setEditing(null); setForm(emptyForm); }}>Cancelar</button>}
          </div>
        </form>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        {[
          { title: '🧂 Categorias de Ingredientes', items: ingredientCats },
          { title: '🎂 Categorias de Produtos', items: productCats },
        ].map(({ title, items }) => (
          <div key={title} className="card">
            <h2 style={{ marginBottom: '1rem', fontSize: '1rem' }}>{title} ({items.length})</h2>
            {items.length === 0 ? (
              <div className="empty-state" style={{ padding: '1rem' }}>Nenhuma categoria</div>
            ) : (
              <table>
                <thead><tr><th>Nome</th><th>Ações</th></tr></thead>
                <tbody>
                  {items.map((cat) => (
                    <tr key={cat.id}>
                      <td>
                        <strong>{cat.name}</strong>
                        {cat.description && <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{cat.description}</div>}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.3rem' }}>
                          <button className="btn-secondary btn-sm" onClick={() => handleEdit(cat)}>Editar</button>
                          <button className="btn-danger btn-sm" onClick={() => { void handleDelete(cat.id); }}>Excluir</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
