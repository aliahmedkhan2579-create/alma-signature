import React from 'react';
import { Link } from 'react-router-dom';
import { Reveal } from './MotionPrimitives';
import { FiMail, FiPhone, FiShield, FiTruck, FiRotateCcw } from 'react-icons/fi';
import masterLogo from '../assets/alma-master-logo-tight.webp';

export const Footer = () => {
  return (
    <footer className="bg-[#070707] border-t border-luxury-border/80 pt-16 pb-10 text-xs text-zinc-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Core Value Props Row */}
        <Reveal variant="fade-up" className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-12 mb-12 border-b border-luxury-border/50">
          <div className="flex gap-4 items-start">
            <FiShield className="text-luxury-gold text-2xl flex-shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h4 className="text-white text-sm font-semibold mb-1 font-serif">100% Pure Imported Oils</h4>
              <p className="text-zinc-400 leading-relaxed text-xs">
                Crafted with ultra-high concentration Extrait de Parfum for rich projection and 12+ hour sillage.
              </p>
            </div>
          </div>

          <div className="flex gap-4 items-start">
            <FiTruck className="text-luxury-gold text-2xl flex-shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h4 className="text-white text-sm font-semibold mb-1 font-serif">Free Karachi Delivery</h4>
              <p className="text-zinc-400 leading-relaxed text-xs">
                Complimentary direct delivery in Karachi, and flat Rs. 250 across all other Pakistani cities.
              </p>
            </div>
          </div>

          <div className="flex gap-4 items-start">
            <FiRotateCcw className="text-luxury-gold text-2xl flex-shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h4 className="text-white text-sm font-semibold mb-1 font-serif">15-Day Quality Guarantee</h4>
              <p className="text-zinc-400 leading-relaxed text-xs">
                Eligible if no more than 10% used. Handcrafted luxury you can test with absolute peace of mind.
              </p>
            </div>
          </div>
        </Reveal>

        {/* Links Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Brand Info with Master Logo */}
          <div className="space-y-4">
            <Link to="/" className="inline-block group">
              <img
                src={masterLogo}
                alt="Alma Signature — Crafted with 100% Pure Imported Perfume Oils"
                loading="lazy"
                decoding="async"
                className="w-[140px] max-w-[150px] h-auto object-contain drop-shadow-[0_2px_10px_rgba(212,175,55,0.3)] group-hover:scale-[1.02] transition-transform duration-300"
              />
            </Link>
            <p className="text-zinc-400 leading-relaxed text-xs">
              Handcrafted bespoke luxury Extrait de Parfum creations formulated with 100% pure imported perfume oils for enduring distinction across Pakistan.
            </p>
          </div>

          {/* Fragrance Collections */}
          <div>
            <h4 className="text-white text-xs font-semibold uppercase tracking-widest mb-4 font-serif text-luxury-gold">
              Signature Portfolios
            </h4>
            <ul className="space-y-2.5">
              <li><Link to="/shop" className="hover:text-luxury-gold transition-colors">All Master Perfumes</Link></li>
              <li><Link to="/collection/premium" className="hover:text-luxury-gold transition-colors text-yellow-300">Haute Parfumerie (Premium Perfumes)</Link></li>
              <li><Link to="/collection/classic" className="hover:text-luxury-gold transition-colors">Artisan Parfumerie (Classic Impressions)</Link></li>
              <li><Link to="/collection/impressions" className="hover:text-luxury-gold transition-colors">Signature Impressions</Link></li>
              <li><Link to="/collections" className="hover:text-luxury-gold transition-colors">Curated Series</Link></li>
              <li><Link to="/shop?category=men" className="hover:text-luxury-gold transition-colors">Men's Extrait</Link></li>
              <li><Link to="/shop?category=female" className="hover:text-luxury-gold transition-colors">Female Extrait</Link></li>
              <li><Link to="/shop?category=unisex" className="hover:text-luxury-gold transition-colors">Unisex Accords</Link></li>
            </ul>
          </div>

          {/* Legal & Policies */}
          <div>
            <h4 className="text-white text-xs font-semibold uppercase tracking-widest mb-4 font-serif text-luxury-gold">
              Client Concierge
            </h4>
            <ul className="space-y-2.5">
              <li><Link to="/about" className="hover:text-luxury-gold transition-colors">Our Maison Story</Link></li>
              <li><Link to="/reviews" className="hover:text-luxury-gold transition-colors text-yellow-400 font-medium">Customer Reviews &amp; Sillage</Link></li>
              <li><Link to="/contact" className="hover:text-luxury-gold transition-colors">Concierge Consultation</Link></li>
              <li><Link to="/shipping-policy" className="hover:text-luxury-gold transition-colors">Shipping &amp; Delivery Policy</Link></li>
              <li><Link to="/return-policy" className="hover:text-luxury-gold transition-colors">15-Day Return Guarantee</Link></li>
              <li><Link to="/privacy-policy" className="hover:text-luxury-gold transition-colors">Privacy &amp; Data Protection</Link></li>
              <li><Link to="/terms" className="hover:text-luxury-gold transition-colors">Terms of Service</Link></li>
              <li><Link to="/my-account" className="hover:text-luxury-gold transition-colors">Track Orders / Return Filing</Link></li>
            </ul>
          </div>

          {/* Direct Concierge Contact */}
          <div>
            <h4 className="text-white text-xs font-semibold uppercase tracking-widest mb-4 font-serif text-luxury-gold">
              Direct Inquiries
            </h4>
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <FiPhone className="text-luxury-gold flex-shrink-0" />
                <div>
                  <span className="text-[10px] uppercase text-zinc-500 block">Contact Phone</span>
                  <a href="tel:03363468045" className="text-white hover:text-luxury-gold font-mono transition-colors">
                    0336 3468045
                  </a>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <FiMail className="text-luxury-gold flex-shrink-0" />
                <div>
                  <span className="text-[10px] uppercase text-zinc-500 block">Official Email</span>
                  <a href="mailto:alma.signatureperfumes@gmail.com" className="text-white hover:text-luxury-gold transition-colors break-all">
                    alma.signatureperfumes@gmail.com
                  </a>
                </div>
              </div>
              <div className="pt-2 text-zinc-500 text-[11px] leading-relaxed">
                Atelier Hours: Mon – Sat (10:00 AM – 8:00 PM PKT)<br />
                Dispatch Origin: Karachi, Pakistan
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-8 pb-6 sm:pb-2 lg:pr-16 border-t border-luxury-border/40 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-zinc-500">
          <p>© {new Date().getFullYear()} Alma Signature. All rights reserved. Crafted with 100% Pure Imported Perfume Oils.</p>
          <div className="flex items-center gap-4">
            <Link to="/shipping-policy" className="hover:text-zinc-300 transition-colors">Karachi: Rs. 0 / Nationwide: Rs. 250</Link>
            <span>•</span>
            <Link to="/login" className="hover:text-zinc-300 transition-colors">Patron Portal</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
