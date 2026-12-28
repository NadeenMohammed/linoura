import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../services/api';
import { ProductCard } from '../components/ProductCard';
import { SEO } from '../components/SEO';

export function BrandsPage() {
  const [brands, setBrands] = useState([]);
  useEffect(() => {
    api.get('/brands').then((res) => setBrands(res.data.data || [])).catch(() => {});
  }, []);

  return (
    <>
      <SEO title="Brands & Design Houses" description="Explore our curated European furniture, lighting, and decor brands." />
      <section className="py-5 border-bottom" style={{ background: 'var(--sln-ivory)' }}>
        <div className="container-fluid px-3 px-lg-5">
          <div className="sln-eyebrow mb-2">Partners</div>
          <h1 className="sln-section-title mb-2">Curated Brands</h1>
          <p style={{ maxWidth: 600, color: 'var(--sln-taupe)' }} className="mb-0">
            Independent design houses and ateliers celebrated for craft, restraint, and enduring materials.
          </p>
        </div>
      </section>
      <div className="container-fluid px-3 px-lg-5 py-5">
        <div className="row g-4">
          {brands.map((b) => (
            <div key={b.id} className="col-12 col-md-6 col-lg-3">
              <Link
                to={`/brands/${b.slug}`}
                className="d-flex flex-column justify-content-between p-4 border h-100"
                style={{ background: '#fff', borderColor: 'var(--sln-border)' }}
              >
                <div>
                  <span className="sln-eyebrow">{b.origin || 'International'}</span>
                  <h3 className="mt-2 mb-2" style={{ fontSize: 26 }}>{b.name}</h3>
                  <p style={{ fontSize: 13, color: 'var(--sln-taupe)' }}>{b.description}</p>
                </div>
                <span className="sln-link-underline align-self-start mt-3">
                  Explore ({b._count?.products || 0})
                </span>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

export function BrandDetailPage() {
  const { slug } = useParams();
  const [brand, setBrand] = useState(null);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    api.get(`/brands/${slug}`).then((res) => setBrand(res.data.data)).catch(() => setBrand(null));
    api.get('/products', { params: { brand: slug, limit: 48 } }).then((res) => setProducts(res.data.data || [])).catch(() => {});
  }, [slug]);

  if (!brand) {
    return (
      <div className="container py-5 text-center">
        <h2 className="sln-section-title mb-3">Brand</h2>
        <p className="text-muted">Loading design house...</p>
      </div>
    );
  }

  return (
    <>
      <SEO title={brand.name} description={brand.description} />
      <section className="py-5 border-bottom" style={{ background: 'var(--sln-ivory)' }}>
        <div className="container-fluid px-3 px-lg-5">
          <div className="sln-eyebrow mb-2"><Link to="/brands">Brands</Link> / {brand.origin || 'Europe'}</div>
          <h1 className="sln-section-title mb-2">{brand.name}</h1>
          {brand.description && <p style={{ maxWidth: 680, color: 'var(--sln-taupe)' }} className="mb-0">{brand.description}</p>}
        </div>
      </section>
      <div className="container-fluid px-3 px-lg-5 py-5">
        <div className="row g-3 g-md-4">
          {products.map((p) => (
            <div key={p.id} className="col-6 col-md-4 col-xl-3">
              <ProductCard product={p} />
            </div>
          ))}
        </div>
        {products.length === 0 && <p className="text-muted">No pieces currently published for this brand.</p>}
      </div>
    </>
  );
}
