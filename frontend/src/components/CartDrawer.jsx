import React, { useState, useEffect } from 'react';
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
  const [removingId, setRemovingId] = useState(null);

  useEffect(() => {
    if (!isCartOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsCartOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCartOpen, setIsCartOpen]);

  const handleAnimatedRemove = (productId) => {
    setRemovingId(productId);
    setTimeout(() => {
      removeFromCart(productId);
      setRemovingId(null);
    }, 200);
  };

  return (
    <div
      role="dialog"
      aria-modal={isCartOpen}
      aria-label="Shopping Cart Drawer"
      className={`fixed inset-0 z-[200] flex justify-end transition-opacity duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isCartOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
    >
      {/* Backdrop */}
      <div
        onClick={() => setIsCartOpen(false)}
        className="flex-1 bg-black/75 backdrop-blur-sm transition-opacity duration-300"
      />

      {/* Sliding Drawer Panel */}
      <div
        className={`w-full max-w-[460px] h-full bg-[#121212] border-l border-luxury-border flex flex-col shadow-[-10px_0_40px_rgba(0,0,0,0.85)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isCartOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Drawer Header */}
        <div className="px-6 py-5 border-b border-luxury-border flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <FiShoppingBag className="text-luxury-gold text-lg" />
            <h3 className="text-base uppercase tracking-wider font-serif text-white">Your Cart</h3>
            <span className="badge-gold">{cart.length} {cart.length === 1 ? 'item' : 'items'}</span>
          </div>
          <button
            onClick={() => setIsCartOpen(false)}
            aria-label="Close Cart"
            className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800/70 active:scale-90 transition-all"
          >
            <FiX className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Alert Banner */}
        <div
          className={`px-6 py-2.5 border-b border-luxury-border text-xs flex items-center gap-2 transition-colors duration-300 ${
            isKarachi ? 'bg-emerald-950/35 text-emerald-400' : 'bg-luxury-gold/10 text-luxury-gold'
          }`}
        >
          <FiTruck className="flex-shrink-0" />
          <span>
            {isKarachi
              ? 'Complimentary Delivery for Karachi Applied!'
              : 'Rs. 250 Delivery applied for other Pakistani cities.'}
          </span>
        </div>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {cart.length === 0 ? (
            <div className="text-center py-16 px-4 space-y-5 animate-fadeIn">
              <div className="w-16 h-16 mx-auto rounded-full bg-zinc-900 border border-luxury-border flex items-center justify-center">
                <FiShoppingBag className="w-7 h-7 text-luxury-gold/60" />
              </div>
              <div className="space-y-1.5">
                <p className="text-base text-zinc-200 font-serif">Your shopping bag is empty.</p>
                <p className="text-xs text-zinc-500">Explore our pure imported oil Extraits to begin your selection.</p>
              </div>
              <button
                onClick={() => setIsCartOpen(false)}
                className="btn-sheen btn-gold text-xs active:scale-95 transition-transform"
              >
                Explore Fragrances
              </button>
            </div>
          ) : (
            cart.map((item) => {
              const isRemoving = removingId === item.id;
              return (
                <div
                  key={item.id}
                  className={`flex gap-4 p-4 bg-[#181818] rounded-lg border border-luxury-border transition-all duration-200 ease-out ${
                    isRemoving ? 'opacity-0 -translate-x-4 scale-95' : 'opacity-100 translate-x-0 scale-100 animate-tab-enter'
                  }`}
                >
                  <img
                    src={item.image_url || `/uploads/${item.thumbnail || item.image || 'executive.jpg'}`}
                    alt={item.title}
                    onError={(e) => { e.target.src = '/uploads/executive.jpg'; }}
                    className="w-[75px] h-[75px] object-contain bg-[#0a0a0a] p-1 rounded border border-[#2a2a2a] flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start gap-2">
                      <h4 className="text-sm font-medium text-white truncate">{item.title}</h4>
                      <button
                        onClick={() => handleAnimatedRemove(item.id)}
                        aria-label={`Remove ${item.title}`}
                        className="text-red-400 hover:text-red-300 p-1 rounded hover:bg-red-950/40 active:scale-90 transition-all"
                      >
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-[11px] text-zinc-400 mb-2.5">
                      {item.concentration} • {item.volume}
                    </p>
                    <div className="flex justify-between items-center">
                      <div className="inline-flex items-center border border-[#333333] rounded bg-[#111111]">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="px-2 py-1 text-white hover:text-luxury-gold active:scale-90 transition-all"
                        >
                          <FiMinus className="w-3 h-3" />
                        </button>
                        <span
                          key={item.quantity}
                          className="animate-badge-pop px-2.5 text-xs font-semibold text-white"
                        >
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="px-2 py-1 text-white hover:text-luxury-gold active:scale-90 transition-all"
                        >
                          <FiPlus className="w-3 h-3" />
                        </button>
                      </div>
                      <span className="font-bold text-luxury-gold text-sm font-mono">
                        Rs. {(item.price * item.quantity).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Drawer Footer & Checkout Controls */}
        {cart.length > 0 && (
          <div className="px-6 py-5 border-t border-luxury-border bg-[#0e0e0e] space-y-3">
            {/* Quick Delivery City Selector */}
            <div>
              <label className="block text-[11px] text-zinc-400 mb-1 uppercase tracking-wider">
                Delivery Destination City:
              </label>
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="w-full text-xs px-3 py-2"
              >
                {PAKISTANI_CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c} {c === 'Karachi' ? '(Free Delivery)' : '(+Rs. 250 Delivery)'}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-zinc-400">Subtotal:</span>
                <span className="text-white font-mono">Rs. {subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Delivery Fee:</span>
                <span className={`font-semibold ${isKarachi ? 'text-emerald-400' : 'text-luxury-gold'}`}>
                  {deliveryFee === 0 ? 'FREE' : `Rs. ${deliveryFee}`}
                </span>
              </div>
            </div>

            <div className="flex justify-between pt-3 border-t border-luxury-border text-base font-bold">
              <span className="text-white">Total (PKR):</span>
              <span className="text-luxury-gold font-mono">Rs. {grandTotal.toLocaleString()}</span>
            </div>

            <div className="flex flex-col gap-2 pt-1">
              <Link
                to="/checkout"
                onClick={() => setIsCartOpen(false)}
                className="btn-sheen btn-gold w-full text-center active:scale-[0.98] transition-transform"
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
                className="w-full py-2.5 px-4 bg-[#25D366]/15 border border-[#25D366]/60 text-[#25D366] hover:bg-[#25D366] hover:text-white rounded text-xs font-semibold uppercase tracking-widest transition-all active:scale-[0.98] flex items-center justify-center gap-2"
              >
                <FaWhatsapp className="w-4 h-4" />
                <span>Order Cart on WhatsApp</span>
              </a>
              <Link
                to="/cart"
                onClick={() => setIsCartOpen(false)}
                className="btn-outline w-full text-center text-xs py-2.5 active:scale-[0.98] transition-transform"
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
