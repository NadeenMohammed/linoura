import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { adminApi, formatPrice } from '../../services/api';
import { ImageUploadField } from '../../components/ImageUploadField';

// ── Full-Page Category Editor ────────────────────────────────
export function AdminCategoryFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [allCats, setAllCats] = useState([]);
  const [form, setForm] = useState({
    name: '',
    slug: '',
    parentId: '',
    description: '',
    imageUrl: '',
    bannerUrl: '',
    sortOrder: 0,
    showInNav: true,
    isFeatured: false,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminApi.get('/categories').then((r) => {
      const list = r.data.data || [];
      setAllCats(list);
      if (isEdit) {
        const found = list.find((c) => String(c.id) === String(id));
        if (found) {
          setForm({
            name: found.name || '',
            slug: found.slug || '',
            parentId: found.parentId || '',
            description: found.description || '',
            imageUrl: found.imageUrl || '',
            bannerUrl: found.bannerUrl || '',
            sortOrder: found.sortOrder ?? 0,
            showInNav: found.showInNav !== false,
            isFeatured: Boolean(found.isFeatured),
          });
        }
      }
    }).finally(() => setLoading(false));
  }, [id, isEdit]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = { ...form, parentId: form.parentId || null, sortOrder: Number(form.sortOrder) };
    if (isEdit) await adminApi.put(`/categories/${id}`, payload);
    else await adminApi.post('/categories', payload);
    navigate('/admin/categories');
  };

  if (loading) return <div className="text-muted">Loading category...</div>;

  return (
    <div>
      <Link to="/admin/categories" className="text-muted d-inline-flex align-items-center gap-1 mb-2" style={{ fontSize: 12 }}>
        <ArrowLeft size={14} /> Back to Categories
      </Link>
      <h1 className="sln-section-title mb-4" style={{ fontSize: 32 }}>{isEdit ? 'Edit Category' : 'New Category'}</h1>

      <form onSubmit={handleSave} className="sln-admin-card d-flex flex-column gap-4">
        <div className="row g-3">
          <div className="col-md-5"><label className="sln-eyebrow d-block mb-1">Name *</label><input required className="sln-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div className="col-md-4"><label className="sln-eyebrow d-block mb-1">Slug</label><input className="sln-input" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} /></div>
          <div className="col-md-3"><label className="sln-eyebrow d-block mb-1">Sort Order</label><input type="number" className="sln-input" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: e.target.value })} /></div>
          <div className="col-md-6">
            <label className="sln-eyebrow d-block mb-1">Parent Category</label>
            <select className="sln-select" value={form.parentId} onChange={(e) => setForm({ ...form, parentId: e.target.value })}>
              <option value="">None (Top Level)</option>
              {allCats.filter((c) => !c.parentId && String(c.id) !== String(id)).map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="col-md-6 d-flex align-items-end gap-4 pb-2">
            <label><input type="checkbox" className="me-1" checked={form.showInNav} onChange={(e) => setForm({ ...form, showInNav: e.target.checked })} /> Show in Navigation</label>
            <label><input type="checkbox" className="me-1" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} /> Featured</label>
          </div>
          <div className="col-12"><label className="sln-eyebrow d-block mb-1">Description</label><textarea rows={3} className="sln-textarea" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div className="col-md-6"><ImageUploadField label="Category Image" folder="categories" value={form.imageUrl} onChange={(url) => setForm({ ...form, imageUrl: url })} previewHeight={100} /></div>
          <div className="col-md-6"><ImageUploadField label="Category Banner" folder="categories" value={form.bannerUrl} onChange={(url) => setForm({ ...form, bannerUrl: url })} previewHeight={100} /></div>
        </div>
        <div className="d-flex gap-2">
          <button type="submit" disabled={saving} className="btn-sln-primary">{saving ? 'Saving...' : 'Save Category'}</button>
          <Link to="/admin/categories" className="btn-sln-outline">Cancel</Link>
        </div>
      </form>
    </div>
  );
}

