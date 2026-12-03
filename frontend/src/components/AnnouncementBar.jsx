import React from 'react';
import { FiTruck, FiShield, FiMail } from 'react-icons/fi';

export const AnnouncementBar = () => {
  return (
    <aside
      aria-label="Store Announcement"
      className="w-full overflow-hidden bg-red-600 border-b border-red-400/40 py-2 px-3 sm:px-4 text-[11.5px] sm:text-[13px] text-white tracking-normal sm:tracking-wide select-none relative z-50"
    >
      <div className="max-w-7xl mx-auto flex flex-nowrap items-center justify-center md:justify-between gap-2 sm:gap-4">
        {/* Delivery Benefit */}
        <div className="flex items-center gap-1.5 sm:gap-2 whitespace-nowrap min-w-0">
          <FiTruck className="text-white flex-shrink-0 w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
          <span className="truncate">
            <strong className="text-white font-semibold">Free Delivery in Karachi</strong>
            <span className="text-white/75 mx-1.5 sm:mx-2">|</span>
            <span className="text-white font-medium">Flat Rs. 250 Nationwide</span>
          </span>
        </div>

        {/* Pure Oils Quality */}
        <div className="hidden lg:flex items-center gap-2 text-white whitespace-nowrap">
          <FiShield className="text-white flex-shrink-0 w-4 h-4" aria-hidden="true" />
          <span>100% Pure Imported Perfume Oils · Extrait de Parfum</span>
        </div>

        {/* Official Email */}
        <div className="hidden md:flex items-center gap-1.5 text-white whitespace-nowrap flex-shrink-0">
          <FiMail className="text-white flex-shrink-0 w-3.5 h-3.5" aria-hidden="true" />
          <a
            href="mailto:alma.signatureperfumes@gmail.com"
            className="text-white hover:text-white/80 transition-colors font-mono text-xs"
            title="Official Email Inquiries"
          >
            alma.signatureperfumes@gmail.com
          </a>
        </div>
      </div>
    </aside>
  );
};

export default AnnouncementBar;
