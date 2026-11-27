import React from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import masterLogo from '../../assets/alma-master-logo-tight.png';
import headerLogo from '../../assets/alma-master-logo-header.png';

export default function AdminLayout() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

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
      <main className="flex-1 p-6 md:p-10 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
