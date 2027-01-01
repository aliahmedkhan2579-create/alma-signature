import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { FiCheck, FiMinus, FiPlus, FiShoppingBag, FiSearch, FiX } from 'react-icons/fi';
import { api } from '../services/api';
import { useCart } from '../context/CartContext';
import { resolveProductMedia } from '../utils/productAssets';
import {
  BUNDLE_TIERS,
  calculateBundlePricing,
  resolveUnitPrice,
  isProductBundleEligible
} from '../utils/bundlePricing';

const FILTER_TABS = [
  { slug: 'all', label: 'All (36)' },
  { slug: 'men', label: 'Men' },
  { slug: 'female', label: 'Female' },
  { slug: 'unisex', label: 'Unisex' },
  { slug: 'premium', label: 'Premium' },
  { slug: 'classic', label: 'Classic' },
  { slug: 'impression', label: 'Impressions' }
];

function productMatchesFilter(product, slug) {
  if (!slug || slug === 'all') return true;
  const tokens = new Set([
    ...(product.category_slugs || []).map((s) => String(s).toLowerCase()),
    ...(product.categories || []).map((c) => String(c).toLowerCase())
  ]);
  if (slug === 'female') return tokens.has('female') || tokens.has('women');
  if (slug === 'impression') return tokens.has('impression') || tokens.has('impressions');
  return tokens.has(slug);
}

