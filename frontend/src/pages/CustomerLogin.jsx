import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import masterLogo from '../assets/alma-master-logo-tight.webp';

export default function CustomerLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectPath = location.state?.from?.pathname || (isAdmin ? '/admin' : '/my-account');

  useEffect(() => {
    const savedEmail = localStorage.getItem('alma_remembered_email');
    if (savedEmail) {
      setEmail(savedEmail);
      setRememberMe(true);
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please provide both your registered email and password.');
      return;
    }

    setLoading(true);

    try {
      const res = await login(email, password);
      if (res.success) {
        if (rememberMe) {
          localStorage.setItem('alma_remembered_email', email.trim());
        } else {
          localStorage.removeItem('alma_remembered_email');
        }

        const userObj = res.user || res.data?.user || res.data;
        if (userObj?.role === 'admin') {
          navigate('/admin');
        } else {
          navigate(redirectPath === '/login' ? '/my-account' : redirectPath);
        }
      } else {
        setError(res.message || 'Invalid email address or password. Please verify your credentials.');
      }
    } catch (err) {
      setError(err.message || 'Network connection failed. Please ensure the backend server is reachable.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page py-16 px-4 bg-luxury-black min-h-[75vh] flex items-center justify-center">
      <div className="animate-tab-enter max-w-md w-full bg-luxury-card border border-luxury-border/80 rounded-2xl p-8 md:p-10 shadow-2xl shadow-black relative overflow-hidden">
        {/* Top Gold Accent Ribbon */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-luxury-gold to-transparent opacity-80"></div>

        {/* Brand Logo & Heading */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-block mb-3 transition-transform hover:scale-105 duration-300">
            <img
              src={masterLogo}
              alt="Alma Signature — Crafted with 100% Pure Imported Perfume Oils"
              className="w-[135px] sm:w-[145px] max-w-[155px] h-auto mx-auto object-contain drop-shadow-[0_2px_10px_rgba(212,175,55,0.35)]"
            />
          </Link>
          <p className="text-luxury-gold text-[11px] tracking-[0.25em] uppercase font-semibold">Maison de Parfum</p>
          <h1 className="font-serif text-3xl text-white font-normal mt-1">Patron Sign In</h1>
          <p className="text-luxury-subtext text-xs mt-2">Access your bespoke fragrance portfolio &amp; orders</p>
        </div>

        {/* Error Notification */}
        {error && (
          <div role="alert" className="animate-fadeIn mb-6 p-4 bg-red-950/40 border border-red-700/60 rounded-lg text-red-200 text-xs flex items-start gap-2.5">
            <span className="text-red-400 font-bold text-sm">⚠️</span>
            <span className="leading-relaxed">{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div>
            <label htmlFor="login-email" className="block text-xs uppercase tracking-wider text-luxury-gold mb-2 font-medium">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              name="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. patron@domain.com"
              className="w-full bg-luxury-black border border-luxury-border rounded-lg px-4 py-3 text-luxury-text focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold focus:outline-none transition-colors text-sm placeholder-zinc-600"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label htmlFor="login-password" className="block text-xs uppercase tracking-wider text-luxury-gold font-medium">
                Password
              </label>
              <Link to="/forgot-password" className="text-xs text-luxury-subtext hover:text-luxury-gold transition-colors">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                name="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-luxury-black border border-luxury-border rounded-lg px-4 py-3 text-luxury-text focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold focus:outline-none transition-colors text-sm pr-14"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 px-2 py-1 text-xs text-luxury-subtext hover:text-luxury-gold transition-colors font-medium"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          {/* Remember Me Checkbox */}
          <div className="flex items-center">
            <input
              id="remember-me"
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded bg-luxury-black border-luxury-border text-luxury-gold focus:ring-luxury-gold focus:ring-offset-luxury-black accent-yellow-600 cursor-pointer"
            />
            <label htmlFor="remember-me" className="ml-2.5 text-xs text-luxury-subtext cursor-pointer select-none">
              Remember my email on this private device
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-sheen w-full py-3.5 bg-gradient-to-r from-luxury-gold to-yellow-600 text-luxury-black font-semibold uppercase tracking-wider text-xs rounded-lg hover:from-luxury-gold-light hover:to-yellow-500 transition-all duration-300 disabled:opacity-50 mt-4 shadow-lg shadow-yellow-900/25 active:scale-[0.98]"
          >
            {loading ? 'Authenticating Patron...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-luxury-border/60 text-center text-xs text-luxury-subtext">
          <p>
            New to Alma Signature?{' '}
            <Link to="/register" className="text-luxury-gold hover:underline font-semibold ml-1">
              Create an Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
