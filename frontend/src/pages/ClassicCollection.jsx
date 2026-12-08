import React, { useState, useEffect } from 'react';
import { ProductCard } from '../components/ProductCard';
import { Reveal, ProductCardSkeleton } from '../components/MotionPrimitives';
import { api } from '../services/api';
import { FiFeather } from 'react-icons/fi';
import masterLogo from '../assets/alma-master-logo-tight.webp';

export const ClassicCollection = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchClassic = async () => {
      try {
        const res = await api.getProducts({ category: 'classic' });
        if (res.success && res.data) {
          setProducts(res.data);
        }
      } catch (err) {
        console.error('Failed to load Classic collection', err);
      } finally {
        setLoading(false);
      }
    };
    fetchClassic();
  }, []);

  return (
    <div className="page-wrapper site-container">
      {/* Header Banner */}
      <div style={{
        textAlign: 'center',
        padding: '3rem 2rem',
        backgroundColor: '#121212',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-md)',
        marginBottom: '3.5rem',
        background: 'linear-gradient(180deg, #161616 0%, #0d0d0d 100%)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div className="flex justify-center mb-4">
          <img
            src={masterLogo}
            alt="Alma Signature — Crafted with 100% Pure Imported Perfume Oils"
            className="w-[120px] max-w-[130px] h-auto mx-auto object-contain filter drop-shadow-[0_3px_12px_rgba(212,175,55,0.35)]"
          />
        </div>
        <span style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '5px',
          backgroundColor: 'rgba(255, 255, 255, 0.08)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          color: '#e5e5e5',
          fontSize: '0.72rem',
          fontWeight: 600,
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          padding: '4px 12px',
          borderRadius: 'var(--radius-pill)',
          marginBottom: '1rem'
        }}>
          <FiFeather /> Everyday Signature Tier
        </span>
        <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.8rem)', marginBottom: '1rem' }}>
          The <span className="text-gradient">Classic Impressions</span>
        </h1>
        <p style={{ color: 'var(--color-text-secondary)', maxWidth: '680px', margin: '0 auto', fontSize: '1rem', lineHeight: 1.7 }}>
          Refined sophistication for daily wear, boardroom presence, and daytime charm. Formulated with pure imported essential essences including dewy florals, clean coastal ambers, and gentle vanilla.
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


export default ClassicCollection;
