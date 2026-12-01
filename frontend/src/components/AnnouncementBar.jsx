import React from 'react';
import { FiPhone, FiTruck, FiShield, FiMail } from 'react-icons/fi';

export const AnnouncementBar = () => {
  return (
    <aside
      aria-label="Store Announcement"
      className="bg-black/95 border-b border-luxury-gold/30 py-2 px-4 text-[11px] sm:text-xs text-zinc-300 tracking-wider select-none relative z-50"
    >
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-y-1.5 gap-x-4">
        {/* Delivery Benefit */}
        <div className="flex items-center gap-2 whitespace-nowrap">
          <FiTruck className="text-red-500 flex-shrink-0 w-3.5 h-3.5" aria-hidden="true" />
          <span>
            <strong className="bg-red-600 text-white font-semibold px-2 py-0.5 rounded shadow-sm shadow-red-900/40">
              Free Delivery in Karachi
            </strong>
            <span className="text-zinc-600 mx-2">|</span>
            <span className="text-zinc-400">Flat Rs. 250 Nationwide</span>
          </span>
        </div>

        {/* Pure Oils Quality */}
        <div className="hidden lg:flex items-center gap-2 text-zinc-300 whitespace-nowrap">
          <FiShield className="text-luxury-gold flex-shrink-0 w-3.5 h-3.5" aria-hidden="true" />
          <span>100% Pure Imported Perfume Oils · Extrait de Parfum</span>
        </div>

        {/* Direct Contact Phone & Email */}
        <div className="flex items-center gap-3 sm:gap-4 ml-auto sm:ml-0 text-zinc-300 whitespace-nowrap">
          <div className="flex items-center gap-1.5">
            <FiPhone className="text-luxury-gold flex-shrink-0 w-3 h-3" aria-hidden="true" />
            <span className="text-zinc-400 text-[10px] sm:text-xs uppercase tracking-wider">Concierge:</span>
            <a
              href="tel:03363468045"
              className="text-luxury-gold hover:text-luxury-gold-light font-mono font-medium tracking-normal transition-colors"
              title="Call Alma Signature Atelier"
            >
              0336 3468045
            </a>
          </div>

          <span className="text-zinc-700 hidden md:inline">|</span>

          <div className="hidden md:flex items-center gap-1.5">
            <FiMail className="text-luxury-gold flex-shrink-0 w-3 h-3" aria-hidden="true" />
            <a
              href="mailto:alma.signatureperfumes@gmail.com"
              className="text-zinc-300 hover:text-luxury-gold transition-colors font-mono text-[11px]"
              title="Official Email Inquiries"
            >
              alma.signatureperfumes@gmail.com
            </a>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default AnnouncementBar;
