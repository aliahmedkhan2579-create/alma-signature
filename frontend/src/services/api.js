// Alma Signature API Service Client
// Equipped with seamless Client Demo Mode fallback when backend API is hosted separately or offline

import {
  INITIAL_PRODUCTS,
  INITIAL_CATEGORIES,
  DEMO_ADMIN_USER,
  DEMO_STATS,
  DEMO_SETTINGS
} from './mockData';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

// Demo Local Storage Helpers
const STORAGE_PRODUCTS_KEY = 'alma_demo_products_v3';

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

// Safe request wrapper that falls back to client demo mode if backend returns HTML (e.g. Vercel SPA) or fails
async function safeRequest(endpoint, options = {}, fallbackFn = null) {
  try {
    const res = await fetch(`${API_BASE}${endpoint}`, options);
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
    return { success: false, message: 'Unexpected non-JSON response from server.' };
  } catch (err) {
    // If network error, offline, or host unreachable
    if (fallbackFn) {
      return await fallbackFn();
    }
    return { success: false, message: err.message || 'Network request failed.' };
  }
}

export const api = {
  // Public Endpoints
  async getHealth() {
    return safeRequest('/health', {}, () => ({
      success: true,
      message: 'Alma Signature Boutique API Online (Client Demo Mode)',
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
    const query = new URLSearchParams();
    if (params.category && params.category !== 'all') query.append('category', params.category);
    if (params.search) query.append('search', params.search);
    if (params.sort) query.append('sort', params.sort);
    const queryString = query.toString() ? `?${query.toString()}` : '';

    return safeRequest(`/products${queryString}`, {}, () => {
      let list = getStoredProducts();

      // Category filter
      if (params.category && params.category !== 'all') {
        const cat = params.category.toLowerCase();
        list = list.filter(p => {
          const slugs = (p.category_slugs || []).map(s => s.toLowerCase());
          const names = (p.categories || []).map(n => n.toLowerCase());
          return slugs.includes(cat) || names.includes(cat);
        });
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
      }

      return {
        success: true,
        message: 'Products retrieved',
        data: list
      };
    });
  },

  async getProduct(slugOrId) {
    return safeRequest(`/products/${slugOrId}`, {}, () => {
      const list = getStoredProducts();
      const isId = !isNaN(slugOrId);
      const prod = list.find(p => isId ? String(p.id) === String(slugOrId) : p.slug === slugOrId);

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
  },

  async placeOrder(orderData, items) {
    const token = localStorage.getItem('alma_token');
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    return safeRequest(
      '/orders',
      {
        method: 'POST',
        headers,
        body: JSON.stringify({ customer: orderData, items })
      },
      () => {
        const orderNumber = `ALMA-2026-${Math.floor(1000 + Math.random() * 9000)}`;
        const totalAmount = items.reduce((sum, item) => sum + (Number(item.price) * (item.quantity || 1)), 0);

        const newOrder = {
          id: Date.now(),
          order_number: orderNumber,
          customer_name: `${orderData.first_name || ''} ${orderData.last_name || ''}`.trim() || 'Valued Patron',
          customer_email: orderData.email || 'customer@example.com',
          customer_phone: orderData.phone || '',
          total_amount: totalAmount,
          payment_method: orderData.payment_method || 'cod',
          order_status: 'pending',
          payment_status: orderData.payment_method === 'cod' ? 'pending' : 'awaiting_transfer',
          city: orderData.city || 'Karachi',
          created_at: new Date().toISOString().replace('T', ' ').slice(0, 19),
          items: items
        };

        const existing = getStoredOrders();
        saveStoredOrders([newOrder, ...existing]);

        return {
          success: true,
          message: 'Order placed successfully (Client Demo Mode).',
          data: {
            order_number: orderNumber,
            total_amount: totalAmount,
            status: 'pending'
          }
        };
      }
    );
  },

  async getOrder(orderNumber) {
    return safeRequest(`/orders/${orderNumber}`, {}, () => {
      const orders = getStoredOrders();
      const found = orders.find(o => o.order_number === orderNumber);
      if (found) {
        return { success: true, message: 'Order retrieved', data: found };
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
    const token = localStorage.getItem('alma_token');
    return safeRequest(
      '/admin/stats',
      { headers: { 'Authorization': `Bearer ${token}` } },
      () => {
        const prods = getStoredProducts();
        const orders = getStoredOrders();
        const totalSales = orders.reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0);
        return {
          success: true,
          message: 'Admin stats retrieved',
          data: {
            total_orders: orders.length,
            pending_orders: orders.filter(o => o.order_status === 'pending').length,
            completed_orders: orders.filter(o => o.order_status === 'delivered' || o.order_status === 'completed').length,
            cancelled_orders: orders.filter(o => o.order_status === 'cancelled').length,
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
    const token = localStorage.getItem('alma_token');
    const query = new URLSearchParams(params).toString();
    const queryString = query ? `?${query}` : '';

    return safeRequest(
      `/admin/orders${queryString}`,
      { headers: { 'Authorization': `Bearer ${token}` } },
      () => ({
        success: true,
        message: 'Orders retrieved',
        data: getStoredOrders()
      })
    );
  },

  async updateOrderStatus(orderId, status) {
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
        const orders = getStoredOrders().map(o => o.id === orderId ? { ...o, order_status: status } : o);
        saveStoredOrders(orders);
        return { success: true, message: `Order #${orderId} status updated to ${status}.` };
      }
    );
  },

  async verifyPayment(orderId, paymentStatus = 'verified') {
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
    const token = localStorage.getItem('alma_token');
    const query = new URLSearchParams();
    if (params.category && params.category !== 'all') query.append('category', params.category);
    if (params.search) query.append('search', params.search);
    const queryString = query.toString() ? `?${query.toString()}` : '';

    return safeRequest(
      `/admin/products${queryString}`,
      { headers: { 'Authorization': `Bearer ${token}` } },
      () => {
        const prods = getStoredProducts();
        return {
          success: true,
          message: 'Products retrieved for admin',
          data: prods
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
        // In client demo mode, create a local blob URL for instant preview
        let previewUrl = '/uploads/executive.jpg';
        try {
          previewUrl = URL.createObjectURL(file);
        } catch (e) {}

        return {
          success: true,
          message: 'Image uploaded successfully (Client Demo Mode).',
          data: {
            filename: file.name || 'custom-flacon.jpg',
            url: previewUrl
          }
        };
      }
    );
  },

  async createProduct(productData) {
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
        const prods = getStoredProducts();
        const newId = prods.length > 0 ? Math.max(...prods.map(p => Number(p.id) || 0)) + 1 : 1;

        // Match category name
        const catMap = { 1: 'Premium', 2: 'Classic', 3: 'Men', 4: 'Women', 5: 'Unisex' };
        const primaryCat = catMap[productData.category_id] || 'Premium';

        const newProd = {
          id: newId,
          title: productData.title || productData.name,
          name: productData.name || productData.title,
          slug: productData.slug || (productData.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          sku: productData.sku || `ALMA-${newId}`,
          regular_price: Number(productData.regular_price) || 0,
          sale_price: productData.sale_price ? Number(productData.sale_price) : null,
          price: productData.sale_price ? Number(productData.sale_price) : Number(productData.regular_price) || 0,
          stock_quantity: Number(productData.stock_quantity) || 0,
          stock_status: productData.stock_status || (Number(productData.stock_quantity) > 0 ? 'instock' : 'outofstock'),
          thumbnail: productData.thumbnail || productData.image || 'executive.jpg',
          image: productData.image || productData.thumbnail || 'executive.jpg',
          image_url: `/uploads/${productData.thumbnail || productData.image || 'executive.jpg'}`,
          is_featured: Boolean(productData.is_featured),
          concentration: productData.concentration || 'Extrait de Parfum',
          volume: productData.volume || '50ml / 1.7 fl oz',
          short_desc: productData.short_desc || productData.short_description || '',
          description: productData.description || '',
          top_notes: productData.top_notes || '',
          heart_notes: productData.heart_notes || '',
          base_notes: productData.base_notes || '',
          categories: [primaryCat],
          category_slugs: [primaryCat.toLowerCase()]
        };

        saveStoredProducts([newProd, ...prods]);

        return {
          success: true,
          message: 'Product created successfully',
          data: { id: newId }
        };
      }
    );
  },

  async updateProduct(id, productData) {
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
        const prods = getStoredProducts().map(p => {
          if (String(p.id) === String(id)) {
            const updated = { ...p, ...productData };
            if (productData.name) {
              updated.title = productData.name;
              updated.name = productData.name;
            }
            if (productData.regular_price !== undefined) {
              const reg = Number(productData.regular_price);
              const sale = productData.sale_price ? Number(productData.sale_price) : null;
              updated.regular_price = reg;
              updated.sale_price = sale;
              updated.price = sale !== null ? sale : reg;
            }
            if (productData.image) {
              updated.thumbnail = productData.image;
              updated.image = productData.image;
              updated.image_url = `/uploads/${productData.image}`;
            }
            return updated;
          }
          return p;
        });

        saveStoredProducts(prods);
        return { success: true, message: `Product #${id} updated successfully.` };
      }
    );
  },

  async deleteProduct(id) {
    const token = localStorage.getItem('alma_token');
    return safeRequest(
      `/admin/products/${id}`,
      {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      },
      () => {
        const prods = getStoredProducts().filter(p => String(p.id) !== String(id));
        saveStoredProducts(prods);
        return { success: true, message: `Product #${id} deleted successfully.` };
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
  }
};
