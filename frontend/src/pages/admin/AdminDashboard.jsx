import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const statsRes = await api.getAdminStats();
      if (statsRes.success) {
        setStats(statsRes.data);
      }

      const ordersRes = await api.getAdminOrders({ limit: 5 });
      if (ordersRes.success) {
        setRecentOrders(ordersRes.data || []);
      }
    } catch (err) {
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-luxury-gold animate-pulse text-sm uppercase tracking-wider">
        Loading Alma Signature Analytics...
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-luxury-gold">Executive Overview</h1>
          <p className="text-luxury-subtext text-xs mt-1">Boutique metrics and catalog analytics</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={loadDashboard}
            className="px-4 py-2 bg-luxury-card border border-luxury-border rounded text-xs uppercase tracking-wider text-luxury-gold hover:border-luxury-gold"
          >
            Refresh Data
          </button>
          <Link
            to="/admin/products"
            className="px-4 py-2 bg-luxury-gold text-luxury-black font-semibold rounded text-xs uppercase tracking-wider hover:bg-luxury-gold-light"
          >
            + New Perfume
          </Link>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-950/40 border border-red-800 text-red-200 rounded text-sm">
          {error}
        </div>
      )}

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-luxury-card border border-luxury-border rounded-xl p-6">
          <span className="text-xs uppercase tracking-wider text-luxury-subtext block">Gross Revenue</span>
          <div className="text-2xl font-serif text-luxury-gold font-bold mt-2 font-mono">
            Rs. {Number(stats?.total_sales || 0).toLocaleString()}
          </div>
          <span className="text-xs text-green-400 mt-2 block">Direct Customer Orders</span>
        </div>

        <div className="bg-luxury-card border border-luxury-border rounded-xl p-6">
          <span className="text-xs uppercase tracking-wider text-luxury-subtext block">Total Orders</span>
          <div className="text-2xl font-serif text-white font-bold mt-2 font-mono">
            {stats?.total_orders || 0}
          </div>
          <span className="text-xs text-luxury-subtext mt-2 block">
            {stats?.pending_orders || 0} pending processing
          </span>
        </div>

        <div className="bg-luxury-card border border-luxury-border rounded-xl p-6">
          <span className="text-xs uppercase tracking-wider text-luxury-subtext block">Inventory Watch</span>
          <div className={`text-2xl font-serif font-bold mt-2 font-mono ${
            (stats?.low_stock_count || 0) > 0 ? 'text-amber-400' : 'text-green-400'
          }`}>
            {stats?.low_stock_count || 0} Items
          </div>
          <span className="text-xs text-luxury-subtext mt-2 block">Stock &le; 10 units</span>
        </div>

        <div className="bg-luxury-card border border-luxury-border rounded-xl p-6">
          <span className="text-xs uppercase tracking-wider text-luxury-subtext block">15-Day Returns</span>
          <div className="text-2xl font-serif text-yellow-300 font-bold mt-2 font-mono">
            {stats?.pending_returns || 0} Pending
          </div>
          <Link to="/admin/returns" className="text-xs text-luxury-gold hover:underline mt-2 block">
            Review Applications &rarr;
          </Link>
        </div>
      </div>

      {/* Recent Orders Table */}
      <div className="bg-luxury-card border border-luxury-border rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl text-luxury-gold">Recent Customer Orders</h2>
          <Link to="/admin/orders" className="text-xs text-luxury-gold hover:underline uppercase tracking-wider">
            View All Orders &rarr;
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="py-8 text-center text-luxury-subtext text-sm">
            No customer orders recorded yet. Fresh clean production state.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-luxury-border text-luxury-subtext uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Order #</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Destination</th>
                  <th className="py-3 px-4">Method</th>
                  <th className="py-3 px-4">Total (PKR)</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-luxury-border/50 text-luxury-text">
                {recentOrders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-luxury-black/30">
                    <td className="py-3 px-4 font-mono text-luxury-gold font-semibold">
                      {ord.order_number}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-white">{ord.customer_name}</div>
                      <div className="text-luxury-subtext text-[11px]">{ord.customer_phone}</div>
                    </td>
                    <td className="py-3 px-4">
                      {ord.shipping_city}
                    </td>
                    <td className="py-3 px-4 uppercase font-semibold">
                      {ord.payment_method}
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-luxury-gold">
                      Rs. {Number(ord.total_amount).toLocaleString()}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-[11px] uppercase font-semibold ${
                        ord.status === 'completed' || ord.status === 'delivered'
                          ? 'bg-green-950 text-green-300 border border-green-800'
                          : ord.status === 'processing'
                          ? 'bg-blue-950 text-blue-300 border border-blue-800'
                          : 'bg-yellow-950 text-yellow-300 border border-yellow-800'
                      }`}>
                        {ord.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Link
                        to="/admin/orders"
                        className="text-luxury-gold hover:underline text-xs"
                      >
                        Manage
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
