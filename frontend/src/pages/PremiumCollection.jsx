import React, { useState, useEffect } from 'react';
import { ProductCard } from '../components/ProductCard';
import { Reveal, ProductCardSkeleton } from '../components/MotionPrimitives';
import { api } from '../services/api';
import { FiAward } from 'react-icons/fi';
import masterLogo from '../assets/alma-master-logo-tight.webp';

export const PremiumCollection = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPremium = async () => {
      try {
        const res = await api.getProducts({ category: 'premium' });
        if (res.success && res.data) {
          setProducts(res.data);
        }
      } catch (err) {
        console.error('Failed to load Premium collection', err);
      } finally {
        setLoading(false);
      }
    };
    fetchPremium();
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
          <FiAward /> Private Reserve Tier
        </span>
        <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.8rem)', marginBottom: '1rem' }}>
          The <span className="text-gradient">Premium Perfumes</span>
        </h1>
        <p style={{ color: 'var(--color-text-secondary)', maxWidth: '680px', margin: '0 auto', fontSize: '1rem', lineHeight: 1.7 }}>
          Our zenith of perfumery art. Handcrafted with dense 25-year aged agarwood, dark Tuscan leathers, and royal saffron. Formulated at maximum Extrait de Parfum concentration for remarkable persistence.
        </p>
      </div>

      {/* Grid */}
      {loading ? (
        <ProductCardSkeleton count={4} gridClassName="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-8" />
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '2rem'
        }}>
          {products.map((p, idx) => (
            <Reveal key={p.id} variant="scale-up" delay={Math.min(idx * 75, 360)} className="h-full">
              <ProductCard product={p} />
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
};


export default PremiumCollection;
