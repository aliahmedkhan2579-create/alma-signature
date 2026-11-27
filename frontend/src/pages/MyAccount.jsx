import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export default function MyAccount() {
  const { user, logout, loading: authLoading, isAdmin } = useAuth();
  const [profileData, setProfileData] = useState(null);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [activeTab, setActiveTab] = useState('orders'); // 'orders', 'returns', 'profile'
  
  // Return request form state
  const [returnForm, setReturnForm] = useState({
    order_id: '',
    product_name: '',
    reason: '',
    usage_percentage: '5',
    notes: ''
  });
  const [returnStatus, setReturnStatus] = useState({ success: null, message: '' });
  const [submittingReturn, setSubmittingReturn] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login');
      return;
    }

    if (user) {
      loadProfile();
    }
  }, [user, authLoading]);

  const loadProfile = async () => {
    setLoadingOrders(true);
    try {
      const res = await api.getProfile();
      if (res.success) {
        setProfileData(res.data);
      }
    } catch (err) {
      console.error('Failed to load profile orders', err);
    } finally {
      setLoadingOrders(false);
    }
  };

  const handleReturnSubmit = async (e) => {
    e.preventDefault();
    setSubmittingReturn(true);
    setReturnStatus({ success: null, message: '' });

    try {
      const payload = {
        order_id: parseInt(returnForm.order_id),
        user_id: user.id,
        product_name: returnForm.product_name,
        reason: returnForm.reason,
        usage_percentage: parseInt(returnForm.usage_percentage) || 5,
        notes: returnForm.notes
      };

      const res = await api.submitReturnRequest(payload);
      if (res.success) {
        setReturnStatus({
          success: true,
          message: 'Your return request has been submitted successfully. Our concierge will review eligibility under the 15-day policy.'
        });
        setReturnForm({
          order_id: '',
          product_name: '',
          reason: '',
          usage_percentage: '5',
          notes: ''
        });
      } else {
        setReturnStatus({ success: false, message: res.message || 'Submission failed.' });
      }
    } catch (err) {
      setReturnStatus({ success: false, message: err.message || 'Error submitting request.' });
    } finally {
      setSubmittingReturn(false);
    }
  };

  if (authLoading || (!profileData && loadingOrders)) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-luxury-black text-luxury-gold">
        <p className="tracking-widest uppercase text-sm animate-pulse">Loading Account Concierge...</p>
      </div>
    );
  }

  const orders = profileData?.orders || [];

  return (
    <div className="my-account-page py-12 px-4 max-w-6xl mx-auto">
      {/* Account Header */}
      <div className="bg-luxury-card border border-luxury-border rounded-xl p-6 md:p-8 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="text-luxury-gold text-xs uppercase tracking-widest">Alma Signature Member</span>
          <h1 className="font-serif text-3xl text-luxury-gold mt-1">{user?.name}</h1>
          <p className="text-luxury-subtext text-sm mt-1">
            {user?.email} • {user?.phone || 'No phone set'} • {user?.city || 'Karachi'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {isAdmin && (
            <Link
              to="/admin"
              className="px-4 py-2 bg-yellow-500/20 text-yellow-300 border border-yellow-500/40 rounded text-xs uppercase tracking-wider font-semibold hover:bg-yellow-500/30"
            >
              Admin Dashboard
            </Link>
          )}
          <button
            onClick={logout}
            className="px-4 py-2 border border-luxury-border text-luxury-subtext rounded text-xs uppercase tracking-wider hover:text-red-400 hover:border-red-900 transition-colors"
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-luxury-border mb-8 gap-4">
        <button
          onClick={() => setActiveTab('orders')}
          className={`pb-4 px-2 text-sm uppercase tracking-wider font-semibold transition-colors border-b-2 ${
            activeTab === 'orders'
              ? 'border-luxury-gold text-luxury-gold'
              : 'border-transparent text-luxury-subtext hover:text-luxury-text'
          }`}
        >
          Order History ({orders.length})
        </button>
        <button
          onClick={() => setActiveTab('returns')}
          className={`pb-4 px-2 text-sm uppercase tracking-wider font-semibold transition-colors border-b-2 ${
            activeTab === 'returns'
              ? 'border-luxury-gold text-luxury-gold'
              : 'border-transparent text-luxury-subtext hover:text-luxury-text'
          }`}
        >
          Request Return (15-Day Policy)
        </button>
      </div>

      {/* Tab: Orders */}
      {activeTab === 'orders' && (
        <div className="space-y-6">
          {orders.length === 0 ? (
            <div className="bg-luxury-card border border-luxury-border rounded-xl p-12 text-center">
              <p className="text-luxury-subtext text-lg mb-4">No bespoke orders placed yet.</p>
              <Link
                to="/shop"
                className="inline-block px-6 py-3 bg-luxury-gold text-luxury-black font-semibold text-xs uppercase tracking-wider rounded hover:bg-luxury-gold-light"
              >
                Explore Luxury Catalog
              </Link>
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="bg-luxury-card border border-luxury-border rounded-xl p-6 hover:border-luxury-gold/40 transition-colors"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-luxury-border/60 pb-4 mb-4 gap-2">
                  <div>
                    <span className="text-xs uppercase tracking-wider text-luxury-gold font-mono">
                      {order.order_number}
                    </span>
                    <p className="text-xs text-luxury-subtext">
                      Placed on {new Date(order.created_at).toLocaleDateString('en-PK', { year: 'numeric', month: 'long', day: 'numeric' })}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded-full text-xs uppercase tracking-wider font-semibold ${
                      order.status === 'completed' || order.status === 'delivered'
                        ? 'bg-green-900/40 text-green-300 border border-green-800'
                        : order.status === 'processing'
                        ? 'bg-blue-900/40 text-blue-300 border border-blue-800'
                        : 'bg-yellow-900/40 text-yellow-300 border border-yellow-800'
                    }`}>
                      {order.status}
                    </span>
                    <span className={`px-2 py-1 text-xs rounded border ${
                      order.payment_status === 'paid'
                        ? 'text-emerald-400 border-emerald-800 bg-emerald-950/30'
                        : 'text-amber-400 border-amber-800 bg-amber-950/30'
                    }`}>
                      Payment: {order.payment_status}
                    </span>
                  </div>
                </div>

                {/* Items */}
                <div className="divide-y divide-luxury-border/40 mb-4">
                  {order.items && order.items.map((item, idx) => (
                    <div key={idx} className="py-2 flex items-center justify-between text-sm">
                      <span className="text-luxury-text">
                        {item.product_name} <span className="text-luxury-subtext text-xs">× {item.quantity}</span>
                      </span>
                      <span className="font-mono text-luxury-gold">
                        Rs. {Number(item.total).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Totals & Delivery */}
                <div className="bg-luxury-black/60 rounded p-4 flex flex-col md:flex-row justify-between text-xs text-luxury-subtext gap-3">
                  <div>
                    <span>Delivery Address: </span>
                    <span className="text-luxury-text">{order.shipping_address}, {order.shipping_city}</span>
                    <span className="block mt-1">Payment Method: <strong className="text-luxury-gold uppercase">{order.payment_method}</strong></span>
                  </div>
                  <div className="text-right">
                    <div>Delivery Fee: <span className="text-luxury-text">Rs. {Number(order.shipping_amount).toLocaleString()}</span></div>
                    <div className="text-base text-luxury-gold font-bold font-mono mt-1">
                      Grand Total: Rs. {Number(order.total_amount).toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab: Returns */}
      {activeTab === 'returns' && (
        <div className="bg-luxury-card border border-luxury-border rounded-xl p-6 md:p-8 max-w-2xl">
          <h2 className="font-serif text-2xl text-luxury-gold mb-2">15-Day Return &amp; Exchange Concierge</h2>
          <p className="text-luxury-subtext text-xs mb-6">
            Under Alma Signature’s bespoke policy, bottles opened are eligible within 15 days provided no more than 10% of fragrance has been used and packaging is preserved.
          </p>

          {returnStatus.message && (
            <div className={`p-4 rounded mb-6 text-sm ${
              returnStatus.success
                ? 'bg-green-900/30 border border-green-700/60 text-green-200'
                : 'bg-red-900/30 border border-red-700/60 text-red-200'
            }`}>
              {returnStatus.message}
            </div>
          )}

          <form onSubmit={handleReturnSubmit} className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-luxury-gold mb-1">Eligible Order</label>
              <select
                required
                value={returnForm.order_id}
                onChange={(e) => setReturnForm({ ...returnForm, order_id: e.target.value })}
                className="w-full bg-luxury-black border border-luxury-border rounded px-4 py-3 text-luxury-text text-sm focus:border-luxury-gold focus:outline-none"
              >
                <option value="">Select an order</option>
                {orders.map((o) => (
                  <option key={o.id} value={o.id}>
                    Order #{o.order_number} ({new Date(o.created_at).toLocaleDateString()}) - Rs. {Number(o.total_amount).toLocaleString()}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-luxury-gold mb-1">Perfume Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Executive Extrait de Parfum"
                value={returnForm.product_name}
                onChange={(e) => setReturnForm({ ...returnForm, product_name: e.target.value })}
                className="w-full bg-luxury-black border border-luxury-border rounded px-4 py-3 text-luxury-text text-sm focus:border-luxury-gold focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-luxury-gold mb-1">Reason for Return</label>
                <select
                  required
                  value={returnForm.reason}
                  onChange={(e) => setReturnForm({ ...returnForm, reason: e.target.value })}
                  className="w-full bg-luxury-black border border-luxury-border rounded px-4 py-3 text-luxury-text text-sm focus:border-luxury-gold focus:outline-none"
                >
                  <option value="">Select reason</option>
                  <option value="Scent profile not as expected">Scent profile not as expected</option>
                  <option value="Ordered duplicate item">Ordered duplicate item</option>
                  <option value="Skin sensitivity">Skin sensitivity</option>
                  <option value="Other customer preference">Other customer preference</option>
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-luxury-gold mb-1">Usage (% Used)</label>
                <select
                  required
                  value={returnForm.usage_percentage}
                  onChange={(e) => setReturnForm({ ...returnForm, usage_percentage: e.target.value })}
                  className="w-full bg-luxury-black border border-luxury-border rounded px-4 py-3 text-luxury-text text-sm focus:border-luxury-gold focus:outline-none"
                >
                  <option value="0">0% (Unopened / Factory Seal Intact)</option>
                  <option value="5">≤ 5% (Test Sprays Only)</option>
                  <option value="10">≤ 10% (Maximum Allowed for Return)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-luxury-gold mb-1">Additional Details / Tracking</label>
              <textarea
                rows={3}
                placeholder="Provide details of dispatch proof or receipt..."
                value={returnForm.notes}
                onChange={(e) => setReturnForm({ ...returnForm, notes: e.target.value })}
                className="w-full bg-luxury-black border border-luxury-border rounded px-4 py-3 text-luxury-text text-sm focus:border-luxury-gold focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submittingReturn}
              className="w-full py-3 bg-luxury-gold text-luxury-black font-semibold text-xs uppercase tracking-wider rounded hover:bg-luxury-gold-light transition-all disabled:opacity-50"
            >
              {submittingReturn ? 'Submitting Request...' : 'Submit Return Application'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
