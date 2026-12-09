import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { FiShoppingBag, FiUser, FiSearch, FiMenu, FiX, FiShield, FiPhone } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useScrolled } from '../hooks/useMotion';
import masterLogo from '../assets/alma-master-logo-tight.webp';
import headerLogo from '../assets/alma-master-logo-header.webp';

export const Navbar = () => {
  const { totalItems, setIsCartOpen, lastAddedTimestamp } = useCart();
  const { user, isAdmin } = useAuth();
  const scrolled = useScrolled(16);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      const t = setTimeout(() => searchInputRef.current?.focus(), 60);
      return () => clearTimeout(t);
    }
  }, [searchOpen]);

  // Close drawers/overlays cleanly on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  // Close overlays on Escape key
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setMobileMenuOpen(false);
    }
  };

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'Shop', path: '/shop' },
    { label: 'Premium Perfumes', path: '/collection/premium', highlight: true },
    { label: 'Classic Impressions', path: '/collection/classic' },
    { label: 'Collections', path: '/collections' },
    { label: 'Reviews', path: '/reviews' },
    { label: 'About', path: '/about' },
    { label: 'Contact', path: '/contact' }
  ];

  return (
    <header
      className={`sticky top-0 z-40 w-full overflow-x-clip backdrop-blur-md border-b transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        scrolled
          ? 'bg-[#070707]/95 border-luxury-gold/30 shadow-[0_12px_35px_rgba(0,0,0,0.85)]'
          : 'bg-luxury-black/90 border-luxury-border/80'
      }`}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
        {/* Mobile Hamburger Toggle */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-expanded={mobileMenuOpen}
          aria-label={mobileMenuOpen ? "Close main navigation menu" : "Open main navigation menu"}
          className="lg:hidden p-1.5 sm:p-2 text-zinc-300 hover:text-luxury-gold transition-transform duration-200 active:scale-90 focus:outline-none focus:ring-1 focus:ring-luxury-gold rounded flex-shrink-0"
        >
          {mobileMenuOpen ? <FiX className="w-6 h-6 animate-fadeIn" /> : <FiMenu className="w-6 h-6" />}
        </button>

        {/* Main Brand Section: Logo + Atelier Contact */}
        <div className="flex items-center gap-3 xl:gap-4 flex-shrink-0 min-w-0">
          <Link to="/" className="flex items-center gap-2 group py-1" aria-label="Alma Signature Home">
            <img
              src={headerLogo}
              alt="Alma Signature Luxury Perfumes"
              className="header-logo-img h-9 sm:h-10 xl:h-12 w-auto max-w-[100px] sm:max-w-[110px] xl:max-w-[130px] object-contain transition-transform group-hover:scale-[1.03] duration-300 drop-shadow-[0_2px_8px_rgba(212,175,55,0.25)]"
            />
          </Link>

          {/* Quick Contact Coordinates (Visible only on ultra-wide screens to prevent nav crowding) */}
          <div className="hidden 2xl:flex items-center gap-2 pl-4 border-l border-luxury-border/60 text-xs text-zinc-400 whitespace-nowrap">
            <FiPhone className="text-luxury-gold w-3 h-3 flex-shrink-0" />
            <span>0336 3468045</span>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center justify-center gap-2.5 xl:gap-5 min-w-0" aria-label="Main Navigation">
          {navLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              className={({ isActive }) =>
                `text-[10px] xl:text-[11px] uppercase tracking-[0.03em] xl:tracking-[0.08em] whitespace-nowrap font-medium transition-colors duration-200 hover:text-luxury-gold py-1 relative after:content-[""] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-luxury-gold after:transition-transform after:duration-300 after:origin-left ${
                  isActive
                    ? 'text-luxury-gold font-semibold after:scale-x-100'
                    : link.highlight
                    ? 'text-yellow-400/90 font-semibold after:scale-x-0 hover:after:scale-x-100'
                    : 'text-zinc-300 after:scale-x-0 hover:after:scale-x-100'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Action Controls */}
        <div className="flex items-center gap-1 sm:gap-2.5 flex-shrink-0">
          {/* Search Toggle */}
          <button
            onClick={() => setSearchOpen(!searchOpen)}
            aria-expanded={searchOpen}
            aria-label="Search Fragrances"
            title="Search Fragrances"
            className={`p-1.5 sm:p-2 transition-all duration-200 active:scale-90 focus:outline-none focus:ring-1 focus:ring-luxury-gold rounded ${
              searchOpen ? 'text-luxury-gold bg-luxury-gold/10' : 'text-zinc-300 hover:text-luxury-gold'
            }`}
          >
            <FiSearch className="w-5 h-5" />
          </button>

          {/* Admin Dashboard shortcut if admin */}
          {isAdmin && (
            <Link
              to="/admin"
              title="Management Console"
              className="hidden md:inline-flex items-center gap-1 px-2 py-1 bg-luxury-gold/15 border border-luxury-gold/40 text-luxury-gold rounded text-[10px] font-semibold uppercase tracking-wider hover:bg-luxury-gold/25 active:scale-95 transition-all whitespace-nowrap"
            >
              <FiShield className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">Admin</span>
            </Link>
          )}

          {/* Account Link */}
          <Link
            to={user ? '/my-account' : '/login'}
            aria-label={user ? `My Account (${user.name})` : "Sign In to Account"}
            title={user ? `My Account (${user.name})` : "Sign In to Account"}
            className="p-1.5 sm:p-2 text-zinc-300 hover:text-luxury-gold active:scale-90 transition-all duration-200 focus:outline-none focus:ring-1 focus:ring-luxury-gold rounded"
          >
            <FiUser className="w-5 h-5" />
          </Link>

          {/* Cart Drawer Trigger with Micro-Bounce & Popping Badge */}
          <button
            onClick={() => setIsCartOpen(true)}
            aria-label={`Shopping Bag (${totalItems} ${totalItems === 1 ? 'item' : 'items'})`}
            title={`Shopping Bag (${totalItems} ${totalItems === 1 ? 'item' : 'items'})`}
            className="relative p-1.5 sm:p-2 text-zinc-300 hover:text-luxury-gold active:scale-90 transition-all duration-200 focus:outline-none focus:ring-1 focus:ring-luxury-gold rounded"
          >
            <FiShoppingBag
              key={`bag-${lastAddedTimestamp}`}
              className={`w-5 h-5 ${lastAddedTimestamp > 0 ? 'animate-cart-bounce text-luxury-gold' : ''}`}
            />
            {totalItems > 0 && (
              <span
                key={`count-${totalItems}-${lastAddedTimestamp}`}
                className="animate-badge-pop absolute -top-0.5 -right-0.5 bg-luxury-gold text-luxury-black font-bold text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-mono shadow-sm"
              >
                {totalItems}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Smooth Expandable Search Input Bar */}
      <div
        className={`grid transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          searchOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
        }`}
      >
        <div className="overflow-hidden bg-luxury-card border-b border-luxury-border">
          <form onSubmit={handleSearchSubmit} className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-2">
            <FiSearch className="text-luxury-gold flex-shrink-0" />
            <input
              ref={searchInputRef}
              type="search"
              placeholder="Search perfumes by name, notes (e.g. oud, amber, bergamot), or collection..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  e.preventDefault();
                  setSearchOpen(false);
                }
              }}
              tabIndex={searchOpen ? 0 : -1}
              className="w-full bg-transparent border-none text-white placeholder-zinc-500 text-sm focus:outline-none"
            />
            <button
              type="submit"
              tabIndex={searchOpen ? 0 : -1}
              className="btn-sheen px-4 py-1.5 bg-luxury-gold text-luxury-black text-xs uppercase font-semibold tracking-wider rounded hover:bg-luxury-gold-light active:scale-95 transition-all"
            >
              Search
            </button>
            <button
              type="button"
              tabIndex={searchOpen ? 0 : -1}
              onClick={() => setSearchOpen(false)}
              className="p-1 text-zinc-400 hover:text-white text-xs transition-colors"
              aria-label="Close search"
            >
              <FiX className="w-5 h-5" />
            </button>
          </form>
        </div>
      </div>

      {/* Smooth Mobile Drawer Menu with Staggered Entrances */}
      <div
        className={`lg:hidden grid transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          mobileMenuOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
        }`}
      >
        <div className="overflow-hidden bg-luxury-card border-b border-luxury-border">
          <div className="px-6 py-6 space-y-4">
            {/* Mobile Master Brand Logo with Tagline */}
            <div className="flex justify-center pb-4 border-b border-luxury-border/60">
              <Link to="/" onClick={() => setMobileMenuOpen(false)}>
                <img
                  src={masterLogo}
                  alt="Alma Signature — Crafted with 100% Pure Imported Perfume Oils"
                  className="w-[120px] max-w-[125px] h-auto object-contain drop-shadow-[0_2px_10px_rgba(212,175,55,0.3)]"
                />
              </Link>
            </div>
            <nav className="flex flex-col space-y-1" aria-label="Mobile Navigation">
              {navLinks.map((link, idx) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  tabIndex={mobileMenuOpen ? 0 : -1}
                  style={{
                    transitionDelay: mobileMenuOpen ? `${idx * 35}ms` : '0ms',
                    transform: mobileMenuOpen ? 'translate3d(0, 0, 0)' : 'translate3d(-8px, 0, 0)',
                    opacity: mobileMenuOpen ? 1 : 0
                  }}
                  className={`text-sm uppercase tracking-wider py-2.5 border-b border-luxury-border/40 transition-all duration-300 ${
                    link.highlight ? 'text-luxury-gold font-semibold' : 'text-zinc-200 hover:text-luxury-gold'
                  }`}
                >
                  {link.label}
                </Link>
              ))}

              {isAdmin && (
                <Link
                  to="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  tabIndex={mobileMenuOpen ? 0 : -1}
                  className="text-sm uppercase tracking-wider py-2.5 text-yellow-300 font-semibold flex items-center gap-2"
                >
                  <FiShield className="w-4 h-4" /> Admin Console
                </Link>
              )}

              <div className="pt-3 flex flex-col gap-2">
                {user ? (
                  <Link
                    to="/my-account"
                    onClick={() => setMobileMenuOpen(false)}
                    tabIndex={mobileMenuOpen ? 0 : -1}
                    className="w-full py-2.5 text-center bg-luxury-gold/15 text-luxury-gold border border-luxury-gold/40 rounded text-xs uppercase tracking-wider font-semibold"
                  >
                    My Patron Account ({user.name})
                  </Link>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      to="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      tabIndex={mobileMenuOpen ? 0 : -1}
                      className="py-2.5 text-center border border-luxury-gold text-luxury-gold rounded text-xs uppercase tracking-wider font-semibold"
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setMobileMenuOpen(false)}
                      tabIndex={mobileMenuOpen ? 0 : -1}
                      className="py-2.5 text-center bg-luxury-gold text-luxury-black rounded text-xs uppercase tracking-wider font-semibold"
                    >
                      Register
                    </Link>
                  </div>
                )}
              </div>

              {/* Mobile Contact Line */}
              <div className="pt-4 border-t border-luxury-border/60 text-xs text-zinc-400 space-y-1">
                <div className="flex items-center gap-2">
                  <FiPhone className="text-luxury-gold w-3.5 h-3.5" />
                  <span>Concierge: 0336 3468045</span>
                </div>
                <div className="text-[11px] text-zinc-500 pl-5.5">
                  Karachi Delivery: Free · Rs. 250 Nationwide
                </div>
              </div>
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
