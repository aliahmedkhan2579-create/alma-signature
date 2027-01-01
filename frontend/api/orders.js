import { calculateBundlePricing, resolveUnitPrice } from '../src/utils/bundlePricing.js';
import { formatProductDisplayName } from '../src/utils/productDisplayName.js';

const DEFAULT_SUPABASE_URL = 'https://tppchkokrxwydxgpsxqd.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRwcGNoa29rcnh3eWR4Z3BzeHFkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU5NzIzODAsImV4cCI6MjExMTU0ODM4MH0.j-ZWWBrV-9aueLx9TyEQuSGF0aii9lMb0TJXj_xannk';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ success: false, message: 'Method not allowed.' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const customer = body.customer || body.orderData || body;
    const rawItems = Array.isArray(body.items) ? body.items : [];

    const customerName = String(customer.customer_name || '').trim();
    const customerPhone = String(customer.customer_phone || '').trim();
    const shippingAddress = String(customer.shipping_address || '').trim();
    const city = String(customer.city || customer.shipping_city || '').trim();

    if (!customerName || !customerPhone || !shippingAddress || !city) {
      return res.status(400).json({
        success: false,
        message: 'Customer name, phone, city, and shipping address are required.'
      });
    }

    if (rawItems.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Your order must include at least one perfume.'
      });
    }

    // Aggregate quantities per product ID/slug to validate cleanly against catalog
    const requestedItems = rawItems
      .map((item) => ({
        id: item?.id ?? item?.product_id ?? null,
        slug: item?.slug ? String(item.slug).trim().toLowerCase() : null,
        quantity: Math.max(0, Math.floor(Number(item?.quantity || 0)))
      }))
      .filter((item) => item.quantity > 0 && (item.id !== null || item.slug));

    if (requestedItems.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid product quantities provided.'
      });
    }

    const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || DEFAULT_SUPABASE_URL;
    const supabaseKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.VITE_SUPABASE_ANON_KEY ||
      DEFAULT_SUPABASE_ANON_KEY;

    // Fetch authoritative live products from Supabase (ignores any client-submitted prices or discounts)
    const prodRes = await fetch(`${supabaseUrl}/rest/v1/products?select=*`, {
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`
      }
    });

    if (!prodRes.ok) {
      return res.status(502).json({
        success: false,
        message: 'Unable to verify product catalog pricing on server.'
      });
    }

    const catalogProducts = await prodRes.json();
    if (!Array.isArray(catalogProducts) || catalogProducts.length === 0) {
      return res.status(502).json({
        success: false,
        message: 'Catalog pricing data is temporarily unavailable.'
      });
    }

    const byId = new Map(catalogProducts.map((p) => [String(p.id), p]));
    const bySlug = new Map(catalogProducts.map((p) => [String(p.slug || '').toLowerCase(), p]));

    // Deduplicate identical products if caller passed duplicate rows to prevent duplicate manipulation
    const mergedByProductId = new Map();
    for (const reqItem of requestedItems) {
      const dbProd =
        (reqItem.id !== null ? byId.get(String(reqItem.id)) : null) ||
        (reqItem.slug ? bySlug.get(reqItem.slug) : null);

      if (!dbProd) {
        return res.status(400).json({
          success: false,
          message: `Requested product (${reqItem.slug || reqItem.id}) is no longer available.`
        });
      }

      if (String(dbProd.stock_status || '').toLowerCase() === 'outofstock') {
        return res.status(400).json({
          success: false,
          message: `'${dbProd.title || dbProd.name}' is currently out of stock.`
        });
      }

      const key = String(dbProd.id);
      if (mergedByProductId.has(key)) {
        mergedByProductId.get(key).quantity += reqItem.quantity;
      } else {
        const unitPrice = resolveUnitPrice(dbProd);
        mergedByProductId.set(key, {
          ...dbProd,
          unitPrice,
          quantity: reqItem.quantity
        });
      }
    }

    const verifiedList = Array.from(mergedByProductId.values());
    const normalizedItems = verifiedList.map((entry) => ({
      product_id: entry.id,
      product_name: formatProductDisplayName(entry.title || entry.name),
      slug: entry.slug,
      sku: entry.sku || (entry.slug ? String(entry.slug).toUpperCase() : 'ALMA-50ML'),
      concentration: entry.concentration || 'Extrait de Parfum',
      volume: entry.volume || '50ml / 1.7 fl oz',
      quantity: entry.quantity,
      price: entry.unitPrice,
      total: entry.unitPrice * entry.quantity
    }));

    // Strictly server-calculated bundle discount, subtotal, delivery fee, and payable total
    const pricing = calculateBundlePricing(
      verifiedList.map((v) => ({ ...v, price: v.unitPrice, quantity: v.quantity })),
      city
    );

    const paymentMethod = customer.payment_method === 'bank_transfer' ? 'bank_transfer' : 'cod';
    const paymentStatus = paymentMethod === 'cod' ? 'pending' : 'awaiting_transfer';
    const orderNumber = `ALMA-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    const userNotes = customer.notes ? String(customer.notes).trim() : '';
    const bundleNote = pricing.discountAmount > 0
      ? `Bundle Applied: ${pricing.bundleTier} (-Rs. ${pricing.discountAmount.toLocaleString()})`
      : '';
    const combinedNotes = [userNotes, bundleNote].filter(Boolean).join(' | ') || null;

    const supabasePayload = {
      order_number: orderNumber,
      customer_name: customerName,
      customer_email: customer.customer_email ? String(customer.customer_email).trim() : null,
      customer_phone: customerPhone,
      shipping_address: shippingAddress,
      shipping_city: city,
      city,
      shipping_postcode: customer.shipping_postcode ? String(customer.shipping_postcode).trim() : null,
      subtotal: pricing.subtotal,
      shipping_amount: pricing.deliveryFee,
      delivery_fee: pricing.deliveryFee,
      total_amount: pricing.grandTotal,
      payment_method: paymentMethod,
      bank_payment_reference: customer.bank_payment_reference ? String(customer.bank_payment_reference).trim() : null,
      payment_status: paymentStatus,
      status: 'pending',
      order_status: 'pending',
      notes: combinedNotes,
      items: normalizedItems
    };

    const insertRes = await fetch(`${supabaseUrl}/rest/v1/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        Prefer: 'return=representation'
      },
      body: JSON.stringify([supabasePayload])
    });

    if (!insertRes.ok) {
      const errText = await insertRes.text();
      console.error('Supabase order insert failed:', insertRes.status, errText);
      return res.status(502).json({
        success: false,
        message: 'Unable to save verified order in database.'
      });
    }

    const insertedRows = await insertRes.json();
    const createdOrder = Array.isArray(insertedRows) ? insertedRows[0] : insertedRows;

    return res.status(201).json({
      success: true,
      message: 'Order verified and placed successfully.',
      data: {
        ...createdOrder,
        discount_amount: pricing.discountAmount,
        discounted_subtotal: pricing.discountedSubtotal,
        bundle_tier: pricing.bundleTier
      }
    });
  } catch (err) {
    console.error('Order API error:', err);
    return res.status(500).json({
      success: false,
      message: 'Server error while processing checkout order.'
    });
  }
}
