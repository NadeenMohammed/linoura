import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, formatPrice } from '../services/api';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { SEO } from '../components/SEO';

export function AuthPage({ defaultMode = 'login' }) {
  const { loginCustomer, registerCustomer, showToast } = useStore();
  const navigate = useNavigate();
  const [mode, setMode] = useState(defaultMode);
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', phone: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'login') {
        await loginCustomer(form.email, form.password);
        showToast('Welcome back');
        navigate('/account');
      } else if (mode === 'register') {
        await registerCustomer(form);
        showToast('Account created');
        navigate('/account');
      } else {
        const res = await api.post('/auth/forgot-password', { email: form.email });
        showToast(res.data.message);
        setMode('login');
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Authentication failed', 'danger');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SEO title={mode === 'login' ? 'Sign In' : mode === 'register' ? 'Create Account' : 'Reset Password'} />
      <div className="container py-5" style={{ maxWidth: 460 }}>
        <div className="text-center mb-4">
          <div className="sln-eyebrow mb-2">Client Account</div>
          <h1 className="sln-section-title">
            {mode === 'login' ? 'Sign In' : mode === 'register' ? 'Create Account' : 'Reset Password'}
          </h1>
        </div>
        <form onSubmit={handleSubmit} className="p-4 border bg-white d-flex flex-column gap-3">
          {mode === 'register' && (
            <div className="row g-2">
              <div className="col-6">
                <input required className="sln-input" placeholder="First Name" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
              </div>
              <div className="col-6">
                <input required className="sln-input" placeholder="Last Name" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
              </div>
            </div>
          )}
          <input required type="email" className="sln-input" placeholder="Email Address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          {mode !== 'forgot' && (
            <input required type="password" className="sln-input" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          )}
          <button type="submit" disabled={loading} className="btn-sln-primary w-100 mt-1">
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : mode === 'register' ? 'Create Account' : 'Send Reset Link'}
          </button>
          <div className="d-flex justify-content-between pt-2" style={{ fontSize: 12.5 }}>
            {mode === 'login' ? (
              <>
                <button type="button" className="btn btn-link p-0 text-muted" onClick={() => setMode('forgot')}>Forgot password?</button>
                <button type="button" className="btn btn-link p-0 text-dark" onClick={() => setMode('register')}>Create account</button>
              </>
            ) : (
              <button type="button" className="btn btn-link p-0 text-dark" onClick={() => setMode('login')}>Back to Sign In</button>
            )}
          </div>
        </form>
      </div>
    </>
  );
}

export function AccountPage() {
  const { user, logoutCustomer, settings, showToast } = useStore();
  const [orders, setOrders] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [tab, setTab] = useState('orders');

  useEffect(() => {
    if (!user) return;
    api.get('/account/orders').then((res) => setOrders(res.data.data || [])).catch(() => {});
    api.get('/account/addresses').then((res) => setAddresses(res.data.data || [])).catch(() => {});
  }, [user]);

  if (!user) {
    return (
      <div className="container py-5 text-center">
        <h2 className="sln-section-title mb-3">My Account</h2>
        <p className="text-muted mb-4">Sign in to view your order history and saved addresses.</p>
        <Link to="/login" className="btn-sln-primary">Sign In</Link>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="d-flex justify-content-between align-items-end mb-4 flex-wrap gap-3">
        <div>
          <div className="sln-eyebrow mb-1">Welcome</div>
          <h1 className="sln-section-title m-0">{user.customer?.firstName} {user.customer?.lastName}</h1>
        </div>
        <button type="button" className="btn-sln-outline" onClick={logoutCustomer}>Sign Out</button>
      </div>

      <div className="d-flex gap-3 border-bottom mb-4">
        {['orders', 'addresses', 'profile'].map((t) => (
          <button
            key={t}
            type="button"
            className={`btn rounded-0 border-0 pb-2 text-uppercase ${tab === t ? 'border-bottom border-dark text-dark' : 'text-muted'}`}
            style={{ fontSize: 11.5, letterSpacing: '0.14em' }}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'orders' && (
        orders.length === 0 ? <p className="text-muted">You have not placed any orders yet.</p> : (
          <div className="table-responsive">
            <table className="table">
              <thead><tr><th>Order</th><th>Date</th><th>Status</th><th>Total</th></tr></thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td><Link to={`/order-confirmation/${o.orderNumber}`}>{o.orderNumber}</Link></td>
                    <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                    <td>{o.status}</td>
                    <td>{formatPrice(o.total, settings?.currency || 'AED')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      {tab === 'addresses' && (
        addresses.length === 0 ? <p className="text-muted">No saved addresses yet.</p> : (
          <div className="row g-3">
            {addresses.map((a) => (
              <div key={a.id} className="col-md-4">
                <div className="p-3 border bg-white">
                  <div className="sln-eyebrow">{a.label}</div>
                  <div className="fw-medium">{a.fullName}</div>
                  <div style={{ fontSize: 13 }}>{a.street}, {a.city}</div>
                  <div style={{ fontSize: 12.5 }} className="text-muted">{a.phone}</div>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {tab === 'profile' && (
        <div className="p-4 border bg-white" style={{ maxWidth: 500 }}>
          <div className="mb-2"><strong>Email:</strong> {user.email}</div>
          <div className="mb-2"><strong>Name:</strong> {user.customer?.firstName} {user.customer?.lastName}</div>
          <button type="button" className="btn-sln-outline mt-3" onClick={() => showToast('Profile verified')}>
            Account Active
          </button>
        </div>
      )}
    </div>
  );
}

export function WishlistPage() {
  const { wishlist } = useStore();
  return (
    <>
      <SEO title="Wishlist" />
      <div className="container-fluid px-3 px-lg-5 py-5">
        <div className="sln-eyebrow mb-2">Curated Selection</div>
        <h1 className="sln-section-title mb-5">Wishlist ({wishlist.length})</h1>
        {wishlist.length === 0 ? (
          <div className="text-center py-5 border" style={{ background: 'var(--sln-ivory)' }}>
            <p className="text-muted mb-4">Your wishlist is currently empty.</p>
            <Link to="/collections/all" className="btn-sln-primary">Explore Pieces</Link>
          </div>
        ) : (
          <div className="row g-3 g-md-4">
            {wishlist.map((w) => (
              <div key={w.id} className="col-6 col-md-4 col-xl-3">
                <ProductCard product={w.product} />
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
