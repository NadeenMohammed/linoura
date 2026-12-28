import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../services/api';

export function CartDrawer() {
  const { cart, cartOpen, setCartOpen, updateCartQty, removeCartItem, settings } = useStore();
  if (!cartOpen) return null;

  const currency = settings?.currency || 'AED';

  return (
    <div className="sln-drawer-backdrop" onClick={() => setCartOpen(false)}>
      <div className="sln-drawer right" onClick={(e) => e.stopPropagation()}>
        <div className="d-flex align-items-center justify-content-between px-4 py-3 border-bottom">
          <h5 className="m-0 text-uppercase" style={{ fontFamily: 'var(--sln-font-sans)', fontSize: 12, letterSpacing: '0.16em' }}>
            Shopping Bag ({cart.itemCount})
          </h5>
          <button type="button" className="sln-icon-btn" onClick={() => setCartOpen(false)} aria-label="Close bag">
            <X size={20} />
          </button>
        </div>

        <div className="flex-grow-1 overflow-auto p-4">
          {cart.items.length === 0 ? (
            <div className="text-center py-5">
              <p className="text-muted mb-4">Your shopping bag is currently empty.</p>
              <Link to="/collections/all" className="btn-sln-outline" onClick={() => setCartOpen(false)}>
                Explore Collection
              </Link>
            </div>
          ) : (
            <div className="d-flex flex-column gap-4">
              {cart.items.map((item) => (
                <div key={item.id} className="d-flex gap-3 pb-3 border-bottom">
                  <Link
                    to={`/products/${item.product.slug}`}
                    onClick={() => setCartOpen(false)}
                    style={{ width: 78, height: 96, flexShrink: 0, background: 'var(--sln-ivory)' }}
                  >
                    {item.product.imageUrl && (
                      <img
                        src={item.product.imageUrl}
                        alt={item.product.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    )}
                  </Link>
                  <div className="flex-grow-1">
                    <div className="d-flex justify-content-between gap-2">
                      <Link
                        to={`/products/${item.product.slug}`}
                        style={{ fontSize: 13.5, color: 'var(--sln-black)', lineHeight: 1.35 }}
                        onClick={() => setCartOpen(false)}
                      >
                        {item.product.name}
                      </Link>
                      <button
                        type="button"
                        className="sln-icon-btn p-0"
                        onClick={() => removeCartItem(item.id)}
                        aria-label="Remove item"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    {item.variant && (
                      <div className="text-muted mt-1" style={{ fontSize: 11.5 }}>
                        {item.variant.title || [item.variant.color, item.variant.size].filter(Boolean).join(' / ')}
                      </div>
                    )}
                    <div className="d-flex align-items-center justify-content-between mt-3">
                      <div className="d-flex align-items-center border">
                        <button
                          type="button"
                          className="btn btn-sm px-2 py-1 border-0"
                          onClick={() => updateCartQty(item.id, item.quantity - 1)}
                        >
                          <Minus size={12} />
                        </button>
                        <span className="px-2" style={{ fontSize: 12 }}>{item.quantity}</span>
                        <button
                          type="button"
                          className="btn btn-sm px-2 py-1 border-0"
                          onClick={() => updateCartQty(item.id, item.quantity + 1)}
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                      <span style={{ fontSize: 13, fontWeight: 500 }}>
                        {formatPrice(item.lineTotal, currency)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {cart.items.length > 0 && (
          <div className="p-4 border-top" style={{ background: 'var(--sln-ivory)' }}>
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="sln-eyebrow">Subtotal</span>
              <span style={{ fontSize: 16, fontWeight: 500 }}>{formatPrice(cart.subtotal, currency)}</span>
            </div>
            <p className="text-muted mb-3" style={{ fontSize: 11.5 }}>
              Shipping and taxes calculated at checkout.
            </p>
            <div className="d-flex flex-column gap-2">
              <Link to="/checkout" className="btn-sln-primary w-100" onClick={() => setCartOpen(false)}>
                Proceed to Checkout
              </Link>
              <Link to="/cart" className="btn-sln-outline w-100" onClick={() => setCartOpen(false)}>
                View Shopping Bag
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
