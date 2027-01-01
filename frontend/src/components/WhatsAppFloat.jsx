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
      <div className="relative flex items-center justify-center">
        {/* Refined Obsidian & Emerald WhatsApp Concierge Button */}
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="whatsapp-side-button"
          aria-label={`Chat or Order on WhatsApp (${WHATSAPP_DISPLAY_PHONE})`}
          title={`Order or Chat on WhatsApp (${WHATSAPP_DISPLAY_PHONE})`}
          className="relative w-12 h-12 sm:w-13 sm:h-13 rounded-full bg-[#121212] border border-luxury-gold/45 text-[#25D366] hover:bg-[#191919] hover:border-luxury-gold shadow-[0_8px_22px_rgba(0,0,0,0.75)] flex items-center justify-center transition-[background-color,border-color,transform] duration-200 active:scale-[0.97]"
        >
          <FaWhatsapp
            className="w-6 h-6 sm:w-7 sm:h-7"
            aria-hidden="true"
          />
        </a>

        {/* Bag Item Count Badge (when items in cart) */}
        {totalItems > 0 && (
          <span className="absolute -top-1 -right-1 z-20 min-w-[18px] h-[18px] px-1 rounded-full bg-luxury-gold text-luxury-black text-[10px] font-bold flex items-center justify-center border border-black pointer-events-none">
            {totalItems}
          </span>
        )}
      </div>
    </div>
  );
};

export default WhatsAppFloat;
