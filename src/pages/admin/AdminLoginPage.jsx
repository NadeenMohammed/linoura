import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { adminApi } from '../../services/api';
import { useStore } from '../../context/StoreContext';
import { SEO } from '../../components/SEO';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const { settings } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const logoSrc = settings?.logoUrl || '/linoura-logo.png';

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
    <>
      <SEO title="Admin Login" />
      <div
        className="min-vh-100 d-flex align-items-center justify-content-center p-3"
        style={{ background: 'var(--ln-bg, #f4f2ee)' }}
      >
        <div
          className="bg-white border p-4 p-md-5 w-100"
          style={{
            maxWidth: 420,
            borderColor: 'var(--ln-border, #e2e4e8)',
            boxShadow: '0 10px 30px rgba(12, 19, 29, 0.06)',
          }}
        >
          <div className="text-center mb-4">
            <div
              className="d-inline-flex align-items-center justify-content-center px-4 py-2 mb-3"
              style={{ background: 'var(--ln-navy, #0c131d)' }}
            >
              <img
                src={logoSrc}
                alt={settings?.storeName || 'LINOURA'}
                style={{ height: 20, width: 'auto', maxWidth: 180, objectFit: 'contain' }}
              />
            </div>
            <div className="sln-eyebrow">Admin Dashboard</div>
          </div>

          {error && (
            <div className="alert alert-danger rounded-0 py-2 mb-3" style={{ fontSize: 13 }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
            <div>
              <label htmlFor="admin-email" className="sln-eyebrow d-block mb-1">
                Admin Email
              </label>
              <input
                id="admin-email"
                required
                type="email"
                autoComplete="email"
                placeholder="admin@linoura.com"
                className="sln-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="sln-eyebrow d-block mb-1">
                Password
              </label>
              <div className="position-relative">
                <input
                  id="admin-password"
                  required
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  className="sln-input pe-5"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="btn border-0 p-0 position-absolute top-50 translate-middle-y d-flex align-items-center"
                  style={{ right: 12, color: 'var(--ln-warm-gray, #8b8f96)' }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-sln-primary w-100 mt-2 py-3"
            >
              {loading ? 'Signing In...' : 'Sign In to Dashboard'}
            </button>
          </form>

          <div className="text-center mt-4 pt-3 border-top">
            <Link to="/" className="text-muted" style={{ fontSize: 12 }}>
              ← Return to Storefront
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
