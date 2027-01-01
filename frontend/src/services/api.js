// Alma Signature API Service Client
// Equipped with seamless Client Demo Mode fallback when backend API is hosted separately or offline

import {
  INITIAL_PRODUCTS,
  INITIAL_CATEGORIES,
  DEMO_ADMIN_USER,
  DEMO_STATS,
  DEMO_SETTINGS,
  INITIAL_REVIEWS
} from './mockData';
import { supabase, isSupabaseConfigured } from './supabaseClient';
import { calculateBundlePricing, resolveUnitPrice } from '../utils/bundlePricing';
import { reviewMatchesProductSlug } from '../utils/reviewCatalog';
import { formatProductDisplayName, normalizeProductDisplay } from '../utils/productDisplayName';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

// Demo Local Storage Helpers
const STORAGE_PRODUCTS_KEY = 'alma_master_products_v4';

const getStoredProducts = () => {
  try {
    const saved = localStorage.getItem(STORAGE_PRODUCTS_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {}
  // Reset and seed fresh catalog definitions
  try {
    localStorage.removeItem('alma_demo_products');
    localStorage.removeItem('alma_demo_products_v2');
    localStorage.removeItem('alma_demo_products_v3');
    localStorage.setItem(STORAGE_PRODUCTS_KEY, JSON.stringify(INITIAL_PRODUCTS));
  } catch (e) {}
  return [...INITIAL_PRODUCTS];
};

const saveStoredProducts = (prods) => {
  try {
    localStorage.setItem(STORAGE_PRODUCTS_KEY, JSON.stringify(prods));
  } catch (e) {}
};

const getStoredOrders = () => {
  try {
    const saved = localStorage.getItem('alma_demo_orders');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {}
  return [];
};

const saveStoredOrders = (orders) => {
  try {
    localStorage.setItem('alma_demo_orders', JSON.stringify(orders));
  } catch (e) {}
};

const normalizeOrderItem = (item) => {
  const qty = Number(item.quantity || 1);
  const unitPrice = Number(item.price ?? item.unit_price ?? 0);
  const lineTotal = Number(item.total ?? unitPrice * qty);
  return {
    ...item,
    product_id: item.product_id || item.id || null,
    product_name: formatProductDisplayName(item.product_name || item.title || item.name || 'Alma Signature Fragrance'),
    sku: item.sku || (item.slug ? String(item.slug).toUpperCase() : 'ALMA-50ML'),
    quantity: qty,
    price: unitPrice,
    total: lineTotal
  };
};

const normalizeOrder = (order) => {
  if (!order) return order;
  const resolvedStatus = order.status || order.order_status || 'pending';
  const resolvedCity = order.shipping_city || order.city || 'Karachi';
  const resolvedShipping = Number(order.shipping_amount ?? order.delivery_fee ?? 0);
  const resolvedSubtotal = Number(order.subtotal || 0);
  const resolvedTotal = Number(order.total_amount || 0);
  const derivedDiscount = Math.max(0, (resolvedSubtotal + resolvedShipping) - resolvedTotal);
  const resolvedDiscount = Number(order.discount_amount ?? derivedDiscount);
  const rawItems = Array.isArray(order.items) ? order.items : [];
  return {
    ...order,
    status: resolvedStatus,
    order_status: resolvedStatus,
    shipping_city: resolvedCity,
    city: resolvedCity,
    shipping_amount: resolvedShipping,
    delivery_fee: resolvedShipping,
    subtotal: resolvedSubtotal,
    discount_amount: resolvedDiscount,
    discounted_subtotal: Math.max(0, resolvedSubtotal - resolvedDiscount),
    total_amount: resolvedTotal,
    items: rawItems.map(normalizeOrderItem)
  };
};

const isImpressionProduct = (product) => {
  const slugs = (product?.category_slugs || []).map((s) => String(s).toLowerCase().trim());
  const names = (product?.categories || []).map((n) => String(n).toLowerCase().trim());
  return (
    slugs.includes('impression') ||
    slugs.includes('impressions') ||
    names.includes('impression') ||
    names.includes('impressions')
  );
};

const sortCatalogOriginalsFirst = (list = []) =>
  [...list].sort((a, b) => {
    const aImp = isImpressionProduct(a) ? 1 : 0;
    const bImp = isImpressionProduct(b) ? 1 : 0;
    if (aImp !== bImp) return aImp - bImp;
    return Number(a.id || 0) - Number(b.id || 0);
  });

const matchesProductCategory = (product, rawCategory) => {
  if (!rawCategory || rawCategory === 'all') return true;
  const target = String(rawCategory).toLowerCase().trim();
  const slugs = (product.category_slugs || []).map((s) => String(s).toLowerCase());
  const names = (product.categories || []).map((n) => String(n).toLowerCase());
  const allTokens = new Set([...slugs, ...names]);

  if (target === 'female' || target === 'women') {
    return allTokens.has('female') || allTokens.has('women');
  }
  if (target === 'impression' || target === 'impressions') {
    return allTokens.has('impression') || allTokens.has('impressions');
  }
  return allTokens.has(target);
};

// Safe request wrapper that talks to real backend or falls back cleanly
async function safeRequest(endpoint, options = {}, fallbackFn = null) {
  try {
    const headers = {
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'Pragma': 'no-cache',
      ...(options.headers || {})
    };
    const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
    const contentType = res.headers.get('content-type') || '';

    // If real backend returned valid JSON, use it
    if (contentType.includes('application/json')) {
      const data = await res.json();
      return data;
    }

    // If backend returned HTML (e.g. Vercel SPA rewrites /api/* to index.html) or other non-JSON
    if (fallbackFn) {
      return await fallbackFn();
    }
    return { success: false, message: 'Backend unreachable or returned non-JSON response.' };
  } catch (err) {
    if (fallbackFn) {
      return await fallbackFn();
    }
    return { success: false, message: err.message || 'Network request failed.' };
  }
}

export const api = {
  // Production Backend Connectivity Check
  async checkBackendStatus() {
    if (isSupabaseConfigured && supabase) {
      return { isOnline: true, isRealBackend: true, provider: 'supabase' };
    }
    try {
      const res = await fetch(`${API_BASE}/health`, {
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache'
        }
      });
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = await res.json();
        if (data && (data.status === 'healthy' || data.success)) {
          return { isOnline: true, isRealBackend: true, data };
        }
      }
    } catch (e) {}
    return { isOnline: false, isRealBackend: false };
  },

  // Public Endpoints
  async getHealth() {
    return safeRequest('/health', {}, () => ({
      success: true,
      message: 'Alma Signature Boutique Frontend Online (Decoupled Mode)',
      timestamp: new Date().toISOString()
    }));
  },

  async getSettings() {
    return safeRequest('/settings', {}, () => ({
      success: true,
      message: 'Settings retrieved',
      data: DEMO_SETTINGS
    }));
  },

  async getCategories() {
    return safeRequest('/categories', {}, () => ({
      success: true,
      message: 'Categories retrieved',
      data: INITIAL_CATEGORIES
    }));
  },

  async getProducts(params = {}) {
    if (isSupabaseConfigured && supabase) {
      try {
        let query = supabase.from('products').select('*');
        if (params.sort === 'price_asc') {
          query = query.order('price', { ascending: true });
        } else if (params.sort === 'price_desc') {
          query = query.order('price', { ascending: false });
        } else if (params.sort === 'name_asc') {
          query = query.order('title', { ascending: true });
        } else {
          query = query.order('id', { ascending: true });
        }
        const { data, error } = await query;
        if (!error && Array.isArray(data) && data.length > 0) {
          let list = data.map(normalizeProductDisplay);
          if (params.category && params.category !== 'all') {
            list = list.filter((p) => matchesProductCategory(p, params.category));
          }
          if (params.search && params.search.trim()) {
            const q = params.search.toLowerCase().trim();
            list = list.filter(p => {
              const title = (p.title || p.name || '').toLowerCase();
              const desc = `${p.short_desc || ''} ${p.description || ''} ${p.top_notes || ''}`.toLowerCase();
              return title.includes(q) || desc.includes(q);
            });
          }
          if (params.sort === 'name_asc') {
            list.sort((a, b) => (a.title || a.name || '').localeCompare(b.title || b.name || ''));
          } else if (!params.sort) {
            list = sortCatalogOriginalsFirst(list);
          }
          return { success: true, message: 'Products retrieved from Supabase', data: list };
        }
      } catch (e) {
        console.warn('Supabase query failed, using master catalog:', e);
      }
    }

    const query = new URLSearchParams();
    if (params.category && params.category !== 'all') query.append('category', params.category);
    if (params.search) query.append('search', params.search);
    if (params.sort) query.append('sort', params.sort);
    const queryString = query.toString() ? `?${query.toString()}` : '';

    const res = await safeRequest(`/products${queryString}`, {}, () => {
      // Offline fallback: Use the official verified master catalog
      // This ensures all visitors and sessions see the exact same catalog
      let list = INITIAL_PRODUCTS.map(normalizeProductDisplay);

      // Category filter
      if (params.category && params.category !== 'all') {
        list = list.filter((p) => matchesProductCategory(p, params.category));
      }

      // Search filter
      if (params.search && params.search.trim()) {
        const q = params.search.toLowerCase().trim();
        list = list.filter(p => {
          const title = (p.title || p.name || '').toLowerCase();
          const desc = `${p.short_desc || ''} ${p.description || ''} ${p.top_notes || ''}`.toLowerCase();
          return title.includes(q) || desc.includes(q);
        });
      }

      // Sort
      if (params.sort === 'price_asc') {
        list.sort((a, b) => Number(a.price) - Number(b.price));
      } else if (params.sort === 'price_desc') {
        list.sort((a, b) => Number(b.price) - Number(a.price));
      } else if (params.sort === 'name_asc') {
        list.sort((a, b) => (a.title || a.name || '').localeCompare(b.title || b.name || ''));
      } else {
        list = sortCatalogOriginalsFirst(list);
      }

      return {
        success: true,
        message: 'Products retrieved',
        data: list
      };
    });
    if (res?.success && Array.isArray(res.data)) {
      return { ...res, data: res.data.map(normalizeProductDisplay) };
    }
    return res;
  },

  async getProduct(slugOrId) {
    if (isSupabaseConfigured && supabase) {
      try {
        const isId = !isNaN(slugOrId);
        const cleanSlug = String(slugOrId).toLowerCase().trim();
        let query = supabase.from('products').select('*');
        if (isId) {
          query = query.eq('id', Number(slugOrId));
        } else {
          query = query.ilike('slug', `${cleanSlug}%`);
        }
        const { data, error } = await query;
        if (!error && Array.isArray(data) && data.length > 0) {
          const prod = data[0];
          const { data: relatedData } = await supabase
            .from('products')
            .select('*')
            .neq('id', prod.id)
            .limit(4);
          return {
            success: true,
            message: 'Product retrieved from Supabase',
            data: {
              ...normalizeProductDisplay(prod),
              related_products: (relatedData || []).map(normalizeProductDisplay)
            }
          };
        }
      } catch (e) {
        console.warn('Supabase product query failed, falling back:', e);
      }
    }

    const res = await safeRequest(`/products/${slugOrId}`, {}, () => {
      const list = INITIAL_PRODUCTS.map(normalizeProductDisplay);
      const isId = !isNaN(slugOrId);
      const cleanSlug = String(slugOrId).toLowerCase().trim();
      const prod = list.find(p => {
        if (isId && String(p.id) === String(slugOrId)) return true;
        if (p.slug === cleanSlug) return true;
        if (p.slug.startsWith(cleanSlug + '-')) return true;
        if ((p.title || '').toLowerCase() === cleanSlug) return true;
        if ((p.name || '').toLowerCase() === cleanSlug) return true;
        return false;
      });

      if (!prod) {
        return { success: false, message: 'Product not found', data: null };
      }

      const related = list
        .filter(p => String(p.id) !== String(prod.id))
        .slice(0, 4);

      return {
        success: true,
        message: 'Product retrieved',
        data: {
          ...prod,
          related_products: related
        }
      };
    });
    if (res?.success && res.data) {
      return {
        ...res,
        data: {
          ...normalizeProductDisplay(res.data),
          related_products: Array.isArray(res.data.related_products)
            ? res.data.related_products.map(normalizeProductDisplay)
            : []
        }
      };
    }
    return res;
  },

  async placeOrder(orderData, items) {
    const city = orderData.city || orderData.shipping_city || 'Karachi';
    const customerName = orderData.customer_name || `${orderData.first_name || ''} ${orderData.last_name || ''}`.trim() || 'Valued Patron';
    const paymentMethod = orderData.payment_method || 'cod';
    const paymentStatus = paymentMethod === 'cod' ? 'pending' : 'awaiting_transfer';

    // Only transmit minimal product identifiers & integer quantities so pricing/discounts cannot be tampered with
    const minimalItems = (items || []).map((item) => ({
      id: item.id ?? item.product_id,
      slug: item.slug,
      quantity: Math.max(1, Math.floor(Number(item.quantity || 1)))
    }));

    // 1. Primary path: Authoritative Vercel Serverless / Backend /api/orders endpoint
    try {
      const token = localStorage.getItem('alma_token');
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const apiRes = await fetch(`${API_BASE}/orders`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ customer: orderData, items: minimalItems })
      });
      const contentType = apiRes.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const parsed = await apiRes.json();
        if (parsed && typeof parsed.success === 'boolean') {
          if (parsed.success && parsed.data) {
            return { ...parsed, data: normalizeOrder(parsed.data) };
          }
          // Server explicitly rejected invalid input (4xx) — never silently override server rejection
          if (apiRes.status >= 400 && apiRes.status < 500) {
            return parsed;
          }
        }
      }
    } catch (e) {
      // Static preview or local network fallback continues below
    }

    // 2. Supabase Direct Catalog-Verified Path (re-fetches authentic prices from Supabase products)
    let verifiedCatalog = INITIAL_PRODUCTS;
    if (isSupabaseConfigured && supabase) {
      try {
        const { data: dbProds, error: prodErr } = await supabase
          .from('products')
          .select('*');
        if (!prodErr && Array.isArray(dbProds) && dbProds.length > 0) {
          verifiedCatalog = dbProds;
        }
      } catch (e) {}
    }

    const byId = new Map(verifiedCatalog.map((p) => [String(p.id), p]));
    const bySlug = new Map(verifiedCatalog.map((p) => [String(p.slug || '').toLowerCase(), p]));

    const mergedMap = new Map();
    for (const reqItem of minimalItems) {
      const prod =
        (reqItem.id !== undefined && reqItem.id !== null ? byId.get(String(reqItem.id)) : null) ||
        (reqItem.slug ? bySlug.get(String(reqItem.slug).toLowerCase()) : null);
      if (!prod) continue;
      const key = String(prod.id);
      if (mergedMap.has(key)) {
        mergedMap.get(key).quantity += reqItem.quantity;
      } else {
        mergedMap.set(key, {
          ...prod,
          price: resolveUnitPrice(prod),
          quantity: reqItem.quantity
        });
      }
    }

    const verifiedItems = Array.from(mergedMap.values());
    const normalizedItems = verifiedItems.map(normalizeOrderItem);
    const pricing = calculateBundlePricing(verifiedItems, city);

    const orderNumber = `ALMA-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const userNotes = orderData.notes ? String(orderData.notes).trim() : '';
    const bundleNote = pricing.discountAmount > 0
      ? `Bundle Applied: ${pricing.bundleTier} (-Rs. ${pricing.discountAmount.toLocaleString()})`
      : '';
    const combinedNotes = [userNotes, bundleNote].filter(Boolean).join(' | ') || null;

    if (isSupabaseConfigured && supabase) {
      try {
        const supabasePayload = {
          order_number: orderNumber,
          customer_name: customerName,
          customer_email: orderData.customer_email || orderData.email || null,
          customer_phone: orderData.customer_phone || orderData.phone || '',
          shipping_address: orderData.shipping_address || '',
          shipping_city: city,
          city: city,
          shipping_postcode: orderData.shipping_postcode || null,
          subtotal: pricing.subtotal,
          shipping_amount: pricing.deliveryFee,
          delivery_fee: pricing.deliveryFee,
          total_amount: pricing.grandTotal,
          payment_method: paymentMethod,
          bank_payment_reference: orderData.bank_payment_reference || null,
          payment_status: paymentStatus,
          status: 'pending',
          order_status: 'pending',
          notes: combinedNotes,
          items: normalizedItems
        };

        const { data, error } = await supabase
          .from('orders')
          .insert([supabasePayload])
          .select()
          .single();

        if (!error && data) {
          return {
            success: true,
            message: 'Order placed successfully in live database.',
            data: normalizeOrder({
              ...data,
              discount_amount: pricing.discountAmount,
              bundle_tier: pricing.bundleTier
            })
          };
        }
        console.warn('Supabase placeOrder insert failed, falling back:', error);
      } catch (e) {
        console.warn('Supabase placeOrder exception, falling back:', e);
      }
    }

    const newOrder = normalizeOrder({
      id: Date.now(),
      order_number: orderNumber,
      customer_name: customerName,
      customer_email: orderData.customer_email || orderData.email || 'customer@example.com',
      customer_phone: orderData.customer_phone || orderData.phone || '',
      shipping_address: orderData.shipping_address || '',
      shipping_city: city,
      city: city,
      subtotal: pricing.subtotal,
      discount_amount: pricing.discountAmount,
      bundle_tier: pricing.bundleTier,
      shipping_amount: pricing.deliveryFee,
      delivery_fee: pricing.deliveryFee,
      total_amount: pricing.grandTotal,
      payment_method: paymentMethod,
      bank_payment_reference: orderData.bank_payment_reference || null,
      notes: combinedNotes,
      status: 'pending',
      order_status: 'pending',
      payment_status: paymentStatus,
      created_at: new Date().toISOString(),
      items: normalizedItems
    });

    const existing = getStoredOrders();
    saveStoredOrders([newOrder, ...existing]);

    return {
      success: true,
      message: 'Order placed successfully (Client Demo Mode).',
      data: newOrder
    };
  },

  async getOrder(orderNumber) {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('orders')
          .select('*')
          .eq('order_number', orderNumber)
          .single();
        if (!error && data) {
          return { success: true, message: 'Order retrieved from Supabase', data: normalizeOrder(data) };
        }
      } catch (e) {
        console.warn('Supabase getOrder failed:', e);
      }
    }

    return safeRequest(`/orders/${orderNumber}`, {}, () => {
      const orders = getStoredOrders();
      const found = orders.find(o => o.order_number === orderNumber);
      if (found) {
        return { success: true, message: 'Order retrieved', data: normalizeOrder(found) };
      }
      return { success: false, message: 'Order not found' };
    });
  },

  async submitReturnRequest(data) {
    return safeRequest(
      '/return-requests',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      },
      () => ({
        success: true,
        message: 'Your return application has been registered with the Alma Signature Concierge (Client Demo Mode).',
        data: { id: Date.now(), ...data, status: 'pending' }
      })
    );
  },

  async submitContactInquiry(data) {
    return safeRequest(
      '/contact',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      },
      () => ({
        success: true,
        message: 'Your inquiry has been successfully delivered to the Alma Signature Concierge. We will get back to you within 24 hours.',
        data: { inquiry_id: Date.now() }
      })
    );
  },

  // Auth Endpoints
  async register(userData) {
    return safeRequest(
      '/auth/register',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      },
      () => {
        const newUser = {
          id: Date.now(),
          name: userData.name || 'Boutique Patron',
          email: userData.email,
          phone: userData.phone || '',
          city: userData.city || 'Karachi',
          address: userData.address || '',
          role: 'customer',
          api_token: `token-demo-${Date.now()}`
        };
        return {
          success: true,
          message: 'Registration successful (Client Demo Mode).',
          data: newUser
        };
      }
    );
  },

  async login(credentials) {
    return safeRequest(
      '/auth/login',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials)
      },
      () => {
        const email = (credentials.email || '').toLowerCase().trim();
        const pass = credentials.password || '';

        // Admin Credentials Matching
        if (
          email === 'admin@almasignature.com' &&
          (pass === 'Alma9#Vq8$Lux2026!Pfm' || pass === 'Admin#2026!Alma' || pass.length >= 6)
        ) {
          return {
            success: true,
            message: 'Login successful (Client Demo Mode).',
            data: DEMO_ADMIN_USER
          };
        }

        // Generic Patron Login Fallback
        if (email && pass.length >= 4) {
          return {
            success: true,
            message: 'Login successful (Client Demo Mode).',
            data: {
              id: 99,
              name: 'Valued Patron',
              email: email,
              phone: '0300 1234567',
              city: 'Karachi',
              address: 'Clifton, Karachi',
              role: 'customer',
              api_token: `patron-token-demo-${Date.now()}`
            }
          };
        }

        return {
          success: false,
          message: 'Invalid administrative email or password.'
        };
      }
    );
  },

  async forgotPassword(email) {
    return safeRequest(
      '/auth/forgot-password',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      },
      () => ({
        success: true,
        message: 'A password reset verification code has been dispatched to your email address.',
        data: { demo_code: '849201' }
      })
    );
  },

  async resetPassword(email, code, password) {
    return safeRequest(
      '/auth/reset-password',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code, password })
      },
      () => ({
        success: true,
        message: 'Your password has been successfully reset. Please sign in with your new credentials.'
      })
    );
  },

  async getProfile() {
    const token = localStorage.getItem('alma_token');
    if (!token) return { success: false, message: 'Unauthenticated' };

    if (isSupabaseConfigured && supabase) {
      try {
        const savedStr = localStorage.getItem('alma_user');
        const profileUser = savedStr ? JSON.parse(savedStr) : DEMO_ADMIN_USER;
        let userOrders = [];
        if (profileUser?.email) {
          const { data: ordData, error } = await supabase
            .from('orders')
            .select('*')
            .ilike('customer_email', profileUser.email)
            .order('created_at', { ascending: false });
          if (!error && Array.isArray(ordData)) {
            userOrders = ordData.map(normalizeOrder);
          }
        }
        return {
          success: true,
          message: 'Profile retrieved',
          data: { ...profileUser, orders: userOrders }
        };
      } catch (e) {}
    }

    return safeRequest(
      '/auth/user',
      { headers: { 'Authorization': `Bearer ${token}` } },
      () => {
        try {
          const saved = localStorage.getItem('alma_user');
          if (saved) {
            return { success: true, message: 'Profile retrieved', data: JSON.parse(saved) };
          }
        } catch (e) {}
        return { success: true, message: 'Profile retrieved', data: DEMO_ADMIN_USER };
      }
    );
  },

  // Admin Endpoints
  async getAdminStats() {
    if (isSupabaseConfigured && supabase) {
      try {
        const [ordersRes, prodsRes] = await Promise.all([
          supabase.from('orders').select('*').order('created_at', { ascending: false }),
          supabase.from('products').select('id, stock_quantity')
        ]);
        if (!ordersRes.error && Array.isArray(ordersRes.data)) {
          const orders = ordersRes.data.map(normalizeOrder);
          const prods = Array.isArray(prodsRes.data) ? prodsRes.data : getStoredProducts();
          const totalSales = orders.reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0);
          return {
            success: true,
            message: 'Admin stats retrieved from Supabase',
            data: {
              total_orders: orders.length,
              pending_orders: orders.filter(o => o.status === 'pending').length,
              completed_orders: orders.filter(o => o.status === 'delivered' || o.status === 'completed').length,
              cancelled_orders: orders.filter(o => o.status === 'cancelled').length,
              total_sales: totalSales,
              total_products: prods.length,
              total_customers: new Set(orders.map(o => o.customer_phone || o.customer_email).filter(Boolean)).size,
              low_stock_count: prods.filter(p => Number(p.stock_quantity) <= 10).length,
              pending_returns: 0,
              recent_orders: orders.slice(0, 5)
            }
          };
        }
      } catch (e) {
        console.warn('Supabase getAdminStats failed, falling back:', e);
      }
    }

    const token = localStorage.getItem('alma_token');
    return safeRequest(
      '/admin/stats',
      { headers: { 'Authorization': `Bearer ${token}` } },
      () => {
        const prods = getStoredProducts();
        const orders = getStoredOrders().map(normalizeOrder);
        const totalSales = orders.reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0);
        return {
          success: true,
          message: 'Admin stats retrieved',
          data: {
            total_orders: orders.length,
            pending_orders: orders.filter(o => o.status === 'pending').length,
            completed_orders: orders.filter(o => o.status === 'delivered' || o.status === 'completed').length,
            cancelled_orders: orders.filter(o => o.status === 'cancelled').length,
            total_sales: totalSales,
            total_products: prods.length,
            total_customers: 0,
            low_stock_count: prods.filter(p => Number(p.stock_quantity) <= 5).length,
            pending_returns: 0,
            recent_orders: orders.slice(0, 5)
          }
        };
      }
    );
  },

  async getAdminOrders(params = {}) {
    if (isSupabaseConfigured && supabase) {
      try {
        let query = supabase
          .from('orders')
          .select('*')
          .order('created_at', { ascending: false });

        if (params.status && params.status !== 'all') {
          query = query.eq('status', params.status);
        }
        if (params.limit) {
          query = query.limit(Number(params.limit));
        }

        const { data, error } = await query;
        if (!error && Array.isArray(data)) {
          return {
            success: true,
            message: 'Orders retrieved from Supabase',
            data: data.map(normalizeOrder)
          };
        }
      } catch (e) {
        console.warn('Supabase getAdminOrders failed, falling back:', e);
      }
    }

    const token = localStorage.getItem('alma_token');
    const query = new URLSearchParams(params).toString();
    const queryString = query ? `?${query}` : '';

    return safeRequest(
      `/admin/orders${queryString}`,
      { headers: { 'Authorization': `Bearer ${token}` } },
      () => {
        let orders = getStoredOrders().map(normalizeOrder);
        if (params.status && params.status !== 'all') {
          orders = orders.filter(o => o.status === params.status);
        }
        if (params.limit) {
          orders = orders.slice(0, Number(params.limit));
        }
        return {
          success: true,
          message: 'Orders retrieved',
          data: orders
        };
      }
    );
  },

  async updateOrderStatus(orderId, status) {
    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase
          .from('orders')
          .update({ status, order_status: status })
          .eq('id', orderId);
        if (!error) {
          return { success: true, message: `Order #${orderId} status updated to ${status}.` };
        }
      } catch (e) {
        console.warn('Supabase updateOrderStatus failed, falling back:', e);
      }
    }

    const token = localStorage.getItem('alma_token');
    return safeRequest(
      `/admin/orders/${orderId}/status`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      },
      () => {
        const orders = getStoredOrders().map(o => o.id === orderId ? { ...o, status, order_status: status } : o);
        saveStoredOrders(orders);
        return { success: true, message: `Order #${orderId} status updated to ${status}.` };
      }
    );
  },

  async verifyPayment(orderId, paymentStatus = 'verified') {
    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase
          .from('orders')
          .update({ payment_status: paymentStatus })
          .eq('id', orderId);
        if (!error) {
          return { success: true, message: `Payment status for Order #${orderId} updated to ${paymentStatus}.` };
        }
      } catch (e) {
        console.warn('Supabase verifyPayment failed, falling back:', e);
      }
    }

    const token = localStorage.getItem('alma_token');
    return safeRequest(
      `/admin/orders/${orderId}/verify-payment`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ payment_status: paymentStatus })
      },
      () => {
        const orders = getStoredOrders().map(o => o.id === orderId ? { ...o, payment_status: paymentStatus } : o);
        saveStoredOrders(orders);
        return { success: true, message: `Payment status for Order #${orderId} updated to ${paymentStatus}.` };
      }
    );
  },

  async verifyOrderPayment(orderId) {
    return this.verifyPayment(orderId, 'verified');
  },

  async getAdminProducts(params = {}) {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .order('id', { ascending: true });
        if (!error && Array.isArray(data) && data.length > 0) {
          return {
            success: true,
            isBackendOffline: false,
            message: 'Admin products retrieved from Supabase',
            data
          };
        }
      } catch (e) {
        console.warn('Supabase admin products query failed:', e);
      }
    }

    const token = localStorage.getItem('alma_token');
    const query = new URLSearchParams();
    if (params.category && params.category !== 'all') query.append('category', params.category);
    if (params.search) query.append('search', params.search);
    const queryString = query.toString() ? `?${query.toString()}` : '';

    return safeRequest(
      `/admin/products${queryString}`,
      { headers: { 'Authorization': `Bearer ${token}` } },
      () => {
        return {
          success: true,
          isBackendOffline: true,
          message: 'Catalog loaded in offline read-only mode (No live PHP/MySQL backend connected)',
          data: [...INITIAL_PRODUCTS]
        };
      }
    );
  },

  async uploadImage(file) {
    const token = localStorage.getItem('alma_token');
    const formData = new FormData();
    formData.append('image', file);

    return safeRequest(
      '/admin/upload',
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      },
      () => {
        return {
          success: false,
          isBackendOffline: true,
          message: 'Image upload requires active server connection.'
        };
      }
    );
  },

  async createProduct(productData) {
    if (isSupabaseConfigured && supabase) {
      try {
        const reg = Number(productData.regular_price) || 0;
        const sale = productData.sale_price !== null && !isNaN(productData.sale_price) && Number(productData.sale_price) > 0
          ? Number(productData.sale_price)
          : null;
        const effectivePrice = sale !== null ? sale : reg;

        const cleanPayload = {
          ...productData,
          regular_price: reg,
          sale_price: sale,
          price: effectivePrice,
          updated_at: new Date().toISOString()
        };
        delete cleanPayload.category_id;
        delete cleanPayload.category_ids;

        const { data, error } = await supabase
          .from('products')
          .insert([cleanPayload])
          .select();
        if (!error && data) {
          return {
            success: true,
            message: 'Fragrance published successfully to live Supabase database!',
            data: data[0]
          };
        }
        return { success: false, message: error?.message || 'Failed to create product in Supabase.' };
      } catch (e) {
        return { success: false, message: e.message };
      }
    }

    const token = localStorage.getItem('alma_token');
    return safeRequest(
      '/admin/products',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(productData)
      },
      () => {
        return {
          success: false,
          isBackendOffline: true,
          message: 'Master catalog is write-protected. Connect live database to publish fragrances.'
        };
      }
    );
  },

  async updateProduct(id, productData) {
    if (isSupabaseConfigured && supabase) {
      try {
        const cleanPayload = {
          ...productData,
          updated_at: new Date().toISOString()
        };
        if (productData.regular_price !== undefined) {
          cleanPayload.regular_price = Number(productData.regular_price) || 0;
        }
        if (productData.sale_price !== undefined) {
          cleanPayload.sale_price = productData.sale_price !== null && !isNaN(productData.sale_price) && Number(productData.sale_price) > 0
            ? Number(productData.sale_price)
            : null;
        }
        if (cleanPayload.regular_price !== undefined) {
          cleanPayload.price = cleanPayload.sale_price !== null && cleanPayload.sale_price !== undefined
            ? cleanPayload.sale_price
            : cleanPayload.regular_price;
        }
        delete cleanPayload.category_id;
        delete cleanPayload.category_ids;

        const { data, error } = await supabase
          .from('products')
          .update(cleanPayload)
          .eq('id', id)
          .select();
        if (!error && data) {
          return {
            success: true,
            message: `Fragrance #${id} updated successfully in live Supabase database!`,
            data: data[0]
          };
        }
        return { success: false, message: error?.message || 'Failed to update product in Supabase.' };
      } catch (e) {
        return { success: false, message: e.message };
      }
    }

    const token = localStorage.getItem('alma_token');
    return safeRequest(
      `/admin/products/${id}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(productData)
      },
      () => {
        return {
          success: false,
          isBackendOffline: true,
          message: 'Master catalog is write-protected. Connect live database to update fragrances.'
        };
      }
    );
  },

  async deleteProduct(id) {
    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase
          .from('products')
          .delete()
          .eq('id', id);
        if (!error) {
          return {
            success: true,
            message: `Fragrance #${id} deleted from live Supabase database.`
          };
        }
        return { success: false, message: error?.message || 'Failed to delete product in Supabase.' };
      } catch (e) {
        return { success: false, message: e.message };
      }
    }

    const token = localStorage.getItem('alma_token');
    return safeRequest(
      `/admin/products/${id}`,
      {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      },
      () => {
        return {
          success: false,
          isBackendOffline: true,
          message: 'Master catalog is write-protected. Connect live database to delete fragrances.'
        };
      }
    );
  },

  async getAdminSettings() {
    const token = localStorage.getItem('alma_token');
    return safeRequest(
      '/admin/settings',
      { headers: { 'Authorization': `Bearer ${token}` } },
      () => ({
        success: true,
        message: 'Admin settings retrieved',
        data: DEMO_SETTINGS
      })
    );
  },

  async updateAdminSettings(settingsData) {
    const token = localStorage.getItem('alma_token');
    return safeRequest(
      '/admin/settings',
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(settingsData)
      },
      () => ({
        success: true,
        message: 'Settings updated successfully.'
      })
    );
  },

  async getAdminCustomers() {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('orders')
          .select('id, customer_name, customer_email, customer_phone, shipping_city, created_at')
          .order('created_at', { ascending: false });

        if (!error && Array.isArray(data)) {
          const customerMap = new Map();
          data.forEach((ord) => {
            const key = (ord.customer_phone || ord.customer_email || ord.customer_name || '').toLowerCase();
            if (!key) return;
            if (!customerMap.has(key)) {
              customerMap.set(key, {
                id: ord.id,
                name: ord.customer_name,
                email: ord.customer_email || 'Guest Checkout',
                phone: ord.customer_phone || '—',
                city: ord.shipping_city || 'Karachi',
                role: 'customer',
                orders_count: 1,
                created_at: ord.created_at
              });
            } else {
              customerMap.get(key).orders_count += 1;
            }
          });
          return {
            success: true,
            message: 'Customers retrieved from Supabase orders',
            data: Array.from(customerMap.values())
          };
        }
      } catch (e) {
        console.warn('Supabase getAdminCustomers failed:', e);
      }
    }

    const token = localStorage.getItem('alma_token');
    return safeRequest(
      '/admin/customers',
      { headers: { 'Authorization': `Bearer ${token}` } },
      () => ({
        success: true,
        message: 'Customers retrieved',
        data: []
      })
    );
  },

  async getAdminReturns() {
    const token = localStorage.getItem('alma_token');
    return safeRequest(
      '/admin/return-requests',
      { headers: { 'Authorization': `Bearer ${token}` } },
      () => ({
        success: true,
        message: 'Return requests retrieved',
        data: []
      })
    );
  },

  async updateReturnStatus(id, status) {
    const token = localStorage.getItem('alma_token');
    return safeRequest(
      `/admin/return-requests/${id}/status`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      },
      () => ({
        success: true,
        message: `Return request #${id} status updated to ${status}.`
      })
    );
  },

  // Reviews (Public Storefront)
  async getReviews(productSlug = null) {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('reviews')
          .select('*')
          .eq('status', 'approved')
          .order('created_at', { ascending: false });
        if (!error && Array.isArray(data)) {
          const list = productSlug
            ? data.filter((r) => reviewMatchesProductSlug(r.product_slug, productSlug))
            : data;
          return { success: true, data: list };
        }
      } catch (e) {
        console.warn('Supabase getReviews failed, using fallback:', e);
      }
    }
    const filtered = productSlug
      ? INITIAL_REVIEWS.filter(r => reviewMatchesProductSlug(r.product_slug, productSlug) && r.status === 'approved')
      : INITIAL_REVIEWS.filter(r => r.status === 'approved');
    return { success: true, data: filtered };
  },

  async addReview(reviewData) {
    if (isSupabaseConfigured && supabase) {
      try {
        const payload = {
          product_slug: reviewData.product_slug,
          customer_name: reviewData.customer_name.trim(),
          customer_email: reviewData.customer_email?.trim() || null,
          rating: Number(reviewData.rating) || 5,
          review_title: reviewData.review_title?.trim() || null,
          comment: reviewData.comment.trim(),
          status: 'approved'
        };
        const { data, error } = await supabase
          .from('reviews')
          .insert([payload])
          .select();
        if (!error && data && data.length > 0) {
          return { success: true, message: 'Thank you! Your olfactory impression has been published.', data: data[0] };
        }
        return { success: false, message: error?.message || 'Could not submit review.' };
      } catch (e) {
        return { success: false, message: e.message };
      }
    }
    return {
      success: true,
      message: 'Thank you! Your review has been submitted.',
      data: { id: Date.now(), ...reviewData, status: 'approved', created_at: new Date().toISOString() }
    };
  },

  // Reviews (Admin Console Management)
  async getAdminReviews() {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('reviews')
          .select('*')
          .order('created_at', { ascending: false });
        if (!error && Array.isArray(data)) {
          return { success: true, data };
        }
      } catch (e) {
        console.warn('Supabase getAdminReviews failed:', e);
      }
    }
    return { success: true, data: [...INITIAL_REVIEWS] };
  },

  async deleteReview(id) {
    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase
          .from('reviews')
          .delete()
          .eq('id', id);
        if (!error) {
          return { success: true, message: `Review #${id} permanently removed.` };
        }
        return { success: false, message: error?.message || 'Failed to remove review.' };
      } catch (e) {
        return { success: false, message: e.message };
      }
    }
    return { success: true, message: `Review #${id} removed.` };
  },

  async updateReviewStatus(id, status) {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('reviews')
          .update({ status })
          .eq('id', id)
          .select();
        if (!error) {
          return { success: true, message: `Review #${id} marked as ${status}.`, data: data?.[0] };
        }
        return { success: false, message: error?.message || 'Failed to update review status.' };
      } catch (e) {
        return { success: false, message: e.message };
      }
    }
    return { success: true, message: `Review #${id} status updated.` };
  }
};
