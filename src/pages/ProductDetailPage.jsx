import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, Heart, Minus, Plus, Truck } from 'lucide-react';
import { api, formatPrice } from '../services/api';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { SEO } from '../components/SEO';

export function ProductDetailPage() {
  const { slug } = useParams();
  const { addToCart, isWishlisted, toggleWishlist, settings, showToast } = useStore();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/products/${slug}`)
      .then((res) => {
        const p = res.data.data;
        setProduct(p);
        setRelated(res.data.related || []);
        setSelectedVariant(p.variants?.[0] || null);
        setActiveImage(0);
        setQty(1);
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="container py-5">
        <div className="row g-5">
          <div className="col-lg-7"><div className="sln-skeleton" style={{ height: 560 }} /></div>
          <div className="col-lg-5"><div className="sln-skeleton" style={{ height: 380 }} /></div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container py-5 text-center">
        <h2 className="sln-section-title mb-3">Piece Not Found</h2>
        <Link to="/collections/all" className="btn-sln-outline">Return to Catalog</Link>
      </div>
    );
  }

  const currency = settings?.currency || product.currency || 'AED';
  const images = product.images?.length > 0 ? product.images : [{ url: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1000&q=80' }];
  const displayImg = selectedVariant?.imageUrl || images[activeImage]?.url || images[0].url;
  const displayPrice = selectedVariant?.price ?? product.price;
  const displaySku = selectedVariant?.sku || product.sku || '—';
  const displayStock = selectedVariant ? selectedVariant.stock : product.stock;
  const wishlisted = isWishlisted(product.id);

  const handleAddToCart = async () => {
    if (product.variants?.length > 0 && !selectedVariant) {
      showToast('Please select an option before adding to bag', 'danger');
      return;
    }
    await addToCart(product.id, selectedVariant?.id || null, qty, true);
  };

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    sku: displaySku,
    description: product.shortDesc || product.description,
    brand: product.brand?.name ? { '@type': 'Brand', name: product.brand.name } : undefined,
    image: images.map((i) => i.url),
    offers: {
      '@type': 'Offer',
      priceCurrency: currency,
      price: displayPrice,
      availability: displayStock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
  };

  return (
    <>
      <SEO title={product.seoTitle || product.name} description={product.seoDescription || product.shortDesc} structuredData={jsonLd} />

      <div className="container-fluid px-3 px-lg-5 py-4 py-lg-5">
        {/* Breadcrumbs */}
        <div className="sln-eyebrow mb-4">
          <Link to="/">Home</Link> /{' '}
          {product.categories?.[0]?.category && (
            <>
              <Link to={`/collections/${product.categories[0].category.slug}`}>
                {product.categories[0].category.name}
              </Link>{' '}
              /{' '}
            </>
          )}
          <span className="text-dark">{product.name}</span>
        </div>

        <div className="row g-5">
          {/* Left Gallery */}
          <div className="col-lg-7">
            <div className="mb-3" style={{ background: 'var(--sln-ivory)', aspectRatio: '4/4.3', overflow: 'hidden' }}>
              <img src={displayImg} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            {images.length > 1 && (
              <div className="row g-2">
                {images.map((img, idx) => (
                  <div key={img.id || idx} className="col-3">
                    <button
                      type="button"
                      className="p-0 border w-100 bg-transparent overflow-hidden"
                      style={{
                        borderColor: idx === activeImage ? 'var(--sln-black)' : 'var(--sln-border)',
                        aspectRatio: '1/1',
                      }}
                      onClick={() => setActiveImage(idx)}
                    >
                      <img src={img.url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Details */}
          <div className="col-lg-5">
            <div className="position-sticky" style={{ top: 100 }}>
              {product.brand?.name && (
                <Link to={`/brands/${product.brand.slug}`} className="sln-eyebrow d-inline-block mb-2">
                  {product.brand.name}
                </Link>
              )}
              <h1 style={{ fontSize: 'clamp(28px, 3vw, 40px)' }} className="mb-3">
                {product.name}
              </h1>

              <div className="d-flex align-items-baseline gap-3 mb-4">
                <span style={{ fontSize: 22, fontWeight: 500, color: 'var(--sln-black)' }}>
                  {formatPrice(displayPrice, currency)}
                </span>
                {product.compareAtPrice && Number(product.compareAtPrice) > Number(displayPrice) && (
                  <span style={{ fontSize: 15, color: 'var(--sln-warm-gray)', textDecoration: 'line-through' }}>
                    {formatPrice(product.compareAtPrice, currency)}
                  </span>
                )}
              </div>

              {product.shortDesc && (
                <p style={{ color: 'var(--sln-taupe)', fontSize: 14.5 }} className="mb-4">
                  {product.shortDesc}
                </p>
              )}

              {/* Variants */}
              {product.variants?.length > 0 && (
                <div className="mb-4">
                  <div className="sln-eyebrow mb-2">
                    Select Finish / Size —{' '}
                    <span className="text-dark">
                      {selectedVariant?.title || [selectedVariant?.color, selectedVariant?.size].filter(Boolean).join(' / ')}
                    </span>
                  </div>
                  <div className="d-flex flex-wrap gap-2">
                    {product.variants.map((v) => {
                      const active = selectedVariant?.id === v.id;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => setSelectedVariant(v)}
                          className="d-flex align-items-center gap-2 px-3 py-2"
                          style={{
                            fontSize: 12.5,
                            border: active ? '1px solid var(--sln-black)' : '1px solid var(--sln-border-strong)',
                            background: active ? 'var(--sln-ivory)' : '#fff',
                            cursor: 'pointer',
                          }}
                        >
                          {v.colorHex && <span className="sln-swatch" style={{ backgroundColor: v.colorHex }} />}
                          <span>{v.title || [v.color, v.size].filter(Boolean).join(' / ')}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Availability & SKU */}
              <div className="d-flex justify-content-between align-items-center py-2 mb-4 border-top border-bottom" style={{ fontSize: 12 }}>
                <span className="d-flex align-items-center gap-1" style={{ color: displayStock > 0 ? 'var(--sln-success)' : 'var(--sln-danger)' }}>
                  <Check size={14} /> {displayStock > 0 ? `In Stock (${displayStock} available)` : 'Made to Order / Out of Stock'}
                </span>
                <span className="text-muted">SKU: {displaySku}</span>
              </div>

              {/* Qty & Actions */}
              <div className="d-flex gap-2 mb-3">
                <div className="d-flex align-items-center border border-dark px-1">
                  <button type="button" className="btn btn-sm border-0" onClick={() => setQty(Math.max(1, qty - 1))}>
                    <Minus size={14} />
                  </button>
                  <span className="px-3" style={{ fontSize: 13 }}>{qty}</span>
                  <button type="button" className="btn btn-sm border-0" onClick={() => setQty(qty + 1)}>
                    <Plus size={14} />
                  </button>
                </div>
                <button type="button" className="btn-sln-primary flex-grow-1" onClick={handleAddToCart}>
                  Add to Bag
                </button>
                <button
                  type="button"
                  className="btn-sln-outline px-3"
                  aria-label="Save to wishlist"
                  onClick={() => toggleWishlist(product.id)}
                >
                  <Heart size={18} fill={wishlisted ? 'currentColor' : 'none'} />
                </button>
              </div>

              <div className="d-flex align-items-center gap-2 p-3 mb-4" style={{ background: 'var(--sln-ivory)', fontSize: 12.5 }}>
                <Truck size={16} />
                <span>Complimentary white-glove delivery across the UAE on orders over AED 5,000.</span>
              </div>

              {/* Description & Specs */}
              <div className="border-top pt-4">
                <h5 className="sln-eyebrow mb-2">Description</h5>
                <div
                  style={{ fontSize: 13.5, lineHeight: 1.8, color: 'var(--sln-charcoal)' }}
                  className="mb-4"
                  dangerouslySetInnerHTML={{ __html: product.description || product.shortDesc || '' }}
                />

                <h5 className="sln-eyebrow mb-2">Specifications</h5>
                <table className="table table-sm mb-4" style={{ fontSize: 13 }}>
                  <tbody>
                    {product.material && (
                      <tr><td className="text-muted">Material</td><td>{product.material}</td></tr>
                    )}
                    {product.dimensions && (
                      <tr><td className="text-muted">Dimensions</td><td>{product.dimensions}</td></tr>
                    )}
                    {product.weight && (
                      <tr><td className="text-muted">Weight</td><td>{product.weight}</td></tr>
                    )}
                    {product.brand?.origin && (
                      <tr><td className="text-muted">Origin</td><td>{product.brand.origin}</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-5 pt-5 border-top">
            <div className="sln-eyebrow mb-2">Complete the Room</div>
            <h2 className="sln-section-title mb-4">Related Pieces</h2>
            <div className="row g-3 g-md-4">
              {related.map((item) => (
                <div key={item.id} className="col-6 col-lg-3">
                  <ProductCard product={item} />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
