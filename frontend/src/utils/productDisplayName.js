const IMPRESSION_PREFIX_RE = /^\s*Alma\s+Signature\s+Impression\s*[-–—:]\s*/i;

/**
 * Strips the "Alma Signature Impression -" display prefix from Impression
 * fragrance names while preserving original IDs, slugs, and non-Impression titles.
 */
export function formatProductDisplayName(rawTitle) {
  if (typeof rawTitle !== 'string') return '';
  const cleaned = rawTitle.replace(IMPRESSION_PREFIX_RE, '').trim();
  return cleaned || rawTitle.trim();
}

/**
 * Returns a shallow product copy with shortened display title/name fields.
 */
export function normalizeProductDisplay(product) {
  if (!product || typeof product !== 'object') return product;
  const displayName = formatProductDisplayName(product.title || product.name || '');
  if (!displayName) return product;
  return {
    ...product,
    title: displayName,
    name: displayName
  };
}
