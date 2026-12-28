import { useEffect, useState } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { Grid2X2, Grid3X3, LayoutGrid, SlidersHorizontal, X } from 'lucide-react';
import { api } from '../services/api';
import { ProductCard } from '../components/ProductCard';
import { SEO } from '../components/SEO';

export function CollectionPage() {
  const { slug = 'all' } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const [categoryInfo, setCategoryInfo] = useState(null);
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 1 });
  const [facets, setFacets] = useState({ brands: [], categories: [], colors: [], sizes: [], materials: [] });
  const [loading, setLoading] = useState(true);
  const [columns, setColumns] = useState(4);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const selectedBrand = searchParams.get('brand') || '';
  const selectedColor = searchParams.get('color') || '';
  const selectedSize = searchParams.get('size') || '';
  const selectedMaterial = searchParams.get('material') || '';
  const selectedSort = searchParams.get('sort') || 'featured';
  const selectedCollection = searchParams.get('collection') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const availability = searchParams.get('availability') || '';
  const page = Number(searchParams.get('page') || 1);

  useEffect(() => {
    api.get('/products/facets').then((res) => setFacets(res.data.data || facets)).catch(() => {});
  }, []);

  useEffect(() => {
    if (slug && slug !== 'all') {
      api.get(`/categories/${slug}`).then((res) => setCategoryInfo(res.data.data)).catch(() => setCategoryInfo(null));
    } else {
      setCategoryInfo(null);
    }
  }, [slug]);

  useEffect(() => {
    setLoading(true);
    api
      .get('/products', {
        params: {
          category: slug !== 'all' ? slug : undefined,
          collection: selectedCollection || undefined,
          brand: selectedBrand || undefined,
          color: selectedColor || undefined,
          size: selectedSize || undefined,
          material: selectedMaterial || undefined,
          minPrice: minPrice || undefined,
          maxPrice: maxPrice || undefined,
          availability: availability || undefined,
          sort: selectedSort,
          page,
          limit: 24,
        },
      })
      .then((res) => {
        setProducts(res.data.data || []);
        setPagination(res.data.pagination || { page: 1, total: 0, totalPages: 1 });
      })
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [slug, selectedCollection, selectedBrand, selectedColor, selectedSize, selectedMaterial, minPrice, maxPrice, availability, selectedSort, page]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
  };

  const clearFilters = () => {
    setSearchParams({});
  };

  const title = categoryInfo?.name || (selectedCollection ? selectedCollection.replace(/-/g, ' ') : 'All Collections');
  const colClass = columns === 2 ? 'col-6 col-md-6' : columns === 3 ? 'col-6 col-md-4' : 'col-6 col-md-4 col-xl-3';

  const FilterControls = () => (
    <div className="d-flex flex-column gap-4">
      <div>
        <div className="sln-eyebrow mb-2">Categories</div>
        <ul className="list-unstyled m-0 d-flex flex-column gap-1">
          <li>
            <Link to="/collections/all" className={slug === 'all' ? 'fw-semibold text-dark' : 'text-muted'}>
              All Collections
            </Link>
          </li>
          {facets.categories.map((cat) => (
            <li key={cat.id}>
              <Link
                to={`/collections/${cat.slug}`}
                className={slug === cat.slug ? 'fw-semibold text-dark' : 'text-muted'}
              >
                {cat.name}
              </Link>
              {cat.children?.length > 0 && (slug === cat.slug || cat.children.some((c) => c.slug === slug)) && (
                <ul className="list-unstyled ps-3 mt-1 d-flex flex-column gap-1">
                  {cat.children.map((sub) => (
                    <li key={sub.id}>
                      <Link
                        to={`/collections/${sub.slug}`}
                        style={{ fontSize: 12.5 }}
                        className={slug === sub.slug ? 'fw-semibold text-dark' : 'text-muted'}
                      >
                        {sub.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </div>

      <div>
        <div className="sln-eyebrow mb-2">Brand</div>
        <select className="sln-select" value={selectedBrand} onChange={(e) => updateParam('brand', e.target.value)}>
          <option value="">All Brands</option>
          {facets.brands.map((b) => (
            <option key={b.id} value={b.slug}>{b.name}</option>
          ))}
        </select>
      </div>

      <div>
        <div className="sln-eyebrow mb-2">Price Range (AED)</div>
        <div className="d-flex gap-2">
          <input
            type="number"
            placeholder="Min"
            className="sln-input"
            value={minPrice}
            onChange={(e) => updateParam('minPrice', e.target.value)}
          />
          <input
            type="number"
            placeholder="Max"
            className="sln-input"
            value={maxPrice}
            onChange={(e) => updateParam('maxPrice', e.target.value)}
          />
        </div>
      </div>

      {facets.colors.length > 0 && (
        <div>
          <div className="sln-eyebrow mb-2">Color</div>
          <select className="sln-select" value={selectedColor} onChange={(e) => updateParam('color', e.target.value)}>
            <option value="">All Colors</option>
            {facets.colors.map((c) => (
              <option key={c.color} value={c.color}>{c.color}</option>
            ))}
          </select>
        </div>
      )}

      {facets.sizes.length > 0 && (
        <div>
          <div className="sln-eyebrow mb-2">Size</div>
          <select className="sln-select" value={selectedSize} onChange={(e) => updateParam('size', e.target.value)}>
            <option value="">All Sizes</option>
            {facets.sizes.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      )}

      {facets.materials.length > 0 && (
        <div>
          <div className="sln-eyebrow mb-2">Material</div>
          <select className="sln-select" value={selectedMaterial} onChange={(e) => updateParam('material', e.target.value)}>
            <option value="">All Materials</option>
            {facets.materials.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>
      )}

      <div className="form-check">
        <input
          id="inStockOnly"
          type="checkbox"
          className="form-check-input rounded-0"
          checked={availability === 'in_stock'}
          onChange={(e) => updateParam('availability', e.target.checked ? 'in_stock' : '')}
        />
        <label htmlFor="inStockOnly" className="form-check-label" style={{ fontSize: 13 }}>
          In Stock Only
        </label>
      </div>

      <button type="button" className="btn-sln-outline w-100" onClick={clearFilters}>
        Clear Filters
      </button>
    </div>
  );

  return (
    <>
      <SEO title={title} description={categoryInfo?.description || `Explore ${title} at SOLENNE`} />

      {/* Collection Header Banner */}
      <section className="py-5 border-bottom" style={{ backgroundColor: 'var(--sln-ivory)' }}>
        <div className="container-fluid px-3 px-lg-5">
          <div className="sln-eyebrow mb-2">
            <Link to="/">Home</Link> / {title}
          </div>
          <h1 className="sln-section-title text-capitalize mb-2">{title}</h1>
          {categoryInfo?.description && (
            <p style={{ maxWidth: 640, color: 'var(--sln-taupe)' }} className="mb-0">
              {categoryInfo.description}
            </p>
          )}
        </div>
      </section>

      <div className="container-fluid px-3 px-lg-5 py-5">
        <div className="row g-5">
          {/* Desktop Sidebar */}
          <aside className="col-lg-3 col-xl-2 d-none d-lg-block">
            <FilterControls />
          </aside>

          {/* Main Grid */}
          <div className="col-lg-9 col-xl-10">
            {/* Toolbar */}
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 pb-3 mb-4 border-bottom">
              <div className="d-flex align-items-center gap-3">
                <button
                  type="button"
                  className="btn-sln-outline py-2 px-3 d-lg-none"
                  onClick={() => setMobileFiltersOpen(true)}
                >
                  <SlidersHorizontal size={14} /> Filters
                </button>
                <span style={{ fontSize: 12.5, color: 'var(--sln-taupe)' }}>
                  {pagination.total} {pagination.total === 1 ? 'piece' : 'pieces'}
                </span>
              </div>

              <div className="d-flex align-items-center gap-3">
                <div className="d-none d-md-flex align-items-center gap-1 border p-1">
                  <button type="button" className={`btn btn-sm p-1 border-0 ${columns === 2 ? 'bg-dark text-white' : ''}`} onClick={() => setColumns(2)} title="2 columns">
                    <Grid2X2 size={15} />
                  </button>
                  <button type="button" className={`btn btn-sm p-1 border-0 ${columns === 3 ? 'bg-dark text-white' : ''}`} onClick={() => setColumns(3)} title="3 columns">
                    <Grid3X3 size={15} />
                  </button>
                  <button type="button" className={`btn btn-sm p-1 border-0 ${columns === 4 ? 'bg-dark text-white' : ''}`} onClick={() => setColumns(4)} title="4 columns">
                    <LayoutGrid size={15} />
                  </button>
                </div>

                <select
                  className="sln-select py-2"
                  style={{ width: 190 }}
                  value={selectedSort}
                  onChange={(e) => updateParam('sort', e.target.value)}
                >
                  <option value="featured">Featured</option>
                  <option value="best_selling">Best Selling</option>
                  <option value="newest">Newest</option>
                  <option value="alpha_asc">Alphabetical: A–Z</option>
                  <option value="alpha_desc">Alphabetical: Z–A</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="row g-4">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                  <div key={i} className={colClass}>
                    <div className="sln-skeleton" style={{ aspectRatio: '4/5' }} />
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-5 border" style={{ background: 'var(--sln-ivory)' }}>
                <p className="text-muted mb-3">No pieces match your selected filters.</p>
                <button type="button" className="btn-sln-outline" onClick={clearFilters}>
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="row g-3 g-md-4">
                {products.map((p) => (
                  <div key={p.id} className={colClass}>
                    <ProductCard product={p} />
                  </div>
                ))}
              </div>
            )}

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="d-flex justify-content-center gap-2 mt-5">
                {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((pNum) => (
                  <button
                    key={pNum}
                    type="button"
                    className={pNum === pagination.page ? 'btn-sln-primary py-2 px-3' : 'btn-sln-outline py-2 px-3'}
                    onClick={() => updateParam('page', String(pNum))}
                  >
                    {pNum}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="sln-drawer-backdrop" onClick={() => setMobileFiltersOpen(false)}>
          <div className="sln-drawer left p-4 overflow-auto" onClick={(e) => e.stopPropagation()}>
            <div className="d-flex justify-content-between align-items-center mb-4 pb-2 border-bottom">
              <span className="sln-eyebrow">Filters</span>
              <button type="button" className="sln-icon-btn" onClick={() => setMobileFiltersOpen(false)}>
                <X size={20} />
              </button>
            </div>
            <FilterControls />
          </div>
        </div>
      )}
    </>
  );
}