// ── Full-Page Brand Editor ───────────────────────────────────
export function AdminBrandFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    slug: '',
    origin: '',
    websiteUrl: '',
    description: '',
    logoUrl: '',
    bannerUrl: '',
    sortOrder: 0,
    isFeatured: true,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminApi.get('/brands').then((r) => {
      if (isEdit) {
        const found = (r.data.data || []).find((b) => String(b.id) === String(id));
        if (found) {
          setForm({
            name: found.name || '',
            slug: found.slug || '',
            origin: found.origin || '',
            websiteUrl: found.websiteUrl || '',
            description: found.description || '',
            logoUrl: found.logoUrl || '',
            bannerUrl: found.bannerUrl || '',
            sortOrder: found.sortOrder ?? 0,
            isFeatured: Boolean(found.isFeatured),
          });
        }
      }
    }).finally(() => setLoading(false));
  }, [id, isEdit]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = { ...form, sortOrder: Number(form.sortOrder) };
    if (isEdit) await adminApi.put(`/brands/${id}`, payload);
    else await adminApi.post('/brands', payload);
    navigate('/admin/brands');
  };

  if (loading) return <div className="text-muted">Loading brand...</div>;

  return (
    <div>
      <Link to="/admin/brands" className="text-muted d-inline-flex align-items-center gap-1 mb-2" style={{ fontSize: 12 }}>
        <ArrowLeft size={14} /> Back to Brands
      </Link>
      <h1 className="sln-section-title mb-4" style={{ fontSize: 32 }}>{isEdit ? 'Edit Brand' : 'New Brand'}</h1>

      <form onSubmit={handleSave} className="sln-admin-card d-flex flex-column gap-4">
        <div className="row g-3">
          <div className="col-md-5"><label className="sln-eyebrow d-block mb-1">Brand Name *</label><input required className="sln-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div className="col-md-4"><label className="sln-eyebrow d-block mb-1">Slug</label><input className="sln-input" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} /></div>
          <div className="col-md-3"><label className="sln-eyebrow d-block mb-1">Origin</label><input className="sln-input" placeholder="e.g. Denmark" value={form.origin} onChange={(e) => setForm({ ...form, origin: e.target.value })} /></div>
          <div className="col-md-6"><label className="sln-eyebrow d-block mb-1">Website URL</label><input className="sln-input" value={form.websiteUrl} onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })} /></div>
          <div className="col-md-3"><label className="sln-eyebrow d-block mb-1">Sort Order</label><input type="number" className="sln-input" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: e.target.value })} /></div>
          <div className="col-md-3 d-flex align-items-end pb-2">
            <label><input type="checkbox" className="me-1" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} /> Featured Partner</label>
          </div>
          <div className="col-12"><label className="sln-eyebrow d-block mb-1">Description</label><textarea rows={4} className="sln-textarea" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div className="col-md-6"><ImageUploadField label="Brand Logo" folder="brands" value={form.logoUrl} onChange={(url) => setForm({ ...form, logoUrl: url })} previewHeight={80} /></div>
          <div className="col-md-6"><ImageUploadField label="Brand Card / Banner Image" folder="brands" value={form.bannerUrl} onChange={(url) => setForm({ ...form, bannerUrl: url })} previewHeight={100} /></div>
        </div>
        <div className="d-flex gap-2">
          <button type="submit" disabled={saving} className="btn-sln-primary">{saving ? 'Saving...' : 'Save Brand'}</button>
          <Link to="/admin/brands" className="btn-sln-outline">Cancel</Link>
        </div>
      </form>
    </div>
  );
}

