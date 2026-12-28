import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit2, Plus, Trash2 } from 'lucide-react';
import { adminApi, formatPrice } from '../../services/api';
import { ImageUploadField } from '../../components/ImageUploadField';

const DEFAULT_COLORS = {
  navy: '#0c131d',
  navyDeep: '#080d14',
  gold: '#e2b982',
  bg: '#f3f4f6',
  surface: '#ffffff',
  text: '#111315',
  headerLogoHeight: 22,
  footerLogoHeight: 22,
};

// ── Categories ───────────────────────────────────────────────
export function AdminCategoriesPage() {
  const [cats, setCats] = useState([]);
  const [form, setForm] = useState({ name: '', parentId: '', description: '', imageUrl: '', bannerUrl: '', sortOrder: 0, isFeatured: false });

  const load = () => adminApi.get('/categories').then((r) => setCats(r.data.data || [])).catch(() => {});
  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault();
    await adminApi.post('/categories', { ...form, parentId: form.parentId || null });
    setForm({ name: '', parentId: '', description: '', imageUrl: '', bannerUrl: '', sortOrder: 0, isFeatured: false });
    load();
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-end mb-4 flex-wrap gap-2">
        <div><div className="sln-eyebrow">Taxonomy</div><h1 className="sln-section-title m-0" style={{ fontSize: 32 }}>Categories</h1></div>
        <Link to="/admin/categories/new" className="btn-sln-primary"><Plus size={15} /> Add Category</Link>
      </div>
      <div className="sln-admin-card">
        <table className="table table-sm align-middle mb-0">
          <thead><tr><th>Image</th><th>Name</th><th>Slug</th><th>Products</th><th>Order</th><th>Actions</th></tr></thead>
          <tbody>
            {cats.map((c) => (
              <tr key={c.id}>
                <td>{c.imageUrl ? <img src={c.imageUrl} alt="" style={{ width: 42, height: 42, objectFit: 'cover' }} /> : <span className="text-muted">—</span>}</td>
                <td><Link to={`/admin/categories/${c.id}/edit`}>{c.parentId ? '↳ ' : ''}{c.name}</Link></td>
                <td className="text-muted">{c.slug}</td>
                <td>{c._count?.products || 0}</td>
                <td>{c.sortOrder}</td>
                <td>
                  <div className="d-flex gap-1">
                    <Link to={`/admin/categories/${c.id}/edit`} className="btn btn-sm btn-outline-dark rounded-0" title="Edit"><Edit2 size={13} /></Link>
                    <button type="button" className="btn btn-sm btn-outline-danger rounded-0" onClick={async () => { await adminApi.delete(`/categories/${c.id}`); load(); }}><Trash2 size={13} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Brands ───────────────────────────────────────────────────
export function AdminBrandsPage() {
  const [brands, setBrands] = useState([]);
  const [form, setForm] = useState({ name: '', origin: '', description: '', logoUrl: '', bannerUrl: '', isFeatured: true });

  const load = () => adminApi.get('/brands').then((r) => setBrands(r.data.data || [])).catch(() => {});
  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault();
    await adminApi.post('/brands', form);
    setForm({ name: '', origin: '', description: '', logoUrl: '', bannerUrl: '', isFeatured: true });
    load();
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-end mb-4 flex-wrap gap-2">
        <div><div className="sln-eyebrow">Design Houses</div><h1 className="sln-section-title m-0" style={{ fontSize: 32 }}>Brands</h1></div>
        <Link to="/admin/brands/new" className="btn-sln-primary"><Plus size={15} /> Add Brand</Link>
      </div>
      <div className="sln-admin-card">
        <table className="table table-sm align-middle mb-0">
          <thead><tr><th>Image</th><th>Name</th><th>Origin</th><th>Products</th><th>Actions</th></tr></thead>
          <tbody>
            {brands.map((b) => (
              <tr key={b.id}>
                <td>{(b.bannerUrl || b.logoUrl) ? <img src={b.bannerUrl || b.logoUrl} alt="" style={{ width: 42, height: 42, objectFit: 'cover' }} /> : <span className="text-muted">—</span>}</td>
                <td><Link to={`/admin/brands/${b.id}/edit`}>{b.name}</Link></td>
                <td>{b.origin || '—'}</td>
                <td>{b._count?.products || 0}</td>
                <td>
                  <div className="d-flex gap-1">
                    <Link to={`/admin/brands/${b.id}/edit`} className="btn btn-sm btn-outline-dark rounded-0" title="Edit"><Edit2 size={13} /></Link>
                    <button type="button" className="btn btn-sm btn-outline-danger rounded-0" onClick={async () => { await adminApi.delete(`/brands/${b.id}`); load(); }}><Trash2 size={13} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Orders ───────────────────────────────────────────────────
export function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const load = () => adminApi.get('/orders').then((r) => setOrders(r.data.data || [])).catch(() => {});
  useEffect(() => { load(); }, []);

  const updateStatus = async (id, status) => {
    await adminApi.put(`/orders/${id}`, { status });
    load();
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-end mb-4">
        <div><div className="sln-eyebrow">Fulfillment</div><h1 className="sln-section-title m-0" style={{ fontSize: 32 }}>Orders</h1></div>
        <button type="button" className="btn-sln-outline" onClick={() => window.print()}>Print Orders</button>
      </div>
      <div className="sln-admin-card">
        <div className="table-responsive">
          <table className="table table-sm align-middle mb-0">
            <thead><tr><th>Order #</th><th>Customer</th><th>City</th><th>Total</th><th>Payment</th><th>Status</th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td><Link to={`/admin/orders/${o.id}/edit`}>{o.orderNumber}</Link></td>
                  <td>{o.firstName} {o.lastName}<div className="text-muted" style={{ fontSize: 11 }}>{o.email}</div></td>
                  <td>{o.city}</td>
                  <td>{formatPrice(o.total, o.currency)}</td>
                  <td>{o.paymentStatus}</td>
                  <td>
                    <div className="d-flex align-items-center gap-2">
                      <select className="sln-select py-1" style={{ width: 130 }} value={o.status} onChange={(e) => updateStatus(o.id, e.target.value)}>
                        {['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'].map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                      <Link to={`/admin/orders/${o.id}/edit`} className="btn btn-sm btn-outline-dark rounded-0" title="Edit order"><Edit2 size={13} /></Link>
                    </div>
                  </td>
                </tr>
              ))}
              {orders.length === 0 && <tr><td colSpan={6} className="text-muted">No orders yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ── Customers ────────────────────────────────────────────────
export function AdminCustomersPage() {
  const [customers, setCustomers] = useState([]);
  useEffect(() => { adminApi.get('/customers').then((r) => setCustomers(r.data.data || [])).catch(() => {}); }, []);

  return (
    <div>
      <div className="mb-4"><div className="sln-eyebrow">CRM</div><h1 className="sln-section-title m-0" style={{ fontSize: 32 }}>Customers</h1></div>
      <div className="sln-admin-card">
        <table className="table table-sm mb-0">
          <thead><tr><th>Name</th><th>Email</th><th>Orders</th><th>Total Spent</th></tr></thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c.id}>
                <td>{c.firstName} {c.lastName}</td>
                <td>{c.user?.email}</td>
                <td>{c.orderCount}</td>
                <td>{formatPrice(c.totalSpent)}</td>
              </tr>
            ))}
            {customers.length === 0 && <tr><td colSpan={4} className="text-muted">No registered customers yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Content & Banners ────────────────────────────────────────
export function AdminContentPage() {
  const [banners, setBanners] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [form, setForm] = useState({ placement: 'hero', title: '', subtitle: '', imageUrl: '', ctaLabel: 'Explore', ctaUrl: '/collections/all' });

  const load = () => {
    adminApi.get('/banners').then((r) => setBanners(r.data.data || [])).catch(() => {});
    adminApi.get('/newsletter').then((r) => setSubscribers(r.data.data || [])).catch(() => {});
  };
  useEffect(() => { load(); }, []);

  const saveBanner = async (e) => {
    e.preventDefault();
    await adminApi.post('/banners', form);
    setForm({ placement: 'hero', title: '', subtitle: '', imageUrl: '', ctaLabel: 'Explore', ctaUrl: '/collections/all' });
    load();
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-end mb-4 flex-wrap gap-2">
        <div><div className="sln-eyebrow">CMS</div><h1 className="sln-section-title m-0" style={{ fontSize: 32 }}>Content &amp; Banners</h1></div>
        <Link to="/admin/content/new" className="btn-sln-primary"><Plus size={15} /> Add Banner</Link>
      </div>
      <div className="sln-admin-card mb-4">
        <h5 className="sln-eyebrow mb-3">Active Banners ({banners.length})</h5>
        <div className="row g-3">
          {banners.map((b) => (
            <div key={b.id} className="col-md-4">
              <div className="border p-2">
                <img src={b.imageUrl} alt="" style={{ width: '100%', height: 120, objectFit: 'cover' }} className="mb-2" />
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <div className="sln-eyebrow" style={{ fontSize: 9.5 }}>{b.placement}</div>
                    <div style={{ fontSize: 13 }}>{b.title}</div>
                  </div>
                  <div className="d-flex gap-1">
                    <Link to={`/admin/content/${b.id}/edit`} className="btn btn-sm btn-outline-dark rounded-0" title="Edit"><Edit2 size={13} /></Link>
                    <button type="button" className="btn btn-sm btn-outline-danger rounded-0" onClick={async () => { await adminApi.delete(`/banners/${b.id}`); load(); }}><Trash2 size={13} /></button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="sln-admin-card">
        <h5 className="sln-eyebrow mb-2">Newsletter Subscribers ({subscribers.length})</h5>
        <div style={{ fontSize: 13 }}>{subscribers.map((s) => s.email).join(', ') || 'No subscribers yet.'}</div>
      </div>
    </div>
  );
}

// ── Settings ─────────────────────────────────────────────────
export function AdminSettingsPage() {
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  const load = () => {
    setError('');
    adminApi
      .get('/settings')
      .then((r) => setForm(r.data.data))
      .catch((err) => setError(err.response?.data?.message || 'Unable to load settings. Please check the API server and try again.'));
  };

  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await adminApi.put('/settings', form);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save settings');
    }
  };

  if (error && !form) {
    return (
      <div className="alert alert-danger rounded-0 d-flex justify-content-between align-items-center">
        <span>{error}</span>
        <button type="button" className="btn-sln-outline py-1 px-3" onClick={load}>Retry</button>
      </div>
    );
  }
  if (!form) return <div className="text-muted">Loading settings...</div>;

  const colors = { ...DEFAULT_COLORS, ...(form.themeColors || {}) };
  const updateColor = (key, val) =>
    setForm((prev) => ({
      ...prev,
      themeColors: { ...DEFAULT_COLORS, ...(prev.themeColors || {}), [key]: val },
    }));

  const colorFields = [
    { key: 'navy', label: 'Header / Footer Color' },
    { key: 'navyDeep', label: 'Announcement Bar Color' },
    { key: 'gold', label: 'Accent / Button Gold' },
    { key: 'bg', label: 'Page Background' },
    { key: 'surface', label: 'Card Surface' },
    { key: 'text', label: 'Primary Text' },
  ];

  return (
    <div>
      <div className="mb-4"><div className="sln-eyebrow">Configuration</div><h1 className="sln-section-title m-0" style={{ fontSize: 32 }}>Store Settings</h1></div>
      {saved && <div className="alert alert-success rounded-0">Settings saved — refresh storefront to see updated logo &amp; colors.</div>}
      {error && <div className="alert alert-danger rounded-0">{error}</div>}
      <form onSubmit={save} className="d-flex flex-column gap-4">
        {/* Branding & Logos */}
        <div className="sln-admin-card">
          <h5 className="sln-eyebrow mb-3">Branding &amp; Logo Upload</h5>
          <div className="row g-4">
            <div className="col-md-6">
              <ImageUploadField
                label="Header & Footer Logo"
                folder="branding"
                value={form.logoUrl || ''}
                onChange={(url) => setForm({ ...form, logoUrl: url })}
                previewHeight={56}
              />
            </div>
            <div className="col-md-6">
              <ImageUploadField
                label="Browser Favicon"
                folder="branding"
                value={form.faviconUrl || ''}
                onChange={(url) => setForm({ ...form, faviconUrl: url })}
                previewHeight={42}
              />
            </div>
            <div className="col-md-6">
              <label className="sln-eyebrow d-block mb-1">
                Header Logo Height: <strong>{colors.headerLogoHeight}px</strong>
              </label>
              <div className="d-flex align-items-center gap-3">
                <input
                  type="range"
                  className="form-range flex-grow-1"
                  min={14}
                  max={80}
                  value={colors.headerLogoHeight}
                  onChange={(e) => updateColor('headerLogoHeight', Number(e.target.value))}
                />
                <input
                  type="number"
                  className="sln-input py-1 text-center"
                  style={{ width: 72 }}
                  min={14}
                  max={120}
                  value={colors.headerLogoHeight}
                  onChange={(e) => updateColor('headerLogoHeight', Number(e.target.value) || 22)}
                />
              </div>
              {form.logoUrl && (
                <div className="mt-2 px-3 py-2 d-inline-block" style={{ background: colors.navy }}>
                  <img src={form.logoUrl} alt="Header preview" style={{ height: colors.headerLogoHeight, width: 'auto' }} />
                </div>
              )}
            </div>
            <div className="col-md-6">
              <label className="sln-eyebrow d-block mb-1">
                Footer Logo Height: <strong>{colors.footerLogoHeight}px</strong>
              </label>
              <div className="d-flex align-items-center gap-3">
                <input
                  type="range"
                  className="form-range flex-grow-1"
                  min={14}
                  max={100}
                  value={colors.footerLogoHeight}
                  onChange={(e) => updateColor('footerLogoHeight', Number(e.target.value))}
                />
                <input
                  type="number"
                  className="sln-input py-1 text-center"
                  style={{ width: 72 }}
                  min={14}
                  max={140}
                  value={colors.footerLogoHeight}
                  onChange={(e) => updateColor('footerLogoHeight', Number(e.target.value) || 22)}
                />
              </div>
              {form.logoUrl && (
                <div className="mt-2 px-3 py-2 d-inline-block" style={{ background: colors.navy }}>
                  <img src={form.logoUrl} alt="Footer preview" style={{ height: colors.footerLogoHeight, width: 'auto' }} />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Theme Colors */}
        <div className="sln-admin-card">
          <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
            <h5 className="sln-eyebrow m-0">Theme Colors</h5>
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary rounded-0"
              onClick={() => setForm({ ...form, themeColors: { ...DEFAULT_COLORS } })}
            >
              Reset Default Colors
            </button>
          </div>
          <div className="row g-3">
            {colorFields.map(({ key, label }) => (
              <div key={key} className="col-6 col-md-4">
                <label className="sln-eyebrow d-block mb-1" style={{ fontSize: 10 }}>{label}</label>
                <div className="d-flex align-items-center gap-2">
                  <input
                    type="color"
                    value={colors[key]}
                    onChange={(e) => updateColor(key, e.target.value)}
                    style={{ width: 42, height: 38, border: '1px solid var(--ln-border-strong)', padding: 2, cursor: 'pointer' }}
                  />
                  <input
                    type="text"
                    className="sln-input py-2"
                    value={colors[key]}
                    onChange={(e) => updateColor(key, e.target.value)}
                  />
                </div>
              </div>
            ))}
          </div>
          {/* Live Mini Preview */}
          <div className="mt-4 border overflow-hidden" style={{ background: colors.bg }}>
            <div className="px-3 py-1 text-center text-white" style={{ background: colors.navyDeep, fontSize: 10, letterSpacing: '0.1em' }}>
              ANNOUNCEMENT BAR PREVIEW
            </div>
            <div className="px-3 py-2 d-flex justify-content-between align-items-center" style={{ background: colors.navy, color: '#fff' }}>
              <span style={{ fontSize: 12 }}>{form.storeName || 'LINOURA'}</span>
              <span className="px-3 py-1 rounded-pill" style={{ background: colors.gold, color: colors.text, fontSize: 10, fontWeight: 600 }}>
                SUBSCRIBE
              </span>
            </div>
            <div className="p-3">
              <div className="p-2 border" style={{ background: colors.surface, color: colors.text, fontSize: 12 }}>
                Live card surface &amp; text preview
              </div>
            </div>
          </div>
        </div>

        {/* General Store Details */}
        <div className="sln-admin-card">
          <h5 className="sln-eyebrow mb-3">General Details</h5>
          <div className="row g-3">
            <div className="col-md-4"><label className="sln-eyebrow d-block mb-1">Store Name</label><input className="sln-input" value={form.storeName || ''} onChange={(e) => setForm({ ...form, storeName: e.target.value })} /></div>
            <div className="col-md-4"><label className="sln-eyebrow d-block mb-1">Currency</label><input className="sln-input" value={form.currency || 'AED'} onChange={(e) => setForm({ ...form, currency: e.target.value })} /></div>
            <div className="col-md-4"><label className="sln-eyebrow d-block mb-1">VAT Rate (%)</label><input type="number" className="sln-input" value={form.taxRate ?? 5} onChange={(e) => setForm({ ...form, taxRate: e.target.value })} /></div>
            <div className="col-md-6"><label className="sln-eyebrow d-block mb-1">Free Shipping Minimum (AED)</label><input type="number" className="sln-input" value={form.freeShippingMin ?? 5000} onChange={(e) => setForm({ ...form, freeShippingMin: e.target.value })} /></div>
            <div className="col-md-6"><label className="sln-eyebrow d-block mb-1">Flat Shipping Fee (AED)</label><input type="number" className="sln-input" value={form.flatShippingFee ?? 150} onChange={(e) => setForm({ ...form, flatShippingFee: e.target.value })} /></div>
            <div className="col-12"><label className="sln-eyebrow d-block mb-1">Announcement Bar Text</label><input className="sln-input" value={form.announcementText || ''} onChange={(e) => setForm({ ...form, announcementText: e.target.value })} /></div>
            <div className="col-md-6"><label className="sln-eyebrow d-block mb-1">Contact Email</label><input className="sln-input" value={form.contactEmail || ''} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} /></div>
            <div className="col-md-6"><label className="sln-eyebrow d-block mb-1">Contact Phone</label><input className="sln-input" value={form.contactPhone || ''} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} /></div>
            <div className="col-12"><label className="sln-eyebrow d-block mb-1">Showroom Address</label><input className="sln-input" value={form.address || ''} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
          </div>
        </div>

        {/* Social Media Links */}
        <div className="sln-admin-card">
          <h5 className="sln-eyebrow mb-3">Social Media Links</h5>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="sln-eyebrow d-block mb-1">Instagram URL</label>
              <input className="sln-input" placeholder="https://instagram.com/..." value={form.socialInstagram || ''} onChange={(e) => setForm({ ...form, socialInstagram: e.target.value })} />
            </div>
            <div className="col-md-6">
              <label className="sln-eyebrow d-block mb-1">TikTok URL</label>
              <input className="sln-input" placeholder="https://tiktok.com/@..." value={colors.socialTiktok || ''} onChange={(e) => updateColor('socialTiktok', e.target.value)} />
            </div>
            <div className="col-md-6">
              <label className="sln-eyebrow d-block mb-1">Facebook URL</label>
              <input className="sln-input" placeholder="https://facebook.com/..." value={form.socialFacebook || ''} onChange={(e) => setForm({ ...form, socialFacebook: e.target.value })} />
            </div>
            <div className="col-md-6">
              <label className="sln-eyebrow d-block mb-1">WhatsApp Link / Number</label>
              <input className="sln-input" placeholder="https://wa.me/971..." value={colors.socialWhatsapp || ''} onChange={(e) => updateColor('socialWhatsapp', e.target.value)} />
            </div>
            <div className="col-md-6">
              <label className="sln-eyebrow d-block mb-1">Pinterest URL</label>
              <input className="sln-input" placeholder="https://pinterest.com/..." value={form.socialPinterest || ''} onChange={(e) => setForm({ ...form, socialPinterest: e.target.value })} />
            </div>
            <div className="col-md-6">
              <label className="sln-eyebrow d-block mb-1">LinkedIn URL</label>
              <input className="sln-input" placeholder="https://linkedin.com/company/..." value={form.socialLinkedin || ''} onChange={(e) => setForm({ ...form, socialLinkedin: e.target.value })} />
            </div>
            <div className="col-12 mt-3">
              <button type="submit" className="btn-sln-primary">Save Settings</button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
