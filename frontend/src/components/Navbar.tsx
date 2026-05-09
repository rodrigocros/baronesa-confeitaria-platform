import { NavLink } from 'react-router-dom';

export default function Navbar() {
  const linkStyle = ({ isActive }: { isActive: boolean }) => ({
    padding: '0.5rem 1rem',
    borderRadius: 'var(--radius)',
    fontWeight: 600,
    fontSize: '0.9rem',
    color: isActive ? 'white' : 'var(--color-cream)',
    background: isActive ? 'rgba(255,255,255,0.2)' : 'transparent',
    textDecoration: 'none',
    transition: 'all 0.2s',
  });

  return (
    <nav style={{
      background: 'linear-gradient(135deg, var(--color-brown) 0%, var(--color-brown-light) 100%)',
      padding: '0.75rem 1rem',
      boxShadow: 'var(--shadow-md)',
    }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        <span style={{ color: 'var(--color-gold)', fontWeight: 700, fontSize: '1.2rem', marginRight: '1rem' }}>
          🍰 Baronesa Confeitaria
        </span>
        <NavLink to="/dashboard" style={linkStyle}>Dashboard</NavLink>
        <NavLink to="/ingredients" style={linkStyle}>Ingredientes</NavLink>
        <NavLink to="/products" style={linkStyle}>Produtos</NavLink>
        <NavLink to="/categories" style={linkStyle}>Categorias</NavLink>
        <NavLink to="/fornecedores" style={linkStyle}>Fornecedores</NavLink>
      </div>
    </nav>
  );
}
