import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronDown, ChevronLeft, ChevronRight, Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const DEFAULT_LEFT_NAV = [
  {
    name: 'Out Door',
    slug: 'outdoor',
    children: [
      { name: 'Lounge Chairs', slug: 'outdoor-lounge-chairs' },
      { name: 'Counter Stools', slug: 'counter-stools' },
      { name: 'Bar Stools', slug: 'bar-stools' },
      { name: 'Swivel Chairs', slug: 'swivel-chairs' },
      { name: 'Sofas', slug: 'outdoor-sofas' },
    ],
  },
  {
    name: 'Rugs',
    slug: 'rugs',
    children: [
      { name: 'Area Rugs', slug: 'area-rugs' },
      { name: 'Throws', slug: 'throws' },
      { name: 'Tapestries', slug: 'tapestries' },
    ],
  },
  {
    name: 'Furniture',
    slug: 'furniture',
    children: [
      { name: 'Lounge Chairs', slug: 'lounge-chairs' },
      { name: 'Coffee Tables', slug: 'coffee-tables' },
      { name: 'Side Tables', slug: 'side-tables' },
      { name: 'Sectionals', slug: 'sectionals' },
      { name: 'Cabinets', slug: 'cabinets' },
      { name: 'Benches', slug: 'benches' },
      { name: 'Stools', slug: 'stools' },
      { name: 'Poufs', slug: 'poufs' },
      { name: 'Sofas', slug: 'sofas' },
    ],
  },
  {
    name: 'Decor',
    slug: 'decor',
    children: [
      { name: 'Bowls', slug: 'bowls' },
      { name: 'Vases', slug: 'vases' },
      { name: 'Objects', slug: 'objects' },
      { name: 'Planters', slug: 'planters' },
      { name: 'Candle Holders', slug: 'candle-holders' },
      { name: 'Pillows', slug: 'pillows' },
      { name: 'Pedestals', slug: 'pedestals' },
      { name: 'Mirrors', slug: 'mirrors' },
      { name: 'Hangers', slug: 'hangers' },
    ],
  },
];

const DEFAULT_RIGHT_NAV = [
  {
    name: 'Lighting',
    slug: 'lighting',
    children: [
      { name: 'Wall Sconces', slug: 'wall-sconces' },
      { name: 'Floor Lamps', slug: 'floor-lamps' },
      { name: 'Table Lamps', slug: 'table-lamps' },
      { name: 'Chandeliers', slug: 'chandeliers' },
      { name: 'Pendants', slug: 'pendants' },
    ],
  },
  {
    name: 'Electronics & Sound',
    slug: 'electronics-sound',
    children: [
      { name: 'Turntables & Record Players', slug: 'turntables-record-players' },
      { name: 'Triphonic Audio', slug: 'triphonic-audio' },
      { name: 'Limited Edition', slug: 'limited-edition-audio' },
      { name: 'Hi-Fi Systems', slug: 'hi-fi-systems' },
      { name: 'Multi Rooms', slug: 'multi-rooms' },
      { name: 'Speakers', slug: 'speakers' },
    ],
  },
  {
    name: 'Office',
    slug: 'office',
    children: [
      { name: 'Table Lamps', slug: 'office-table-lamps' },
      { name: 'Pendants', slug: 'office-pendants' },
      { name: 'Shelves', slug: 'shelves' },
      { name: 'Chairs', slug: 'office-chairs' },
      { name: 'Desks', slug: 'desks' },
    ],
  },
];

const DEFAULT_BRANDS = [
  { name: 'Anonima Castelli', slug: 'anonima-castelli' },
  { name: 'Cappelen Dimyr', slug: 'cappelen-dimyr' },
  { name: 'Massimo Copenhagen', slug: 'massimo-copenhagen' },
  { name: 'Mobel Copenhagen', slug: 'mobel-copenhagen' },
  { name: 'Owl', slug: 'owl' },
  { name: 'Transparent Speaker', slug: 'transparent-speaker' },
  { name: 'Project213A', slug: 'project213a' },
  { name: 'Simon & Marcel', slug: 'simon-marcel' },
];

const ANNOUNCEMENTS = [
  'LINOURA PROFESSIONAL PROGRAM SIGN UP HERE',
  'COMPLIMENTARY WHITE-GLOVE DELIVERY ACROSS THE UAE',
];

