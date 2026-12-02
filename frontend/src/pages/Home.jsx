import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { HeroSection } from '../components/HeroSection';
import { ProductCard } from '../components/ProductCard';
import { api } from '../services/api';
import { use3DTilt } from '../hooks/use3DTilt';
import { FiArrowRight, FiAward, FiShield, FiStar, FiCheck } from 'react-icons/fi';
import { HomeReviews } from '../components/HomeReviews';
import craftShowcaseWebp from '../assets/royal-vale-600w.webp';

// Reusable 3D Tilt Wrapper for Homepage Sections
const HomeTiltCard = ({ children, className = '', maxTilt = 5 }) => {
  const { ref, style, glareStyle, bind, isHovered } = use3DTilt({
    maxTilt,
    perspective: 1000,
    scale: 1.015,
    speed: 400,
    glare: true
  });

  return (
    <div
      ref={ref}
      style={style}
      {...bind}
      className={`relative overflow-hidden transform-gpu transition-all duration-300 ${className} ${
        isHovered ? 'shadow-2xl shadow-yellow-950/20' : ''
      }`}
    >
      <div className="absolute inset-0 pointer-events-none rounded-2xl z-20" style={glareStyle} />
      {children}
    </div>
  );
};

export const Home = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.getProducts();
        if (res.success && res.data) {
          setProducts(res.data);
        }
      } catch (err) {
        console.error('Failed to load products', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const featured = products.slice(0, 4);
  const premiumProducts = products.filter(p => p.categories && p.categories.some(c => c.toLowerCase() === 'premium'));
  const classicProducts = products.filter(p => !p.categories || !p.categories.some(c => c.toLowerCase() === 'premium'));

  return (
    <div className="home-page">
      {/* 1. Hero Showcase Section */}
      <HeroSection />

      {/* 2. Dual Signature Line Portals */}
      <section className="py-16 px-4 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Haute Parfumerie (Premium) Card */}
          <HomeTiltCard
            maxTilt={6}
            className="bg-gradient-to-br from-[#161616] via-[#101010] to-[#0a0a0a] border border-luxury-gold/40 hover:border-luxury-gold/70 rounded-3xl p-8 sm:p-10 flex flex-col justify-between"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-luxury-gold/10 rounded-full blur-3xl pointer-events-none" />
            <div className="space-y-3 relative z-10">
              <span className="text-[11px] uppercase tracking-[0.25em] text-luxury-gold font-semibold block">
                Haute Parfumerie
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl text-white font-normal">
                Private Reserve Series
              </h2>
              <p className="text-zinc-300 text-xs sm:text-sm leading-relaxed max-w-md">
                Masterpiece creations macerated with pure Kashmiri saffron, dark amber, and smoky woods for royal sillage and distinction.
              </p>
            </div>
            <div className="pt-8 relative z-10">
              <Link
                to="/collection/premium"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold text-luxury-gold hover:text-luxury-gold-light group hover:translate-x-1 transition-all"
              >
                <span>Explore Premium Line</span>
                <FiArrowRight />
              </Link>
            </div>
          </HomeTiltCard>

          {/* Artisan Parfumerie (Classic) Card */}
          <HomeTiltCard
            maxTilt={6}
            className="bg-gradient-to-br from-[#141414] via-[#0e0e0e] to-[#080808] border border-luxury-border/80 hover:border-luxury-gold/50 rounded-3xl p-8 sm:p-10 flex flex-col justify-between"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-zinc-800/10 rounded-full blur-3xl pointer-events-none" />
            <div className="space-y-3 relative z-10">
              <span className="text-[11px] uppercase tracking-[0.25em] text-zinc-400 font-semibold block">
                Artisan Parfumerie
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl text-white font-normal">
                Classic Signature Series
              </h2>
              <p className="text-zinc-300 text-xs sm:text-sm leading-relaxed max-w-md">
                Refined all-day signatures with oceanic spray, fresh bergamot, romantic roses, and velvety musks for everyday charm.
              </p>
            </div>
            <div className="pt-8 relative z-10">
              <Link
                to="/collection/classic"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold text-zinc-300 hover:text-luxury-gold group hover:translate-x-1 transition-all"
              >
                <span>Discover Classic Line</span>
                <FiArrowRight />
              </Link>
            </div>
          </HomeTiltCard>
        </div>
      </section>

      {/* 3. Featured Masterpieces Grid */}
      <section className="py-16 px-4 bg-[#0a0a0a] border-y border-luxury-border/80">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center space-y-3">
            <span className="text-xs uppercase tracking-[0.25em] text-luxury-gold font-semibold">Curated Selection</span>
            <h2 className="font-serif text-3xl sm:text-4xl text-white font-normal">Featured Creations</h2>
            <p className="text-zinc-400 text-xs sm:text-sm max-w-xl mx-auto leading-relaxed">
              Formulated at pure Extrait de Parfum grade with 100% pure imported oils.
            </p>
          </div>

          {loading ? (
            <div className="py-16 text-center text-luxury-gold animate-pulse text-xs uppercase tracking-widest">
              Assembling Fragrances...
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featured.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}

          <div className="text-center pt-4">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-8 py-3.5 border border-luxury-gold text-luxury-gold text-xs uppercase font-semibold tracking-widest rounded-lg hover:bg-luxury-gold hover:text-luxury-black transition-all shadow-lg active:scale-95"
            >
              <span>View All 9 Fragrances</span>
              <FiArrowRight />
            </Link>
          </div>
        </div>
      </section>

      {/* 4. Heritage & Craftsmanship Story Showcase */}
      <section className="py-20 px-4 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-block px-3 py-1 bg-luxury-gold/15 border border-luxury-gold/40 text-luxury-gold text-[10px] uppercase font-bold tracking-widest rounded">
              Heritage &amp; Formulation
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-white font-normal leading-tight">
              Why Extrait de Parfum <br />
              <span className="text-gradient">Outlasts Everyday Spray</span>
            </h2>
            <p className="text-zinc-300 text-sm leading-relaxed">
              Unlike mass-market sprays diluted with high alcohol volumes, Alma Signature uses up to 35% pure imported perfume oil concentrate. This creates a dense, opulent olfactory aura that releases complex base accords over 12 to 16 hours.
            </p>

            <ul className="space-y-3 text-xs sm:text-sm text-zinc-300">
              <li className="flex items-center gap-3">
                <FiCheck className="text-luxury-gold text-base flex-shrink-0" />
                <span>100% Pure Imported Perfume Oils from premier European &amp; Middle Eastern houses</span>
              </li>
              <li className="flex items-center gap-3">
                <FiCheck className="text-luxury-gold text-base flex-shrink-0" />
                <span>Complimentary express delivery in Karachi; fast flat Rs. 250 shipping nationwide</span>
              </li>
              <li className="flex items-center gap-3">
                <FiCheck className="text-luxury-gold text-base flex-shrink-0" />
                <span>15-day luxury trial guarantee with client concierge return support</span>
              </li>
            </ul>

            <div className="pt-2">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-gradient-to-r from-luxury-gold to-yellow-600 text-luxury-black font-semibold text-xs uppercase tracking-widest rounded-lg hover:from-luxury-gold-light hover:to-yellow-500 transition-all shadow-lg active:scale-95"
              >
                <span>Read Our Maison Story</span>
                <FiArrowRight />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <HomeTiltCard
              maxTilt={7}
              className="w-full max-w-sm aspect-[4/5] bg-gradient-to-b from-[#181818] via-[#101010] to-[#080808] border border-luxury-gold/40 rounded-3xl p-6 sm:p-8 flex flex-col items-center justify-center shadow-2xl cursor-pointer"
            >
              <picture className="w-full h-full flex items-center justify-center">
                <source srcSet={craftShowcaseWebp} type="image/webp" />
                <img
                  src={craftShowcaseWebp}
                  alt="Royal Vale Extrait de Parfum Craftsmanship Showcase"
                  loading="lazy"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = '/uploads/royal-vale.jpg';
                  }}
                  className="max-h-[380px] w-auto mx-auto object-contain filter drop-shadow-[0_20px_30px_rgba(0,0,0,0.98)] transition-transform duration-700 hover:scale-105 block"
                />
              </picture>
              <div className="absolute bottom-5 left-5 right-5 bg-luxury-black/90 backdrop-blur-md border border-luxury-gold/40 rounded-2xl p-3.5 text-center text-xs shadow-xl">
                <span className="text-luxury-gold font-semibold block text-xs uppercase tracking-widest font-serif">Royal Vale Extrait</span>
                <span className="text-zinc-400 text-[10px] block mt-0.5">Hand-poured Artisan Collection · 50ml</span>
              </div>
            </HomeTiltCard>
          </div>
        </div>
      </section>

      {/* 5. Customer Reviews & Submission Showcase */}
      <HomeReviews />
    </div>
  );
};

export default Home;
