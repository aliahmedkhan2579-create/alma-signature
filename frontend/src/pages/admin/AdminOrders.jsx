import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [updatingId, setUpdatingId] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadOrders();
  }, [filterStatus]);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterStatus !== 'all') params.status = filterStatus;
      const res = await api.getAdminOrders(params);
      if (res.success) {
        setOrders(res.data || []);
      }
    } catch (err) {
      console.error('Failed to load orders', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    try {
      const res = await api.updateOrderStatus(orderId, newStatus);
      if (res.success) {
        setMessage(`Order #${orderId} status updated to ${newStatus}`);
        loadOrders();
      }
    } catch (err) {
      alert('Error updating status: ' + err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleVerifyPayment = async (orderId) => {
    setUpdatingId(orderId);
    try {
      const res = await api.verifyOrderPayment(orderId);
      if (res.success) {
        setMessage(`Bank transfer payment verified for Order #${orderId}`);
        loadOrders();
      }
    } catch (err) {
      alert('Error verifying payment: ' + err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-luxury-gold">Orders Management</h1>
          <p className="text-luxury-subtext text-xs mt-1">Review, process &amp; verify client orders</p>
        </div>

        {/* Filter & Refresh */}
        <div className="flex items-center gap-3">
          <button
            onClick={loadOrders}
            className="px-3 py-2 bg-luxury-card border border-luxury-border rounded text-xs uppercase tracking-wider text-luxury-gold hover:border-luxury-gold transition-colors"
          >
            Refresh
          </button>
          <label className="text-xs uppercase text-luxury-subtext">Filter Status:</label>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-luxury-card border border-luxury-border rounded px-3 py-2 text-xs text-luxury-text focus:border-luxury-gold focus:outline-none"
          >
            <option value="all">All Orders</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {message && (
        <div className="p-3 bg-green-950/40 border border-green-800 text-green-300 text-xs rounded flex justify-between items-center">
          <span>{message}</span>
          <button onClick={() => setMessage('')} className="text-green-400 hover:text-white">✕</button>
        </div>
      )}

      {loading ? (
        <div className="py-20 text-center text-luxury-gold animate-pulse text-xs uppercase tracking-wider">
          Loading Orders...
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-luxury-card border border-luxury-border rounded-xl p-12 text-center text-luxury-subtext">
          No orders found matching the criteria.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-luxury-card border border-luxury-border rounded-xl p-6 space-y-4 hover:border-luxury-gold/40 transition-colors"
            >
              {/* Order Header */}
              <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-luxury-border/60 pb-4 gap-4">
                <div>
                  <span className="font-mono text-base font-bold text-luxury-gold">
                    {order.order_number}
                  </span>
                  <span className="text-xs text-luxury-subtext ml-3">
                    {new Date(order.created_at).toLocaleString()}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {/* Status Dropdown */}
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-luxury-subtext">Status:</span>
                    <select
                      value={order.status}
                      disabled={updatingId === order.id}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      className="bg-luxury-black border border-luxury-border rounded px-3 py-1.5 text-xs text-luxury-text focus:border-luxury-gold"
                    >
                      <option value="pending">Pending</option>
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>

                  {/* Payment Badge & Verify Button */}
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-1 text-xs rounded border uppercase font-mono font-semibold ${
                      order.payment_status === 'verified'
                        ? 'text-emerald-400 border-emerald-800 bg-emerald-950/40'
                        : 'text-amber-400 border-amber-800 bg-amber-950/40'
                    }`}>
                      {order.payment_method}: {order.payment_status}
                    </span>

                    {order.payment_status !== 'verified' && (
                      <button
                        onClick={() => handleVerifyPayment(order.id)}
                        disabled={updatingId === order.id}
                        className="px-3 py-1 bg-emerald-900/40 border border-emerald-700/60 text-emerald-300 rounded text-xs hover:bg-emerald-800/50 disabled:opacity-50"
                      >
                        Verify Payment
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Order Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="p-3 bg-luxury-black/50 rounded border border-luxury-border/50">
                  <span className="text-luxury-gold font-semibold uppercase block mb-1">Customer Info</span>
                  <p className="text-white font-medium">{order.customer_name}</p>
                  <p className="text-luxury-subtext">{order.customer_email}</p>
                  <p className="text-luxury-subtext">{order.customer_phone}</p>
                </div>

                <div className="p-3 bg-luxury-black/50 rounded border border-luxury-border/50">
                  <span className="text-luxury-gold font-semibold uppercase block mb-1">Shipping Details</span>
                  <p className="text-white">{order.shipping_address}</p>
                  <p className="text-luxury-subtext">City: <strong className="text-white">{order.shipping_city}</strong></p>
                  <p className="text-luxury-subtext">Postcode: {order.shipping_postcode || 'N/A'}</p>
                  {order.notes && (
                    <p className="text-amber-300/90 mt-1">Notes: {order.notes}</p>
                  )}
                  {order.bank_payment_reference && (
                    <p className="text-emerald-300 mt-1">Bank Ref: {order.bank_payment_reference}</p>
                  )}
                </div>

                <div className="p-3 bg-luxury-black/50 rounded border border-luxury-border/50 text-right">
                  <span className="text-luxury-gold font-semibold uppercase block mb-1 text-left">Financial Breakdown</span>
                  <p className="text-luxury-subtext">Subtotal: Rs. {Number(order.subtotal).toLocaleString()}</p>
                  {Number(order.discount_amount || 0) > 0 && (
                    <p className="text-emerald-400">
                      Bundle Discount: - Rs. {Number(order.discount_amount).toLocaleString()}
                    </p>
                  )}
                  <p className="text-luxury-subtext">Delivery Fee: Rs. {Number(order.shipping_amount).toLocaleString()}</p>
                  <p className="text-base text-luxury-gold font-bold font-mono mt-1">
                    Total: Rs. {Number(order.total_amount).toLocaleString()}
                  </p>
                </div>
              </div>

              {/* Items List */}
              <div className="border-t border-luxury-border/40 pt-3">
                <span className="text-xs uppercase tracking-wider text-luxury-subtext block mb-2">Ordered Perfumes:</span>
                <div className="divide-y divide-luxury-border/30">
                  {order.items && order.items.map((it, idx) => (
                    <div key={idx} className="py-1.5 flex items-center justify-between text-xs">
                      <span className="text-luxury-text">
                        • {it.product_name} <span className="text-luxury-subtext">(SKU: {it.sku || 'N/A'})</span> × {it.quantity}
                      </span>
                      <span className="font-mono text-luxury-gold">
                        Rs. {Number(it.total).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
