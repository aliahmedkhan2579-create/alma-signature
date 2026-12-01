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

  // Dynamic concise CTA label based on current state
  let ctaLabel = 'Chat on WhatsApp';
  if (totalItems > 0) {
    ctaLabel = `Send Bag (${totalItems}) to WhatsApp`;
  } else if (activeProductInfo?.product) {
    const rawName = activeProductInfo.product.title || activeProductInfo.product.name || 'Perfume';
    const shortName = rawName.replace(/^Alma Signature\s*[–-]\s*/i, '');
    ctaLabel = `Order ${shortName} on WhatsApp`;
  }

  return (
    <div className="fixed right-4 bottom-5 sm:right-6 sm:bottom-6 z-40 flex flex-col items-end gap-2">
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        data-testid="whatsapp-side-button"
        aria-label={`Connect on WhatsApp (${WHATSAPP_DISPLAY_PHONE}) with automatic order details`}
        title={`Instant WhatsApp Concierge (${WHATSAPP_DISPLAY_PHONE}) — Automatically transfers your fragrance & details`}
        className="group relative flex items-center gap-2.5 bg-gradient-to-r from-[#25D366] to-[#128C7E] text-white pl-3.5 pr-4 sm:pl-4 sm:pr-5 py-3 rounded-full shadow-[0_8px_30px_rgba(37,211,102,0.45)] border border-emerald-300/40 hover:border-luxury-gold hover:scale-[1.03] active:scale-95 transition-all duration-300"
      >
        {/* Subtle live pulse ring */}
        <span className="absolute -top-0.5 -right-0.5 flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-200 opacity-75" />
          <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-300 border border-black/40" />
        </span>

        <FaWhatsapp className="w-6 h-6 sm:w-6 sm:h-6 flex-shrink-0 drop-shadow-sm" aria-hidden="true" />

        <div className="hidden sm:flex flex-col leading-tight text-left">
          <span className="text-[11px] font-bold uppercase tracking-wider">
            {ctaLabel}
          </span>
          <span className="text-[10px] text-emerald-50/90 font-medium">
            Auto-sends details · {WHATSAPP_DISPLAY_PHONE}
          </span>
        </div>

        {/* Mobile concise badge */}
        <span className="sm:hidden text-[11px] font-bold uppercase tracking-wider">
          WhatsApp{totalItems > 0 ? ` (${totalItems})` : ''}
        </span>
      </a>
    </div>
  );
};

export default WhatsAppFloat;
