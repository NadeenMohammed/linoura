import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, Upload } from 'lucide-react';
import { adminApi } from '../../services/api';

const EMPTY = {
  name: '',
  slug: '',
  sku: '',
  price: '',
  compareAtPrice: '',
  stock: 5,
  brandId: '',
  material: '',
  dimensions: '',
  weight: '',
  shortDesc: '',
  description: '',
  status: 'PUBLISHED',
  isFeatured: false,
  isBestSeller: false,
  isNewArrival: false,
  seoTitle: '',
  seoDescription: '',
  imageUrls: '',
};

export function AdminProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY);
  const [selectedCats, setSelectedCats] = useState([]);
  const [variants, setVariants] = useState([]);
  const [brands, setBrands] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [bRes, cRes] = await Promise.all([
          adminApi.get('/brands'),
          adminApi.get('/categories'),
        ]);
        setBrands(bRes.data.data || []);
        setCategories(cRes.data.data || []);

        if (isEdit) {
          const pRes = await adminApi.get('/products', { params: { limit: 100 } });
          const found = (pRes.data.data || []).find((p) => String(p.id) === String(id));
          if (!found) {
            setError('Product not found');
            return;
          }
          setForm({
            name: found.name || '',
            slug: found.slug || '',
            sku: found.sku || '',
            price: found.price ?? '',
            compareAtPrice: found.compareAtPrice ?? '',
            stock: found.stock ?? 0,
            brandId: found.brandId || '',
            material: found.material || '',
            dimensions: found.dimensions || '',
            weight: found.weight || '',
            shortDesc: found.shortDesc || '',
            description: found.description || '',
            status: found.status || 'PUBLISHED',
            isFeatured: Boolean(found.isFeatured),
            isBestSeller: Boolean(found.isBestSeller),
            isNewArrival: Boolean(found.isNewArrival),
            seoTitle: found.seoTitle || '',
            seoDescription: found.seoDescription || '',
            imageUrls: (found.images || []).map((i) => i.url).join('\n'),
          });
          setSelectedCats((found.categories || []).map((c) => c.categoryId));
          setVariants(
            (found.variants || []).map((v) => ({
              title: v.title || '',
              sku: v.sku || '',
              color: v.color || '',
              colorHex: v.colorHex || '#d8cebe',
              size: v.size || '',
              price: v.price ?? found.price,
              stock: v.stock ?? 0,
              isAvailable: v.isAvailable !== false,
            }))
          );
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load product data');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, isEdit]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const fd = new FormData();
      fd.append('image', file);
      fd.append('folder', 'products');
      const res = await adminApi.post('/upload', fd);
      setForm((prev) => ({
        ...prev,
        imageUrls: prev.imageUrls ? `${prev.imageUrls}\n${res.data.data.url}` : res.data.data.url,
      }));
    } catch (err) {
      setError(err.response?.data?.message || 'Image upload failed');
    } finally {
      e.target.value = '';
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : null,
        stock: Number(form.stock),
        brandId: form.brandId ? Number(form.brandId) : null,
        categoryIds: selectedCats,
        images: form.imageUrls.split('\n').map((s) => s.trim()).filter(Boolean),
        variants: variants.map((v) => ({ ...v, price: Number(v.price), stock: Number(v.stock) })),
      };
      if (isEdit) await adminApi.put(`/products/${id}`, payload);
      else await adminApi.post('/products', payload);
      navigate('/admin/products');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save product');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-muted">Loading product editor...</div>;

  const images = form.imageUrls.split('\n').map((s) => s.trim()).filter(Boolean);

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <div>
          <Link to="/admin/products" className="text-muted d-inline-flex align-items-center gap-1 mb-2" style={{ fontSize: 12 }}>
            <ArrowLeft size={14} /> Back to Products
          </Link>
          <h1 className="sln-section-title m-0" style={{ fontSize: 32 }}>
            {isEdit ? 'Edit Product' : 'New Product'}
          </h1>
        </div>
      </div>

      {error && <div className="alert alert-danger rounded-0">{error}</div>}

      <form onSubmit={handleSave} className="d-flex flex-column gap-4">
        <div className="sln-admin-card">
          <h5 className="sln-eyebrow mb-3">Basic Information</h5>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="sln-eyebrow d-block mb-1">Product Name *</label>
              <input required className="sln-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="col-md-3">
              <label className="sln-eyebrow d-block mb-1">Slug</label>
              <input className="sln-input" placeholder="auto-generated" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
            </div>
            <div className="col-md-3">
              <label className="sln-eyebrow d-block mb-1">Status</label>
              <select className="sln-select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="PUBLISHED">Published</option>
                <option value="DRAFT">Draft</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </div>
            <div className="col-md-3">
              <label className="sln-eyebrow d-block mb-1">Price (AED) *</label>
              <input required type="number" className="sln-input" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
            </div>
            <div className="col-md-3">
              <label className="sln-eyebrow d-block mb-1">Compare At Price</label>
              <input type="number" className="sln-input" value={form.compareAtPrice} onChange={(e) => setForm({ ...form, compareAtPrice: e.target.value })} />
            </div>
            <div className="col-md-3">
              <label className="sln-eyebrow d-block mb-1">SKU</label>
              <input className="sln-input" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
            </div>
            <div className="col-md-3">
              <label className="sln-eyebrow d-block mb-1">Stock</label>
              <input type="number" className="sln-input" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
            </div>
            <div className="col-md-4">
              <label className="sln-eyebrow d-block mb-1">Brand</label>
              <select className="sln-select" value={form.brandId} onChange={(e) => setForm({ ...form, brandId: e.target.value })}>
                <option value="">Select Brand</option>
                {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
            <div className="col-md-4">
              <label className="sln-eyebrow d-block mb-1">Material</label>
              <input className="sln-input" value={form.material} onChange={(e) => setForm({ ...form, material: e.target.value })} />
            </div>
            <div className="col-md-4">
              <label className="sln-eyebrow d-block mb-1">Dimensions</label>
              <input className="sln-input" value={form.dimensions} onChange={(e) => setForm({ ...form, dimensions: e.target.value })} />
            </div>
            <div className="col-12">
              <label className="sln-eyebrow d-block mb-1">Short Description</label>
              <textarea rows={2} className="sln-textarea" value={form.shortDesc} onChange={(e) => setForm({ ...form, shortDesc: e.target.value })} />
            </div>
            <div className="col-12">
              <label className="sln-eyebrow d-block mb-1">Full Description</label>
              <textarea rows={5} className="sln-textarea" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="col-12 d-flex flex-wrap gap-4">
              <label><input type="checkbox" className="me-1" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} /> Featured</label>
              <label><input type="checkbox" className="me-1" checked={form.isBestSeller} onChange={(e) => setForm({ ...form, isBestSeller: e.target.checked })} /> Best Seller</label>
              <label><input type="checkbox" className="me-1" checked={form.isNewArrival} onChange={(e) => setForm({ ...form, isNewArrival: e.target.checked })} /> New Arrival</label>
            </div>
          </div>
        </div>

        <div className="sln-admin-card">
          <h5 className="sln-eyebrow mb-3">Product Gallery</h5>
          <label className="btn-sln-outline py-2 px-3 mb-3" style={{ cursor: 'pointer' }}>
            <Upload size={14} /> Upload Image
            <input type="file" hidden accept="image/*" onChange={handleUpload} />
          </label>
          {images.length > 0 && (
            <div className="d-flex flex-wrap gap-2 mb-3">
              {images.map((url, idx) => (
                <div key={idx} className="position-relative border p-1 bg-light">
                  <img src={url} alt="" style={{ width: 88, height: 104, objectFit: 'cover' }} />
                  <button
                    type="button"
                    className="btn btn-sm btn-danger p-0 px-1 position-absolute"
                    style={{ top: 2, right: 2, fontSize: 10 }}
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        imageUrls: images.filter((_, i) => i !== idx).join('\n'),
                      }))
                    }
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
          <textarea
            rows={3}
            className="sln-textarea"
            placeholder="One image URL per line"
            value={form.imageUrls}
            onChange={(e) => setForm({ ...form, imageUrls: e.target.value })}
          />
        </div>

        <div className="sln-admin-card">
          <h5 className="sln-eyebrow mb-3">Categories</h5>
          <div className="d-flex flex-wrap gap-2">
            {categories.map((c) => {
              const checked = selectedCats.includes(c.id);
              return (
                <label
                  key={c.id}
                  className="px-3 py-1 border"
                  style={{ fontSize: 12.5, cursor: 'pointer', background: checked ? 'var(--ln-bg)' : '#fff' }}
                >
                  <input
                    type="checkbox"
                    className="me-2"
                    checked={checked}
                    onChange={() =>
                      setSelectedCats((prev) =>
                        checked ? prev.filter((cid) => cid !== c.id) : [...prev, c.id]
                      )
                    }
                  />
                  {c.parentId ? '↳ ' : ''}{c.name}
                </label>
              );
            })}
          </div>
        </div>

        <div className="sln-admin-card">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="sln-eyebrow m-0">Variants ({variants.length})</h5>
            <button
              type="button"
              className="btn-sln-outline py-1 px-3"
              onClick={() =>
                setVariants((prev) => [
                  ...prev,
                  { title: '', sku: '', color: '', colorHex: '#d8cebe', size: '', price: form.price || 0, stock: 5, isAvailable: true },
                ])
              }
            >
              <Plus size={13} /> Add Variant
            </button>
          </div>
          {variants.map((v, idx) => (
            <div key={idx} className="row g-2 align-items-end pb-3 mb-3 border-bottom">
              <div className="col-md-2"><label style={{ fontSize: 10 }} className="sln-eyebrow">Color</label><input className="sln-input py-1" value={v.color} onChange={(e) => setVariants((arr) => arr.map((x, i) => (i === idx ? { ...x, color: e.target.value } : x)))} /></div>
              <div className="col-md-1"><label style={{ fontSize: 10 }} className="sln-eyebrow">Hex</label><input type="color" className="w-100 border" style={{ height: 34 }} value={v.colorHex || '#d8cebe'} onChange={(e) => setVariants((arr) => arr.map((x, i) => (i === idx ? { ...x, colorHex: e.target.value } : x)))} /></div>
              <div className="col-md-2"><label style={{ fontSize: 10 }} className="sln-eyebrow">Size</label><input className="sln-input py-1" value={v.size} onChange={(e) => setVariants((arr) => arr.map((x, i) => (i === idx ? { ...x, size: e.target.value } : x)))} /></div>
              <div className="col-md-2"><label style={{ fontSize: 10 }} className="sln-eyebrow">SKU</label><input className="sln-input py-1" value={v.sku} onChange={(e) => setVariants((arr) => arr.map((x, i) => (i === idx ? { ...x, sku: e.target.value } : x)))} /></div>
              <div className="col-md-2"><label style={{ fontSize: 10 }} className="sln-eyebrow">Price</label><input type="number" className="sln-input py-1" value={v.price} onChange={(e) => setVariants((arr) => arr.map((x, i) => (i === idx ? { ...x, price: e.target.value } : x)))} /></div>
              <div className="col-md-2"><label style={{ fontSize: 10 }} className="sln-eyebrow">Stock</label><input type="number" className="sln-input py-1" value={v.stock} onChange={(e) => setVariants((arr) => arr.map((x, i) => (i === idx ? { ...x, stock: e.target.value } : x)))} /></div>
              <div className="col-md-1"><button type="button" className="btn btn-sm btn-outline-danger rounded-0 w-100" onClick={() => setVariants((arr) => arr.filter((_, i) => i !== idx))}><Trash2 size={13} /></button></div>
            </div>
          ))}
          {variants.length === 0 && <div className="text-muted" style={{ fontSize: 13 }}>No variants added yet.</div>}
        </div>

        <div className="sln-admin-card">
          <h5 className="sln-eyebrow mb-3">SEO</h5>
          <div className="row g-3">
            <div className="col-md-6"><label className="sln-eyebrow d-block mb-1">SEO Title</label><input className="sln-input" value={form.seoTitle} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} /></div>
            <div className="col-md-6"><label className="sln-eyebrow d-block mb-1">SEO Description</label><input className="sln-input" value={form.seoDescription} onChange={(e) => setForm({ ...form, seoDescription: e.target.value })} /></div>
          </div>
        </div>

        <div className="d-flex gap-2">
          <button type="submit" disabled={saving} className="btn-sln-primary">
            {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Product'}
          </button>
          <Link to="/admin/products" className="btn-sln-outline">Cancel</Link>
        </div>
      </form>
    </div>
  );
}
