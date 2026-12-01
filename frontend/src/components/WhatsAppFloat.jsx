import React, { useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { FaWhatsapp } from 'react-icons/fa';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { buildWhatsAppUrl, WHATSAPP_DISPLAY_PHONE } from '../utils/whatsapp';

export const WhatsAppFloat = () => {
  const {
    cart,
    subtotal,
    deliveryFee,
    grandTotal,
    totalItems,
    selectedCity,
    activeProductInfo,
    checkoutInfo
  } = useCart();
  const { user } = useAuth();
  const location = useLocation();

  const currentUrl = useMemo(() => {
    if (typeof window !== 'undefined') {
      return `${window.location.origin}${location.pathname}${location.search}`;
    }
    return '';
  }, [location.pathname, location.search]);

  const whatsappUrl = useMemo(() => {
    return buildWhatsAppUrl({
      cart,
      subtotal,
      deliveryFee,
      grandTotal,
      selectedCity,
      user,
      activeProductInfo,
      checkoutInfo,
      currentUrl
    });
  }, [
    cart,
    subtotal,
    deliveryFee,
    grandTotal,
    selectedCity,
    user,
    activeProductInfo,
    checkoutInfo,
    currentUrl
  ]);

  return (
    <div className="fixed right-4 bottom-5 sm:right-6 sm:bottom-6 z-40 animate-wa-float">
      <div className="relative flex items-center justify-center">
        {/* Dual Concentric Sonar Ripple Rings */}
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full bg-[#25D366]/45 animate-wa-ripple pointer-events-none"
        />
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full border border-luxury-gold/50 animate-wa-ripple-delay pointer-events-none"
        />

        {/* Icon-Only Luxury WhatsApp Button */}
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="whatsapp-side-button"
          aria-label={`Chat or Order on WhatsApp (${WHATSAPP_DISPLAY_PHONE})`}
          title={`Order or Chat on WhatsApp (${WHATSAPP_DISPLAY_PHONE})`}
          className="group relative w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-gradient-to-br from-[#25D366] via-[#1ebe5d] to-[#128C7E] text-white flex items-center justify-center shadow-[0_10px_28px_rgba(37,211,102,0.45),0_0_0_1px_rgba(212,175,55,0.45)] hover:shadow-[0_12px_34px_rgba(37,211,102,0.65),0_0_0_2px_rgba(212,175,55,0.85)] hover:scale-110 active:scale-95 transition-all duration-300 overflow-hidden"
        >
          {/* Subtle Gloss Highlight */}
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/25 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 pointer-events-none"
          />

          <FaWhatsapp
            className="relative z-10 w-7 h-7 sm:w-8 sm:h-8 drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)] animate-wa-icon group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300"
            aria-hidden="true"
          />
        </a>

        {/* Bag Item Count Badge (when items in cart) */}
        {totalItems > 0 && (
          <span className="absolute -top-1 -right-1 z-20 min-w-[20px] h-5 px-1 rounded-full bg-luxury-gold text-luxury-black text-[10px] font-bold flex items-center justify-center border border-black shadow-md pointer-events-none">
            {totalItems}
          </span>
        )}
      </div>
    </div>
  );
};

export default WhatsAppFloat;
