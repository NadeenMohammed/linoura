import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Instagram, MapPin, Minus, PhoneCall, Plus, Upload } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { SEO } from '../components/SEO';

const ABOUT_INSTA = [
  'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1600166898405-da9535204843?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=600&q=80',
];

export function AboutPage() {
  const { settings } = useStore();
  const [openAcc, setOpenAcc] = useState(null);

  return (
    <>
      <SEO title="About Us" description="Discover LINOURA — timeless design and ethical craftsmanship in Dubai." />

      {/* 1. Hero Banner */}
      <section
        className="position-relative d-flex align-items-center justify-content-center text-center"
        style={{ height: 'clamp(260px, 32vw, 360px)', overflow: 'hidden', backgroundColor: '#1f1d1b' }}
      >
        <img
          src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1800&q=85"
          alt="About LINOURA"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(12, 19, 29, 0.34)' }} />
        <div className="position-relative text-white px-3">
          <h1 style={{ color: '#fff', fontSize: 'clamp(34px, 4vw, 48px)', marginBottom: 14 }}>About Us</h1>
          <Link to="/contact" className="btn-ln-white-pill">Contact Us</Link>
        </div>
      </section>

      {/* 2. Dubai Story Split */}
      <section style={{ backgroundColor: 'var(--ln-bg)', padding: '68px 0 40px' }}>
        <div className="container">
          <div className="row g-5 align-items-center">
            <div className="col-lg-6">
              <img
                src="https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=85"
                alt="Dubai architecture"
                className="w-100"
                style={{ borderRadius: 16, height: 'clamp(360px, 44vw, 520px)', objectFit: 'cover' }}
              />
            </div>
            <div className="col-lg-6">
              <div className="mx-auto" style={{ maxWidth: 460, fontSize: 13.5, lineHeight: 1.85, color: 'var(--ln-charcoal)' }}>
                <p>
                  Founded in Dubai, <strong>{settings?.storeName || 'LINOURA'}</strong> curates contemporary furniture, architectural lighting, hand-knotted rugs, and sculptural home objects rooted in European craft and calm minimalism.
                </p>
                <p>
                  {settings?.aboutContent ||
                    'We partner closely with independent design houses and master artisans who share our devotion to natural materials—solid oak, open-pore Roman travertine, Belgian linen, and unbleached New Zealand wool.'}
                </p>
                <p className="mb-0">
                  <strong>Crafted for Living:</strong> Every piece in our collection is chosen to age gracefully and bring enduring warmth to residential, hospitality, and studio interiors across the Emirates.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-2">
            <div className="font-serif" style={{ fontSize: 44, lineHeight: 1, color: 'var(--ln-warm-gray)' }}>&ldquo;</div>
            <blockquote className="font-serif mb-0" style={{ fontSize: 'clamp(22px, 2.4vw, 30px)', color: 'var(--ln-black)' }}>
              &ldquo;Design that performs. Style that endures.&rdquo;
            </blockquote>
          </div>
        </div>
      </section>

      {/* 3. Dark Mission / Vision Accordion Band */}
      <section style={{ backgroundColor: 'var(--ln-navy)', color: '#fff', padding: '52px 0' }}>
        <div className="container">
          <h2 className="font-serif text-white mb-4" style={{ fontSize: 'clamp(24px, 2.5vw, 32px)' }}>
            {settings?.storeName || 'Linoura'}: Timeless Design, Ethical Craftsmanship
          </h2>
          {[
            {
              key: 'mission',
              title: 'Mission',
              body: 'To elevate everyday interiors across the UAE and GCC by making authentic, thoughtfully crafted European furniture and design objects effortlessly accessible.',
            },
            {
              key: 'vision',
              title: 'Vision',
              body: 'To become the region’s most trusted destination for quiet luxury living—bridging heritage craftsmanship, sustainability, and contemporary architectural clarity.',
            },
          ].map((item) => {
            const isOpen = openAcc === item.key;
            return (
              <div key={item.key} style={{ borderTop: '1px solid rgba(255,255,255,0.18)' }}>
                <button
                  type="button"
                  onClick={() => setOpenAcc(isOpen ? null : item.key)}
                  className="w-100 d-flex justify-content-between align-items-center py-3 bg-transparent border-0 text-white"
                  style={{ fontSize: 15, fontWeight: 400 }}
                >
                  <span>{item.title}</span>
                  {isOpen ? <Minus size={16} /> : <Plus size={16} />}
                </button>
                {isOpen && (
                  <p className="pb-3 mb-0" style={{ fontSize: 13.5, color: 'rgba(255,255,255,0.8)', maxWidth: 740 }}>
                    {item.body}
                  </p>
                )}
              </div>
            );
          })}
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.18)' }} />
        </div>
      </section>

      {/* 4. Crafted to Serve & Our Quality */}
      <section style={{ backgroundColor: 'var(--ln-bg)', padding: '72px 0' }}>
        <div className="container d-flex flex-column gap-5">
          <div className="row g-5 align-items-center">
            <div className="col-lg-6">
              <img
                src="https://images.unsplash.com/photo-1600166898405-da9535204843?auto=format&fit=crop&w=1100&q=80"
                alt="Handcrafted textiles"
                className="w-100"
                style={{ borderRadius: 16, height: 'clamp(320px, 38vw, 460px)', objectFit: 'cover' }}
              />
            </div>
            <div className="col-lg-6 text-center px-lg-5">
              <div className="sln-eyebrow mb-2">Atelier Standard</div>
              <h2 className="font-serif mb-3" style={{ fontSize: 'clamp(28px, 3vw, 38px)' }}>Crafted to Serve</h2>
              <p className="mx-auto mb-0" style={{ maxWidth: 460, fontSize: 13.5, lineHeight: 1.85, color: 'var(--ln-taupe)' }}>
                From private villas to boutique hospitality projects, our team pairs curated product sourcing with personalized consultation and white-glove installation—ensuring every room feels cohesive, calm, and deeply lived in.
              </p>
            </div>
          </div>

          <div className="row g-5 align-items-center flex-lg-row-reverse mt-2">
            <div className="col-lg-6">
              <img
                src="https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1100&q=80"
                alt="Architectural lighting quality"
                className="w-100"
                style={{ borderRadius: 16, height: 'clamp(320px, 38vw, 440px)', objectFit: 'cover' }}
              />
            </div>
            <div className="col-lg-6 px-lg-4">
              <h2 className="font-serif mb-3 text-uppercase" style={{ fontSize: 'clamp(26px, 2.8vw, 36px)' }}>Our Quality</h2>
              <p className="mb-0" style={{ maxWidth: 460, fontSize: 13.5, lineHeight: 1.85, color: 'var(--ln-taupe)' }}>
                True quality is felt in weight, grain, and silence. We inspect every joint, weave, glaze, and finish before it leaves our Dubai facility—delivering heirloom pieces built to outlast passing trends.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Instagram Strip */}
      <section style={{ backgroundColor: 'var(--ln-bg)', padding: '20px 0 68px' }}>
        <div className="container text-center">
          <h2 className="font-serif mb-4" style={{ fontSize: 30 }}>Instagram</h2>
          <div className="row row-cols-2 row-cols-md-3 row-cols-lg-6 g-3">
            {ABOUT_INSTA.map((src, i) => (
              <div key={i} className="col">
                <a href={settings?.socialInstagram || 'https://instagram.com'} target="_blank" rel="noreferrer" className="ln-insta-tile">
                  <img src={src} alt={`Linoura Instagram ${i + 1}`} loading="lazy" />
                </a>
              </div>
            ))}
          </div>
          <a
            href={settings?.socialInstagram || 'https://instagram.com'}
            target="_blank"
            rel="noreferrer"
            className="btn-ln-gold-pill mt-4"
          >
            <Instagram size={14} className="me-2" /> Follow Us on Instagram
          </a>
        </div>
      </section>
    </>
  );
}

