import React, { useState, useEffect, useMemo } from 'react';
import { ProductCard } from '../components/ProductCard';
import { ProductCardSkeleton } from '../components/MotionPrimitives';
import { api } from '../services/api';
import masterLogo from '../assets/alma-master-logo-tight.webp';

// Exact ordered slugs for requested Best-Selling Perfumes.
// Dominus and Rose des Anges are excluded because neither exists in the Supabase catalog.
const BEST_SELLING_SLUG_ORDER = [
  'royal-vale-extrait-de-parfum',
  'executive-extrait-de-parfum',
  'millionaire-extrait-de-parfum',
  'mauve-extrait-de-parfum',
  'dream-night-extrait-de-parfum',
  'alma-signature-impression-gucci-flora',
  'alma-signature-impression-issey-miyake',
  'alma-signature-impression-dunhill-icon',
  'alma-signature-impression-ameer-ul-oud',
  'alma-signature-impression-imperial-valley',
  'alma-signature-impression-dior-sauvage',
  'alma-signature-impression-creed-silver-mountain',
  'alma-signature-impression-versace-bright-crystal',
  'alma-signature-impression-eternity-men',
  'alma-signature-impression-versace-eros',
  'alma-signature-impression-bombshell'
];

export const BestSelling = () => {
  const [catalog, setCatalog] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    api.getProducts()
      .then((res) => {
        if (mounted && res?.success && Array.isArray(res.data)) {
          setCatalog(res.data);
        }
      })
      .catch((err) => {
        console.error('Failed to load Best-Selling Perfumes:', err);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const bestSellingProducts = useMemo(() => {
    if (!Array.isArray(catalog) || catalog.length === 0) return [];
    const bySlug = new Map(
      catalog.map((p) => [String(p.slug || '').toLowerCase().trim(), p])
    );
    return BEST_SELLING_SLUG_ORDER
      .map((slug) => bySlug.get(slug))
      .filter(Boolean);
  }, [catalog]);

  return (
    <div className="page-wrapper site-container">
      {/* Header Section */}
      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <div className="flex justify-center mb-3">
          <img
            src={masterLogo}
            alt="Alma Signature — Crafted with 100% Pure Imported Perfume Oils"
            className="w-[120px] max-w-[130px] h-auto mx-auto object-contain"
          />
        </div>

        <span className="badge-gold" style={{ marginBottom: '0.6rem', display: 'inline-block' }}>
          Signature Favorites
        </span>

        <h1
          style={{
            fontSize: 'clamp(1.85rem, 4vw, 2.5rem)',
            marginBottom: '0.75rem',
            textTransform: 'uppercase'
          }}
        >
          BEST-SELLING <span className="text-gradient">PERFUMES</span>
        </h1>

        <p
          style={{
            color: 'var(--color-text-muted)',
            fontSize: '0.95rem',
            lineHeight: 1.65,
            textAlign: 'center',
            width: '100%',
            boxSizing: 'border-box',
            maxWidth: '640px',
            marginLeft: 'auto',
            marginRight: 'auto',
            paddingLeft: '1rem',
            paddingRight: '1rem',
            textWrap: 'balance'
          }}
        >
          Explore our exclusive collection of customer-favourite fragrances:
        </p>
      </div>

      {/* Results Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.5rem',
          fontSize: '0.88rem',
          color: 'var(--color-text-muted)'
        }}
      >
        <span>
          Showing <strong>{bestSellingProducts.length}</strong> curated customer-favourite fragrances
        </span>
      </div>

      {/* Best-Selling Products Grid in Exact Curated Order */}
      {loading ? (
        <ProductCardSkeleton count={4} gridClassName="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-8" />
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '2rem'
          }}
        >
          {bestSellingProducts.map((product) => (
            <ProductCard key={product.id} product={product} showBestSellerBadge={true} />
          ))}
        </div>
      )}
    </div>
  );
};

export default BestSelling;
