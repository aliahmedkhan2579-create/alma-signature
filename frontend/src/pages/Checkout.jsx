import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { FiCheckCircle, FiAlertCircle, FiTruck, FiShield, FiLock, FiPrinter, FiHome } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import { formatProductDisplayName } from '../utils/productDisplayName';

const PAKISTANI_CITIES = [
  'Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad', 
  'Multan', 'Peshawar', 'Quetta', 'Sialkot', 'Gujranwala', 
  'Hyderabad', 'Abbottabad', 'Bahawalpur', 'Sargodha', 'Sukkur'
];

export const Checkout = () => {
  const { cart, subtotal, discountAmount, bundleTier, bundleHint, deliveryFee, grandTotal, clearCart, selectedCity, setSelectedCity, isKarachi, setCheckoutInfo } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Form State
  const [formData, setFormData] = useState({
    customer_name: user?.name || '',
    customer_phone: user?.phone || '',
    customer_email: user?.email || '',
    shipping_address: user?.address || '',
    city: selectedCity || 'Karachi',
    payment_method: 'cod',
    bank_payment_reference: '',
    notes: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [completedOrder, setCompletedOrder] = useState(null);

  // Keep side WhatsApp widget automatically synced with checkout customer & delivery inputs
  useEffect(() => {
    setCheckoutInfo(formData);
    return () => setCheckoutInfo(null);
  }, [formData, setCheckoutInfo]);

  const handleCityChange = (city) => {
    setFormData((prev) => ({ ...prev, city }));
    setSelectedCity(city);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    // Validations
    if (!formData.customer_name.trim()) {
      setError('Please provide your full recipient name.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (!formData.customer_phone.trim()) {
      setError('Please provide an active mobile contact number (e.g. 0336 3468045).');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (!formData.shipping_address.trim()) {
      setError('Please enter your complete physical delivery street address.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (!formData.city) {
      setError('Please select your destination city in Pakistan.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setLoading(true);

    try {
      const orderPayload = {
        customer_name: formData.customer_name.trim(),
        customer_phone: formData.customer_phone.trim(),
        customer_email: formData.customer_email.trim() || null,
        shipping_address: formData.shipping_address.trim(),
        city: formData.city,
        payment_method: formData.payment_method,
        bank_payment_reference: formData.bank_payment_reference.trim() || null,
        notes: formData.notes.trim() || null
      };

      const res = await api.placeOrder(orderPayload, cart);

      if (res.success && res.data) {
        setCompletedOrder(res.data);
        clearCart();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setError(res.message || 'Failed to place order. Please review your details.');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (err) {
      setError('Network communication error while contacting order server.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setLoading(false);
    }
  };

  // SUCCESS CONFIRMATION RECEIPT VIEW
  if (completedOrder) {
    return (
      <div className="page-wrapper site-container" style={{ maxWidth: '780px', margin: '0 auto' }}>
        <div style={{
          backgroundColor: '#141414',
          border: '1px solid rgba(212, 175, 55, 0.4)',
          borderRadius: 'var(--radius-md)',
          padding: '3rem 2.5rem',
          boxShadow: 'var(--shadow-card)',
          textAlign: 'center'
        }}>
          <FiCheckCircle style={{ fontSize: '4.5rem', color: 'var(--color-gold)', marginBottom: '1rem' }} />
          <span className="badge-gold" style={{ marginBottom: '1rem', display: 'inline-block' }}>Order Confirmed</span>
          <h1 style={{ fontSize: '2.2rem', marginBottom: '0.5rem' }}>Thank You for Your Order</h1>
          <p style={{ color: 'var(--color-text-secondary)', marginBottom: '2rem', fontSize: '0.95rem' }}>
            Your bespoke fragrance order has been received and routed to our Karachi fulfillment atelier.
          </p>

          <div style={{
            backgroundColor: '#1b1b1b',
            border: '1px dashed var(--color-gold)',
            borderRadius: 'var(--radius-sm)',
            padding: '1.25rem',
            marginBottom: '2rem',
            display: 'inline-block'
          }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', display: 'block', textTransform: 'uppercase' }}>
              Official Order Reference Number
            </span>
            <strong style={{ fontSize: '1.4rem', color: 'var(--color-gold)', letterSpacing: '0.05em' }}>
              {completedOrder.order_number}
            </strong>
          </div>

          {/* Order Details Breakdown */}
          <div style={{
            textAlign: 'left',
            backgroundColor: '#0f0f0f',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-sm)',
            padding: '1.75rem',
            marginBottom: '2rem'
          }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.5rem' }}>
              Delivery Coordinates
            </h3>
            <p style={{ fontSize: '0.9rem', marginBottom: '0.3rem' }}><strong>Recipient:</strong> {completedOrder.customer_name}</p>
            <p style={{ fontSize: '0.9rem', marginBottom: '0.3rem' }}><strong>City:</strong> {completedOrder.city}</p>
            <p style={{ fontSize: '0.9rem', marginBottom: '0.3rem' }}>
              <strong>Payment Method:</strong> {completedOrder.payment_method === 'cod' ? 'Cash on Delivery (COD)' : 'Direct Bank Wire Transfer'}
            </p>
            <p style={{ fontSize: '0.9rem', marginBottom: '1.2rem' }}>
              <strong>Estimated Arrival:</strong> 3–4 working days via Alma Signature Concierge Service
            </p>

            <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.5rem' }}>
              Financial Summary
            </h3>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem', fontSize: '0.9rem' }}>
              <span>Subtotal:</span>
              <span>Rs. {Number(completedOrder.subtotal).toLocaleString()}</span>
            </div>
            {Number(completedOrder.discount_amount || 0) > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem', fontSize: '0.9rem', color: '#48bb78' }}>
                <span>{completedOrder.bundle_tier || 'Bundle Discount'}:</span>
                <span>- Rs. {Number(completedOrder.discount_amount).toLocaleString()}</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem', fontSize: '0.9rem' }}>
              <span>Delivery Fee ({completedOrder.city}):</span>
              <span style={{ color: completedOrder.delivery_fee === 0 ? '#48bb78' : '#fff' }}>
                {completedOrder.delivery_fee === 0 ? 'FREE (Karachi)' : `Rs. ${completedOrder.delivery_fee}`}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '0.6rem', borderTop: '1px solid var(--color-border)', fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-gold)' }}>
              <span>Total Payable:</span>
              <span>Rs. {Number(completedOrder.total_amount).toLocaleString()}</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button onClick={() => window.print()} className="btn-outline">
              <FiPrinter /> Print Receipt
            </button>
            <Link to="/" className="btn-gold">
              <FiHome /> Return to Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // EMPTY CART GUARD
  if (cart.length === 0) {
    return (
      <div className="page-wrapper site-container" style={{ textAlign: 'center', padding: '6rem 1rem' }}>
        <h2 style={{ marginBottom: '1rem' }}>Your Cart is Empty</h2>
        <p style={{ color: 'var(--color-text-muted)', marginBottom: '2rem' }}>Please select at least one fragrance before checking out.</p>
        <Link to="/shop" className="btn-gold">Return to Fragrance Shop</Link>
      </div>
    );
  }

  return (
    <div className="page-wrapper site-container">
      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <span className="badge-gold" style={{ marginBottom: '0.5rem', display: 'inline-block' }}>Secure Transaction</span>
        <h1 style={{ fontSize: '2.4rem', marginBottom: '0.5rem' }}>
          Checkout & <span className="text-gradient">Delivery</span>
        </h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem' }}>
          Direct fulfillment across all cities in Pakistan. Complimentary delivery in Karachi.
        </p>
      </div>

      {error && (
        <div className="animate-fadeIn" style={{
          backgroundColor: 'rgba(229, 62, 62, 0.15)',
          border: '1px solid #e53e3e',
          color: '#feb2b2',
          padding: '1rem 1.5rem',
          borderRadius: 'var(--radius-sm)',
          marginBottom: '2rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.8rem',
          maxWidth: '850px',
          margin: '0 auto 2rem'
        }}>
          <FiAlertCircle style={{ fontSize: '1.3rem', flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '3rem',
        alignItems: 'start'
      }}>
        {/* Left: Customer & Address Information */}
        <div style={{
          backgroundColor: '#141414',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-sm)',
          padding: '2rem'
        }}>
          <h3 style={{ fontSize: '1.15rem', textTransform: 'uppercase', marginBottom: '1.5rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.6rem' }}>
            1. Recipient Details
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: '0.3rem', textTransform: 'uppercase' }}>
                Full Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Asad Ali Khan"
                value={formData.customer_name}
                onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
                style={{ width: '100%' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: '0.3rem', textTransform: 'uppercase' }}>
                  Mobile Phone *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="0336 3468045"
                  value={formData.customer_phone}
                  onChange={(e) => setFormData({ ...formData, customer_phone: e.target.value })}
                  style={{ width: '100%' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: '0.3rem', textTransform: 'uppercase' }}>
                  Email Address (Optional)
                </label>
                <input
                  type="email"
                  placeholder="your.email@domain.com"
                  value={formData.customer_email}
                  onChange={(e) => setFormData({ ...formData, customer_email: e.target.value })}
                  style={{ width: '100%' }}
                />
              </div>
            </div>

            <h3 style={{ fontSize: '1.15rem', textTransform: 'uppercase', marginTop: '1rem', marginBottom: '0.5rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.6rem' }}>
              2. Delivery Address in Pakistan
            </h3>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: '0.3rem', textTransform: 'uppercase' }}>
                City * (Determines Delivery Fee)
              </label>
              <select
                value={formData.city}
                onChange={(e) => handleCityChange(e.target.value)}
                style={{ width: '100%', padding: '12px 14px', fontSize: '0.9rem' }}
              >
                {PAKISTANI_CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c} {c === 'Karachi' ? '— Complimentary Delivery (Rs. 0)' : '— Nationwide Shipping (+Rs. 250)'}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: '0.3rem', textTransform: 'uppercase' }}>
                Complete Delivery Street Address *
              </label>
              <textarea
                required
                rows={3}
                placeholder="House / Apartment #, Street, Phase / Block, Area landmark..."
                value={formData.shipping_address}
                onChange={(e) => setFormData({ ...formData, shipping_address: e.target.value })}
                style={{ width: '100%', resize: 'vertical' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: '0.3rem', textTransform: 'uppercase' }}>
                Delivery Instructions (Optional)
              </label>
              <input
                type="text"
                placeholder="Special notes for delivery courier..."
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                style={{ width: '100%' }}
              />
            </div>
          </div>
        </div>

        {/* Right: Payment Method & Order Summary */}
        <div style={{
          backgroundColor: '#141414',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-sm)',
          padding: '2rem'
        }}>
          <h3 style={{ fontSize: '1.15rem', textTransform: 'uppercase', marginBottom: '1.5rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.6rem' }}>
            3. Payment Method
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
            {/* Cash on Delivery (COD) */}
            <label style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '1rem',
              padding: '1.25rem',
              backgroundColor: formData.payment_method === 'cod' ? 'rgba(212, 175, 55, 0.08)' : '#181818',
              border: formData.payment_method === 'cod' ? '1px solid var(--color-gold)' : '1px solid #282828',
              borderRadius: 'var(--radius-sm)',
              cursor: 'pointer'
            }}>
              <input
                type="radio"
                name="payment_method"
                value="cod"
                checked={formData.payment_method === 'cod'}
                onChange={() => setFormData({ ...formData, payment_method: 'cod' })}
                style={{ marginTop: '4px' }}
              />
              <div>
                <strong style={{ display: 'block', color: '#fff', fontSize: '0.95rem' }}>Cash on Delivery (COD)</strong>
                <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                  Pay cash directly to the courier representative when your fragrance parcel arrives.
                </span>
              </div>
            </label>

            {/* Direct Bank Wire Transfer */}
            <label style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '1rem',
              padding: '1.25rem',
              backgroundColor: formData.payment_method === 'bank_transfer' ? 'rgba(212, 175, 55, 0.08)' : '#181818',
              border: formData.payment_method === 'bank_transfer' ? '1px solid var(--color-gold)' : '1px solid #282828',
              borderRadius: 'var(--radius-sm)',
              cursor: 'pointer'
            }}>
              <input
                type="radio"
                name="payment_method"
                value="bank_transfer"
                checked={formData.payment_method === 'bank_transfer'}
                onChange={() => setFormData({ ...formData, payment_method: 'bank_transfer' })}
                style={{ marginTop: '4px' }}
              />
              <div>
                <strong style={{ display: 'block', color: '#fff', fontSize: '0.95rem' }}>Direct Bank Transfer</strong>
                <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                  Transfer directly to our official corporate account via mobile banking or Raast.
                </span>
              </div>
            </label>

            {/* Bank details preview note */}
            {formData.payment_method === 'bank_transfer' && (
              <div className="animate-tab-enter" style={{
                backgroundColor: '#1a1a1a',
                border: '1px dashed var(--color-border-gold)',
                padding: '1rem',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.82rem',
                color: 'var(--color-text-secondary)'
              }}>
                <p style={{ marginBottom: '0.5rem', fontWeight: 600, color: 'var(--color-gold)' }}>
                  Bank Transfer Notice:
                </p>
                <p style={{ marginBottom: '0.5rem' }}>
                  Official bank account coordinates will be confirmed directly by client concierge. You may input your payment transfer reference / Raast ID below:
                </p>
                <input
                  type="text"
                  placeholder="Transaction Reference / Screenshot ID..."
                  value={formData.bank_payment_reference}
                  onChange={(e) => setFormData({ ...formData, bank_payment_reference: e.target.value })}
                  style={{ width: '100%', fontSize: '0.85rem' }}
                />
              </div>
            )}
          </div>

          <h3 style={{ fontSize: '1.15rem', textTransform: 'uppercase', marginBottom: '1rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.6rem' }}>
            Order Items ({cart.length})
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem', maxHeight: '200px', overflowY: 'auto' }}>
            {cart.map((item) => (
              <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span>{item.quantity}x {formatProductDisplayName(item.title || item.name)}</span>
                <span style={{ color: 'var(--color-gold)' }}>Rs. {(item.price * item.quantity).toLocaleString()}</span>
              </div>
            ))}
          </div>

          <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '1rem', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem', fontSize: '0.9rem' }}>
              <span style={{ color: 'var(--color-text-muted)' }}>Subtotal:</span>
              <span>Rs. {subtotal.toLocaleString()}</span>
            </div>
            {discountAmount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem', fontSize: '0.9rem', color: '#48bb78' }}>
                <span>{bundleTier || 'Bundle Discount'}:</span>
                <span style={{ fontWeight: 600 }}>- Rs. {discountAmount.toLocaleString()}</span>
              </div>
            )}
            {bundleHint && (
              <p style={{ fontSize: '0.78rem', color: 'var(--color-gold)', marginBottom: '0.5rem' }}>
                {bundleHint}
              </p>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.6rem', fontSize: '0.9rem' }}>
              <span style={{ color: 'var(--color-text-muted)' }}>Delivery ({formData.city}):</span>
              <span style={{ color: isKarachi ? '#48bb78' : 'var(--color-gold)', fontWeight: 600 }}>
                {deliveryFee === 0 ? 'FREE' : `Rs. ${deliveryFee}`}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '0.8rem', borderTop: '1px solid var(--color-border)', fontSize: '1.25rem', fontWeight: 700 }}>
              <span>Total Payable:</span>
              <span style={{ color: 'var(--color-gold)' }}>Rs. {grandTotal.toLocaleString()}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-gold"
            style={{ width: '100%', textAlign: 'center', opacity: loading ? 0.7 : 1 }}
          >
            <FiLock /> {loading ? 'Processing Order...' : `Confirm & Place Order (Rs. ${grandTotal.toLocaleString()})`}
          </button>

          <a
            href={buildWhatsAppUrl({
              cart,
              subtotal,
              discountAmount,
              bundleTier,
              deliveryFee,
              grandTotal,
              selectedCity: formData.city || selectedCity,
              user,
              checkoutInfo: formData,
              currentUrl: typeof window !== 'undefined' ? window.location.href : ''
            })}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 w-full py-3 px-4 bg-[#25D366]/15 border border-[#25D366]/60 text-[#25D366] hover:bg-[#25D366] hover:text-white rounded text-xs font-semibold uppercase tracking-widest transition-all flex items-center justify-center gap-2"
          >
            <FaWhatsapp className="w-4 h-4" />
            <span>Send Complete Order Details to WhatsApp</span>
          </a>
        </div>
      </form>
    </div>
  );
};


export default Checkout;