export function TradeProgramPage() {
  const { settings, showToast } = useStore();
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '', tradeFile: '', resaleFile: '' });
  const [quickEmail, setQuickEmail] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    showToast('Trade application received! Our trade manager will contact you within 24 hours.');
    setForm({ firstName: '', lastName: '', email: '', phone: '', tradeFile: '', resaleFile: '' });
  };

  const handleQuickJoin = (e) => {
    e.preventDefault();
    if (!quickEmail.trim()) return;
    showToast('Thank you! We sent Trade Program onboarding details to your email.');
    setQuickEmail('');
  };

  return (
    <>
      <SEO title="Professional Program" description="Join the LINOURA Trade Program for interior designers, architects, and developers." />

      {/* 1. Split Hero Section */}
      <section style={{ backgroundColor: 'var(--ln-bg)', padding: '48px 0 56px' }}>
        <div className="container">
          <div className="row g-5 align-items-center">
            <div className="col-lg-6">
              <img
                src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1100&q=85"
                alt="LINOURA Professional Program"
                className="w-100"
                style={{ borderRadius: 16, height: 'clamp(420px, 52vw, 620px)', objectFit: 'cover' }}
              />
            </div>

            <div className="col-lg-6 text-center px-lg-4">
              <div className="sln-eyebrow mb-2" style={{ fontSize: 10.5 }}>We&apos;re Here to Help</div>
              <h1 className="font-serif mb-3 text-uppercase" style={{ fontSize: 'clamp(30px, 3.2vw, 42px)', letterSpacing: '0.03em' }}>
                Professional Program
              </h1>
              <a href="#trade-form" className="btn-ln-gold-pill mb-4 px-5">Join Now</a>

              <div className="mx-auto mb-4" style={{ maxWidth: 480, fontSize: 13, lineHeight: 1.8, color: 'var(--ln-charcoal)' }}>
                <p>
                  At {settings?.storeName || 'Linoura'}, we believe in creating beauty with intention. Our Trade Program is thoughtfully designed to support your creative process — from inspiration to installation.
                </p>
                <p>
                  Built for interior designers, architects, developers, contractors, and home stagers, our program offers personalized service and exclusive perks to simplify your workflow.
                </p>
              </div>

              <h3 className="font-serif mb-2" style={{ fontSize: 26 }}>Member Benefits</h3>
              <ul className="list-unstyled mb-4" style={{ fontSize: 13, lineHeight: 1.9, color: 'var(--ln-charcoal)' }}>
                <li>Personal Trade Manager</li>
                <li>Dedicated, expert guidance tailored to your projects</li>
                <li>10% Trade Discount</li>
                <li>Complimentary Swatches</li>
              </ul>

              <h4 className="font-serif mb-2" style={{ fontSize: 20 }}>Get in touch</h4>
              <div style={{ fontSize: 12.5, lineHeight: 1.8, color: 'var(--ln-taupe)' }}>
                <div>Phone: {settings?.contactPhone || '+971 50 407 7314'}</div>
                <div>Address: {settings?.address || 'Bin Dasmal Building, 86-0, Al Qouz Industrial First, Dubai.'}</div>
                <div>Email: {settings?.contactEmail || 'support@linoura.com'}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Application Form */}
      <section id="trade-form" style={{ backgroundColor: 'var(--ln-bg)', padding: '24px 0 64px' }}>
        <div className="container" style={{ maxWidth: 480 }}>
          <div className="text-center mb-4">
            <h2 style={{ fontSize: 20, fontWeight: 600, fontFamily: 'var(--ln-font-sans)' }} className="mb-1">
              10% off entire order
            </h2>
            <p className="text-muted mb-0" style={{ fontSize: 12.5 }}>Complete the form.</p>
          </div>

          <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
            <input required className="sln-input rounded-1 py-2" placeholder="First name" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
            <input required className="sln-input rounded-1 py-2" placeholder="Last name" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
            <input required type="email" className="sln-input rounded-1 py-2" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <input required className="sln-input rounded-1 py-2" placeholder="Phone (+971)" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />

            <div>
              <label className="d-block mb-1" style={{ fontSize: 11.5, color: 'var(--ln-charcoal)' }}>Upload Trade Certificate</label>
              <label className="bg-white border d-flex flex-column align-items-center justify-content-center py-4 px-3 w-100" style={{ cursor: 'pointer', borderRadius: 4 }}>
                <span className="badge bg-light text-dark border rounded-1 px-3 py-2 d-inline-flex align-items-center gap-1" style={{ fontSize: 11.5, fontWeight: 400 }}>
                  <Upload size={12} /> {form.tradeFile || 'Add file'}
                </span>
                <input type="file" hidden onChange={(e) => setForm({ ...form, tradeFile: e.target.files?.[0]?.name || '' })} />
              </label>
            </div>

            <div>
              <label className="d-block mb-1" style={{ fontSize: 11.5, color: 'var(--ln-charcoal)' }}>Upload Resale Certificate</label>
              <label className="bg-white border d-flex flex-column align-items-center justify-content-center py-4 px-3 w-100" style={{ cursor: 'pointer', borderRadius: 4 }}>
                <span className="badge bg-light text-dark border rounded-1 px-3 py-2 d-inline-flex align-items-center gap-1" style={{ fontSize: 11.5, fontWeight: 400 }}>
                  <Upload size={12} /> {form.resaleFile || 'Add file'}
                </span>
                <input type="file" hidden onChange={(e) => setForm({ ...form, resaleFile: e.target.files?.[0]?.name || '' })} />
              </label>
            </div>

            <button type="submit" className="btn-sln-primary w-100 py-3 rounded-1">
              Submit
            </button>
          </form>
        </div>

        {/* 3. Quick Work Email Bar */}
        <div className="container text-center mt-5 pt-4" style={{ maxWidth: 620 }}>
          <h3 className="font-serif mb-3" style={{ fontSize: 'clamp(24px, 2.8vw, 32px)' }}>
            Are You a Design Professional?
          </h3>
          <form onSubmit={handleQuickJoin} className="d-flex flex-column flex-sm-row gap-2 justify-content-center">
            <input
              type="email"
              required
              placeholder="Work E-mail..."
              className="border bg-transparent px-4 py-2 flex-grow-1"
              style={{ borderRadius: 999, fontSize: 13, outline: 'none', maxWidth: 380 }}
              value={quickEmail}
              onChange={(e) => setQuickEmail(e.target.value)}
            />
            <button type="submit" className="btn-ln-gold-pill px-4">Join Now</button>
          </form>
        </div>
      </section>
    </>
  );
}

