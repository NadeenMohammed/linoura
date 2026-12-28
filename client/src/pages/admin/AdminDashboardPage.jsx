import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { adminApi, formatPrice } from '../../services/api';

export function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    setError('');
    adminApi
      .get('/dashboard')
      .then((res) => setStats(res.data.data))
      .catch((err) => setError(err.response?.data?.message || 'Unable to load dashboard analytics.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  if (loading) return <div className="text-muted">Loading real-time dashboard analytics...</div>;
  if (!stats) {
    return (
      <div className="alert alert-warning rounded-0 d-flex justify-content-between align-items-center">
        <span>{error || 'Unable to load analytics.'}</span>
        <button type="button" className="btn-sln-outline py-1 px-3" onClick={load}>Retry</button>
      </div>
    );
  }

  const kpis = [
    { label: 'Total Revenue', value: formatPrice(stats.totalRevenue) },
    { label: 'Total Orders', value: stats.totalOrders },
    { label: 'Pending Orders', value: stats.pendingOrders },
    { label: 'Completed Orders', value: stats.completedOrders },
    { label: 'Total Products', value: stats.totalProducts },
    { label: 'Categories', value: stats.totalCategories },
    { label: 'Customers', value: stats.totalCustomers },
  ];

  return (
    <div>
      <div className="d-flex justify-content-between align-items-end mb-4 flex-wrap gap-2">
        <div>
          <div className="sln-eyebrow">Analytics</div>
          <h1 className="sln-section-title m-0" style={{ fontSize: 32 }}>Dashboard Overview</h1>
        </div>
        <Link to="/admin/products" className="btn-sln-primary">Manage Products</Link>
      </div>

      <div className="row g-3 mb-4">
        {kpis.map((k) => (
          <div key={k.label} className="col-6 col-md-4 col-xl-3">
            <div className="sln-admin-card h-100">
              <div className="sln-eyebrow mb-1" style={{ fontSize: 10 }}>{k.label}</div>
              <div className="font-serif" style={{ fontSize: 28 }}>{k.value}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-4">
        <div className="col-xl-8">
          <div className="sln-admin-card h-100">
            <div className="sln-eyebrow mb-3">Revenue (Last 6 Months)</div>
            <div style={{ width: '100%', height: 280 }}>
              <ResponsiveContainer>
                <BarChart data={stats.salesSeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ece6dc" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="revenue" fill="#171614" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="col-xl-4">
          <div className="sln-admin-card h-100">
            <div className="sln-eyebrow mb-3">Best-Selling Pieces</div>
            <div className="d-flex flex-column gap-3">
              {stats.bestSellers.map((p) => (
                <div key={p.id} className="d-flex align-items-center gap-3 pb-2 border-bottom">
                  {p.imageUrl && (
                    <img src={p.imageUrl} alt={p.name} style={{ width: 44, height: 52, objectFit: 'cover' }} />
                  )}
                  <div className="flex-grow-1">
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{p.name}</div>
                    <div className="text-muted" style={{ fontSize: 11 }}>{p.salesCount} sold · Stock {p.stock}</div>
                  </div>
                  <div style={{ fontSize: 12.5 }}>{formatPrice(p.price)}</div>
                </div>
              ))}
              {stats.bestSellers.length === 0 && <div className="text-muted" style={{ fontSize: 13 }}>No sales yet.</div>}
            </div>
          </div>
        </div>

        <div className="col-12">
          <div className="sln-admin-card">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div className="sln-eyebrow">Recent Orders</div>
              <Link to="/admin/orders" className="sln-link-underline">View All</Link>
            </div>
            <div className="table-responsive">
              <table className="table table-sm mb-0">
                <thead>
                  <tr><th>Order #</th><th>Customer</th><th>Status</th><th>Payment</th><th>Total</th></tr>
                </thead>
                <tbody>
                  {stats.recentOrders.map((o) => (
                    <tr key={o.id}>
                      <td>{o.orderNumber}</td>
                      <td>{o.firstName} {o.lastName}</td>
                      <td><span className="badge bg-light text-dark border rounded-0">{o.status}</span></td>
                      <td>{o.paymentStatus}</td>
                      <td>{formatPrice(o.total, o.currency)}</td>
                    </tr>
                  ))}
                  {stats.recentOrders.length === 0 && (
                    <tr><td colSpan={5} className="text-muted">No orders placed yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
