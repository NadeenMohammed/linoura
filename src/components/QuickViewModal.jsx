import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../services/api';

export function QuickViewModal() {
  const { quickViewProduct, setQuickViewProduct, addToCart, settings } = useStore();
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (quickViewProduct) {
      setSelectedVariant(quickViewProduct.variants?.[0] || null);
      setQty(1);
    }
  }, [quickViewProduct]);

  if (!quickViewProduct) return null;

  const currency = settings?.currency || 'AED';
  const activePrice = selectedVariant?.price ?? quickViewProduct.price;
  const imgUrl = selectedVariant?.imageUrl || quickViewProduct.images?.[0]?.url;

  const handleAdd = async () => {
    await addToCart(quickViewProduct.id, selectedVariant?.id || null, qty, true);
    setQuickViewProduct(null);
  };

  return (
    <div
      className="sln-drawer-backdrop d-flex align-items-center justify-content-center p-3"
      onClick={() => setQuickViewProduct(null)}
    >
      <div
        className="bg-white w-100 position-relative"
        style={{ maxWidth: 820, maxHeight: '90vh', overflowY: 'auto' }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="sln-icon-btn position-absolute"
          style={{ top: 14, right: 14, zIndex: 5 }}
          onClick={() => setQuickViewProduct(null)}
          aria-label="Close quick view"
        >
          <X size={20} />
        </button>

        <div className="row g-0">
          <div className="col-md-6" style={{ background: 'var(--sln-ivory)' }}>
            {imgUrl && (
              <img
                src={imgUrl}
                alt={quickViewProduct.name}
                style={{ width: '100%', height: '100%', minHeight: 340, objectFit: 'cover' }}
              />
            )}
          </div>
          <div className="col-md-6 p-4 p-lg-5 d-flex flex-column justify-content-center">
            {quickViewProduct.brand?.name && (
              <span className="sln-eyebrow mb-2">{quickViewProduct.brand.name}</span>
            )}
            <h3 className="mb-2" style={{ fontSize: 28 }}>
              {quickViewProduct.name}
            </h3>
            <div className="mb-3" style={{ fontSize: 16, fontWeight: 500 }}>
              {formatPrice(activePrice, currency)}
            </div>
            {quickViewProduct.shortDesc && (
              <p className="text-muted mb-4" style={{ fontSize: 13 }}>
                {quickViewProduct.shortDesc}
              </p>
            )}

            {quickViewProduct.variants?.length > 0 && (
              <div className="mb-4">
                <label className="sln-eyebrow d-block mb-2">Option</label>
                <div className="d-flex flex-wrap gap-2">
                  {quickViewProduct.variants.map((v) => {
                    const active = selectedVariant?.id === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelectedVariant(v)}
                        className="d-flex align-items-center gap-2 px-3 py-2"
                        style={{
                          fontSize: 12,
                          border: active ? '1px solid var(--sln-black)' : '1px solid var(--sln-border-strong)',
                          background: active ? 'var(--sln-ivory)' : '#fff',
                          cursor: 'pointer',
                        }}
                      >
                        {v.colorHex && (
                          <span className="sln-swatch" style={{ backgroundColor: v.colorHex }} />
                        )}
                        {v.title || [v.color, v.size].filter(Boolean).join(' / ')}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="d-flex gap-3 mb-3">
              <input
                type="number"
                min={1}
                value={qty}
                onChange={(e) => setQty(Math.max(1, Number(e.target.value)))}
                className="sln-input text-center"
                style={{ width: 74 }}
              />
              <button type="button" className="btn-sln-primary flex-grow-1" onClick={handleAdd}>
                Add to Bag
              </button>
            </div>

            <Link
              to={`/products/${quickViewProduct.slug}`}
              className="sln-link-underline align-self-start mt-2"
              onClick={() => setQuickViewProduct(null)}
            >
              View Full Details
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
