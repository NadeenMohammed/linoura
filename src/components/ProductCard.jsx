import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { formatPrice } from '../services/api';
import { useStore } from '../context/StoreContext';

const PLACEHOLDER_IMG = 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=75';

export function ProductCard({ product }) {
  const { isWishlisted, toggleWishlist, addToCart, setQuickViewProduct, settings } = useStore();
  if (!product) return null;

  const currency = settings?.currency || product.currency || 'AED';
  const primaryImg = product.images?.[0]?.url || PLACEHOLDER_IMG;
  const secondaryImg = product.images?.[1]?.url || null;
  const wishlisted = isWishlisted(product.id);
  const onSale = product.compareAtPrice && Number(product.compareAtPrice) > Number(product.price);

  const uniqueColors = [];
  const seenHex = new Set();
  for (const v of product.variants || []) {
    if (v.colorHex && !seenHex.has(v.colorHex)) {
      seenHex.add(v.colorHex);
      uniqueColors.push(v);
    }
  }

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    const firstVariant = product.variants?.length === 1 ? product.variants[0] : null;
    if (product.variants?.length > 1) {
      setQuickViewProduct(product);
    } else {
      await addToCart(product.id, firstVariant?.id || null, 1, true);
    }
  };

  return (
    <article className="sln-product-card">
      <div className="sln-card-media">
        <Link to={`/products/${product.slug}`} className="d-block w-100 h-100">
          <img src={primaryImg} alt={product.name} loading="lazy" className="img-primary" />
          {secondaryImg && (
            <img src={secondaryImg} alt={`${product.name} alternate view`} loading="lazy" className="img-secondary" />
          )}
        </Link>

        {onSale ? (
          <span className="sln-card-badge">Sale</span>
        ) : product.isNewArrival ? (
          <span className="sln-card-badge">New</span>
        ) : null}

        <button
          type="button"
          className={`sln-card-wishlist ${wishlisted ? 'active' : ''}`}
          aria-label="Toggle wishlist"
          onClick={() => toggleWishlist(product.id)}
        >
          <Heart size={15} fill={wishlisted ? 'currentColor' : 'none'} strokeWidth={1.6} />
        </button>

        <div className="sln-card-actions">
          <button type="button" onClick={() => setQuickViewProduct(product)}>
            Quick View
          </button>
          <button type="button" onClick={handleQuickAdd}>
            {product.variants?.length > 1 ? 'Options' : 'Add to Bag'}
          </button>
        </div>
      </div>

      <div className="d-flex flex-column gap-1 flex-grow-1">
        {product.brand?.name && (
          <Link
            to={`/brands/${product.brand.slug}`}
            className="text-uppercase"
            style={{ fontSize: 10, letterSpacing: '0.16em', color: 'var(--sln-warm-gray)' }}
          >
            {product.brand.name}
          </Link>
        )}

        <Link
          to={`/products/${product.slug}`}
          style={{ fontSize: 14, color: 'var(--sln-black)', lineHeight: 1.4 }}
        >
          {product.name}
        </Link>

        <div className="d-flex align-items-center gap-2 mt-1">
          <span style={{ fontSize: 13.5, fontWeight: 500, color: 'var(--sln-black)' }}>
            {formatPrice(product.price, currency)}
          </span>
          {onSale && (
            <span
              style={{
                fontSize: 12,
                color: 'var(--sln-warm-gray)',
                textDecoration: 'line-through',
              }}
            >
              {formatPrice(product.compareAtPrice, currency)}
            </span>
          )}
        </div>

        {uniqueColors.length > 0 && (
          <div className="d-flex align-items-center gap-1 mt-1">
            {uniqueColors.slice(0, 5).map((v) => (
              <span
                key={v.colorHex}
                className="sln-swatch"
                title={v.color}
                style={{ backgroundColor: v.colorHex }}
              />
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
