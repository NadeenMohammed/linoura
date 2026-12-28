import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { api, formatPrice } from '../services/api';
import { useStore } from '../context/StoreContext';

export function SearchOverlay() {
  const { searchOpen, setSearchOpen, settings } = useStore();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!searchOpen) return;
    if (!query.trim()) {
      setResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await api.get('/products', { params: { search: query.trim(), limit: 8 } });
        setResults(res.data.data || []);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 280);
    return () => clearTimeout(timer);
  }, [query, searchOpen]);

  if (!searchOpen) return null;

  return (
    <div className="sln-drawer-backdrop" onClick={() => setSearchOpen(false)}>
      <div
        className="bg-white w-100 py-4 px-3 px-lg-5 border-bottom"
        style={{ position: 'fixed', top: 0, left: 0, right: 0, maxHeight: '85vh', overflowY: 'auto' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="container">
          <div className="d-flex align-items-center gap-3 pb-3 border-bottom border-dark">
            <Search size={20} strokeWidth={1.5} />
            <input
              autoFocus
              type="text"
              className="border-0 flex-grow-1"
              style={{ fontSize: 18, outline: 'none', fontFamily: 'var(--sln-font-serif)' }}
              placeholder="Search furniture, lighting, rugs, brands..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button type="button" className="sln-icon-btn" onClick={() => setSearchOpen(false)}>
              <X size={20} />
            </button>
          </div>

          <div className="pt-4">
            {loading && <p className="text-muted">Searching catalog...</p>}
            {!loading && query && results.length === 0 && (
              <p className="text-muted">No pieces found matching "{query}".</p>
            )}
            {results.length > 0 && (
              <div className="row g-3">
                {results.map((p) => (
                  <div key={p.id} className="col-6 col-md-3">
                    <Link
                      to={`/products/${p.slug}`}
                      className="d-block"
                      onClick={() => setSearchOpen(false)}
                    >
                      <div style={{ aspectRatio: '4/5', background: 'var(--sln-ivory)', overflow: 'hidden' }} className="mb-2">
                        {p.images?.[0]?.url && (
                          <img src={p.images[0].url} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        )}
                      </div>
                      <div style={{ fontSize: 10, letterSpacing: '0.14em' }} className="text-uppercase text-muted">
                        {p.brand?.name}
                      </div>
                      <div style={{ fontSize: 13 }}>{p.name}</div>
                      <div style={{ fontSize: 12.5, fontWeight: 500 }}>
                        {formatPrice(p.price, settings?.currency || 'AED')}
                      </div>
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
