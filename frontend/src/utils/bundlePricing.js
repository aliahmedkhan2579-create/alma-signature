/**
 * Shared Bundle Offer & Order Pricing Engine for Alma Signature.
 *
 * Rules:
 * - Eligible catalog: All 36 active perfumes (Extrait & Impression).
 * - Any combination allowed, including multiple bottles of the same fragrance.
 * - Single bundle discount cap per order (prevents stacking & duplicate discounts):
 *   * 2 eligible bottles  -> Rs. 400 discount
 *   * 3+ eligible bottles -> Rs. 700 discount
 * - Delivery fee: Free in Karachi, flat Rs. 250 for all other Pakistani cities.
 */

export const BUNDLE_TIERS = [
  {
    id: 'bundle-2',
    minQuantity: 2,
    discount: 400,
    label: '2-Perfume Bundle',
    shortLabel: '2 Perfumes · Rs. 400 Off'
  },
  {
    id: 'bundle-3',
    minQuantity: 3,
    discount: 700,
    label: '3-Perfume Bundle',
    shortLabel: '3 Perfumes · Rs. 700 Off'
  }
];

export const DELIVERY_FEE_KARACHI = 0;
export const DELIVERY_FEE_NATIONWIDE = 250;

export function resolveUnitPrice(product) {
  if (!product) return 0;
  const regular = Number(product.regular_price ?? product.price ?? 0);
  const sale = product.sale_price !== null && product.sale_price !== undefined ? Number(product.sale_price) : null;
  if (sale !== null && !Number.isNaN(sale) && sale > 0 && sale < regular) {
    return sale;
  }
  const effective = Number(product.price ?? regular);
  return Number.isFinite(effective) && effective > 0 ? effective : 0;
}

export function isProductBundleEligible(product) {
  if (!product) return false;
  if (product.bundle_eligible === false) return false;
  return true;
}

export function calculateBundlePricing(items = [], selectedCity = 'Karachi') {
  const safeItems = Array.isArray(items) ? items : [];
  let subtotal = 0;
  let eligibleQuantity = 0;
  let totalQuantity = 0;

  for (const item of safeItems) {
    const qty = Math.max(0, Math.floor(Number(item?.quantity || 0)));
    if (qty <= 0) continue;
    const unitPrice = resolveUnitPrice(item);
    subtotal += unitPrice * qty;
    totalQuantity += qty;
    if (isProductBundleEligible(item)) {
      eligibleQuantity += qty;
    }
  }

  let rawDiscount = 0;
  let bundleTier = null;
  let nextTierHint = null;

  if (eligibleQuantity >= 3) {
    rawDiscount = 700;
    bundleTier = '3-Perfume Bundle (Rs. 700 Off)';
  } else if (eligibleQuantity === 2) {
    rawDiscount = 400;
    bundleTier = '2-Perfume Bundle (Rs. 400 Off)';
    nextTierHint = 'Add 1 more perfume to unlock Rs. 700 bundle savings (+Rs. 300 extra off).';
  } else if (eligibleQuantity === 1) {
    nextTierHint = 'Add 1 more perfume for Rs. 400 bundle discount, or 2 more for Rs. 700 off.';
  }

  // Clamp discount safely so total can never go negative
  const discountAmount = Math.max(0, Math.min(rawDiscount, subtotal));
  const discountedSubtotal = Math.max(0, subtotal - discountAmount);

  const normalizedCity = String(selectedCity || 'Karachi').trim().toLowerCase();
  const isKarachi = normalizedCity === 'karachi';
  const deliveryFee = totalQuantity === 0 ? 0 : (isKarachi ? DELIVERY_FEE_KARACHI : DELIVERY_FEE_NATIONWIDE);
  const grandTotal = discountedSubtotal + deliveryFee;

  return {
    subtotal,
    discountAmount,
    discountedSubtotal,
    deliveryFee,
    grandTotal,
    totalQuantity,
    eligibleQuantity,
    bundleTier,
    nextTierHint,
    isKarachi
  };
}
