import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { adminApi } from '../../services/api';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await adminApi.post('/login', { email, password });
      localStorage.setItem('sln_admin_token', res.data.token);
      navigate('/admin');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center p-3" style={{ background: '#f4f2ee' }}>
      <div className="bg-white border p-4 p-md-5 w-100" style={{ maxWidth: 420 }}>
        <div className="text-center mb-4">
          <div className="d-inline-block px-3 py-2 mb-2" style={{ background: 'var(--ln-navy)' }}>
            <img src="/linoura-logo.png" alt="LINOURA" style={{ height: 18 }} />
          </div>
          <div className="sln-eyebrow">Admin Dashboard</div>
        </div>
        {error && <div className="alert alert-danger rounded-0 py-2" style={{ fontSize: 13 }}>{error}</div>}
        <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
          <div>
            <label className="sln-eyebrow d-block mb-1">Admin Email</label>
            <input required type="email" className="sln-input" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="sln-eyebrow d-block mb-1">Password</label>
            <input required type="password" className="sln-input" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <button type="submit" disabled={loading} className="btn-sln-primary w-100 mt-2">
            {loading ? 'Signing In...' : 'Sign In to Dashboard'}
          </button>
        </form>
        <div className="text-center mt-4">
          <Link to="/" className="text-muted" style={{ fontSize: 12 }}>← Return to Storefront</Link>
        </div>
      </div>
    </div>
  );
}
