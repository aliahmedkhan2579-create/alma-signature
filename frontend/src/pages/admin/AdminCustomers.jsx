import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    setLoading(true);
    try {
      const res = await api.getAdminCustomers();
      if (res.success) {
        setCustomers(res.data || []);
      }
    } catch (err) {
      console.error('Failed to load customers', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="font-serif text-3xl text-luxury-gold">Customer Directory</h1>
        <p className="text-luxury-subtext text-xs mt-1">Registered patrons &amp; fragrance collectors</p>
      </div>

      {loading ? (
        <div className="py-20 text-center text-luxury-gold animate-pulse text-xs uppercase tracking-wider">
          Loading Patrons...
        </div>
      ) : customers.length === 0 ? (
        <div className="bg-luxury-card border border-luxury-border rounded-xl p-12 text-center text-luxury-subtext">
          No registered customer accounts found.
        </div>
      ) : (
        <div className="bg-luxury-card border border-luxury-border rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-luxury-black/60 border-b border-luxury-border text-luxury-subtext uppercase tracking-wider">
                <tr>
                  <th className="py-4 px-4">Patron Name</th>
                  <th className="py-4 px-4">Email</th>
                  <th className="py-4 px-4">Phone</th>
                  <th className="py-4 px-4">City</th>
                  <th className="py-4 px-4">Role</th>
                  <th className="py-4 px-4">Orders Placed</th>
                  <th className="py-4 px-4 text-right">Member Since</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-luxury-border/50 text-luxury-text">
                {customers.map((c) => (
                  <tr key={c.id} className="hover:bg-luxury-black/30">
                    <td className="py-3 px-4 font-medium text-white">
                      {c.name}
                    </td>
                    <td className="py-3 px-4 text-luxury-subtext">
                      {c.email}
                    </td>
                    <td className="py-3 px-4 text-luxury-subtext">
                      {c.phone || '—'}
                    </td>
                    <td className="py-3 px-4">
                      {c.city || 'Karachi'}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-[11px] uppercase font-semibold ${
                        c.role === 'admin'
                          ? 'bg-yellow-950 text-yellow-300 border border-yellow-800'
                          : 'bg-zinc-800 text-zinc-300'
                      }`}>
                        {c.role}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono font-semibold text-luxury-gold">
                      {c.orders_count || 0}
                    </td>
                    <td className="py-3 px-4 text-right text-luxury-subtext">
                      {new Date(c.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
