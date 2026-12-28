import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Copy, Edit2, Plus, Trash2 } from 'lucide-react';
import { adminApi, formatPrice } from '../../services/api';

export function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');

  const load = async () => {
    const pRes = await adminApi.get('/products', { params: { search, limit: 100 } });
    setProducts(pRes.data.data || []);
  };

  useEffect(() => { load().catch(() => {}); }, [search]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product permanently?')) return;
    await adminApi.delete(`/products/${id}`);
    load();
  };

  const handleDuplicate = async (id) => {
    await adminApi.post(`/products/${id}/duplicate`);
    load();
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-end mb-4 flex-wrap gap-3">
        <div>
          <div className="sln-eyebrow">Catalog</div>
          <h1 className="sln-section-title m-0" style={{ fontSize: 32 }}>Products</h1>
        </div>
        <Link to="/admin/products/new" className="btn-sln-primary">
          <Plus size={15} /> Add Product
        </Link>
      </div>

      <div className="sln-admin-card">
        <div className="mb-3" style={{ maxWidth: 340 }}>
          <input
            className="sln-input"
            placeholder="Search products by name or SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead>
              <tr><th>Piece</th><th>Brand</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div className="d-flex align-items-center gap-3">
                      {p.images?.[0]?.url && (
                        <img src={p.images[0].url} alt="" style={{ width: 42, height: 50, objectFit: 'cover' }} />
                      )}
                      <div>
                        <Link to={`/admin/products/${p.id}/edit`} style={{ fontWeight: 500, color: 'var(--ln-black)' }}>
                          {p.name}
                        </Link>
                        <div className="text-muted" style={{ fontSize: 11 }}>{p.sku || 'No SKU'} · {p.variants?.length || 0} variants</div>
                      </div>
                    </div>
                  </td>
                  <td>{p.brand?.name || '—'}</td>
                  <td>{formatPrice(p.price)}</td>
                  <td>{p.stock}</td>
                  <td><span className="badge bg-light text-dark border rounded-0">{p.status}</span></td>
                  <td>
                    <div className="d-flex gap-1">
                      <Link to={`/admin/products/${p.id}/edit`} className="btn btn-sm btn-outline-dark rounded-0" title="Edit"><Edit2 size={13} /></Link>
                      <button type="button" className="btn btn-sm btn-outline-secondary rounded-0" onClick={() => handleDuplicate(p.id)} title="Duplicate"><Copy size={13} /></button>
                      <button type="button" className="btn btn-sm btn-outline-danger rounded-0" onClick={() => handleDelete(p.id)} title="Delete"><Trash2 size={13} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr><td colSpan={6} className="text-muted">No products found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