export function Header() {
  const { settings, navigation, cart, wishlist, user, setCartOpen, setSearchOpen } = useStore();
  const [showAnnouncement, setShowAnnouncement] = useState(true);
  const [annIndex, setAnnIndex] = useState(0);
  const [activeMenu, setActiveMenu] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expandedMobileCat, setExpandedMobileCat] = useState(null);
  const navigate = useNavigate();

  const dbCats = navigation?.categories || [];
  const leftNav = dbCats.length >= 7 ? dbCats.slice(0, 4) : DEFAULT_LEFT_NAV;
  const rightNav = dbCats.length >= 7 ? dbCats.slice(4, 7) : DEFAULT_RIGHT_NAV;
  const allCats = [...leftNav, ...rightNav];
  const brands = (navigation?.brands || []).length > 0 ? navigation.brands : DEFAULT_BRANDS;
  const activeCat = allCats.find((c) => c.slug === activeMenu);

  const logoSrc = settings?.logoUrl || '/linoura-logo.png';

  return (
    <>
      {showAnnouncement && settings?.announcementActive !== false && (
        <div className="ln-announcement">
          <div className="ln-ann-inner">
            <button
              type="button"
              className="btn p-0 border-0 text-white-50"
              aria-label="Previous announcement"
              onClick={() => setAnnIndex((i) => (i - 1 + ANNOUNCEMENTS.length) % ANNOUNCEMENTS.length)}
            >
              <ChevronLeft size={14} />
            </button>
            <Link to="/trade-program" className="text-white text-center">
              {ANNOUNCEMENTS[annIndex]}
            </Link>
            <button
              type="button"
              className="btn p-0 border-0 text-white-50"
              aria-label="Next announcement"
              onClick={() => setAnnIndex((i) => (i + 1) % ANNOUNCEMENTS.length)}
            >
              <ChevronRight size={14} />
            </button>
          </div>
          <button
            type="button"
            className="ln-ann-close"
            aria-label="Dismiss announcement"
            onClick={() => setShowAnnouncement(false)}
          >
            <X size={14} />
          </button>
        </div>
      )}

      <header className="ln-header" onMouseLeave={() => setActiveMenu(null)}>
        <div className="container-fluid px-3 px-xl-4">
          <div className="ln-header-inner">
            {/* Mobile Left Controls */}
            <div className="d-flex d-xl-none align-items-center gap-2">
              <button
                type="button"
                className="ln-icon-btn"
                aria-label="Open menu"
                onClick={() => setMobileOpen(true)}
              >
                <Menu size={21} />
              </button>
              <button
                type="button"
                className="ln-icon-btn"
                aria-label="Search"
                onClick={() => setSearchOpen(true)}
              >
                <Search size={18} />
              </button>
            </div>

            {/* Desktop Left Navigation */}
            <div className="ln-header-left d-none d-xl-flex">
              <button
                type="button"
                className="ln-search-trigger"
                onClick={() => setSearchOpen(true)}
              >
                <Search size={15} strokeWidth={1.8} />
                <span>Search</span>
              </button>

              {leftNav.map((cat) => (
                <Link
                  key={cat.slug}
                  to={`/collections/${cat.slug}`}
                  className={`ln-nav-link ${activeMenu === cat.slug ? 'active' : ''}`}
                  onMouseEnter={() => setActiveMenu(cat.slug)}
                >
                  <span>{cat.name}</span>
                  <ChevronDown size={12} strokeWidth={1.7} />
                </Link>
              ))}
            </div>

            {/* Center Logo */}
            <Link to="/" className="ln-logo-link" aria-label="LINOURA Home">
              <img src={logoSrc} alt="LINOURA" />
            </Link>

            {/* Desktop Right Navigation + Icons */}
            <div className="ln-header-right d-none d-xl-flex">
              {rightNav.map((cat) => (
                <Link
                  key={cat.slug}
                  to={`/collections/${cat.slug}`}
                  className={`ln-nav-link ${activeMenu === cat.slug ? 'active' : ''}`}
                  onMouseEnter={() => setActiveMenu(cat.slug)}
                >
                  <span>{cat.name}</span>
                  <ChevronDown size={12} strokeWidth={1.7} />
                </Link>
              ))}

              <Link
                to="/brands"
                className={`ln-nav-link ${activeMenu === 'brands' ? 'active' : ''}`}
                onMouseEnter={() => setActiveMenu('brands')}
              >
                <span>Brands</span>
                <ChevronDown size={12} strokeWidth={1.7} />
              </Link>

              <div className="d-flex align-items-center gap-3 ms-2">
                <Link to={user ? '/account' : '/login'} className="ln-icon-btn" aria-label="Account">
                  <User size={18} strokeWidth={1.5} />
                </Link>
                <Link to="/wishlist" className="ln-icon-btn" aria-label="Wishlist">
                  <Heart size={18} strokeWidth={1.5} />
                  <span className="ln-count-sup">{wishlist.length}</span>
                </Link>
                <button
                  type="button"
                  className="ln-icon-btn"
                  aria-label="Shopping bag"
                  onClick={() => setCartOpen(true)}
                >
                  <ShoppingBag size={18} strokeWidth={1.5} />
                  <span className="ln-count-sup">{cart.itemCount}</span>
                </button>
              </div>
            </div>

            {/* Mobile Right Icons */}
            <div className="d-flex d-xl-none align-items-center gap-2">
              <Link to={user ? '/account' : '/login'} className="ln-icon-btn" aria-label="Account">
                <User size={18} />
              </Link>
              <Link to="/wishlist" className="ln-icon-btn" aria-label="Wishlist">
                <Heart size={18} />
                <span className="ln-count-sup">{wishlist.length}</span>
              </Link>
              <button
                type="button"
                className="ln-icon-btn"
                aria-label="Shopping bag"
                onClick={() => setCartOpen(true)}
              >
                <ShoppingBag size={18} />
                <span className="ln-count-sup">{cart.itemCount}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Desktop Mega Menu for Categories */}
        {activeCat && (
          <div className="sln-megamenu d-none d-xl-block">
            <div className="container">
              <div className="row g-4">
                <div className="col-lg-3">
                  <div className="sln-eyebrow mb-2">Explore</div>
                  <h4 style={{ fontSize: 28 }} className="mb-3">{activeCat.name}</h4>
                  <Link
                    to={`/collections/${activeCat.slug}`}
                    className="sln-link-underline"
                    onClick={() => setActiveMenu(null)}
                  >
                    Shop All {activeCat.name}
                  </Link>
                </div>
                <div className="col-lg-9">
                  <div className="row row-cols-3 g-3">
                    {(activeCat.children || []).map((sub) => (
                      <div key={sub.slug} className="col">
                        <Link
                          to={`/collections/${sub.slug}`}
                          style={{ fontSize: 14, color: 'var(--ln-charcoal)' }}
                          onClick={() => setActiveMenu(null)}
                        >
                          {sub.name}
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Desktop Mega Menu for Brands */}
        {activeMenu === 'brands' && (
          <div className="sln-megamenu d-none d-xl-block">
            <div className="container">
              <div className="row g-4">
                <div className="col-lg-3">
                  <div className="sln-eyebrow mb-2">Partners</div>
                  <h4 style={{ fontSize: 28 }} className="mb-3">Our Brands</h4>
                  <Link to="/brands" className="sln-link-underline" onClick={() => setActiveMenu(null)}>
                    All Brands A–Z
                  </Link>
                </div>
                <div className="col-lg-9">
                  <div className="row row-cols-4 g-3">
                    {brands.map((b) => (
                      <div key={b.slug} className="col">
                        <Link
                          to={`/brands/${b.slug}`}
                          style={{ fontSize: 14, color: 'var(--ln-charcoal)' }}
                          onClick={() => setActiveMenu(null)}
                        >
                          {b.name}
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="sln-drawer-backdrop" onClick={() => setMobileOpen(false)}>
          <div className="sln-drawer left" onClick={(e) => e.stopPropagation()}>
            <div className="d-flex align-items-center justify-content-between px-4 py-3" style={{ background: 'var(--ln-navy)' }}>
              <img src={logoSrc} alt="LINOURA" style={{ height: 18 }} />
              <button type="button" className="ln-icon-btn" onClick={() => setMobileOpen(false)} aria-label="Close menu">
                <X size={20} />
              </button>
            </div>
            <div className="flex-grow-1 overflow-auto px-4 py-3">
              <button
                type="button"
                className="btn w-100 text-start py-2 px-0 border-bottom rounded-0 text-uppercase"
                style={{ fontSize: 12, letterSpacing: '0.12em' }}
                onClick={() => { setMobileOpen(false); navigate('/collections/all'); }}
              >
                Shop All
              </button>
              {allCats.map((cat) => {
                const isOpen = expandedMobileCat === cat.slug;
                return (
                  <div key={cat.slug} className="border-bottom">
                    <div className="d-flex align-items-center justify-content-between py-2">
                      <Link
                        to={`/collections/${cat.slug}`}
                        className="text-uppercase py-1 flex-grow-1"
                        style={{ fontSize: 12, letterSpacing: '0.12em' }}
                        onClick={() => setMobileOpen(false)}
                      >
                        {cat.name}
                      </Link>
                      <button
                        type="button"
                        className="sln-icon-btn"
                        onClick={() => setExpandedMobileCat(isOpen ? null : cat.slug)}
                      >
                        {isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                      </button>
                    </div>
                    {isOpen && (
                      <div className="ps-3 pb-2 d-flex flex-column gap-2">
                        {(cat.children || []).map((sub) => (
                          <Link
                            key={sub.slug}
                            to={`/collections/${sub.slug}`}
                            style={{ fontSize: 13, color: 'var(--ln-taupe)' }}
                            onClick={() => setMobileOpen(false)}
                          >
                            {sub.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
              <Link to="/brands" className="d-block py-3 border-bottom text-uppercase" style={{ fontSize: 12, letterSpacing: '0.12em' }} onClick={() => setMobileOpen(false)}>
                Brands
              </Link>
              <Link to="/trade-program" className="d-block py-3 border-bottom text-uppercase" style={{ fontSize: 12, letterSpacing: '0.12em' }} onClick={() => setMobileOpen(false)}>
                Trade Program
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
