import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { Reveal, ProductCardSkeleton } from '../components/MotionPrimitives';
import { api } from '../services/api';
import { FiDroplet, FiArrowRight } from 'react-icons/fi';
import masterLogo from '../assets/alma-master-logo-tight.webp';

export const ImpressionCollection = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchImpressions = async () => {
      try {
        const res = await api.getProducts({ category: 'impression' });
        if (res.success && res.data) {
          setProducts(res.data);
        }
      } catch (err) {
        console.error('Failed to load Impression collection', err);
      } finally {
        setLoading(false);
      }
    };
    fetchImpressions();
  }, []);

  return (
    <div className="page-wrapper site-container">
      {/* Header Banner */}
      <div style={{
        textAlign: 'center',
        padding: '3rem 2rem',
        backgroundColor: '#121212',
        border: '1px solid rgba(212, 175, 55, 0.3)',
        borderRadius: 'var(--radius-md)',
        marginBottom: '3.5rem',
        background: 'linear-gradient(180deg, #181818 0%, #0d0d0d 100%)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{
          position: 'absolute',
          top: '-50px',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '300px',
          height: '150px',
          background: 'radial-gradient(circle, rgba(212,175,55,0.2) 0%, transparent 70%)',
          filter: 'blur(30px)'
        }} />

        <div className="flex justify-center mb-4">
          <img
            src={masterLogo}
            alt="Alma Signature — Crafted with 100% Pure Imported Perfume Oils"
            className="w-[120px] max-w-[130px] h-auto mx-auto object-contain filter drop-shadow-[0_3px_12px_rgba(212,175,55,0.35)]"
          />
        </div>

        <span className="badge-gold" style={{ marginBottom: '1rem', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
          <FiDroplet /> Impression Series
        </span>
        <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.8rem)', marginBottom: '1rem' }}>
          Alma Signature <span className="text-gradient">Impressions</span>
        </h1>
        <p style={{ color: 'var(--color-text-secondary)', maxWidth: '680px', margin: '0 auto', fontSize: '1rem', lineHeight: 1.7 }}>
          Our dedicated Impression portfolio crafted with 100% pure imported oils across Men, Unisex, and Female scent profiles.
        </p>
      </div>

      {/* Grid */}
      {loading ? (
        <ProductCardSkeleton count={4} gridClassName="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-8" />
      ) : products.length === 0 ? (
        <Reveal variant="fade-up" className="text-center py-16 px-6 bg-[#121212] border border-luxury-border rounded-2xl max-w-2xl mx-auto space-y-4">
          <h2 className="font-serif text-2xl text-white font-normal">
            Impression Collection Preparing for Launch
          </h2>
          <p className="text-zinc-400 text-sm leading-relaxed">
            Our curated Men, Unisex, and Female Alma Signature Impressions are being finalized for catalog release. Explore our current fragrances in the meantime.
          </p>
          <div className="pt-2">
            <Link
              to="/shop"
              className="btn-sheen inline-flex items-center gap-2 px-7 py-3 bg-gradient-to-r from-luxury-gold to-yellow-600 text-luxury-black font-semibold text-xs uppercase tracking-widest rounded-lg hover:from-luxury-gold-light hover:to-yellow-500 transition-all"
            >
              <span>Browse Shop Fragrances</span>
              <FiArrowRight />
            </Link>
          </div>
        </Reveal>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '2rem'
        }}>
          {products.map((p, idx) => (
            <Reveal key={p.id} variant="scale-up" delay={Math.min((idx % 4) * 45, 135)} duration={360} className="h-full">
              <ProductCard product={p} />
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
};

export default ImpressionCollection;
