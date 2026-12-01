import React from 'react';
import { Link } from 'react-router-dom';
import { FiX, FiTrash2, FiPlus, FiMinus, FiShoppingBag, FiTruck } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { buildWhatsAppUrl } from '../utils/whatsapp';

const PAKISTANI_CITIES = [
  'Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad', 
  'Multan', 'Peshawar', 'Quetta', 'Sialkot', 'Gujranwala', 
  'Hyderabad', 'Abbottabad', 'Bahawalpur', 'Sargodha', 'Sukkur'
];

export const CartDrawer = () => {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    subtotal,
    deliveryFee,
    grandTotal,
    selectedCity,
    setSelectedCity,
    isKarachi,
    checkoutInfo
  } = useCart();
  const { user } = useAuth();

  if (!isCartOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100vw',
      height: '100vh',
      zIndex: 200,
      display: 'flex',
      justifyContent: 'flex-end',
      backgroundColor: 'rgba(0, 0, 0, 0.75)',
      backdropFilter: 'blur(4px)'
    }}>
      {/* Click outside to close */}
      <div style={{ flex: 1 }} onClick={() => setIsCartOpen(false)} />

      {/* Drawer Panel */}
      <div style={{
        width: '100%',
        maxWidth: '460px',
        height: '100%',
        backgroundColor: '#121212',
        borderLeft: '1px solid var(--color-border)',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '-10px 0 40px rgba(0, 0, 0, 0.8)'
      }}>
        {/* Drawer Header */}
        <div style={{
          padding: '1.25rem 1.5rem',
          borderBottom: '1px solid var(--color-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <FiShoppingBag style={{ color: 'var(--color-gold)', fontSize: '1.2rem' }} />
            <h3 style={{ fontSize: '1.1rem', textTransform: 'uppercase' }}>Your Cart</h3>
            <span className="badge-gold">{cart.length} {cart.length === 1 ? 'item' : 'items'}</span>
          </div>
          <button
            onClick={() => setIsCartOpen(false)}
            aria-label="Close Cart"
            style={{ color: 'var(--color-text-muted)', fontSize: '1.3rem' }}
          >
            <FiX />
          </button>
        </div>

        {/* Free Shipping Alert Banner */}
        <div style={{
          padding: '10px 1.5rem',
          backgroundColor: isKarachi ? 'rgba(72, 187, 120, 0.12)' : 'rgba(212, 175, 55, 0.1)',
          borderBottom: '1px solid var(--color-border)',
          fontSize: '0.82rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          color: isKarachi ? '#48bb78' : 'var(--color-gold)'
        }}>
          <FiTruck />
          <span>
            {isKarachi
              ? 'Complimentary Delivery for Karachi Applied!'
              : 'Flat Rs. 250 Delivery applied for other Pakistani cities.'}
          </span>
        </div>

        {/* Cart Items List */}
        <div style={{
          flex: 1,
          overflowY: 'auto',
          padding: '1.25rem 1.5rem 2.5rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem'
        }}>
          {cart.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '4rem 1rem',
              color: 'var(--color-text-muted)'
            }}>
              <FiShoppingBag style={{ fontSize: '3rem', color: '#333333', marginBottom: '1rem' }} />
              <p style={{ fontSize: '1.05rem', marginBottom: '1.5rem' }}>Your shopping bag is empty.</p>
              <button
                onClick={() => setIsCartOpen(false)}
                className="btn-gold"
                style={{ fontSize: '0.8rem' }}
              >
                Explore Fragrances
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  gap: '1rem',
                  padding: '1rem',
                  backgroundColor: '#181818',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--color-border)'
                }}
              >
                <img
                  src={item.image_url || `/uploads/${item.thumbnail || item.image || 'executive.jpg'}`}
                  alt={item.title}
                  onError={(e) => { e.target.src = '/uploads/executive.jpg'; }}
                  style={{
                    width: '75px',
                    height: '75px',
                    objectFit: 'contain',
                    backgroundColor: '#0a0a0a',
                    padding: '4px',
                    borderRadius: '4px',
                    border: '1px solid #2a2a2a'
                  }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <h4 style={{ fontSize: '0.95rem', marginBottom: '0.2rem' }}>{item.title}</h4>
                    <button
                      onClick={() => removeFromCart(item.id)}
                      aria-label="Remove item"
                      style={{ color: '#e53e3e', fontSize: '1rem', padding: '2px' }}
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                  <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginBottom: '0.5rem' }}>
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
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        style={{ padding: '4px 8px', color: '#fff' }}
                      >
                        <FiMinus style={{ fontSize: '0.75rem' }} />
                      </button>
                      <span style={{ padding: '0 8px', fontSize: '0.85rem', fontWeight: 600 }}>
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        style={{ padding: '4px 8px', color: '#fff' }}
                      >
                        <FiPlus style={{ fontSize: '0.75rem' }} />
                      </button>
                    </div>
                    <span style={{ fontWeight: 700, color: 'var(--color-gold)', fontSize: '0.95rem' }}>
                      Rs. {(item.price * item.quantity).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Drawer Footer & Checkout Controls */}
        {cart.length > 0 && (
          <div style={{
            padding: '1.25rem 1.5rem',
            borderTop: '1px solid var(--color-border)',
            backgroundColor: '#0e0e0e'
          }}>
            {/* Quick Delivery City Selector */}
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--color-text-muted)', marginBottom: '0.3rem', textTransform: 'uppercase' }}>
                Delivery Destination City:
              </label>
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                style={{ width: '100%', fontSize: '0.85rem', padding: '8px 12px' }}
              >
                {PAKISTANI_CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c} {c === 'Karachi' ? '(Free Delivery)' : '(+Rs. 250 Delivery)'}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem', fontSize: '0.88rem' }}>
              <span style={{ color: 'var(--color-text-muted)' }}>Subtotal:</span>
              <span>Rs. {subtotal.toLocaleString()}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', fontSize: '0.88rem' }}>
              <span style={{ color: 'var(--color-text-muted)' }}>Delivery Fee:</span>
              <span style={{ color: isKarachi ? '#48bb78' : 'var(--color-gold)', fontWeight: 600 }}>
                {deliveryFee === 0 ? 'FREE' : `Rs. ${deliveryFee}`}
              </span>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: '1.25rem',
              paddingTop: '0.75rem',
              borderTop: '1px solid var(--color-border)',
              fontSize: '1.15rem',
              fontWeight: 700
            }}>
              <span>Total (PKR):</span>
              <span style={{ color: 'var(--color-gold)' }}>Rs. {grandTotal.toLocaleString()}</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <Link
                to="/checkout"
                onClick={() => setIsCartOpen(false)}
                className="btn-gold"
                style={{ width: '100%', textAlign: 'center' }}
              >
                Proceed to Checkout
              </Link>
              <a
                href={buildWhatsAppUrl({
                  cart,
                  subtotal,
                  deliveryFee,
                  grandTotal,
                  selectedCity,
                  user,
                  checkoutInfo,
                  currentUrl: typeof window !== 'undefined' ? window.location.href : ''
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-4 bg-[#25D366]/15 border border-[#25D366]/60 text-[#25D366] hover:bg-[#25D366] hover:text-white rounded text-xs font-semibold uppercase tracking-widest transition-all flex items-center justify-center gap-2"
              >
                <FaWhatsapp className="w-4 h-4" />
                <span>Order Cart on WhatsApp</span>
              </a>
              <Link
                to="/cart"
                onClick={() => setIsCartOpen(false)}
                className="btn-outline"
                style={{ width: '100%', textAlign: 'center', fontSize: '0.8rem', padding: '10px' }}
              >
                View Full Cart
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};


export default CartDrawer;
