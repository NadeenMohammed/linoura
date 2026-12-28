import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Instagram } from 'lucide-react';
import { api } from '../services/api';
import { SEO } from '../components/SEO';

const HERO_FALLBACK =
  'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1800&q=85';

const TRADE_FALLBACK =
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1800&q=85';

const FALLBACK_BRAND_PARTNERS = [
  {
    name: 'Simon & Marcel',
    slug: 'simon-marcel',
    imageUrl: 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Anonima Castelli',
    slug: 'anonima-castelli',
    imageUrl: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Cappelen Dimyr',
    slug: 'cappelen-dimyr',
    imageUrl: 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Massimo Copenhagen',
    slug: 'massimo-copenhagen',
    imageUrl: 'https://images.unsplash.com/photo-1615066390971-03e4e1c36ddf?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Mobel Copenhagen',
    slug: 'mobel-copenhagen',
    imageUrl: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Owl',
    slug: 'owl',
    imageUrl: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Transparent Speaker',
    slug: 'transparent-speaker',
    imageUrl: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Project213A',
    slug: 'project213a',
    imageUrl: 'https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=900&q=80',
  },
];

const FALLBACK_INSPIRATION = [
  'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1600166898405-da9535204843?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?auto=format&fit=crop&w=700&q=80',
];

export function HomePage() {
  const [data, setData] = useState(null);
  const [partnerIndex, setPartnerIndex] = useState(0);

  useEffect(() => {
    api
      .get('/home')
      .then((res) => setData(res.data.data))
      .catch(() => setData(null));
  }, []);

  const hero = data?.banners?.find((b) => b.placement === 'hero');
  const trade = data?.banners?.find((b) => b.placement === 'trade');
  const apiInsta = (data?.banners || []).filter((b) => b.placement === 'instagram').map((b) => b.imageUrl);
  const inspirationImages = apiInsta.length >= 6 ? apiInsta.slice(0, 6) : FALLBACK_INSPIRATION;

  const partners =
    data?.featuredBrands?.length >= 4
      ? data.featuredBrands.map((b, i) => ({
          name: b.name,
          slug: b.slug,
          imageUrl: b.bannerUrl || FALLBACK_BRAND_PARTNERS[i % FALLBACK_BRAND_PARTNERS.length].imageUrl,
        }))
      : FALLBACK_BRAND_PARTNERS;

  const visiblePartners = [];
  for (let i = 0; i < 4; i++) {
    visiblePartners.push(partners[(partnerIndex + i) % partners.length]);
  }

  const prevPartners = () =>
    setPartnerIndex((i) => (i - 1 + partners.length) % partners.length);
  const nextPartners = () =>
    setPartnerIndex((i) => (i + 1) % partners.length);

  return (
    <>
      <SEO
        title="Luxury Furniture, Lighting & Home Decor UAE"
        description="Discover curated European furniture, architectural lighting, hand-knotted rugs, and sculptural decor at LINOURA."
      />

      {/* 1. Full-Width Editorial Hero Banner */}
      <section className="ln-hero">
        <img
          src={hero?.imageUrl || HERO_FALLBACK}
          alt="LINOURA Luxury Living Room"
        />
      </section>

      {/* 2. Our Brand Partners Carousel */}
      <section className="ln-partners-section">
        <div className="container position-relative">
          <h2 className="ln-section-heading mb-4">Our brand partners</h2>

          <div className="position-relative">
            <button
              type="button"
              className="ln-carousel-arrow prev d-none d-md-flex"
              aria-label="Previous brand partners"
              onClick={prevPartners}
            >
              <ChevronLeft size={20} strokeWidth={1.8} />
            </button>

            <div className="row g-3 g-lg-4">
              {visiblePartners.map((brand) => (
                <div key={brand.slug} className="col-6 col-lg-3">
                  <Link to={`/brands/${brand.slug}`} className="ln-partner-card">
                    <div className="ln-partner-title">{brand.name}</div>
                    <img
                      src={brand.imageUrl}
                      alt={brand.name}
                      className="ln-partner-img"
                      loading="lazy"
                    />
                  </Link>
                </div>
              ))}
            </div>

            <button
              type="button"
              className="ln-carousel-arrow next d-none d-md-flex"
              aria-label="Next brand partners"
              onClick={nextPartners}
            >
              <ChevronRight size={20} strokeWidth={1.8} />
            </button>
          </div>
        </div>
      </section>

      {/* 3. Linoura For Professionals Banner */}
      <section className="ln-trade-banner">
        <img
          src={trade?.imageUrl || TRADE_FALLBACK}
          alt="Linoura For Professionals"
          className="ln-trade-bg"
          loading="lazy"
        />
        <div className="ln-trade-overlay" />
        <div className="container">
          <div className="ln-trade-content">
            <h2>{trade?.title || 'Linoura For Professionals'}</h2>
            <p>
              Designed for Interior Designers, Stylist, Architects, Contractors, Developers, and Stagers.
            </p>
            <p className="mb-4">
              Linoura&apos;s Trade Program Offers Special Pricing, Personalized Services, and early access to new collections – everything you need to bring timeless, natural spaces to life.
            </p>
            <Link to="/trade-program" className="btn-ln-white-pill">
              Join Us
            </Link>
          </div>
        </div>
      </section>

      {/* 4. Design Inspiration Grid */}
      <section className="ln-inspiration-section">
        <div className="container">
          <h2 className="ln-section-heading mb-4">
            Design inspiration in every scroll. Join us
          </h2>

          <div className="row row-cols-2 row-cols-md-3 row-cols-lg-6 g-3">
            {inspirationImages.map((src, idx) => (
              <div key={idx} className="col">
                <Link to="/collections/all" className="ln-insta-tile">
                  <img src={src} alt={`Linoura inspiration ${idx + 1}`} loading="lazy" />
                </Link>
              </div>
            ))}
          </div>

          <div className="text-center mt-4 pt-2">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="btn-ln-dark-pill"
            >
              <Instagram size={15} />
              <span>Explore More</span>
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
