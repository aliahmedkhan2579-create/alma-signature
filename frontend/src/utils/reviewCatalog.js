/**
 * Helpers to match genuine customer reviews cleanly to their perfume products
 * and filter/group reviews by product category or individual fragrance.
 */

export const REVIEW_CATEGORY_FILTERS = [
  { slug: 'all', label: 'All Categories' },
  { slug: 'premium', label: 'Premium Perfumes' },
  { slug: 'classic', label: 'Classic Impressions' },
  { slug: 'impression', label: 'Signature Impressions' },
  { slug: 'men', label: 'Men' },
  { slug: 'female', label: 'Female' },
  { slug: 'unisex', label: 'Unisex' },
  { slug: 'general', label: 'Maison Service' }
];

const SLUG_ALIAS_MAP = {
  'blue-secret': 'blue-secrets-extrait-de-parfum',
  'blue-secrets': 'blue-secrets-extrait-de-parfum'
};

export function normalizeReviewSlug(slug) {
  const clean = String(slug || '').toLowerCase().trim();
  if (!clean) return 'general';
  return SLUG_ALIAS_MAP[clean] || clean;
}

export function reviewMatchesProductSlug(reviewSlug, targetProductSlug) {
  const rSlug = normalizeReviewSlug(reviewSlug);
  const pSlug = normalizeReviewSlug(targetProductSlug);
  if (!rSlug || !pSlug) return false;
  if (rSlug === pSlug) return true;
  if (pSlug.startsWith(`${rSlug}-`) || rSlug.startsWith(`${pSlug}-`)) return true;
  const rShort = rSlug.replace(/-extrait-de-parfum$/, '');
  const pShort = pSlug.replace(/-extrait-de-parfum$/, '');
  return rShort === pShort;
}

export function matchProductForReview(review, products = []) {
  const slug = String(review?.product_slug || '').toLowerCase().trim();
  if (!slug || slug === 'general' || !Array.isArray(products) || products.length === 0) {
    return null;
  }

  return (
    products.find((p) => reviewMatchesProductSlug(slug, p.slug)) ||
    products.find((p) => {
      const titleSlug = String(p.title || p.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
      return titleSlug === slug || titleSlug.includes(slug);
    }) ||
    null
  );
}

export function getReviewCategoryTokens(review, products = []) {
  const matched = matchProductForReview(review, products);
  if (!matched) {
    return String(review?.product_slug || '').toLowerCase().trim() === 'general'
      ? ['general']
      : [];
  }
  const tokens = [
    ...(matched.category_slugs || []),
    ...(matched.categories || [])
  ].map((c) => String(c).toLowerCase().trim());
  if (tokens.includes('women')) tokens.push('female');
  if (tokens.includes('impressions')) tokens.push('impression');
  return Array.from(new Set(tokens));
}

export function reviewMatchesCategory(review, categorySlug, products = []) {
  if (!categorySlug || categorySlug === 'all') return true;
  const target = String(categorySlug).toLowerCase().trim();
  const tokens = getReviewCategoryTokens(review, products);
  return tokens.includes(target);
}

export function groupReviewsByProduct(reviews = [], products = []) {
  const groups = new Map();

  for (const rev of reviews) {
    const matched = matchProductForReview(rev, products);
    const key = matched ? `prod-${matched.id}` : `slug-${normalizeReviewSlug(rev.product_slug)}`;

    if (!groups.has(key)) {
      const rawSlug = String(rev.product_slug || 'general').trim();
      const fallbackLabel = rawSlug === 'general'
        ? 'Maison Alma Signature Service'
        : rawSlug.replace(/-extrait-de-parfum$/i, '').replace(/-/g, ' ');

      groups.set(key, {
        key,
        product: matched,
        title: matched ? (matched.title || matched.name) : fallbackLabel,
        slug: matched ? matched.slug : (rawSlug === 'general' ? null : rawSlug),
        categories: matched ? (matched.categories || []) : (rawSlug === 'general' ? ['Concierge'] : []),
        reviews: []
      });
    }

    groups.get(key).reviews.push(rev);
  }

  return Array.from(groups.values()).map((group) => {
    const count = group.reviews.length;
    const avg = count > 0
      ? (group.reviews.reduce((s, r) => s + Number(r.rating || 5), 0) / count).toFixed(1)
      : '5.0';
    return {
      ...group,
      count,
      avgRating: avg
    };
  });
}