// ── Full-Page Banner Editor ──────────────────────────────────
export function AdminBannerFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    placement: 'hero',
    title: '',
    subtitle: '',
    ctaLabel: 'Explore',
    ctaUrl: '/collections/all',
    imageUrl: '',
    mobileImage: '',
    sortOrder: 0,
    isActive: true,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminApi.get('/banners').then((r) => {
      if (isEdit) {
        const found = (r.data.data || []).find((b) => String(b.id) === String(id));
        if (found) setForm({ ...found, id: found.id });
      }
    }).finally(() => setLoading(false));
  }, [id, isEdit]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    await adminApi.post('/banners', { ...form, ...(isEdit ? { id: Number(id) } : {}), sortOrder: Number(form.sortOrder) });
    navigate('/admin/content');
  };

  if (loading) return <div className="text-muted">Loading banner...</div>;

  return (
    <div>
      <Link to="/admin/content" className="text-muted d-inline-flex align-items-center gap-1 mb-2" style={{ fontSize: 12 }}>
        <ArrowLeft size={14} /> Back to Content &amp; Banners
      </Link>
      <h1 className="sln-section-title mb-4" style={{ fontSize: 32 }}>{isEdit ? 'Edit Banner' : 'New Banner'}</h1>

      <form onSubmit={handleSave} className="sln-admin-card d-flex flex-column gap-4">
        <div className="row g-3">
          <div className="col-md-4">
            <label className="sln-eyebrow d-block mb-1">Placement</label>
            <select className="sln-select" value={form.placement} onChange={(e) => setForm({ ...form, placement: e.target.value })}>
              <option value="hero">Hero</option>
              <option value="editorial">Editorial</option>
              <option value="trade">Trade / Professionals</option>
              <option value="instagram">Instagram Gallery</option>
            </select>
          </div>
          <div className="col-md-4"><label className="sln-eyebrow d-block mb-1">Title</label><input className="sln-input" value={form.title || ''} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
          <div className="col-md-2"><label className="sln-eyebrow d-block mb-1">Sort Order</label><input type="number" className="sln-input" value={form.sortOrder ?? 0} onChange={(e) => setForm({ ...form, sortOrder: e.target.value })} /></div>
          <div className="col-md-2 d-flex align-items-end pb-2">
            <label><input type="checkbox" className="me-1" checked={form.isActive !== false} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Active</label>
          </div>
          <div className="col-12"><label className="sln-eyebrow d-block mb-1">Subtitle</label><textarea rows={3} className="sln-textarea" value={form.subtitle || ''} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} /></div>
          <div className="col-md-6"><label className="sln-eyebrow d-block mb-1">Button Label</label><input className="sln-input" value={form.ctaLabel || ''} onChange={(e) => setForm({ ...form, ctaLabel: e.target.value })} /></div>
          <div className="col-md-6"><label className="sln-eyebrow d-block mb-1">Button Link URL</label><input className="sln-input" value={form.ctaUrl || ''} onChange={(e) => setForm({ ...form, ctaUrl: e.target.value })} /></div>
          <div className="col-md-6"><ImageUploadField label="Desktop Banner Image *" folder="banners" value={form.imageUrl} onChange={(url) => setForm({ ...form, imageUrl: url })} previewHeight={120} /></div>
          <div className="col-md-6"><ImageUploadField label="Mobile Banner Image (optional)" folder="banners" value={form.mobileImage || ''} onChange={(url) => setForm({ ...form, mobileImage: url })} previewHeight={120} /></div>
        </div>
        <div className="d-flex gap-2">
          <button type="submit" disabled={saving || !form.imageUrl} className="btn-sln-primary">{saving ? 'Saving...' : 'Save Banner'}</button>
          <Link to="/admin/content" className="btn-sln-outline">Cancel</Link>
        </div>
      </form>
    </div>
  );
}

