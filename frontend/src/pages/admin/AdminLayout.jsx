import React, { useState, useEffect } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import masterLogo from '../../assets/alma-master-logo-tight.png';
import headerLogo from '../../assets/alma-master-logo-header.png';

export default function AdminLayout() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [backendStatus, setBackendStatus] = useState({ checked: false, isRealBackend: false });
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(() => {
    try {
      return sessionStorage.getItem('alma_admin_banner_dismissed') === 'true';
    } catch (e) {
      return false;
    }
  });

  const handleDismissBanner = () => {
    setBannerDismissed(true);
    try {
      sessionStorage.setItem('alma_admin_banner_dismissed', 'true');
    } catch (e) {}
  };

  useEffect(() => {
    let active = true;
    api.checkBackendStatus().then(status => {
      if (active) {
        setBackendStatus({ checked: true, ...status });
      }
    });
    return () => { active = false; };
  }, []);

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-luxury-black flex items-center justify-center p-4">
        <div className="bg-luxury-card border border-luxury-border rounded-xl p-8 max-w-md text-center space-y-4">
          <img src={masterLogo} alt="Alma Signature" className="w-[125px] h-auto mx-auto object-contain" />
          <p className="text-red-400 font-semibold text-sm">Administrative Clearance Required</p>
          <p className="text-zinc-400 text-xs">This management console is restricted to authenticated Alma Signature staff.</p>
          <button
            onClick={() => navigate('/admin/login')}
            className="w-full py-2.5 bg-luxury-gold text-luxury-black font-semibold text-xs uppercase tracking-wider rounded-lg hover:bg-luxury-gold-light transition-colors"
          >
            Go to Admin Sign In
          </button>
        </div>
      </div>
    );
  }

  const navItems = [
    { label: 'Overview', path: '/admin', end: true, icon: '📊' },
    { label: 'Orders', path: '/admin/orders', icon: '📦' },
    { label: 'Products', path: '/admin/products', icon: '✨' },
    { label: 'Returns', path: '/admin/returns', icon: '🔄' },
    { label: 'Customers', path: '/admin/customers', icon: '👥' },
    { label: 'Settings', path: '/admin/settings', icon: '⚙️' },
  ];

  return (
    <div className="min-h-screen bg-luxury-black text-luxury-text flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-luxury-card border-r border-luxury-border flex-shrink-0 flex flex-col justify-between">
        <div>
          {/* Logo & Brand */}
          <div className="p-6 border-b border-luxury-border">
            <Link to="/" className="block">
              <img
                src={headerLogo}
                alt="Alma Signature Management"
                className="w-[105px] max-w-[115px] h-auto object-contain mb-2"
              />
              <span className="text-[10px] text-luxury-gold tracking-[0.2em] uppercase font-semibold block">
                Management Console
              </span>
            </Link>

            {/* Backend Connectivity Badge */}
            <div className="mt-3 pt-3 border-t border-luxury-border/60">
              {backendStatus.checked ? (
                backendStatus.isRealBackend ? (
                  <div className="flex items-center gap-2 text-[10px] text-emerald-400 font-mono">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span>Live Database Sync</span>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowGuideModal(true)}
                    className="flex items-center gap-1.5 text-[10px] text-amber-400 font-mono hover:text-amber-300 transition-colors text-left"
                    title="Click to view backend connection guide"
                  >
                    <span className="w-2 h-2 rounded-full bg-amber-500" />
                    <span>Database: Offline Mode</span>
                  </button>
                )
              ) : (
                <div className="flex items-center gap-1.5 text-[10px] text-zinc-500 font-mono">
                  <span className="w-1.5 h-1.5 rounded-full bg-zinc-600 animate-ping" />
                  <span>Checking API...</span>
                </div>
              )}
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1" aria-label="Admin Navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-lg text-xs uppercase tracking-wider transition-colors font-medium ${
                    isActive
                      ? 'bg-luxury-gold text-luxury-black font-bold shadow-md'
                      : 'text-zinc-400 hover:text-luxury-gold hover:bg-luxury-black/40'
                  }`
                }
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        {/* User Info & Actions */}
        <div className="p-4 border-t border-luxury-border space-y-3">
          <div className="px-2">
            <span className="text-xs text-luxury-gold block font-semibold">{user.name}</span>
            <span className="text-[11px] text-zinc-400 block truncate">{user.email}</span>
          </div>

          <div className="pt-2 flex flex-col gap-2">
            <Link
              to="/"
              className="text-center px-3 py-2 border border-luxury-border text-xs uppercase tracking-wider text-zinc-300 rounded hover:text-luxury-gold hover:border-luxury-gold/50"
            >
              View Live Store
            </Link>
            <button
              onClick={logout}
              className="w-full text-center px-3 py-2 bg-red-950/40 border border-red-900/60 text-xs uppercase tracking-wider text-red-300 rounded hover:bg-red-900/60"
            >
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Production Backend Disconnected Advisory Banner */}
        {backendStatus.checked && !backendStatus.isRealBackend && !bannerDismissed && (
          <div className="bg-amber-950/40 border-b border-amber-600/30 px-6 py-2.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-amber-200 transition-all">
            <div className="flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse flex-shrink-0" />
              <span>
                <strong>Catalog Demo Mode:</strong> Running with master catalog definitions. Connect production database via <code className="bg-amber-900/60 px-1 py-0.5 rounded text-amber-100 font-mono text-[11px]">VITE_API_BASE_URL</code> to publish live changes.
              </span>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowGuideModal(true)}
                className="underline font-semibold text-amber-300 hover:text-white whitespace-nowrap text-[11px]"
              >
                Connection Guide →
              </button>
              <button
                onClick={handleDismissBanner}
                aria-label="Dismiss banner"
                className="text-amber-400/80 hover:text-white p-1 rounded hover:bg-amber-900/40 transition-colors text-sm font-bold"
                title="Dismiss banner"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        <main className="flex-1 p-6 md:p-10 overflow-y-auto">
          <Outlet />
        </main>
      </div>

      {/* Backend Connection Modal */}
      {showGuideModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-luxury-card border border-luxury-gold/40 rounded-2xl max-w-xl w-full p-6 sm:p-8 space-y-5 text-left text-zinc-300">
            <div className="flex items-center justify-between border-b border-luxury-border pb-4">
              <h3 className="font-serif text-lg text-luxury-gold">Production Backend Integration</h3>
              <button
                onClick={() => setShowGuideModal(false)}
                className="text-zinc-400 hover:text-white p-1 text-sm"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-zinc-300 leading-relaxed">
              Alma Signature uses a custom PHP REST API and MySQL database. Vercel hosts the ultra-fast React storefront, but requires a live API endpoint to synchronize product additions, price edits, and orders across multiple devices.
            </p>

            <div className="space-y-3 bg-luxury-black/60 border border-luxury-border p-4 rounded-xl text-xs">
              <div className="font-semibold text-luxury-gold uppercase tracking-wider text-[11px]">Step 1: Host the Backend</div>
              <p className="text-zinc-400">
                Upload <code className="text-amber-300">alma-signature-backend.zip</code> to your cPanel hosting subdomain (e.g. <code className="text-amber-300">api.almasignature.com</code>) or deploy to Railway/Render. Import <code className="text-amber-300">database/alma-signature-custom-clean.sql</code> into MySQL.
              </p>

              <div className="font-semibold text-luxury-gold uppercase tracking-wider text-[11px] pt-2">Step 2: Connect to Vercel</div>
              <p className="text-zinc-400">
                In your Vercel Project Settings → <strong>Environment Variables</strong>, add:
              </p>
              <div className="bg-luxury-card p-2.5 rounded font-mono text-[11px] text-amber-300 border border-luxury-border select-all">
                VITE_API_BASE_URL = https://api.almasignature.com
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setShowGuideModal(false)}
                className="px-5 py-2.5 bg-luxury-gold text-luxury-black text-xs font-semibold uppercase tracking-wider rounded-lg hover:bg-luxury-gold-light transition-colors"
              >
                Understood
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
