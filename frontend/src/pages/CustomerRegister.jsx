import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import masterLogo from '../assets/alma-master-logo-tight.webp';

export default function CustomerRegister() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    city: 'Karachi',
    password: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();

  // Password strength calculation
  const getPasswordStrength = (pass) => {
    if (!pass) return { score: 0, label: '', color: '' };
    let score = 0;
    if (pass.length >= 8) score += 1;
    if (pass.length >= 12) score += 1;
    if (/[0-9]/.test(pass)) score += 1;
    if (/[^A-Za-z0-9]/.test(pass)) score += 1;

    if (score <= 1) return { score: 1, label: 'Weak', color: 'bg-red-500' };
    if (score === 2 || score === 3) return { score: 2, label: 'Medium', color: 'bg-amber-500' };
    return { score: 3, label: 'Strong', color: 'bg-green-500' };
  };

  const strength = getPasswordStrength(formData.password);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!formData.name.trim()) {
      setError('Please provide your full name.');
      return;
    }
    if (!formData.email.trim() || !formData.email.includes('@')) {
      setError('Please provide a valid email address.');
      return;
    }
    if (!formData.phone.trim() || formData.phone.length < 10) {
      setError('Please provide a valid Pakistani contact phone number (e.g. 0300 1234567).');
      return;
    }
    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match. Please ensure both passwords are identical.');
      return;
    }
    if (!agreeTerms) {
      setError('Please accept the Terms & Conditions and Privacy Policy to create your account.');
      return;
    }

    setLoading(true);

    try {
      const res = await register({
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        city: formData.city,
        password: formData.password
      });

      if (res.success) {
        navigate('/my-account');
      } else {
        setError(res.message || 'Registration could not be completed. Please review your details.');
      }
    } catch (err) {
      setError(err.message || 'Error communicating with authentication server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page py-16 px-4 bg-luxury-black min-h-[75vh] flex items-center justify-center">
      <div className="animate-tab-enter max-w-xl w-full bg-luxury-card border border-luxury-border/80 rounded-2xl p-8 md:p-10 shadow-2xl shadow-black relative overflow-hidden">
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
          <p className="text-luxury-gold text-[11px] tracking-[0.25em] uppercase font-semibold">Join Alma Signature</p>
          <h1 className="font-serif text-3xl text-white font-normal mt-1">Create Patron Account</h1>
          <p className="text-luxury-subtext text-xs mt-2">Bespoke fragrance curation, concierge priority &amp; order tracking</p>
        </div>

        {/* Error Notification */}
        {error && (
          <div role="alert" className="animate-fadeIn mb-6 p-4 bg-red-950/40 border border-red-700/60 rounded-lg text-red-200 text-xs flex items-start gap-2.5">
            <span className="text-red-400 font-bold text-sm">⚠️</span>
            <span className="leading-relaxed">{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="reg-name" className="block text-xs uppercase tracking-wider text-luxury-gold mb-1 font-medium">
              Full Name <span className="text-red-400">*</span>
            </label>
            <input
              id="reg-name"
              type="text"
              name="name"
              autoComplete="name"
              required
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. Tariq Hashmi"
              className="w-full bg-luxury-black border border-luxury-border rounded-lg px-4 py-2.5 text-luxury-text focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold focus:outline-none transition-colors text-sm"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="reg-email" className="block text-xs uppercase tracking-wider text-luxury-gold mb-1 font-medium">
                Email Address <span className="text-red-400">*</span>
              </label>
              <input
                id="reg-email"
                type="email"
                name="email"
                autoComplete="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="patron@domain.com"
                className="w-full bg-luxury-black border border-luxury-border rounded-lg px-4 py-2.5 text-luxury-text focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold focus:outline-none transition-colors text-sm"
              />
            </div>
            <div>
              <label htmlFor="reg-phone" className="block text-xs uppercase tracking-wider text-luxury-gold mb-1 font-medium">
                Contact Phone <span className="text-red-400">*</span>
              </label>
              <input
                id="reg-phone"
                type="tel"
                name="phone"
                autoComplete="tel"
                required
                value={formData.phone}
                onChange={handleChange}
                placeholder="0300 1234567"
                className="w-full bg-luxury-black border border-luxury-border rounded-lg px-4 py-2.5 text-luxury-text focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold focus:outline-none transition-colors text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-city" className="block text-xs uppercase tracking-wider text-luxury-gold mb-1 font-medium">
              Destination City in Pakistan
            </label>
            <select
              id="reg-city"
              name="city"
              value={formData.city}
              onChange={handleChange}
              className="w-full bg-luxury-black border border-luxury-border rounded-lg px-4 py-2.5 text-luxury-text focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold focus:outline-none transition-colors text-sm cursor-pointer"
            >
              <option value="Karachi">Karachi (Complimentary Free Delivery)</option>
              <option value="Lahore">Lahore (Flat Rs. 250 Delivery)</option>
              <option value="Islamabad">Islamabad (Flat Rs. 250 Delivery)</option>
              <option value="Rawalpindi">Rawalpindi (Flat Rs. 250 Delivery)</option>
              <option value="Faisalabad">Faisalabad (Flat Rs. 250 Delivery)</option>
              <option value="Multan">Multan (Flat Rs. 250 Delivery)</option>
              <option value="Peshawar">Peshawar (Flat Rs. 250 Delivery)</option>
              <option value="Quetta">Quetta (Flat Rs. 250 Delivery)</option>
              <option value="Other">Other Nationwide City (Flat Rs. 250 Delivery)</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between items-center mb-1">
                <label htmlFor="reg-password" className="block text-xs uppercase tracking-wider text-luxury-gold font-medium">
                  Password <span className="text-red-400">*</span>
                </label>
                {formData.password && (
                  <span className={`text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded text-white ${strength.color}`}>
                    {strength.label}
                  </span>
                )}
              </div>
              <div className="relative">
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Min 8 characters"
                  className="w-full bg-luxury-black border border-luxury-border rounded-lg px-4 py-2.5 text-luxury-text focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold focus:outline-none transition-colors text-sm pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-luxury-subtext hover:text-luxury-gold"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="reg-confirm-password" className="block text-xs uppercase tracking-wider text-luxury-gold mb-1 font-medium">
                Confirm Password <span className="text-red-400">*</span>
              </label>
              <input
                id="reg-confirm-password"
                type={showPassword ? 'text' : 'password'}
                name="confirmPassword"
                autoComplete="new-password"
                required
                minLength={8}
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Repeat password"
                className="w-full bg-luxury-black border border-luxury-border rounded-lg px-4 py-2.5 text-luxury-text focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold focus:outline-none transition-colors text-sm"
              />
            </div>
          </div>

          {/* Terms and Conditions Checkbox */}
          <div className="pt-2 flex items-start">
            <input
              id="agree-terms"
              type="checkbox"
              required
              checked={agreeTerms}
              onChange={(e) => setAgreeTerms(e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded bg-luxury-black border-luxury-border text-luxury-gold focus:ring-luxury-gold accent-yellow-600 cursor-pointer"
            />
            <label htmlFor="agree-terms" className="ml-2.5 text-xs text-luxury-subtext leading-relaxed select-none">
              I agree to Alma Signature’s{' '}
              <Link to="/terms" className="text-luxury-gold hover:underline font-medium">
                Terms &amp; Conditions
              </Link>{' '}
              and acknowledge the{' '}
              <Link to="/privacy-policy" className="text-luxury-gold hover:underline font-medium">
                Privacy Policy
              </Link>
              .
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-sheen w-full py-3.5 bg-gradient-to-r from-luxury-gold to-yellow-600 text-luxury-black font-semibold uppercase tracking-wider text-xs rounded-lg hover:from-luxury-gold-light hover:to-yellow-500 transition-all duration-300 disabled:opacity-50 mt-4 shadow-lg shadow-yellow-900/25 active:scale-[0.98]"
          >
            {loading ? 'Creating Account...' : 'Complete Registration'}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-luxury-border/60 text-center text-xs text-luxury-subtext">
          <span>Already an Alma Signature patron? </span>
          <Link to="/login" className="text-luxury-gold hover:underline font-semibold ml-1">
            Sign In Here
          </Link>
        </div>
      </div>
    </div>
  );
}
