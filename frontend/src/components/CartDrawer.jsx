import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { FiX, FiTrash2, FiPlus, FiMinus, FiShoppingBag, FiTruck } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { usePrefersReducedMotion } from '../hooks/useMotion';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import { resolveProductMedia } from '../utils/productAssets';

const PAKISTANI_CITIES = [
  'Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad',
  'Multan', 'Peshawar', 'Quetta', 'Sialkot', 'Gujranwala',
  'Hyderabad', 'Abbottabad', 'Bahawalpur', 'Sargodha', 'Sukkur'
];

const LUXURY_EASE = [0.22, 1, 0.36, 1];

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
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!isCartOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsCartOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCartOpen, setIsCartOpen]);

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Shopping Cart Drawer"
          className="fixed inset-0 z-[200] flex justify-end"
        >
          {/* Obsidian Backdrop */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReduced ? false : { opacity: 0 }}
            transition={{ duration: 0.32, ease: LUXURY_EASE }}
            onClick={() => setIsCartOpen(false)}
            className="flex-1 bg-black/75 backdrop-blur-sm cursor-pointer"
          />

          {/* Sliding Boutique Drawer Panel */}
          <motion.div
            initial={prefersReduced ? false : { x: '100%' }}
            animate={{ x: 0 }}
            exit={prefersReduced ? false : { x: '100%' }}
            transition={{ duration: 0.38, ease: LUXURY_EASE }}
            className="w-full max-w-[460px] h-full bg-[#101010] border-l border-luxury-gold/30 flex flex-col shadow-[-16px_0_50px_rgba(0,0,0,0.92)]"
          >
            {/* Drawer Header */}
            <div className="px-6 py-5 border-b border-luxury-border flex items-center justify-between bg-[#0c0c0c]">
              <div className="flex items-center gap-2.5">
                <FiShoppingBag className="text-luxury-gold text-lg" />
                <h3 className="text-base uppercase tracking-wider font-serif text-white">Your Bag</h3>
                <motion.span
                  key={cart.length}
                  initial={prefersReduced ? false : { scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.22 }}
                  className="badge-gold"
                >
                  {cart.length} {cart.length === 1 ? 'item' : 'items'}
                </motion.span>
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

            {/* Cart Items List with Smooth Layout & Exit Animations */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {cart.length === 0 ? (
                <motion.div
                  initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, ease: LUXURY_EASE }}
                  className="text-center py-16 px-4 space-y-5"
                >
                  <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
                    <div className="absolute inset-0 rounded-full bg-luxury-gold/15 blur-lg pointer-events-none" />
                    <div className="relative w-16 h-16 rounded-full bg-zinc-900 border border-luxury-gold/30 flex items-center justify-center">
                      <FiShoppingBag className="w-7 h-7 text-luxury-gold/75" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <p className="text-base text-zinc-200 font-serif">Your shopping bag is empty.</p>
                    <p className="text-xs text-zinc-500 max-w-xs mx-auto leading-relaxed">
                      Explore our pure imported oil Extraits crafted for remarkable persistence.
                    </p>
                  </div>
                  <button
                    onClick={() => setIsCartOpen(false)}
                    className="btn-sheen btn-gold text-xs active:scale-95 transition-transform"
                  >
                    Explore Fragrances
                  </button>
                </motion.div>
              ) : (
                <AnimatePresence initial={false}>
                  {cart.map((item) => (
                    <motion.div
                      key={item.id}
                      layout={!prefersReduced}
                      initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReduced ? false : { opacity: 0, x: -28, scale: 0.96 }}
                      transition={{ duration: 0.28, ease: LUXURY_EASE }}
                      className="flex gap-4 p-4 bg-[#161616] rounded-xl border border-luxury-border/90 hover:border-luxury-gold/35 transition-colors"
                    >
                      <img
                        src={resolveProductMedia(item).webp300}
                        alt={item.title}
                        onError={(e) => { e.target.onerror = null; e.target.src = resolveProductMedia(item).fallbackUrl; }}
                        className="w-[75px] h-[75px] object-contain bg-[#0a0a0a] p-1 rounded border border-[#2a2a2a] flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start gap-2">
                          <Link
                            to={`/product/${item.slug}`}
                            onClick={() => setIsCartOpen(false)}
                            className="text-sm font-medium text-white hover:text-luxury-gold truncate transition-colors"
                          >
                            {item.title}
                          </Link>
                          <button
                            onClick={() => removeFromCart(item.id)}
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
                          <div className="inline-flex items-center border border-[#333333] rounded-md bg-[#101010]">
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              aria-label="Decrease quantity"
                              className="px-2 py-1 text-white hover:text-luxury-gold active:scale-90 transition-all"
                            >
                              <FiMinus className="w-3 h-3" />
                            </button>
                            <motion.span
                              key={item.quantity}
                              initial={prefersReduced ? false : { scale: 0.82, opacity: 0.5 }}
                              animate={{ scale: 1, opacity: 1 }}
                              transition={{ duration: 0.18 }}
                              className="px-2.5 text-xs font-semibold text-white inline-block font-mono"
                            >
                              {item.quantity}
                            </motion.span>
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
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>

            {/* Drawer Footer & Checkout Controls */}
            {cart.length > 0 && (
              <div className="px-6 py-5 border-t border-luxury-border bg-[#0c0c0c] space-y-3">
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
                    <motion.span
                      key={subtotal}
                      initial={prefersReduced ? false : { opacity: 0.5 }}
                      animate={{ opacity: 1 }}
                      className="text-white font-mono"
                    >
                      Rs. {subtotal.toLocaleString()}
                    </motion.span>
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
                  <motion.span
                    key={grandTotal}
                    initial={prefersReduced ? false : { scale: 0.96, opacity: 0.7 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.2 }}
                    className="text-luxury-gold font-mono"
                  >
                    Rs. {grandTotal.toLocaleString()}
                  </motion.span>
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
                    className="text-center text-xs text-zinc-400 hover:text-white underline pt-1"
                  >
                    View Full Shopping Cart Page
                  </Link>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;