export const PickYourBundle = ({ initialProducts = null, embedded = true }) => {
  const { addBundleToCart } = useCart();
  const [products, setProducts] = useState(Array.isArray(initialProducts) ? initialProducts : []);
  const [loading, setLoading] = useState(!Array.isArray(initialProducts));
  const [targetSize, setTargetSize] = useState(3);
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (Array.isArray(initialProducts) && initialProducts.length > 0) {
      setProducts(initialProducts);
      setLoading(false);
      return;
    }
    let mounted = true;
    api.getProducts()
      .then((res) => {
        if (mounted && res?.success && Array.isArray(res.data)) {
          setProducts(res.data);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [initialProducts]);

  const eligibleProducts = useMemo(
    () => products.filter((p) => isProductBundleEligible(p)),
    [products]
  );

  const visibleProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return eligibleProducts.filter((p) => {
      if (!productMatchesFilter(p, activeFilter)) return false;
      if (!q) return true;
      const title = (p.title || p.name || '').toLowerCase();
      const notes = `${p.top_notes || ''} ${p.heart_notes || ''} ${p.base_notes || ''}`.toLowerCase();
      return title.includes(q) || notes.includes(q);
    });
  }, [eligibleProducts, activeFilter, searchQuery]);

  const productById = useMemo(() => {
    const map = new Map();
    products.forEach((p) => map.set(String(p.id), p));
    return map;
  }, [products]);

  const selectedItems = useMemo(() => {
    return selectedIds
      .map((id, idx) => {
        const product = productById.get(String(id));
        if (!product) return null;
        return {
          slotIndex: idx,
          product,
          unitPrice: resolveUnitPrice(product)
        };
      })
      .filter(Boolean);
  }, [selectedIds, productById]);

  const countsById = useMemo(() => {
    const map = new Map();
    selectedIds.forEach((id) => {
      const key = String(id);
      map.set(key, (map.get(key) || 0) + 1);
    });
    return map;
  }, [selectedIds]);

  const handleSelectTargetSize = (size) => {
    setTargetSize(size);
    if (selectedIds.length > size) {
      setSelectedIds((prev) => prev.slice(0, size));
    }
  };

  const handleAddSlot = (productId) => {
    setAddedFeedback(false);
    setSelectedIds((prev) => {
      if (prev.length >= targetSize) {
        // Automatically expand from 2-pack to 3-pack if shopper picks a 3rd fragrance
        if (targetSize === 2 && prev.length === 2) {
          setTargetSize(3);
          return [...prev, productId];
        }
        return prev;
      }
      return [...prev, productId];
    });
  };

  const handleDecrementProduct = (productId) => {
    setAddedFeedback(false);
    setSelectedIds((prev) => {
      const idx = prev.lastIndexOf(productId);
      if (idx === -1) return prev;
      const next = [...prev];
      next.splice(idx, 1);
      return next;
    });
  };

  const handleRemoveSlot = (slotIndex) => {
    setAddedFeedback(false);
    setSelectedIds((prev) => prev.filter((_, idx) => idx !== slotIndex));
  };

  const bundleCartShape = useMemo(() => {
    const grouped = new Map();
    selectedItems.forEach(({ product, unitPrice }) => {
      const key = String(product.id);
      if (grouped.has(key)) {
        grouped.get(key).quantity += 1;
      } else {
        grouped.set(key, { ...product, price: unitPrice, quantity: 1 });
      }
    });
    return Array.from(grouped.values());
  }, [selectedItems]);

  const pricing = useMemo(
    () => calculateBundlePricing(bundleCartShape, 'Karachi'),
    [bundleCartShape]
  );

  const canAddToBag = selectedItems.length >= 2;

  const handleAddBundleToBag = () => {
    if (!canAddToBag) return;
    addBundleToCart(selectedItems.map((entry) => entry.product));
    setAddedFeedback(true);
    setSelectedIds([]);
  };

  return (
    <section
      id="pick-your-bundle"
      className={embedded ? 'py-16 sm:py-20 px-4 bg-[#070707] border-t border-luxury-border/80' : 'py-12 px-4'}
    >
      <div className="max-w-7xl mx-auto space-y-10">
        {/* Heading & Editorial Subtitle */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="inline-block px-3 py-1 bg-luxury-gold/10 border border-luxury-gold/35 text-luxury-gold text-[10px] uppercase font-bold tracking-[0.22em] rounded">
            Curated Fragrance Pairing
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl text-white font-normal">
            Pick Your Perfume Bundle
          </h2>
          <p className="text-zinc-300 text-xs sm:text-sm leading-relaxed">
            Choose your favourite fragrances and enjoy exclusive bundle savings.
          </p>
        </div>

        {/* Tier Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-3xl mx-auto">
          {BUNDLE_TIERS.map((tier) => {
            const active = targetSize === tier.minQuantity;
            return (
              <button
                key={tier.id}
                type="button"
                onClick={() => handleSelectTargetSize(tier.minQuantity)}
                className={`text-left p-5 rounded-2xl border transition-[border-color,background-color] duration-200 flex items-center justify-between gap-4 ${
                  active
                    ? 'bg-[#15120b] border-luxury-gold text-white'
                    : 'bg-[#101010] border-luxury-border/80 text-zinc-300 hover:border-luxury-gold/50'
                }`}
              >
                <div>
                  <span className="text-[10px] uppercase tracking-[0.2em] text-luxury-gold font-semibold block">
                    {tier.label}
                  </span>
                  <span className="font-serif text-lg sm:text-xl text-white block mt-0.5">
                    Select any {tier.minQuantity} Perfumes
                  </span>
                  <span className="text-xs text-zinc-400 block mt-0.5">
                    From all {eligibleProducts.length || 36} catalog creations
                  </span>
                </div>
                <div className="text-right flex-shrink-0">
                  <span className="inline-block px-3 py-1.5 rounded-lg bg-luxury-gold/15 border border-luxury-gold/40 text-luxury-gold font-mono text-xs sm:text-sm font-bold">
                    Save Rs. {tier.discount}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Main Split Layout: Selector Catalog + Bundle Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Catalog Filter + Product Picker */}
          <div className="lg:col-span-8 space-y-5">
            {/* Filters & Search */}
            <div className="bg-[#0e0e0e] border border-luxury-border/80 rounded-2xl p-4 space-y-3">
              <div className="flex flex-wrap gap-2">
                {FILTER_TABS.map((tab) => {
                  const isActive = activeFilter === tab.slug;
                  return (
                    <button
                      key={tab.slug}
                      type="button"
                      onClick={() => setActiveFilter(tab.slug)}
                      className={`px-3 py-1.5 rounded-full text-[11px] font-semibold uppercase tracking-wider border transition-colors duration-200 ${
                        isActive
                          ? 'bg-luxury-gold text-luxury-black border-luxury-gold'
                          : 'bg-[#171717] text-zinc-300 border-luxury-border hover:border-luxury-gold/55 hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="relative">
                <FiSearch className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search perfume by name or note..."
                  className="w-full bg-[#141414] border border-luxury-border rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-luxury-gold"
                />
              </div>
            </div>

            {/* Eligible Perfumes Grid */}
            {loading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div key={idx} className="h-64 rounded-2xl bg-[#121212] border border-luxury-border/60 luxury-shimmer" />
                ))}
              </div>
            ) : visibleProducts.length === 0 ? (
              <div className="p-10 text-center bg-[#101010] border border-luxury-border rounded-2xl text-xs text-zinc-400">
                No fragrances match your current filter.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 max-h-[680px] overflow-y-auto pr-1">
                {visibleProducts.map((product) => {
                  const media = resolveProductMedia(product);
                  const unitPrice = resolveUnitPrice(product);
                  const count = countsById.get(String(product.id)) || 0;
                  const atMaxCap = selectedIds.length >= 3;

                  return (
                    <div
                      key={product.id}
                      className={`bg-[#101010] border rounded-2xl overflow-hidden flex flex-col justify-between transition-colors duration-200 ${
                        count > 0 ? 'border-luxury-gold/75' : 'border-luxury-border/75 hover:border-luxury-gold/40'
                      }`}
                    >
                      <Link
                        to={`/product/${product.slug}`}
                        className="aspect-[4/4] bg-[#080808] flex items-center justify-center overflow-hidden relative"
                      >
                        <img
                          src={media.webp300}
                          alt={product.title || product.name}
                          loading="lazy"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = media.fallbackUrl;
                          }}
                          className="w-full h-full object-contain"
                        />
                        {count > 0 && (
                          <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-luxury-gold text-luxury-black text-[10px] font-bold font-mono">
                            {count}x Selected
                          </span>
                        )}
                      </Link>

                      <div className="p-3 space-y-2.5 flex-1 flex flex-col justify-between bg-[#0f0f0f] border-t border-luxury-border/50">
                        <div>
                          <h3 className="font-serif text-xs sm:text-sm text-white leading-snug">
                            {product.title || product.name}
                          </h3>
                          <span className="font-mono text-xs sm:text-sm font-bold text-luxury-gold block mt-0.5">
                            Rs. {unitPrice.toLocaleString()}
                          </span>
                        </div>

                        {count > 0 ? (
                          <div className="flex items-center justify-between border border-luxury-gold/45 rounded-lg bg-[#161616] px-1.5 py-1">
                            <button
                              type="button"
                              onClick={() => handleDecrementProduct(product.id)}
                              aria-label={`Remove one ${product.title}`}
                              className="p-1 text-zinc-300 hover:text-luxury-gold transition-colors"
                            >
                              <FiMinus className="w-3.5 h-3.5" />
                            </button>
                            <span className="text-xs font-mono font-bold text-white">{count}</span>
                            <button
                              type="button"
                              onClick={() => handleAddSlot(product.id)}
                              disabled={atMaxCap}
                              aria-label={`Add another ${product.title}`}
                              className="p-1 text-zinc-300 hover:text-luxury-gold disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
                            >
                              <FiPlus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleAddSlot(product.id)}
                            disabled={atMaxCap}
                            className="w-full py-2 px-3 rounded-lg bg-[#191919] border border-luxury-border hover:border-luxury-gold/70 text-zinc-200 hover:text-luxury-gold text-[11px] font-semibold uppercase tracking-wider transition-colors disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.99]"
                          >
                            {atMaxCap ? 'Bundle Full (3)' : '+ Select Perfume'}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Column: Live Bundle Breakdown & Checkout Action */}
          <div className="lg:col-span-4 lg:sticky lg:top-24 bg-[#111111] border border-luxury-gold/35 rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-luxury-border/60 pb-3.5">
              <div>
                <span className="text-[10px] uppercase tracking-[0.2em] text-luxury-gold font-semibold block">
                  Your Selection
                </span>
                <h3 className="font-serif text-xl text-white font-normal">
                  {selectedItems.length} / {targetSize} Perfumes Chosen
                </h3>
              </div>
              {selectedItems.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedIds([])}
                  className="text-[11px] text-zinc-400 hover:text-white underline"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Selected Slot Cards */}
            <div className="space-y-2.5">
              {Array.from({ length: targetSize }).map((_, idx) => {
                const entry = selectedItems[idx];
                if (!entry) {
                  return (
                    <div
                      key={`empty-${idx}`}
                      className="p-3 rounded-xl border border-dashed border-luxury-border/80 bg-[#0b0b0b] text-xs text-zinc-500 flex items-center justify-between"
                    >
                      <span>Fragrance Slot {idx + 1}</span>
                      <span className="text-[10px] uppercase tracking-wider">Select from list</span>
                    </div>
                  );
                }

                const media = resolveProductMedia(entry.product);
                return (
                  <div
                    key={`slot-${idx}-${entry.product.id}`}
                    className="p-2.5 rounded-xl border border-luxury-gold/35 bg-[#161616] flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={media.webp300}
                        alt={entry.product.title || entry.product.name}
                        className="w-10 h-10 object-contain rounded bg-black flex-shrink-0"
                      />
                      <div className="min-w-0">
                        <span className="text-xs font-serif text-white block leading-snug">
                          {entry.product.title || entry.product.name}
                        </span>
                        <span className="text-[11px] font-mono text-luxury-gold">
                          Rs. {entry.unitPrice.toLocaleString()}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveSlot(idx)}
                      aria-label={`Remove ${entry.product.title}`}
                      className="p-1.5 text-zinc-400 hover:text-red-400 transition-colors flex-shrink-0"
                    >
                      <FiX className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Pricing Breakdown */}
            <div className="pt-4 border-t border-luxury-border/70 space-y-2 text-xs">
              <div className="flex justify-between text-zinc-300">
                <span>Selected Perfumes Subtotal:</span>
                <span className="font-mono text-white">Rs. {pricing.subtotal.toLocaleString()}</span>
              </div>

              <div className="flex justify-between text-emerald-400">
                <span>
                  Bundle Discount{pricing.bundleTier ? ` (${selectedItems.length} Perfumes)` : ''}:
                </span>
                <span className="font-mono font-semibold">
                  {pricing.discountAmount > 0
                    ? `- Rs. ${pricing.discountAmount.toLocaleString()}`
                    : 'Rs. 0'}
                </span>
              </div>

              <div className="flex justify-between items-baseline pt-3 border-t border-luxury-border/70 text-base font-bold">
                <span className="text-white">Bundle Total (PKR):</span>
                <span className="font-mono text-luxury-gold text-lg">
                  Rs. {pricing.discountedSubtotal.toLocaleString()}
                </span>
              </div>

              <p className="text-[11px] text-zinc-400 leading-relaxed pt-1">
                {pricing.discountAmount > 0
                  ? `${pricing.bundleTier} applied. Max 1 bundle discount per order. Original bottle prices remain unchanged.`
                  : 'Select at least 2 perfumes for Rs. 400 off, or 3 perfumes for Rs. 700 off.'}
              </p>
            </div>

            <button
              type="button"
              onClick={handleAddBundleToBag}
              disabled={!canAddToBag}
              className="btn-gold w-full disabled:opacity-45 disabled:cursor-not-allowed"
            >
              {addedFeedback ? (
                <>
                  <FiCheck className="w-4 h-4" />
                  <span>Bundle Added to Bag</span>
                </>
              ) : (
                <>
                  <FiShoppingBag className="w-4 h-4" />
                  <span>
                    {canAddToBag
                      ? `Add Bundle to Bag (Save Rs. ${pricing.discountAmount})`
                      : `Select ${2 - selectedItems.length} More to Unlock Bundle`}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PickYourBundle;
