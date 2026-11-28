// Alma Signature API Service Client
const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

export const api = {
  // Public Endpoints
  async getHealth() {
    const res = await fetch(`${API_BASE}/health`);
    return res.json();
  },

  async getSettings() {
    const res = await fetch(`${API_BASE}/settings`);
    return res.json();
  },

  async getCategories() {
    const res = await fetch(`${API_BASE}/categories`);
    return res.json();
  },

  async getProducts(params = {}) {
    const query = new URLSearchParams();
    if (params.category && params.category !== 'all') query.append('category', params.category);
    if (params.search) query.append('search', params.search);
    if (params.sort) query.append('sort', params.sort);
    
    const res = await fetch(`${API_BASE}/products?${query.toString()}`);
    return res.json();
  },

  async getProduct(slugOrId) {
    const res = await fetch(`${API_BASE}/products/${slugOrId}`);
    return res.json();
  },

  async placeOrder(orderData, items) {
    const token = localStorage.getItem('alma_token');
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${API_BASE}/orders`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        customer: orderData,
        items
      })
    });
    return res.json();
  },

  async getOrder(orderNumber) {
    const res = await fetch(`${API_BASE}/orders/${orderNumber}`);
    return res.json();
  },

  async submitReturnRequest(data) {
    const res = await fetch(`${API_BASE}/return-requests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async submitContactInquiry(data) {
    const res = await fetch(`${API_BASE}/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  // Auth Endpoints
  async register(userData) {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    return res.json();
  },

  async login(credentials) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials)
    });
    return res.json();
  },

  async forgotPassword(email) {
    const res = await fetch(`${API_BASE}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    return res.json();
  },

  async resetPassword(email, code, password) {
    const res = await fetch(`${API_BASE}/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, code, password })
    });
    return res.json();
  },

  async getProfile() {
    const token = localStorage.getItem('alma_token');
    if (!token) return { success: false, message: 'Unauthenticated' };

    const res = await fetch(`${API_BASE}/auth/user`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    return res.json();
  },

  // Admin Endpoints
  async getAdminStats() {
    const token = localStorage.getItem('alma_token');
    const res = await fetch(`${API_BASE}/admin/stats`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return res.json();
  },

  async getAdminOrders(params = {}) {
    const token = localStorage.getItem('alma_token');
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE}/admin/orders?${query}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return res.json();
  },

  async updateOrderStatus(orderId, status) {
    const token = localStorage.getItem('alma_token');
    const res = await fetch(`${API_BASE}/admin/orders/${orderId}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ status })
    });
    return res.json();
  },

  async verifyPayment(orderId, paymentStatus = 'verified') {
    const token = localStorage.getItem('alma_token');
    const res = await fetch(`${API_BASE}/admin/orders/${orderId}/verify-payment`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ payment_status: paymentStatus })
    });
    return res.json();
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
    const res = await fetch(`${API_BASE}/admin/products${queryString}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return res.json();
  },

  async uploadImage(file) {
    const token = localStorage.getItem('alma_token');
    const formData = new FormData();
    formData.append('image', file);

    const res = await fetch(`${API_BASE}/admin/upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });
    return res.json();
  },

  async createProduct(productData) {
    const token = localStorage.getItem('alma_token');
    const res = await fetch(`${API_BASE}/admin/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(productData)
    });
    return res.json();
  },

  async updateProduct(id, productData) {
    const token = localStorage.getItem('alma_token');
    const res = await fetch(`${API_BASE}/admin/products/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(productData)
    });
    return res.json();
  },

  async deleteProduct(id) {
    const token = localStorage.getItem('alma_token');
    const res = await fetch(`${API_BASE}/admin/products/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return res.json();
  },

  async getAdminSettings() {
    const token = localStorage.getItem('alma_token');
    const res = await fetch(`${API_BASE}/admin/settings`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return res.json();
  },

  async updateAdminSettings(settingsData) {
    const token = localStorage.getItem('alma_token');
    const res = await fetch(`${API_BASE}/admin/settings`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(settingsData)
    });
    return res.json();
  },

  async getAdminCustomers() {
    const token = localStorage.getItem('alma_token');
    const res = await fetch(`${API_BASE}/admin/customers`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return res.json();
  },

  async getAdminReturns() {
    const token = localStorage.getItem('alma_token');
    const res = await fetch(`${API_BASE}/admin/return-requests`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return res.json();
  },

  async updateReturnStatus(id, status) {
    const token = localStorage.getItem('alma_token');
    const res = await fetch(`${API_BASE}/admin/return-requests/${id}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ status })
    });
    return res.json();
  }
};
