import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';

export default function AdminReturns() {
  const [returns, setReturns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadReturns();
  }, []);

  const loadReturns = async () => {
    setLoading(true);
    try {
      const res = await api.getAdminReturns();
      if (res.success) {
        setReturns(res.data || []);
      }
    } catch (err) {
      console.error('Failed to load returns', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id, status) => {
    setUpdatingId(id);
    try {
      const res = await api.updateReturnStatus(id, status);
      if (res.success) {
        setMessage(`Return request #${id} updated to ${status}.`);
        loadReturns();
      } else {
        alert(res.message || 'Update failed');
      }
    } catch (err) {
      alert('Error updating return request: ' + err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="font-serif text-3xl text-luxury-gold">15-Day Return Concierge</h1>
        <p className="text-luxury-subtext text-xs mt-1">Review &amp; authorize 15-day perfume return applications</p>
      </div>

      {message && (
        <div className="p-3 bg-green-950/40 border border-green-800 text-green-300 text-xs rounded flex justify-between items-center">
          <span>{message}</span>
          <button onClick={() => setMessage('')} className="text-green-400 hover:text-white">✕</button>
        </div>
      )}

      {loading ? (
        <div className="py-20 text-center text-luxury-gold animate-pulse text-xs uppercase tracking-wider">
          Loading Return Applications...
        </div>
      ) : returns.length === 0 ? (
        <div className="bg-luxury-card border border-luxury-border rounded-xl p-12 text-center text-luxury-subtext">
          No return requests filed.
        </div>
      ) : (
        <div className="space-y-4">
          {returns.map((ret) => (
            <div
              key={ret.id}
              className="bg-luxury-card border border-luxury-border rounded-xl p-6 space-y-4 hover:border-luxury-gold/40 transition-colors"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-luxury-border/60 pb-3 gap-3">
                <div>
                  <span className="font-mono text-xs uppercase tracking-wider text-luxury-gold font-bold">
                    Return #{ret.id}
                  </span>
                  <span className="text-xs text-luxury-subtext ml-3">
                    Order: <strong className="text-white">{ret.order_number || `#${ret.order_id}`}</strong>
                  </span>
                  <span className="text-xs text-luxury-subtext ml-3">
                    Submitted: {new Date(ret.created_at).toLocaleDateString()}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <span className={`px-2.5 py-0.5 rounded text-xs uppercase font-semibold ${
                    ret.status === 'approved'
                      ? 'bg-green-950 text-green-300 border border-green-800'
                      : ret.status === 'rejected'
                      ? 'bg-red-950 text-red-300 border border-red-800'
                      : 'bg-yellow-950 text-yellow-300 border border-yellow-800'
                  }`}>
                    {ret.status}
                  </span>

                  {ret.status === 'pending' && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleStatusUpdate(ret.id, 'approved')}
                        disabled={updatingId === ret.id}
                        className="px-3 py-1 bg-green-900/40 border border-green-700/60 text-green-300 rounded text-xs hover:bg-green-800/50"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleStatusUpdate(ret.id, 'rejected')}
                        disabled={updatingId === ret.id}
                        className="px-3 py-1 bg-red-900/40 border border-red-700/60 text-red-300 rounded text-xs hover:bg-red-800/50"
                      >
                        Reject
                      </button>
                    </div>
                  )}

                  {ret.status === 'approved' && (
                    <button
                      onClick={() => handleStatusUpdate(ret.id, 'completed')}
                      disabled={updatingId === ret.id}
                      className="px-3 py-1 bg-blue-900/40 border border-blue-700/60 text-blue-300 rounded text-xs hover:bg-blue-800/50"
                    >
                      Mark Refunded
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="p-3 bg-luxury-black/50 rounded border border-luxury-border/50">
                  <span className="text-luxury-gold font-semibold uppercase block mb-1">Patron Information</span>
                  <p className="text-white font-medium">{ret.customer_name || 'N/A'}</p>
                  <p className="text-luxury-subtext">{ret.customer_email || 'N/A'}</p>
                </div>

                <div className="p-3 bg-luxury-black/50 rounded border border-luxury-border/50">
                  <span className="text-luxury-gold font-semibold uppercase block mb-1">Perfume &amp; Usage</span>
                  <p className="text-white font-medium">{ret.product_name}</p>
                  <p className="text-luxury-subtext">Usage: <strong className="text-amber-400">{ret.usage_percentage}% used</strong> (&le;10% threshold)</p>
                </div>

                <div className="p-3 bg-luxury-black/50 rounded border border-luxury-border/50">
                  <span className="text-luxury-gold font-semibold uppercase block mb-1">Reason &amp; Dispatch Proof</span>
                  <p className="text-white font-medium">{ret.reason}</p>
                  <p className="text-luxury-subtext mt-1">{ret.notes || 'No dispatch notes attached'}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
