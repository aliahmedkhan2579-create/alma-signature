import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FiShield, FiLock, FiMail, FiArrowRight } from 'react-icons/fi';
import masterLogo from '../../assets/alma-master-logo-tight.webp';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Administrative email and security passkey are required.');
      return;
    }

    setLoading(true);

    try {
      const res = await login(email.trim(), password);
      if (res.success) {
        const user = res.user || res.data?.user || res.data;
        if (user?.role === 'admin') {
          navigate('/admin');
        } else {
          setError('Access denied. This portal is restricted to authorized administrative personnel.');
        }
      } else {
        setError(res.message || 'Invalid administrative credentials.');
      }
    } catch (err) {
      setError(err.message || 'Error communicating with authentication server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070707] text-white flex items-center justify-center p-4 relative overflow-hidden">
      {/* Ambient Radial Aura */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-luxury-gold/10 rounded-full blur-[100px] pointer-events-none"
        aria-hidden="true"
      />

      <div className="max-w-md w-full bg-gradient-to-b from-[#161616] via-[#101010] to-[#0a0a0a] border border-luxury-gold/40 rounded-3xl p-8 sm:p-10 shadow-2xl shadow-black relative z-10">
        {/* Top Gold Bar */}
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-luxury-gold to-transparent" />

        {/* Branding & Authentic Master Logo */}
        <div className="text-center mb-8 space-y-3">
          <Link to="/" className="inline-block group" aria-label="Alma Signature Home">
            <div className="relative inline-block">
              <div className="absolute inset-0 bg-luxury-gold/20 rounded-2xl blur-lg group-hover:blur-xl transition-all" />
              <img
                src={masterLogo}
                alt="Alma Signature — Crafted with 100% Pure Imported Perfume Oils"
                className="relative z-10 w-[130px] sm:w-[140px] max-w-[145px] h-auto mx-auto object-contain filter drop-shadow-[0_3px_12px_rgba(212,175,55,0.35)] transition-transform group-hover:scale-[1.02] duration-300"
              />
            </div>
          </Link>

          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-luxury-gold/15 border border-luxury-gold/30 text-luxury-gold text-[10px] font-semibold tracking-widest uppercase">
              <FiShield className="w-3 h-3" />
              <span>Administrative Console</span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl text-white font-normal mt-2">
              Management Portal
            </h1>
            <p className="text-zinc-400 text-xs mt-1">
              Restricted clearance for Alma Signature staff
            </p>
          </div>
        </div>

        {/* Error Notice */}
        {error && (
          <div role="alert" className="mb-6 p-4 bg-red-950/40 border border-red-700/60 rounded-xl text-red-200 text-xs flex items-start gap-2.5">
            <span className="text-red-400 font-bold text-sm">⚠️</span>
            <span className="leading-relaxed">{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="admin-email" className="block text-xs uppercase tracking-wider text-zinc-300 mb-1.5 font-medium">
              Administrative Email
            </label>
            <div className="relative">
              <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 w-4 h-4" />
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@almasignature.com"
                className="w-full bg-luxury-black border border-luxury-border rounded-xl pl-10 pr-4 py-3 text-white focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold focus:outline-none transition-colors text-sm placeholder-zinc-600 font-mono"
              />
            </div>
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-xs uppercase tracking-wider text-zinc-300 mb-1.5 font-medium">
              Security Passkey
            </label>
            <div className="relative">
              <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 w-4 h-4" />
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-luxury-black border border-luxury-border rounded-xl pl-10 pr-4 py-3 text-white focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold focus:outline-none transition-colors text-sm placeholder-zinc-600"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-3.5 px-4 bg-gradient-to-r from-luxury-gold via-yellow-500 to-yellow-600 text-luxury-black font-semibold text-xs uppercase tracking-widest rounded-xl hover:from-luxury-gold-light hover:to-yellow-400 transition-all shadow-xl shadow-yellow-900/30 flex items-center justify-center gap-2 active:scale-98 disabled:opacity-50"
          >
            {loading ? (
              <span>Authenticating...</span>
            ) : (
              <>
                <span>Enter Management Console</span>
                <FiArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="pt-6 mt-6 border-t border-luxury-border/50 text-center">
          <Link
            to="/"
            className="text-xs text-zinc-400 hover:text-luxury-gold transition-colors inline-flex items-center gap-1.5"
          >
            ← Return to Fragrance Boutique
          </Link>
        </div>
      </div>
    </div>
  );
}
