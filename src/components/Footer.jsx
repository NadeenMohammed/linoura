import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Instagram, MessageCircle, Music2 } from 'lucide-react';
import { api } from '../services/api';
import { useStore } from '../context/StoreContext';

export function Footer() {
  const { settings, showToast } = useStore();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const res = await api.post('/newsletter', { email, source: 'footer' });
      showToast(res.data.message || 'Subscribed to LINOURA newsletters');
      setEmail('');
    } catch {
      showToast('Thank you for subscribing to LINOURA.');
      setEmail('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="ln-footer">
      <div className="container">
        <div className="row g-5">
          {/* Column 1: Logo & Contact */}
          <div className="col-lg-3 col-md-6">
            <img src={settings?.logoUrl || '/linoura-logo.png'} alt="LINOURA" className="ln-footer-logo" />
            <div style={{ fontSize: 12, lineHeight: 1.9, color: 'rgba(255,255,255,0.78)' }}>
              <div>Phone: {settings?.contactPhone || '+971 50 407 7314'}</div>
              <div>Address: {settings?.address || 'Bin Dasmal Building, 86-0, Al Qouz Industrial First, Dubai.'}</div>
              <div>Email: {settings?.contactEmail || 'support@linoura.com'}</div>
            </div>
            <div className="d-flex align-items-center gap-3 mt-3">
              <a href={settings?.socialInstagram || '#'} target={settings?.socialInstagram ? '_blank' : undefined} rel="noreferrer" aria-label="Instagram" className="ln-footer-social"><Instagram size={16} /></a>
              <a href={settings?.themeColors?.socialTiktok || '#'} target={settings?.themeColors?.socialTiktok ? '_blank' : undefined} rel="noreferrer" aria-label="TikTok" className="ln-footer-social"><Music2 size={15} /></a>
              <a href={settings?.socialFacebook || '#'} target={settings?.socialFacebook ? '_blank' : undefined} rel="noreferrer" aria-label="Facebook" className="ln-footer-social"><Facebook size={16} /></a>
              <a href={settings?.themeColors?.socialWhatsapp || '#'} target={settings?.themeColors?.socialWhatsapp ? '_blank' : undefined} rel="noreferrer" aria-label="WhatsApp" className="ln-footer-social"><MessageCircle size={16} /></a>
            </div>
          </div>

          {/* Column 2: Company */}
          <div className="col-lg-3 col-md-6 col-6">
            <h5>Company</h5>
            <ul>
              <li><Link to="/about">About US</Link></li>
              <li><Link to="/brands">Brand Partner</Link></li>
              <li><Link to="/do-not-sell-my-information">Don&apos;t Sell My Informations</Link></li>
              <li><Link to="/terms-of-use">Terms Of Use</Link></li>
              <li><Link to="/privacy-policy">Privacy Policy</Link></li>
            </ul>
          </div>

          {/* Column 3: Customer Care */}
          <div className="col-lg-2 col-md-6 col-6">
            <h5>Customer Care</h5>
            <ul>
              <li><Link to="/contact">Contact Us</Link></li>
              <li><Link to="/faq">FAQ&apos;s</Link></li>
              <li><Link to="/trade-program">Professionals Program</Link></li>
              <li><Link to="/account">Profile</Link></li>
            </ul>
          </div>

          {/* Column 4: Newsletter */}
          <div className="col-lg-4 col-md-6">
            <form onSubmit={handleSubscribe} className="d-flex align-items-center gap-2 mb-3">
              <input
                type="email"
                required
                className="ln-footer-input"
                placeholder="Enter your email..."
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <button type="submit" className="btn-ln-gold-pill" disabled={submitting}>
                Subscribe
              </button>
            </form>
            <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.72)', maxWidth: 320 }}>
              Receive our Special offers and get inspired with our newsletters
            </p>
          </div>
        </div>

        <div className="ln-footer-bottom d-flex flex-column flex-md-row justify-content-between align-items-center gap-3">
          <div>© {new Date().getFullYear()} LINOURA. All rights reserved.</div>
          <div className="d-flex align-items-center gap-3">
            <Link to="/admin/login" style={{ fontSize: 11.5, color: 'rgba(255,255,255,0.6)' }}>
              Admin Console
            </Link>
            <span
              className="px-3 py-1 bg-white text-dark rounded-pill"
              style={{ fontSize: 11, fontWeight: 500 }}
            >
              {settings?.currency || 'AED'} ▾
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
