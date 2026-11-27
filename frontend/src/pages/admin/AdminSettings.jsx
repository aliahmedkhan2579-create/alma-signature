import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';

export default function AdminSettings() {
  const [settings, setSettings] = useState({
    shipping_rate_karachi: '0.00',
    shipping_rate_nationwide: '250.00',
    store_email: 'alma.signatureperfumes@gmail.com',
    store_phone: '0336 3468045',
    bank_name: 'Meezan Bank Limited',
    bank_account_title: 'Alma Signature',
    bank_account_number: '01020304050607',
    bank_iban: 'PK00MEZN0000000102030405',
    tagline: 'Crafted with 100% Pure Imported Perfume Oils for a Lasting Impression.'
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    setLoading(true);
    try {
      const res = await api.getAdminSettings();
      if (res.success && res.data) {
        setSettings((prev) => ({ ...prev, ...res.data }));
      }
    } catch (err) {
      console.error('Failed to load settings', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const res = await api.updateAdminSettings(settings);
      if (res.success) {
        setMessage('Store settings updated successfully.');
      } else {
        alert(res.message || 'Failed to update settings');
      }
    } catch (err) {
      alert('Error updating settings: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="font-serif text-3xl text-luxury-gold">Store Settings</h1>
        <p className="text-luxury-subtext text-xs mt-1">Configure logistics rates, official contacts &amp; banking</p>
      </div>

      {message && (
        <div className="p-3 bg-green-950/40 border border-green-800 text-green-300 text-xs rounded flex justify-between items-center">
          <span>{message}</span>
          <button onClick={() => setMessage('')} className="text-green-400 hover:text-white">✕</button>
        </div>
      )}

      {loading ? (
        <div className="py-20 text-center text-luxury-gold animate-pulse text-xs uppercase tracking-wider">
          Loading Store Configuration...
        </div>
      ) : (
        <form onSubmit={handleSave} className="bg-luxury-card border border-luxury-border rounded-xl p-8 space-y-8">
          {/* Logistics */}
          <div className="space-y-4">
            <h2 className="font-serif text-xl text-luxury-gold border-b border-luxury-border pb-2">
              Logistics &amp; Delivery Rates (PKR)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
              <div>
                <label className="block uppercase tracking-wider text-luxury-gold mb-1">
                  Karachi Delivery Fee (Rs.)
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={settings.shipping_rate_karachi}
                  onChange={(e) => setSettings({ ...settings, shipping_rate_karachi: e.target.value })}
                  className="w-full bg-luxury-black border border-luxury-border rounded px-4 py-3 text-luxury-text focus:border-luxury-gold font-mono"
                />
                <span className="text-[11px] text-luxury-subtext mt-1 block">Default: Rs. 0.00 (Complimentary within Karachi)</span>
              </div>

              <div>
                <label className="block uppercase tracking-wider text-luxury-gold mb-1">
                  Nationwide Other Cities Delivery Fee (Rs.)
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={settings.shipping_rate_nationwide}
                  onChange={(e) => setSettings({ ...settings, shipping_rate_nationwide: e.target.value })}
                  className="w-full bg-luxury-black border border-luxury-border rounded px-4 py-3 text-luxury-text focus:border-luxury-gold font-mono"
                />
                <span className="text-[11px] text-luxury-subtext mt-1 block">Default: Rs. 250.00 (All non-Karachi destinations)</span>
              </div>
            </div>
          </div>

          {/* Contact Details */}
          <div className="space-y-4">
            <h2 className="font-serif text-xl text-luxury-gold border-b border-luxury-border pb-2">
              Official Coordinates
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
              <div>
                <label className="block uppercase tracking-wider text-luxury-gold mb-1">Store Email</label>
                <input
                  type="email"
                  required
                  value={settings.store_email}
                  onChange={(e) => setSettings({ ...settings, store_email: e.target.value })}
                  className="w-full bg-luxury-black border border-luxury-border rounded px-4 py-3 text-luxury-text focus:border-luxury-gold"
                />
              </div>

              <div>
                <label className="block uppercase tracking-wider text-luxury-gold mb-1">Official WhatsApp / Phone</label>
                <input
                  type="text"
                  required
                  value={settings.store_phone}
                  onChange={(e) => setSettings({ ...settings, store_phone: e.target.value })}
                  className="w-full bg-luxury-black border border-luxury-border rounded px-4 py-3 text-luxury-text focus:border-luxury-gold"
                />
              </div>
            </div>

            <div className="text-xs">
              <label className="block uppercase tracking-wider text-luxury-gold mb-1">Maison Tagline</label>
              <input
                type="text"
                value={settings.tagline}
                onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                className="w-full bg-luxury-black border border-luxury-border rounded px-4 py-3 text-luxury-text focus:border-luxury-gold"
              />
            </div>
          </div>

          {/* Direct Bank Transfer (BACS) */}
          <div className="space-y-4">
            <h2 className="font-serif text-xl text-luxury-gold border-b border-luxury-border pb-2">
              Direct Bank Transfer (BACS) Account
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
              <div>
                <label className="block uppercase tracking-wider text-luxury-gold mb-1">Bank Name</label>
                <input
                  type="text"
                  value={settings.bank_name}
                  onChange={(e) => setSettings({ ...settings, bank_name: e.target.value })}
                  className="w-full bg-luxury-black border border-luxury-border rounded px-4 py-3 text-luxury-text focus:border-luxury-gold"
                />
              </div>

              <div>
                <label className="block uppercase tracking-wider text-luxury-gold mb-1">Account Title</label>
                <input
                  type="text"
                  value={settings.bank_account_title}
                  onChange={(e) => setSettings({ ...settings, bank_account_title: e.target.value })}
                  className="w-full bg-luxury-black border border-luxury-border rounded px-4 py-3 text-luxury-text focus:border-luxury-gold"
                />
              </div>

              <div>
                <label className="block uppercase tracking-wider text-luxury-gold mb-1">Account Number</label>
                <input
                  type="text"
                  value={settings.bank_account_number}
                  onChange={(e) => setSettings({ ...settings, bank_account_number: e.target.value })}
                  className="w-full bg-luxury-black border border-luxury-border rounded px-4 py-3 text-luxury-text focus:border-luxury-gold font-mono"
                />
              </div>

              <div>
                <label className="block uppercase tracking-wider text-luxury-gold mb-1">IBAN</label>
                <input
                  type="text"
                  value={settings.bank_iban}
                  onChange={(e) => setSettings({ ...settings, bank_iban: e.target.value })}
                  className="w-full bg-luxury-black border border-luxury-border rounded px-4 py-3 text-luxury-text focus:border-luxury-gold font-mono"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-8 py-3 bg-luxury-gold text-luxury-black font-semibold text-xs uppercase tracking-wider rounded hover:bg-luxury-gold-light transition-all disabled:opacity-50 shadow-lg shadow-yellow-900/20"
            >
              {saving ? 'Updating Store Configuration...' : 'Save Configuration'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
