import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, Minus, Plus, Trash2 } from 'lucide-react';
import { api, formatPrice } from '../services/api';
import { useStore } from '../context/StoreContext';
import { SEO } from '../components/SEO';

export function CartPage() {
  const { cart, updateCartQty, removeCartItem, settings, showToast } = useStore();
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(null);
  const currency = settings?.currency || 'AED';

  const applyCoupon = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/cart/coupon', { code: couponCode, subtotal: cart.subtotal });
      setDiscount(res.data.data);
      showToast(`Coupon ${res.data.data.code} applied`);
    } catch (err) {
      setDiscount(null);
      showToast(err.response?.data?.message || 'Invalid coupon', 'danger');
    }
  };

  const freeMin = Number(settings?.freeShippingMin ?? 5000);
  const flatFee = Number(settings?.flatShippingFee ?? 150);
  const afterDiscount = Math.max(0, cart.subtotal - (discount?.discountAmount || 0));
  const shipping = afterDiscount === 0 ? 0 : afterDiscount >= freeMin ? 0 : flatFee;
  const total = afterDiscount + shipping;

  return (
    <>
      <SEO title="Shopping Bag" />
      <div className="container py-5">
        <div className="sln-eyebrow mb-2">Review Order</div>
        <h1 className="sln-section-title mb-5">Shopping Bag</h1>

        {cart.items.length === 0 ? (
          <div className="text-center py-5 border" style={{ background: 'var(--sln-ivory)' }}>
            <p className="text-muted mb-4">Your shopping bag is currently empty.</p>
            <Link to="/collections/all" className="btn-sln-primary">Continue Shopping</Link>
          </div>
        ) : (
          <div className="row g-5">
            <div className="col-lg-8">
              {cart.items.map((item) => (
                <div key={item.id} className="d-flex gap-4 py-4 border-bottom">
                  <img
                    src={item.product.imageUrl || 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=400&q=70'}
                    alt={item.product.name}
                    style={{ width: 96, height: 118, objectFit: 'cover', background: 'var(--sln-ivory)' }}
                  />
                  <div className="flex-grow-1">
                    <div className="d-flex justify-content-between">
                      <div>
                        <div className="sln-eyebrow" style={{ fontSize: 10 }}>{item.product.brand?.name}</div>
                        <Link to={`/products/${item.product.slug}`} style={{ fontSize: 16 }}>
                          {item.product.name}
                        </Link>
                        {item.variant && (
                          <div className="text-muted mt-1" style={{ fontSize: 12.5 }}>{item.variant.title}</div>
                        )}
                      </div>
                      <button type="button" className="sln-icon-btn" onClick={() => removeCartItem(item.id)}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <div className="d-flex justify-content-between align-items-center mt-4">
                      <div className="d-flex align-items-center border">
                        <button type="button" className="btn btn-sm border-0" onClick={() => updateCartQty(item.id, item.quantity - 1)}>
                          <Minus size={13} />
                        </button>
                        <span className="px-3">{item.quantity}</span>
                        <button type="button" className="btn btn-sm border-0" onClick={() => updateCartQty(item.id, item.quantity + 1)}>
                          <Plus size={13} />
                        </button>
                      </div>
                      <span style={{ fontWeight: 500 }}>{formatPrice(item.lineTotal, currency)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="col-lg-4">
              <div className="p-4 border" style={{ background: 'var(--sln-ivory)' }}>
                <h5 className="sln-eyebrow mb-4">Order Summary</h5>
                <form onSubmit={applyCoupon} className="d-flex gap-2 mb-4">
                  <input
                    className="sln-input"
                    placeholder="Discount code (e.g. WELCOME10)"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                  />
                  <button type="submit" className="btn-sln-outline px-3">Apply</button>
                </form>

                <div className="d-flex justify-content-between mb-2" style={{ fontSize: 13.5 }}>
                  <span>Subtotal</span><span>{formatPrice(cart.subtotal, currency)}</span>
                </div>
                {discount && (
                  <div className="d-flex justify-content-between mb-2 text-success" style={{ fontSize: 13.5 }}>
                    <span>Discount ({discount.code})</span><span>− {formatPrice(discount.discountAmount, currency)}</span>
                  </div>
                )}
                <div className="d-flex justify-content-between mb-3 pb-3 border-bottom" style={{ fontSize: 13.5 }}>
                  <span>Shipping</span><span>{shipping === 0 ? 'Complimentary' : formatPrice(shipping, currency)}</span>
                </div>
                <div className="d-flex justify-content-between mb-4" style={{ fontSize: 17, fontWeight: 500 }}>
                  <span>Estimated Total</span><span>{formatPrice(total, currency)}</span>
                </div>
                <Link to="/checkout" state={{ couponCode: discount?.code }} className="btn-sln-primary w-100">
                  Proceed to Checkout
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export function CheckoutPage() {
  const { cart, user, settings, fetchCart, showToast } = useStore();
  const navigate = useNavigate();
  const currency = settings?.currency || 'AED';

  const [form, setForm] = useState({
    firstName: user?.customer?.firstName || '',
    lastName: user?.customer?.lastName || '',
    email: user?.email || '',
    phone: user?.customer?.phone || '',
    shippingAddress: '',
    city: 'Dubai',
    state: 'Dubai',
    country: 'United Arab Emirates',
    postalCode: '',
    paymentMethod: 'cod',
    couponCode: '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post('/orders', form);
      await fetchCart();
      navigate(`/order-confirmation/${res.data.data.orderNumber}`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to place order', 'danger');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SEO title="Checkout" />
      <div className="container py-5">
        <div className="sln-eyebrow mb-2">Secure Checkout</div>
        <h1 className="sln-section-title mb-5">Delivery &amp; Payment</h1>
        <form onSubmit={handleSubmit}>
          <div className="row g-5">
            <div className="col-lg-7">
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="sln-eyebrow d-block mb-1">First Name *</label>
                  <input required className="sln-input" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
                </div>
                <div className="col-md-6">
                  <label className="sln-eyebrow d-block mb-1">Last Name *</label>
                  <input required className="sln-input" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
                </div>
                <div className="col-md-6">
                  <label className="sln-eyebrow d-block mb-1">Email *</label>
                  <input required type="email" className="sln-input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </div>
                <div className="col-md-6">
                  <label className="sln-eyebrow d-block mb-1">Phone *</label>
                  <input required className="sln-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </div>
                <div className="col-12">
                  <label className="sln-eyebrow d-block mb-1">Shipping Address *</label>
                  <input required className="sln-input" placeholder="Villa / Apartment, Street, Community" value={form.shippingAddress} onChange={(e) => setForm({ ...form, shippingAddress: e.target.value })} />
                </div>
                <div className="col-md-4">
                  <label className="sln-eyebrow d-block mb-1">City *</label>
                  <input required className="sln-input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
                </div>
                <div className="col-md-4">
                  <label className="sln-eyebrow d-block mb-1">Country</label>
                  <input className="sln-input" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
                </div>
                <div className="col-md-4">
                  <label className="sln-eyebrow d-block mb-1">Coupon Code</label>
                  <input className="sln-input" placeholder="Optional" value={form.couponCode} onChange={(e) => setForm({ ...form, couponCode: e.target.value })} />
                </div>
                <div className="col-12">
                  <label className="sln-eyebrow d-block mb-2">Payment Method</label>
                  <div className="d-flex flex-column gap-2">
                    <label className="d-flex align-items-center gap-2 p-3 border">
                      <input type="radio" name="pay" checked={form.paymentMethod === 'cod'} onChange={() => setForm({ ...form, paymentMethod: 'cod' })} />
                      <span>Cash on Delivery (UAE)</span>
                    </label>
                    <label className="d-flex align-items-center gap-2 p-3 border">
                      <input type="radio" name="pay" checked={form.paymentMethod === 'bank_transfer'} onChange={() => setForm({ ...form, paymentMethod: 'bank_transfer' })} />
                      <span>Bank Wire Transfer (Concierge Invoice)</span>
                    </label>
                  </div>
                </div>
                <div className="col-12">
                  <label className="sln-eyebrow d-block mb-1">Delivery Notes</label>
                  <textarea rows={3} className="sln-textarea" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
                </div>
              </div>
            </div>

            <div className="col-lg-5">
              <div className="p-4 border" style={{ background: 'var(--sln-ivory)' }}>
                <h5 className="sln-eyebrow mb-4">Order Summary ({cart.itemCount})</h5>
                {cart.items.map((item) => (
                  <div key={item.id} className="d-flex justify-content-between mb-3 pb-2 border-bottom" style={{ fontSize: 13 }}>
                    <div>
                      <div>{item.product.name} × {item.quantity}</div>
                      {item.variant && <div className="text-muted" style={{ fontSize: 11 }}>{item.variant.title}</div>}
                    </div>
                    <span>{formatPrice(item.lineTotal, currency)}</span>
                  </div>
                ))}
                <div className="d-flex justify-content-between mb-2">
                  <span>Subtotal</span><span>{formatPrice(cart.subtotal, currency)}</span>
                </div>
                <p className="text-muted mb-4" style={{ fontSize: 11.5 }}>
                  Final shipping and VAT ({settings?.taxRate ?? 5}%) are confirmed upon order creation.
                </p>
                <button type="submit" disabled={submitting || cart.items.length === 0} className="btn-sln-primary w-100">
                  {submitting ? 'Placing Order...' : 'Place Order'}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </>
  );
}

export function OrderConfirmationPage() {
  const { orderNumber } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    api.get(`/orders/${orderNumber}`).then((res) => setOrder(res.data.data)).catch(() => {});
  }, [orderNumber]);

  return (
    <div className="container py-5 text-center" style={{ maxWidth: 680 }}>
      <CheckCircle2 size={48} strokeWidth={1.2} className="mb-3" style={{ color: 'var(--sln-success)' }} />
      <div className="sln-eyebrow mb-2">Order Confirmed</div>
      <h1 className="sln-section-title mb-3">Thank You for Your Order</h1>
      <p className="text-muted mb-4">
        Order reference <strong>{orderNumber}</strong> has been received by our Dubai concierge team.
      </p>
      {order && (
        <div className="text-start p-4 border mb-4" style={{ background: 'var(--sln-ivory)' }}>
          <div className="d-flex justify-content-between mb-2"><span>Status</span><span className="text-uppercase">{order.status}</span></div>
          <div className="d-flex justify-content-between mb-2"><span>Subtotal</span><span>{formatPrice(order.subtotal, order.currency)}</span></div>
          <div className="d-flex justify-content-between mb-2"><span>Shipping</span><span>{formatPrice(order.shippingCost, order.currency)}</span></div>
          <div className="d-flex justify-content-between mb-2"><span>VAT</span><span>{formatPrice(order.taxAmount, order.currency)}</span></div>
          <div className="d-flex justify-content-between pt-2 border-top fw-semibold"><span>Total</span><span>{formatPrice(order.total, order.currency)}</span></div>
        </div>
      )}
      <Link to="/collections/all" className="btn-sln-primary">Continue Exploring</Link>
    </div>
  );
}
