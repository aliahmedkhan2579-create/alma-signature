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
    <div className="fixed right-4 bottom-5 sm:right-6 sm:bottom-6 z-40">
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        data-testid="whatsapp-side-button"
        aria-label={`Chat or Order on WhatsApp (${WHATSAPP_DISPLAY_PHONE})`}
        title={`Order or Chat on WhatsApp (${WHATSAPP_DISPLAY_PHONE})`}
        className="group relative w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white flex items-center justify-center shadow-[0_6px_24px_rgba(37,211,102,0.45)] border border-emerald-300/50 hover:border-luxury-gold hover:scale-110 active:scale-95 transition-all duration-300"
      >
        <FaWhatsapp className="w-7 h-7 sm:w-8 sm:h-8 drop-shadow-sm" aria-hidden="true" />
        {totalItems > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-luxury-gold text-luxury-black text-[10px] font-bold flex items-center justify-center border border-black shadow">
            {totalItems}
          </span>
        )}
      </a>
    </div>
  );
};

export default WhatsAppFloat;
