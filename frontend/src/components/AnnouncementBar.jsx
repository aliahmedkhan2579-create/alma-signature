import React from 'react';
import { FiPhone, FiTruck, FiShield, FiMail } from 'react-icons/fi';

export const AnnouncementBar = () => {
  return (
    <aside
      aria-label="Store Announcement"
      className="w-full overflow-hidden bg-red-600 border-b border-red-400/40 py-2 px-2.5 sm:px-4 text-[9.5px] sm:text-xs text-white tracking-tight sm:tracking-wider select-none relative z-50"
    >
      <div className="max-w-7xl mx-auto flex flex-nowrap items-center justify-between gap-2 sm:gap-4">
        {/* Delivery Benefit */}
        <div className="flex items-center gap-1 sm:gap-2 whitespace-nowrap min-w-0">
          <FiTruck className="text-white flex-shrink-0 w-3 h-3 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
          <span className="truncate">
            <strong className="text-white font-semibold">Free Delivery in Karachi</strong>
            <span className="text-white/70 mx-1 sm:mx-2">|</span>
            <span className="text-white font-medium">Flat Rs. 250 Nationwide</span>
          </span>
        </div>

        {/* Pure Oils Quality */}
        <div className="hidden lg:flex items-center gap-2 text-white whitespace-nowrap">
          <FiShield className="text-white flex-shrink-0 w-3.5 h-3.5" aria-hidden="true" />
          <span>100% Pure Imported Perfume Oils · Extrait de Parfum</span>
        </div>

        {/* Direct Contact Phone & Email */}
        <div className="flex items-center gap-2 sm:gap-4 text-white whitespace-nowrap flex-shrink-0">
          <div className="flex items-center gap-1 sm:gap-1.5">
            <FiPhone className="text-white flex-shrink-0 w-2.5 h-2.5 sm:w-3 sm:h-3" aria-hidden="true" />
            <span className="hidden sm:inline text-white/90 text-xs uppercase tracking-wider">Concierge:</span>
            <a
              href="tel:03363468045"
              className="text-white hover:text-white/80 font-mono font-semibold tracking-normal transition-colors"
              title="Call Alma Signature Atelier"
            >
              0336 3468045
            </a>
          </div>

          <span className="text-white/50 hidden md:inline">|</span>

          <div className="hidden md:flex items-center gap-1.5">
            <FiMail className="text-white flex-shrink-0 w-3 h-3" aria-hidden="true" />
            <a
              href="mailto:alma.signatureperfumes@gmail.com"
              className="text-white hover:text-white/80 transition-colors font-mono text-[11px]"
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
