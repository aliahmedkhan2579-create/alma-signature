import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { useCart } from '../context/CartContext';
import { usePrefersReducedMotion } from '../hooks/useMotion';
import { FiTrash2, FiPlus, FiMinus, FiShoppingBag, FiTruck, FiArrowRight } from 'react-icons/fi';
import { Reveal } from '../components/MotionPrimitives';
import { resolveProductMedia } from '../utils/productAssets';

const LUXURY_EASE = [0.22, 1, 0.36, 1];

const PAKISTANI_CITIES = [
  'Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad', 
  'Multan', 'Peshawar', 'Quetta', 'Sialkot', 'Gujranwala', 
  'Hyderabad', 'Abbottabad', 'Bahawalpur', 'Sargodha', 'Sukkur'
];

export const Cart = () => {
  const {
    cart,
    updateQuantity,
    removeFromCart,
    clearCart,
    subtotal,
    deliveryFee,
    grandTotal,
    selectedCity,
    setSelectedCity,
    isKarachi
  } = useCart();
  const navigate = useNavigate();
  const prefersReduced = usePrefersReducedMotion();

  if (cart.length === 0) {
    return (
      <div className="page-wrapper site-container animate-fadeIn" style={{ textAlign: 'center', padding: '6rem 1rem' }}>
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-zinc-900 border border-luxury-border flex items-center justify-center">
          <FiShoppingBag style={{ fontSize: '2.2rem', color: 'var(--color-gold)' }} />
        </div>
        <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>Your Shopping Bag is Empty</h2>
        <p style={{ color: 'var(--color-text-muted)', marginBottom: '2.5rem', maxWidth: '500px', margin: '0 auto 2.5rem' }}>
          Discover our 100% pure imported oil Extrait de Parfum creations and curate your luxury collection.
        </p>
        <Link to="/shop" className="btn-sheen btn-gold">
          Explore Fragrances
        </Link>
      </div>
    );
  }

  return (
    <div className="page-wrapper site-container">
      <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
        <span className="badge-gold" style={{ marginBottom: '0.6rem', display: 'inline-block' }}>Order Review</span>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>
          Shopping <span className="text-gradient">Cart</span>
        </h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem' }}>
          Review your fragrance selections before entering delivery coordinates.
        </p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '3rem',
        alignItems: 'start'
      }}>
        {/* Left: Items Table */}
        <div style={{
          backgroundColor: '#141414',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-sm)',
          padding: '2rem'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingBottom: '1rem',
            borderBottom: '1px solid var(--color-border)',
            marginBottom: '1.5rem'
          }}>
            <h3 style={{ fontSize: '1.1rem', textTransform: 'uppercase' }}>Selected Fragrances ({cart.length})</h3>
            <button onClick={clearCart} style={{ color: '#e53e3e', fontSize: '0.8rem', textDecoration: 'underline' }}>
              Clear Entire Cart
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <AnimatePresence initial={false}>
              {cart.map((item) => (
                <motion.div
                  key={item.id}
                  layout={!prefersReduced}
                  initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? false : { opacity: 0, x: -24, scale: 0.96 }}
                  transition={{ duration: 0.28, ease: LUXURY_EASE }}
                  style={{
                    display: 'flex',
                    gap: '1.25rem',
                    alignItems: 'center',
                    paddingBottom: '1.5rem',
                    borderBottom: '1px solid rgba(255, 255, 255, 0.05)'
                  }}
                >
                  <img
                    src={resolveProductMedia(item).webp300}
                    alt={item.title}
                    onError={(e) => { e.target.onerror = null; e.target.src = resolveProductMedia(item).fallbackUrl; }}
                    style={{
                      width: '90px',
                      height: '90px',
                      objectFit: 'contain',
                      backgroundColor: '#0a0a0a',
                      padding: '6px',
                      borderRadius: '4px',
                      border: '1px solid #282828'
                    }}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <h4 style={{ fontSize: '1.1rem', marginBottom: '0.2rem' }}>
                        <Link to={`/product/${item.slug}`} style={{ color: '#fff' }}>{item.title}</Link>
                      </h4>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        aria-label={`Remove ${item.title}`}
                        className="hover:scale-110 active:scale-90 transition-transform"
                        style={{ color: '#e53e3e', fontSize: '1.1rem', padding: '4px' }}
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                    <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: '0.75rem' }}>
                      {item.concentration} • {item.volume}
                    </p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        border: '1px solid #333333',
                        borderRadius: '4px',
                        backgroundColor: '#111111'
                      }}>
                        <button onClick={() => updateQuantity(item.id, item.quantity - 1)} aria-label="Decrease quantity" className="hover:text-luxury-gold active:scale-90 transition-all" style={{ padding: '6px 10px', color: '#fff' }}>
                          <FiMinus />
                        </button>
                        <span key={item.quantity} className="animate-badge-pop" style={{ padding: '0 12px', fontSize: '0.9rem', fontWeight: 600 }}>{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.id, item.quantity + 1)} aria-label="Increase quantity" className="hover:text-luxury-gold active:scale-90 transition-all" style={{ padding: '6px 10px', color: '#fff' }}>
                          <FiPlus />
                        </button>
                      </div>
                      <span style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-gold)' }}>
                        Rs. {(item.price * item.quantity).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Right: Summary & City Calculator */}
        <div style={{
          backgroundColor: '#141414',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-sm)',
          padding: '2rem'
        }}>
          <h3 style={{ fontSize: '1.2rem', textTransform: 'uppercase', marginBottom: '1.5rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.75rem' }}>
            Order Summary
          </h3>

          {/* City Selection */}
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: '0.4rem', textTransform: 'uppercase' }}>
              Select Delivery City (Pakistan):
            </label>
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              style={{ width: '100%', fontSize: '0.9rem', padding: '10px 14px' }}
            >
              {PAKISTANI_CITIES.map((c) => (
                <option key={c} value={c}>
                  {c} {c === 'Karachi' ? '(Free Delivery)' : '(+Rs. 250 Delivery)'}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', fontSize: '0.95rem' }}>
            <span style={{ color: 'var(--color-text-secondary)' }}>Fragrances Subtotal:</span>
            <span>Rs. {subtotal.toLocaleString()}</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', fontSize: '0.95rem' }}>
            <span style={{ color: 'var(--color-text-secondary)' }}>Delivery Fee:</span>
            <span style={{ color: isKarachi ? '#48bb78' : 'var(--color-gold)', fontWeight: 600 }}>
              {deliveryFee === 0 ? 'FREE (Karachi)' : `Rs. ${deliveryFee}`}
            </span>
          </div>

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            paddingTop: '1rem',
            borderTop: '1px solid var(--color-border)',
            fontSize: '1.3rem',
            fontWeight: 700,
            marginBottom: '2rem'
          }}>
            <span>Total Payable:</span>
            <span style={{ color: 'var(--color-gold)' }}>Rs. {grandTotal.toLocaleString()}</span>
          </div>

          <button
            onClick={() => navigate('/checkout')}
            className="btn-gold"
            style={{ width: '100%', textAlign: 'center', marginBottom: '1rem' }}
          >
            Proceed to Checkout <FiArrowRight />
          </button>

          <Link
            to="/shop"
            style={{ display: 'block', textAlign: 'center', fontSize: '0.82rem', color: 'var(--color-text-muted)' }}
          >
            &larr; Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
};


export default Cart;
