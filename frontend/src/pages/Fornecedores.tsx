import { useEffect, useState, useCallback } from 'react';
import { api } from '../api/client';
import type { Fornecedor } from '../types';

const emptyForm = { name: '', cnpj: '', phone: '', email: '' };

export default function Fornecedores() {
  const [fornecedores, setFornecedores] = useState<Fornecedor[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const data = await api.get<Fornecedor[]>('/fornecedores');
      setFornecedores(data);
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
        cnpj: form.cnpj || undefined,
        phone: form.phone || undefined,
        email: form.email || undefined,
      };

      if (editing) {
        await api.put(`/fornecedores/${editing}`, payload);
        showSuccess('Fornecedor atualizado!');
      } else {
        await api.post('/fornecedores', payload);
        showSuccess('Fornecedor cadastrado!');
      }

      setForm(emptyForm);
      setEditing(null);
      await load();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Erro ao salvar');
    }
  };

  const handleEdit = (f: Fornecedor) => {
    setEditing(f.id);
    setForm({
      name: f.name,
      cnpj: f.cnpj ?? '',
      phone: f.phone ?? '',
      email: f.email ?? '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Excluir fornecedor?')) return;
    try {
      await api.delete(`/fornecedores/${id}`);
      showSuccess('Fornecedor removido!');
      await load();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Erro ao excluir');
    }
  };

  if (loading) return <div className="loading">Carregando...</div>;

  return (
    <div>
      <h1 style={{ marginBottom: '1.5rem' }}>🏭 Fornecedores</h1>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ marginBottom: '1rem' }}>{editing ? 'Editar Fornecedor' : 'Novo Fornecedor'}</h2>
        <form onSubmit={(e) => { void handleSubmit(e); }}>
          <div className="form-row">
            <div className="form-group">
              <label>Nome *</label>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
                placeholder="Ex: Moinho Santo Antonio"
              />
            </div>
            <div className="form-group">
              <label>CNPJ</label>
              <input
                value={form.cnpj}
                onChange={(e) => setForm({ ...form, cnpj: e.target.value })}
                placeholder="00.000.000/0000-00"
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Telefone</label>
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="(11) 99999-9999"
              />
            </div>
            <div className="form-group">
              <label>E-mail</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="contato@fornecedor.com.br"
              />
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button type="submit" className="btn-primary">{editing ? 'Atualizar' : 'Cadastrar'}</button>
            {editing && (
              <button type="button" className="btn-secondary" onClick={() => { setEditing(null); setForm(emptyForm); }}>
                Cancelar
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="card">
        <h2 style={{ marginBottom: '1rem' }}>Fornecedores Cadastrados ({fornecedores.length})</h2>
        {fornecedores.length === 0 ? (
          <div className="empty-state">Nenhum fornecedor cadastrado ainda.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Nome</th>
                <th>CNPJ</th>
                <th>Telefone</th>
                <th>E-mail</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {fornecedores.map((f) => (
                <tr key={f.id}>
                  <td>{f.name}</td>
                  <td>{f.cnpj ?? '—'}</td>
                  <td>{f.phone ?? '—'}</td>
                  <td>{f.email ?? '—'}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <button className="btn-secondary btn-sm" onClick={() => handleEdit(f)}>Editar</button>
                      <button className="btn-danger btn-sm" onClick={() => { void handleDelete(f.id); }}>Excluir</button>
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
