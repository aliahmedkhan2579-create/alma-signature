import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import masterLogo from '../assets/alma-master-logo-tight.webp';

export default function ForgotPassword() {
  const [step, setStep] = useState(1); // 1 = request code, 2 = enter code & new password
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [demoCodeNotice, setDemoCodeNotice] = useState('');
  const navigate = useNavigate();

  const handleRequestCode = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.forgotPassword(email);
      if (res.success) {
        setSuccess(res.message);
        if (res.data?.demo_code) {
          setDemoCodeNotice(res.data.demo_code);
          setCode(res.data.demo_code);
        }
        setStep(2);
      } else {
        setError(res.message || 'Unable to process reset request.');
      }
    } catch (err) {
      setError(err.message || 'Network communication error.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');

    if (password.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match. Please re-enter.');
      return;
    }

    setLoading(true);

    try {
      const res = await api.resetPassword(email, code, password);
      if (res.success) {
        setSuccess('Your password has been reset successfully! Redirecting to sign in...');
        setTimeout(() => navigate('/login'), 2000);
      } else {
        setError(res.message || 'Failed to reset password. Please check your code.');
      }
    } catch (err) {
      setError(err.message || 'Network communication error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-16 px-4 bg-luxury-black min-h-[75vh] flex items-center justify-center">
      <div className="max-w-md w-full bg-luxury-card border border-luxury-border/80 rounded-2xl p-8 md:p-10 shadow-2xl shadow-black relative overflow-hidden">
        {/* Subtle Gold Glow Top Accent */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-luxury-gold to-transparent opacity-75"></div>

        {/* Logo & Header */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-block mb-3 transition-transform hover:scale-105 duration-300">
            <img
              src={masterLogo}
              alt="Alma Signature — Crafted with 100% Pure Imported Perfume Oils"
              className="w-[125px] sm:w-[135px] max-w-[140px] h-auto mx-auto object-contain drop-shadow-[0_2px_10px_rgba(212,175,55,0.35)]"
            />
          </Link>
          <p className="text-luxury-gold text-[11px] tracking-[0.25em] uppercase font-semibold">Alma Signature Concierge</p>
          <h1 className="font-serif text-2xl md:text-3xl text-white font-normal mt-1">
            {step === 1 ? 'Password Recovery' : 'Create New Password'}
          </h1>
          <p className="text-luxury-subtext text-xs mt-2 leading-relaxed">
            {step === 1
              ? 'Enter your registered email address to receive an authentication verification code.'
              : 'Enter the verification code and set your new high-security password.'}
          </p>
        </div>

        {/* Alert Messages */}
        {error && (
          <div role="alert" className="mb-6 p-4 bg-red-950/40 border border-red-700/60 rounded-lg text-red-200 text-xs flex items-start gap-2">
            <span className="text-red-400 font-bold">⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div role="status" className="mb-6 p-4 bg-green-950/40 border border-green-700/60 rounded-lg text-green-200 text-xs flex items-start gap-2">
            <span className="text-green-400 font-bold">✓</span>
            <span>{success}</span>
          </div>
        )}

        {demoCodeNotice && step === 2 && (
          <div className="mb-6 p-3 bg-luxury-gold/10 border border-luxury-gold/30 rounded-lg text-xs text-luxury-gold flex items-center justify-between">
            <span>Local Concierge Code: <strong className="font-mono text-white text-sm">{demoCodeNotice}</strong></span>
            <span className="text-[10px] text-luxury-subtext">Auto-filled</span>
          </div>
        )}

        {/* Step 1: Request Code Form */}
        {step === 1 && (
          <form onSubmit={handleRequestCode} className="space-y-5">
            <div>
              <label htmlFor="recovery-email" className="block text-xs uppercase tracking-wider text-luxury-gold mb-2 font-medium">
                Registered Email Address
              </label>
              <input
                id="recovery-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="patron@domain.com"
                className="w-full bg-luxury-black border border-luxury-border rounded-lg px-4 py-3 text-luxury-text focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold focus:outline-none transition-colors text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-gradient-to-r from-luxury-gold to-yellow-600 text-luxury-black font-semibold uppercase tracking-wider text-xs rounded-lg hover:from-luxury-gold-light hover:to-yellow-500 transition-all disabled:opacity-50 shadow-lg shadow-yellow-900/20 active:scale-[0.99]"
            >
              {loading ? 'Sending Code...' : 'Dispatch Verification Code'}
            </button>
          </form>
        )}

        {/* Step 2: Reset Password Form */}
        {step === 2 && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div>
              <label htmlFor="reset-code" className="block text-xs uppercase tracking-wider text-luxury-gold mb-1 font-medium">
                6-Digit Verification Code
              </label>
              <input
                id="reset-code"
                type="text"
                required
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="123456"
                className="w-full bg-luxury-black border border-luxury-border rounded-lg px-4 py-2.5 text-luxury-text focus:border-luxury-gold focus:outline-none font-mono text-center tracking-widest text-base"
              />
            </div>

            <div>
              <label htmlFor="new-password" className="block text-xs uppercase tracking-wider text-luxury-gold mb-1 font-medium">
                New Password (Min 8 Characters)
              </label>
              <div className="relative">
                <input
                  id="new-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-luxury-black border border-luxury-border rounded-lg px-4 py-2.5 text-luxury-text focus:border-luxury-gold focus:outline-none text-sm pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-luxury-subtext hover:text-luxury-gold"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="confirm-new-password" className="block text-xs uppercase tracking-wider text-luxury-gold mb-1 font-medium">
                Confirm New Password
              </label>
              <input
                id="confirm-new-password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-luxury-black border border-luxury-border rounded-lg px-4 py-2.5 text-luxury-text focus:border-luxury-gold focus:outline-none text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-gradient-to-r from-luxury-gold to-yellow-600 text-luxury-black font-semibold uppercase tracking-wider text-xs rounded-lg hover:from-luxury-gold-light hover:to-yellow-500 transition-all disabled:opacity-50 shadow-lg shadow-yellow-900/20 active:scale-[0.99] mt-2"
            >
              {loading ? 'Securing Account...' : 'Update & Secure Password'}
            </button>

            <button
              type="button"
              onClick={() => setStep(1)}
              className="w-full text-center text-xs text-luxury-subtext hover:text-luxury-gold pt-1"
            >
              ← Use a different email address
            </button>
          </form>
        )}

        {/* Footer Navigation */}
        <div className="mt-8 pt-6 border-t border-luxury-border/60 text-center text-xs text-luxury-subtext">
          <span>Remember your credentials? </span>
          <Link to="/login" className="text-luxury-gold hover:underline font-semibold ml-1">
            Sign In Here
          </Link>
        </div>
      </div>
    </div>
  );
}