export function FaqPage() {
  const { settings } = useStore();
  const [openIdx, setOpenIdx] = useState(0);

  const faqs = Array.isArray(settings?.faqContent) && settings.faqContent.length > 0
    ? settings.faqContent
    : [
        { q: 'Do you offer white-glove delivery across the UAE?', a: 'Yes. Orders above AED 5,000 receive complimentary white-glove delivery and assembly across Dubai, Abu Dhabi, and Sharjah.' },
        { q: 'How can interior designers apply for the Professional Program?', a: 'Visit our Professional Program page to submit your trade certificate. Approved partners enjoy 10% trade pricing, swatch boxes, and a dedicated manager.' },
        { q: 'What is the lead time for furniture and made-to-order pieces?', a: 'In-stock pieces dispatch within 3–5 business days. Made-to-order European items typically arrive within 6–10 weeks.' },
        { q: 'Can I return or exchange an item?', a: 'Unused, non-bespoke items may be returned within 14 days of delivery in their original packaging.' },
        { q: 'Do you ship outside the United Arab Emirates?', a: 'Yes, we coordinate insured freight shipping across the GCC region. Contact our concierge team for a tailored quote.' },
      ];

  return (
    <>
      <SEO title="FAQ's" description="Frequently asked questions about shipping, returns, bespoke orders, and the LINOURA Professional Program." />

      {/* Hero Banner */}
      <section
        className="position-relative d-flex align-items-center justify-content-center text-center"
        style={{ height: 'clamp(220px, 26vw, 290px)', overflow: 'hidden', backgroundColor: '#262320' }}
      >
        <img
          src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1800&q=80"
          alt="LINOURA FAQ"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(12, 19, 29, 0.56)' }} />
        <div className="position-relative text-white px-3">
          <h1 style={{ color: '#fff', fontSize: 'clamp(30px, 3.5vw, 44px)', marginBottom: 6 }}>FAQ&apos;s</h1>
          <div style={{ fontSize: 12, letterSpacing: '0.06em', opacity: 0.9 }}>
            <Link to="/" className="text-white">Home</Link> &gt; Pages &gt; FAQ&apos;s
          </div>
        </div>
      </section>

      {/* Accordion List */}
      <section style={{ backgroundColor: 'var(--ln-bg)', padding: '64px 0' }}>
        <div className="container" style={{ maxWidth: 820 }}>
          <h2 className="font-serif text-center mb-5" style={{ fontSize: 'clamp(26px, 2.8vw, 36px)' }}>
            Frequently Asked Questions
          </h2>
          <div className="d-flex flex-column gap-3">
            {faqs.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div key={idx} className="bg-white border" style={{ borderRadius: 12, overflow: 'hidden' }}>
                  <button
                    type="button"
                    onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                    className="w-100 d-flex justify-content-between align-items-center text-start px-4 py-3 bg-white border-0"
                    style={{ fontSize: 15, fontWeight: 500, color: 'var(--ln-black)' }}
                  >
                    <span className="pe-3">{item.q}</span>
                    {isOpen ? <Minus size={18} style={{ color: 'var(--ln-gold)', flexShrink: 0 }} /> : <Plus size={18} style={{ color: 'var(--ln-black)', flexShrink: 0 }} />}
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 pt-1" style={{ fontSize: 13.5, lineHeight: 1.75, color: 'var(--ln-taupe)' }}>
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="text-center mt-5 pt-3">
            <p className="text-muted mb-3" style={{ fontSize: 13.5 }}>Still have a question about a piece or order?</p>
            <Link to="/contact" className="btn-ln-gold-pill px-5">Contact Us</Link>
          </div>
        </div>
      </section>
    </>
  );
}

export function DoNotSellPage() {
  const { showToast } = useStore();
  const [email, setEmail] = useState('');

  const handleOptOut = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    showToast('Your privacy opt-out request has been recorded.');
    setEmail('');
  };

  return (
    <>
      <SEO
        title="Don't Sell My Informations"
        description="Exercise your privacy rights and learn how LINOURA handles personal information and opt-out preferences."
      />

      {/* Hero Banner */}
      <section
        className="position-relative d-flex align-items-center justify-content-center text-center"
        style={{ height: 'clamp(220px, 26vw, 290px)', overflow: 'hidden', backgroundColor: '#1f1d1b' }}
      >
        <img
          src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1800&q=80"
          alt="Privacy & Data Rights"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(12, 19, 29, 0.58)' }} />
        <div className="position-relative text-white px-3">
          <h1 style={{ color: '#fff', fontSize: 'clamp(28px, 3.4vw, 42px)', marginBottom: 6 }}>
            Don&apos;t Sell My Informations
          </h1>
          <div style={{ fontSize: 12, letterSpacing: '0.06em', opacity: 0.9 }}>
            <Link to="/" className="text-white">Home</Link> &gt; Pages &gt; Don&apos;t Sell My Informations
          </div>
        </div>
      </section>

      {/* Policy Content */}
      <section style={{ backgroundColor: 'var(--ln-bg)', padding: '64px 0 76px' }}>
        <div className="container" style={{ maxWidth: 820 }}>
          <div className="bg-white border p-4 p-md-5" style={{ borderRadius: 16 }}>
            <h2 className="font-serif mb-4" style={{ fontSize: 'clamp(24px, 2.6vw, 32px)' }}>
              Do not sell my personal information
            </h2>

            <div style={{ fontSize: 14.5, lineHeight: 1.9, color: 'var(--ln-charcoal)' }} className="d-flex flex-column gap-3">
              <p className="mb-0">
                As described in our Privacy Policy, we collect personal information from your interactions with us and our website, including through cookies and similar technologies. We may also share this personal information with third parties, including advertising partners. We do this in order to show you ads on other websites that are more relevant to your interests and for other reasons outlined in our privacy policy.
              </p>
              <p className="mb-0">
                Sharing of personal information for targeted advertising based on your interaction on different websites may be considered &quot;sales&quot;, &quot;sharing&quot;, or &quot;targeted advertising&quot; under certain U.S. state privacy laws. Depending on where you live, you may have the right to opt out of these activities. If you would like to exercise this opt-out right, please follow the instructions below.
              </p>
              <p className="mb-0">
                If you visit our website with the Global Privacy Control opt-out preference signal enabled, depending on where you are, we will treat this as a request to opt-out of activity that may be considered a &ldquo;sale&rdquo; or &ldquo;sharing&rdquo; of personal information or other uses that may be considered targeted advertising for the device and browser you used to visit our website.
              </p>
              <p className="mb-0">
                To opt out of the &quot;sale&quot; or &quot;sharing&quot; of your personal information collected using cookies and other device-based identifiers as described above, you must be browsing from one of the applicable US states referred to above.
              </p>
            </div>

            <div className="mt-5 pt-4 border-top">
              <div className="sln-eyebrow mb-2">Submit Opt-Out Preference</div>
              <p className="text-muted mb-3" style={{ fontSize: 13 }}>
                Enter your email address below if you would like to submit a privacy opt-out request directly to our team.
              </p>
              <form onSubmit={handleOptOut} className="d-flex flex-column flex-sm-row gap-2">
                <input
                  type="email"
                  required
                  placeholder="Enter your email address"
                  className="sln-input flex-grow-1 px-4"
                  style={{ borderRadius: 999 }}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <button type="submit" className="btn-ln-gold-pill px-4">
                  Opt Out
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function LegalPageLayout({ title, sections }) {
  const { settings } = useStore();
  return (
    <>
      <SEO title={title} description={`${title} for ${settings?.storeName || 'LINOURA'}.`} />

      <section
        className="position-relative d-flex align-items-center justify-content-center text-center"
        style={{ height: 'clamp(220px, 26vw, 290px)', overflow: 'hidden', backgroundColor: '#1f1d1b' }}
      >
        <img
          src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1800&q=80"
          alt={title}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(12, 19, 29, 0.58)' }} />
        <div className="position-relative text-white px-3">
          <h1 style={{ color: '#fff', fontSize: 'clamp(28px, 3.4vw, 42px)', marginBottom: 6 }}>{title}</h1>
          <div style={{ fontSize: 12, letterSpacing: '0.06em', opacity: 0.9 }}>
            <Link to="/" className="text-white">Home</Link> &gt; Pages &gt; {title}
          </div>
        </div>
      </section>

      <section style={{ backgroundColor: 'var(--ln-bg)', padding: '64px 0 76px' }}>
        <div className="container" style={{ maxWidth: 820 }}>
          <div className="bg-white border p-4 p-md-5 d-flex flex-column gap-4" style={{ borderRadius: 16 }}>
            <div className="text-muted" style={{ fontSize: 12 }}>
              Last updated: {new Date().getFullYear()} · {settings?.storeName || 'LINOURA'}
            </div>
            {sections.map((sec, idx) => (
              <div key={idx}>
                <h2 className="font-serif mb-2" style={{ fontSize: 'clamp(20px, 2.2vw, 26px)' }}>
                  {sec.heading}
                </h2>
                <p className="mb-0" style={{ fontSize: 14, lineHeight: 1.85, color: 'var(--ln-charcoal)' }}>
                  {sec.body}
                </p>
              </div>
            ))}
            <div className="pt-3 border-top" style={{ fontSize: 13.5, color: 'var(--ln-taupe)' }}>
              Questions? Contact us at{' '}
              <a href={`mailto:${settings?.contactEmail || 'support@linoura.com'}`} className="text-dark text-decoration-underline">
                {settings?.contactEmail || 'support@linoura.com'}
              </a>
              .
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export function TermsOfUsePage() {
  const { settings } = useStore();
  const brand = settings?.storeName || 'LINOURA';
  return (
    <LegalPageLayout
      title="Terms Of Use"
      sections={[
        {
          heading: '1. Acceptance of Terms',
          body: `By accessing or purchasing from ${brand}, you agree to be bound by these Terms of Use, our Privacy Policy, and all applicable laws and regulations of the United Arab Emirates.`,
        },
        {
          heading: '2. Products, Pricing & Availability',
          body: 'We make every effort to display accurate colors, textures, dimensions, and pricing. Because many pieces are crafted from natural stone, solid timber, and hand-woven textiles, subtle variations are inherent and celebrated. All prices are displayed in the selected currency and exclude applicable customs duties outside the UAE.',
        },
        {
          heading: '3. Orders & Payment',
          body: 'All orders are subject to acceptance and availability. We reserve the right to limit quantities or cancel orders suspected of fraud or pricing errors. Orders are confirmed only once payment or concierge verification is completed.',
        },
        {
          heading: '4. Delivery & Assembly',
          body: 'In-stock pieces are dispatched within 3–5 business days within the UAE. Made-to-order European items carry estimated lead times noted on the product page. Complimentary white-glove delivery is provided on qualifying orders.',
        },
        {
          heading: '5. Returns & Exchanges',
          body: 'Unused, non-bespoke items in original packaging may be returned within 14 days of delivery. Custom, made-to-order, and final sale items are not eligible for return unless damaged in transit.',
        },
        {
          heading: '6. Intellectual Property',
          body: `All photography, text, design elements, logos, and trademarks displayed on this website belong to ${brand} or its licensed brand partners and may not be reproduced without written permission.`,
        },
      ]}
    />
  );
}

export function PrivacyPolicyPage() {
  const { settings } = useStore();
  const brand = settings?.storeName || 'LINOURA';
  return (
    <LegalPageLayout
      title="Privacy Policy"
      sections={[
        {
          heading: '1. Information We Collect',
          body: `When you visit ${brand}, create an account, place an order, or subscribe to our journal, we may collect your name, email address, phone number, shipping and billing addresses, order history, and device/browser information through cookies and similar technologies.`,
        },
        {
          heading: '2. How We Use Your Information',
          body: 'We use your personal information to process and fulfill orders, coordinate white-glove deliveries, respond to concierge inquiries, manage Professional Program applications, send optional newsletters, and improve our storefront experience.',
        },
        {
          heading: '3. Cookies & Targeted Advertising',
          body: 'We use essential cookies to keep your shopping bag and preferences working, along with analytics and advertising cookies that help show you relevant content. You may manage cookie preferences in your browser or visit our Don’t Sell My Informations page to submit an opt-out request.',
        },
        {
          heading: '4. Sharing With Third Parties',
          body: 'We share personal information only with trusted service providers required to operate our store—such as payment processors, delivery logistics partners, cloud hosting, and analytics providers—never beyond what is necessary to serve you.',
        },
        {
          heading: '5. Data Security & Retention',
          body: 'We protect your data using encrypted HTTPS connections, hashed passwords, and role-based access controls. We retain personal records only as long as required for legal, accounting, and client service obligations.',
        },
        {
          heading: '6. Your Privacy Rights',
          body: 'Depending on your jurisdiction, you may request access to, correction of, or deletion of your personal information, or withdraw consent for marketing communications at any time by contacting our team.',
        },
      ]}
    />
  );
}

export function ContactPage() {
  const { settings, showToast } = useStore();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });

  const phone = settings?.contactPhone || '+971 50 407 7314';
  const email = settings?.contactEmail || 'support@linoura.com';
  const address = settings?.address || 'Bin Dasmal Building, 86-0, Al Qouz Industrial First, Dubai.';
  const rawWhatsapp = settings?.themeColors?.socialWhatsapp || `https://wa.me/${phone.replace(/[^\d]/g, '')}`;
  const whatsappUrl = rawWhatsapp.startsWith('http') ? rawWhatsapp : `https://wa.me/${rawWhatsapp.replace(/[^\d]/g, '')}`;
  const whatsappDisplay = whatsappUrl.replace(/^https?:\/\//, '');
  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(whatsappUrl)}`;

  const handleSubmit = (e) => {
    e.preventDefault();
    showToast('Thank you! Your message has been sent to our concierge team.');
    setForm({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <>
      <SEO title="Contact" description="Get in touch with LINOURA Dubai for showroom inquiries, orders, and interior design services." />

      {/* 1. Hero Banner */}
      <section
        className="position-relative d-flex align-items-center justify-content-center text-center"
        style={{ height: 'clamp(220px, 28vw, 310px)', overflow: 'hidden', backgroundColor: '#262320' }}
      >
        <img
          src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1800&q=80"
          alt="Contact LINOURA"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(18, 16, 14, 0.56)' }} />
        <div className="position-relative text-white px-3">
          <h1 style={{ color: '#fff', fontSize: 'clamp(30px, 3.5vw, 44px)', marginBottom: 6 }}>Contact</h1>
          <div style={{ fontSize: 12, letterSpacing: '0.06em', opacity: 0.9 }}>
            <Link to="/" className="text-white">Home</Link> &gt; Pages &gt; Contact
          </div>
        </div>
      </section>

      {/* 2. Contact Form */}
      <section style={{ backgroundColor: 'var(--ln-bg)', padding: '64px 0 72px' }}>
        <div className="container" style={{ maxWidth: 820 }}>
          <h2 className="text-center font-serif mb-4 pb-1" style={{ fontSize: 'clamp(26px, 2.8vw, 36px)' }}>
            Have a question? Contact us!
          </h2>
          <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
            <div className="row g-3">
              <div className="col-md-6">
                <input
                  required
                  type="text"
                  placeholder="Name"
                  className="w-100 border-0 bg-white px-4 py-3"
                  style={{ borderRadius: 999, fontSize: 13, outline: 'none' }}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="col-md-6">
                <input
                  required
                  type="email"
                  placeholder="Email"
                  className="w-100 border-0 bg-white px-4 py-3"
                  style={{ borderRadius: 999, fontSize: 13, outline: 'none' }}
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
            </div>
            <input
              required
              type="text"
              placeholder="Subject"
              className="w-100 border-0 bg-white px-4 py-3"
              style={{ borderRadius: 999, fontSize: 13, outline: 'none' }}
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
            />
            <textarea
              required
              rows={5}
              placeholder="Write Your Comment..."
              className="w-100 border-0 bg-white px-4 py-3"
              style={{ borderRadius: 18, fontSize: 13, outline: 'none', resize: 'vertical' }}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
            />
            <button
              type="submit"
              className="btn-ln-gold-pill w-100 py-3 mt-1"
              style={{ fontSize: 11.5, letterSpacing: '0.12em' }}
            >
              Send Message
            </button>
          </form>
        </div>
      </section>

      {/* 3. Info Strip (Address / Contact Info / Business Hours) */}
      <section className="bg-white py-5 border-top border-bottom">
        <div className="container">
          <div className="row g-4 text-center">
            <div className="col-md-4">
              <MapPin size={22} strokeWidth={1.5} className="mb-2" style={{ color: 'var(--ln-black)' }} />
              <div className="sln-eyebrow mb-2" style={{ fontSize: 10.5, color: 'var(--ln-taupe)' }}>Address</div>
              <p className="mb-0 mx-auto" style={{ fontSize: 13, maxWidth: 260, color: 'var(--ln-charcoal)' }}>
                {address}
              </p>
            </div>
            <div className="col-md-4">
              <PhoneCall size={21} strokeWidth={1.5} className="mb-2" style={{ color: 'var(--ln-black)' }} />
              <div className="sln-eyebrow mb-2" style={{ fontSize: 10.5, color: 'var(--ln-taupe)' }}>Contact Info</div>
              <div style={{ fontSize: 13, color: 'var(--ln-charcoal)' }}>
                <div>WhatsApp: {phone}</div>
                <div>Email: {email}</div>
              </div>
            </div>
            <div className="col-md-4">
              <Clock size={21} strokeWidth={1.5} className="mb-2" style={{ color: 'var(--ln-black)' }} />
              <div className="sln-eyebrow mb-2" style={{ fontSize: 10.5, color: 'var(--ln-taupe)' }}>Business Hours</div>
              <div style={{ fontSize: 13, color: 'var(--ln-charcoal)' }}>
                <div>Monday - Friday:</div>
                <div>09:00 am - 05:00 pm GST</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. WhatsApp Section with QR Card */}
      <section style={{ backgroundColor: '#f2f1ec', padding: '56px 0' }}>
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-7 text-center">
              <h2 className="font-serif mb-3" style={{ fontSize: 'clamp(28px, 3vw, 38px)' }}>
                WhatsApp
              </h2>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="d-inline-flex align-items-center justify-content-center px-5 py-2 bg-white text-dark rounded-pill"
                style={{
                  border: '1px solid #d5d3cc',
                  fontSize: 11,
                  fontWeight: 600,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                }}
              >
                Chat With Us
              </a>
            </div>
            <div className="col-lg-5 d-flex justify-content-center justify-content-lg-end">
              <div
                className="position-relative d-flex flex-column align-items-center p-4"
                style={{
                  backgroundColor: '#0e0f11',
                  borderRadius: 24,
                  width: '100%',
                  maxWidth: 340,
                }}
              >
                <div
                  className="bg-white text-center px-4 pb-4 pt-5 w-100 position-relative"
                  style={{ borderRadius: 20, marginTop: 18 }}
                >
                  <div
                    className="position-absolute start-50 translate-middle d-flex align-items-center justify-content-center"
                    style={{
                      top: 0,
                      width: 58,
                      height: 58,
                      borderRadius: '50%',
                      background: 'var(--ln-navy)',
                      border: '3px solid #fff',
                    }}
                  >
                    <img
                      src={settings?.logoUrl || '/linoura-logo.png'}
                      alt="LINOURA"
                      style={{ height: 11, width: 'auto', maxWidth: 46, objectFit: 'contain' }}
                    />
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 14, color: '#111' }}>
                    {settings?.storeName || 'LINOURA'} Store
                  </div>
                  <div style={{ fontSize: 11, color: '#8b8f96' }}>{whatsappDisplay}</div>
                  <div style={{ fontSize: 11, color: '#63676e', marginBottom: 14 }}>
                    WhatsApp Business Account
                  </div>
                  <img
                    src={qrSrc}
                    alt="WhatsApp QR Code"
                    className="mx-auto"
                    style={{ width: 170, height: 170, borderRadius: 8 }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