// ── Full-Page Order Editor ───────────────────────────────────
export function AdminOrderFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [form, setForm] = useState({ status: 'PENDING', paymentStatus: 'PENDING', trackingNumber: '', notes: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminApi.get('/orders', { params: { limit: 100 } }).then((r) => {
      const found = (r.data.data || []).find((o) => String(o.id) === String(id));
      if (found) {
        setOrder(found);
        setForm({
          status: found.status,
          paymentStatus: found.paymentStatus,
          trackingNumber: found.trackingNumber || '',
          notes: found.notes || '',
        });
      }
    });
  }, [id]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    await adminApi.put(`/orders/${id}`, form);
    navigate('/admin/orders');
  };

  if (!order) return <div className="text-muted">Loading order details...</div>;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-end mb-4 flex-wrap gap-2">
        <div>
          <Link to="/admin/orders" className="text-muted d-inline-flex align-items-center gap-1 mb-2" style={{ fontSize: 12 }}>
            <ArrowLeft size={14} /> Back to Orders
          </Link>
          <h1 className="sln-section-title m-0" style={{ fontSize: 32 }}>Order {order.orderNumber}</h1>
        </div>
        <button type="button" className="btn-sln-outline" onClick={() => window.print()}>Print Invoice</button>
      </div>

      <div className="row g-4">
        <div className="col-lg-7">
          <div className="sln-admin-card mb-4">
            <h5 className="sln-eyebrow mb-3">Order Items</h5>
            <table className="table table-sm mb-0">
              <thead><tr><th>Piece</th><th>SKU</th><th>Qty</th><th>Total</th></tr></thead>
              <tbody>
                {(order.items || []).map((item) => (
                  <tr key={item.id}>
                    <td>{item.productName}<div className="text-muted" style={{ fontSize: 11 }}>{item.variantInfo}</div></td>
                    <td>{item.sku || '—'}</td>
                    <td>{item.quantity}</td>
                    <td>{formatPrice(item.totalPrice, order.currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="pt-3 mt-3 border-top d-flex flex-column gap-1" style={{ fontSize: 13 }}>
              <div className="d-flex justify-content-between"><span>Subtotal</span><span>{formatPrice(order.subtotal, order.currency)}</span></div>
              <div className="d-flex justify-content-between"><span>Shipping</span><span>{formatPrice(order.shippingCost, order.currency)}</span></div>
              <div className="d-flex justify-content-between"><span>VAT</span><span>{formatPrice(order.taxAmount, order.currency)}</span></div>
              <div className="d-flex justify-content-between fw-semibold pt-2 border-top"><span>Total</span><span>{formatPrice(order.total, order.currency)}</span></div>
            </div>
          </div>

          <div className="sln-admin-card">
            <h5 className="sln-eyebrow mb-2">Customer &amp; Shipping</h5>
            <div style={{ fontSize: 13.5, lineHeight: 1.8 }}>
              <div><strong>{order.firstName} {order.lastName}</strong></div>
              <div>{order.email} · {order.phone}</div>
              <div>{order.shippingAddress}, {order.city}, {order.country}</div>
            </div>
          </div>
        </div>

        <div className="col-lg-5">
          <form onSubmit={handleSave} className="sln-admin-card d-flex flex-column gap-3">
            <h5 className="sln-eyebrow mb-1">Update Fulfillment</h5>
            <div>
              <label className="sln-eyebrow d-block mb-1">Order Status</label>
              <select className="sln-select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                {['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED'].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="sln-eyebrow d-block mb-1">Payment Status</label>
              <select className="sln-select" value={form.paymentStatus} onChange={(e) => setForm({ ...form, paymentStatus: e.target.value })}>
                {['PENDING', 'PAID', 'FAILED', 'REFUNDED'].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="sln-eyebrow d-block mb-1">Tracking Number</label>
              <input className="sln-input" value={form.trackingNumber} onChange={(e) => setForm({ ...form, trackingNumber: e.target.value })} />
            </div>
            <div>
              <label className="sln-eyebrow d-block mb-1">Internal Notes</label>
              <textarea rows={4} className="sln-textarea" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </div>
            <button type="submit" disabled={saving} className="btn-sln-primary">{saving ? 'Saving...' : 'Save Order'}</button>
          </form>
        </div>
      </div>
    </div>
  );
}
