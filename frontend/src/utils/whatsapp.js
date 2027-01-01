export const WHATSAPP_NUMBER = '923363468045';
export const WHATSAPP_DISPLAY_PHONE = '0336 3468045';
import { formatProductDisplayName } from './productDisplayName';

/**
 * Builds a pre-filled WhatsApp URL (wa.me) that automatically transfers
 * the customer's cart items, currently viewed perfume, checkout details,
 * logged-in profile, and current page context.
 */
export function buildWhatsAppUrl({
  cart = [],
  subtotal = 0,
  discountAmount = 0,
  bundleTier = '',
  deliveryFee = 0,
  grandTotal = 0,
  selectedCity = 'Karachi',
  user = null,
  activeProductInfo = null,
  checkoutInfo = null,
  currentUrl = ''
} = {}) {
  const lines = [];
  lines.push('*ALMA SIGNATURE — CLIENT ORDER & INQUIRY*');
  lines.push('━━━━━━━━━━━━━━━━━━━━');

  // 1. Cart Items (highest priority if cart has items)
  if (Array.isArray(cart) && cart.length > 0) {
    lines.push('*Selected Fragrances (Shopping Bag):*');
    cart.forEach((item, idx) => {
      const unitPrice = Number(item.price || 0);
      const qty = Number(item.quantity || 1);
      const lineTotal = unitPrice * qty;
      const spec = [item.volume || '50ml', item.concentration || 'Extrait de Parfum']
        .filter(Boolean)
        .join(' · ');
      lines.push(
        `${idx + 1}. *${formatProductDisplayName(item.title || item.name)}* (${spec})\n   Qty: ${qty} × Rs. ${unitPrice.toLocaleString()} = *Rs. ${lineTotal.toLocaleString()}*`
      );
    });
    lines.push('');
    lines.push(`Subtotal: Rs. ${Number(subtotal).toLocaleString()}`);
    if (Number(discountAmount) > 0) {
      lines.push(`${bundleTier || 'Bundle Discount'}: - Rs. ${Number(discountAmount).toLocaleString()}`);
    }
    const cityLabel = checkoutInfo?.city || selectedCity || 'Karachi';
    const isKarachiCity = cityLabel.trim().toLowerCase() === 'karachi';
    const resolvedDelivery = isKarachiCity ? 'FREE (Karachi Express)' : `Rs. ${Number(deliveryFee || 250).toLocaleString()}`;
    lines.push(`Delivery (${cityLabel}): ${resolvedDelivery}`);
    const computedTotal = Math.max(0, Number(subtotal) - Number(discountAmount || 0)) + (isKarachiCity ? 0 : Number(deliveryFee || 250));
    lines.push(`*Grand Total: Rs. ${(grandTotal || computedTotal).toLocaleString()}*`);
    lines.push('');
  } else if (activeProductInfo?.product) {
    // 2. Currently viewed perfume on Product Detail page
    const p = activeProductInfo.product;
    const qty = Number(activeProductInfo.quantity || 1);
    const activePrice = Number(
      p.sale_price !== null && p.sale_price !== undefined && Number(p.sale_price) < Number(p.regular_price || p.price || 0)
        ? p.sale_price
        : p.price || p.regular_price || 0
    );
    const estTotal = activePrice * qty;
    const isKarachiCity = (selectedCity || 'Karachi').trim().toLowerCase() === 'karachi';

    lines.push('*Perfume Inquiry / Order Request:*');
    lines.push(`• Fragrance: *${formatProductDisplayName(p.title || p.name)}*`);
    lines.push(`• Concentration: ${p.concentration || 'Extrait de Parfum'} (${p.volume || '50ml'})`);
    lines.push(`• Unit Price: Rs. ${activePrice.toLocaleString()}`);
    lines.push(`• Quantity: ${qty}`);
    lines.push(`• Subtotal: *Rs. ${estTotal.toLocaleString()}*`);
    lines.push(`• Delivery (${selectedCity}): ${isKarachiCity ? 'FREE in Karachi' : 'Flat Rs. 250 Nationwide'}`);
    lines.push('');
  } else {
    // 3. General boutique concierge inquiry
    lines.push('Assalam-o-Alaikum Alma Signature Concierge,');
    lines.push('I would like to place an order / inquire about your Extrait de Parfum collection.');
    lines.push('');
  }

  // 4. Customer & Delivery Details (Checkout draft takes precedence over Auth profile)
  const customerName = checkoutInfo?.customer_name?.trim() || user?.name?.trim() || '';
  const customerPhone = checkoutInfo?.customer_phone?.trim() || user?.phone?.trim() || '';
  const customerEmail = checkoutInfo?.customer_email?.trim() || user?.email?.trim() || '';
  const customerCity = checkoutInfo?.city?.trim() || user?.city?.trim() || selectedCity || '';
  const shippingAddress = checkoutInfo?.shipping_address?.trim() || user?.address?.trim() || '';
  const paymentMethod = checkoutInfo?.payment_method
    ? checkoutInfo.payment_method === 'bank_transfer'
      ? 'Direct Bank Transfer'
      : 'Cash on Delivery (COD)'
    : '';
  const notes = checkoutInfo?.notes?.trim() || '';

  const hasCustomerInfo =
    customerName || customerPhone || customerEmail || shippingAddress || paymentMethod || notes;

  if (hasCustomerInfo) {
    lines.push('*Customer & Delivery Details:*');
    if (customerName) lines.push(`• Name: ${customerName}`);
    if (customerPhone) lines.push(`• Phone: ${customerPhone}`);
    if (customerEmail) lines.push(`• Email: ${customerEmail}`);
    if (customerCity) lines.push(`• City: ${customerCity}`);
    if (shippingAddress) lines.push(`• Address: ${shippingAddress}`);
    if (paymentMethod) lines.push(`• Payment Method: ${paymentMethod}`);
    if (notes) lines.push(`• Notes: ${notes}`);
    lines.push('');
  } else {
    lines.push('*Customer Details (Please fill if needed):*');
    lines.push(`• Selected City: ${selectedCity || 'Karachi'}`);
    lines.push('• Name:');
    lines.push('• Phone:');
    lines.push('• Delivery Address:');
    lines.push('');
  }

  if (currentUrl) {
    lines.push(`Source Page: ${currentUrl}`);
  }

  const encodedText = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedText}`;
}
