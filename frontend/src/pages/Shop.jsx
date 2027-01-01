import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { ProductCardSkeleton } from '../components/MotionPrimitives';
import { api } from '../services/api';
import { FiFilter, FiSearch, FiArrowRight } from 'react-icons/fi';
import masterLogo from '../assets/alma-master-logo-tight.webp';

const CATEGORIES = [
  { slug: 'all', label: 'All Fragrances' },
  { slug: 'premium', label: 'Premium Perfumes' },
  { slug: 'classic', label: 'Classic Impressions' },
  { slug: 'impression', label: 'Impressions' },
  { slug: 'men', label: 'Men' },
  { slug: 'female', label: 'Female' },
  { slug: 'unisex', label: 'Unisex' }
];

const normalizeCategoryParam = (raw) => {
  const clean = (raw || 'all').toLowerCase().trim();
  if (clean === 'women') return 'female';
  if (clean === 'impressions') return 'impression';
  return clean || 'all';
};

export const Shop = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = normalizeCategoryParam(searchParams.get('category'));
  const initialSearch = searchParams.get('search') || '';
  const initialSort = searchParams.get('sort') || '';

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [sortOption, setSortOption] = useState(initialSort);

  useEffect(() => {
    setActiveCategory(normalizeCategoryParam(searchParams.get('category')));
    setSearchQuery(searchParams.get('search') || '');
  }, [searchParams]);

  useEffect(() => {
    const fetchProducts = async () => {
      if (products.length === 0) setLoading(true);
      try {
        const res = await api.getProducts({
          category: activeCategory,
          search: searchQuery,
          sort: sortOption
        });
        if (res.success && res.data) {
          setProducts(res.data);
        }
      } catch (err) {
        console.error('Error fetching catalog', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [activeCategory, searchQuery, sortOption]);

  const handleCategoryChange = (slug) => {
    setActiveCategory(slug);
    const newParams = new URLSearchParams(searchParams);
    if (slug === 'all') {
      newParams.delete('category');
    } else {
      newParams.set('category', slug);
    }
    setSearchParams(newParams);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const newParams = new URLSearchParams(searchParams);
    if (searchQuery.trim()) {
      newParams.set('search', searchQuery.trim());
    } else {
      newParams.delete('search');
    }
    setSearchParams(newParams);
  };

  return (
    <div className="page-wrapper site-container">
      {/* Header Banner */}
      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <div className="flex justify-center mb-3">
          <img
            src={masterLogo}
            alt="Alma Signature — Crafted with 100% Pure Imported Perfume Oils"
            className="w-[120px] max-w-[130px] h-auto mx-auto object-contain filter drop-shadow-[0_2px_10px_rgba(212,175,55,0.35)]"
          />
        </div>
        <span className="badge-gold" style={{ marginBottom: '0.6rem', display: 'inline-block' }}>Artisan Catalog</span>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>
          Explore The <span className="text-gradient">Fragrance Collection</span>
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
          Crafted with 100% Pure Imported Perfume Oils. Discover your personal signature scent in high-potency Extrait de Parfum.
        </p>
      </div>

      {/* Subtle Bundle Offer Callout */}
      <div className="mb-6 p-4 rounded-xl bg-[#111111] border border-luxury-gold/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="text-[10px] uppercase tracking-[0.2em] text-luxury-gold font-semibold block">
            Pick Your Perfume Bundle
          </span>
          <p className="text-xs sm:text-sm text-zinc-200">
            Select any <strong className="text-luxury-gold">2 perfumes for Rs. 400 off</strong> or any{' '}
            <strong className="text-luxury-gold">3 perfumes for Rs. 700 off</strong> — applied automatically in bag &amp; checkout.
          </p>
        </div>
        <Link
          to="/bundle"
          className="inline-flex items-center gap-1.5 px-4 py-2 border border-luxury-gold/60 text-luxury-gold hover:bg-luxury-gold hover:text-luxury-black rounded-lg text-[11px] font-semibold uppercase tracking-wider transition-colors self-start sm:self-center flex-shrink-0"
        >
          <span>Build a Bundle</span>
          <FiArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div style={{
        backgroundColor: '#141414',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-sm)',
        padding: '1.25rem',
        marginBottom: '2.5rem',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1rem'
      }}>
        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.slug;
            return (
              <button
                key={cat.slug}
                onClick={() => handleCategoryChange(cat.slug)}
                className={`px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition-[background-color,border-color,color,transform] duration-200 border active:scale-[0.99] ${
                  isActive
                    ? 'bg-luxury-gold text-luxury-black border-luxury-gold'
                    : 'text-zinc-300 bg-[#1e1e1e] border-[#2d2d2d] hover:border-luxury-gold/60 hover:text-white'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Sort and Search Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <form onSubmit={handleSearchSubmit} style={{ display: 'flex', alignItems: 'center' }}>
            <input
              type="text"
              placeholder="Filter by note or name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ padding: '8px 12px', fontSize: '0.85rem', width: '180px' }}
            />
          </form>

          <select
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value)}
            style={{ padding: '8px 12px', fontSize: '0.85rem' }}
          >
            <option value="">Default Order</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="name_asc">Name: A to Z</option>
          </select>
        </div>
      </div>

      {/* Results Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', fontSize: '0.88rem', color: 'var(--color-text-muted)' }}>
        <span>Showing <strong>{products.length}</strong> perfume creations</span>
        {activeCategory !== 'all' && (
          <span>Filtered by: <strong style={{ color: 'var(--color-gold)', textTransform: 'capitalize' }}>{activeCategory}</strong></span>
        )}
      </div>

      {/* Products Grid */}
      {loading ? (
        <ProductCardSkeleton count={6} gridClassName="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-8" />
      ) : products.length === 0 ? (
        <div className="animate-fadeIn" style={{
          textAlign: 'center',
          padding: '4rem 1rem',
          backgroundColor: '#121212',
          borderRadius: 'var(--radius-sm)',
          border: '1px solid var(--color-border)'
        }}>
          <h3 style={{ marginBottom: '0.5rem', color: '#fff' }}>No fragrances matched your criteria</h3>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
            Try resetting your search query or selecting another fragrance tier.
          </p>
          <button
            onClick={() => {
              setActiveCategory('all');
              setSearchQuery('');
              setSearchParams({});
            }}
            className="btn-gold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '2rem'
        }}>
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
};


export default Shop;
