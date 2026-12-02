import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { FiShoppingBag, FiUser, FiSearch, FiMenu, FiX, FiShield, FiPhone } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import masterLogo from '../assets/alma-master-logo-tight.webp';
import headerLogo from '../assets/alma-master-logo-header.webp';

export const Navbar = () => {
  const { totalItems, setIsCartOpen } = useCart();
  const { user, isAdmin } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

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
    <header className="sticky top-0 z-40 w-full overflow-x-clip bg-luxury-black/95 backdrop-blur-md border-b border-luxury-border/80 transition-all">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
        {/* Mobile Hamburger Toggle */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label={mobileMenuOpen ? "Close main navigation menu" : "Open main navigation menu"}
          className="lg:hidden p-1.5 sm:p-2 text-zinc-300 hover:text-luxury-gold transition-colors focus:outline-none focus:ring-1 focus:ring-luxury-gold rounded flex-shrink-0"
        >
          {mobileMenuOpen ? <FiX className="w-6 h-6" /> : <FiMenu className="w-6 h-6" />}
        </button>

        {/* Main Brand Section: Logo + Atelier Contact */}
        <div className="flex items-center gap-3 xl:gap-4 flex-shrink-0 min-w-0">
          <Link to="/" className="flex items-center gap-2 group py-1" aria-label="Alma Signature Home">
            <img
              src={headerLogo}
              alt="Alma Signature Luxury Perfumes"
              className="header-logo-img h-9 sm:h-10 xl:h-12 w-auto max-w-[100px] sm:max-w-[110px] xl:max-w-[130px] object-contain transition-transform group-hover:scale-[1.02] duration-300 drop-shadow-[0_2px_8px_rgba(212,175,55,0.25)]"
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
                `text-[10px] xl:text-[11px] uppercase tracking-[0.03em] xl:tracking-[0.08em] whitespace-nowrap font-medium transition-colors hover:text-luxury-gold py-1 relative ${
                  isActive
                    ? 'text-luxury-gold font-semibold after:content-[""] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-luxury-gold'
                    : link.highlight
                    ? 'text-yellow-400/90 font-semibold'
                    : 'text-zinc-300'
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
            aria-label="Search Fragrances"
            title="Search Fragrances"
            className="p-1.5 sm:p-2 text-zinc-300 hover:text-luxury-gold transition-colors focus:outline-none focus:ring-1 focus:ring-luxury-gold rounded"
          >
            <FiSearch className="w-5 h-5" />
          </button>

          {/* Admin Dashboard shortcut if admin */}
          {isAdmin && (
            <Link
              to="/admin"
              title="Management Console"
              className="hidden md:inline-flex items-center gap-1 px-2 py-1 bg-luxury-gold/15 border border-luxury-gold/40 text-luxury-gold rounded text-[10px] font-semibold uppercase tracking-wider hover:bg-luxury-gold/25 transition-colors whitespace-nowrap"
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
            className="p-1.5 sm:p-2 text-zinc-300 hover:text-luxury-gold transition-colors focus:outline-none focus:ring-1 focus:ring-luxury-gold rounded"
          >
            <FiUser className="w-5 h-5" />
          </Link>

          {/* Cart Drawer Trigger */}
          <button
            onClick={() => setIsCartOpen(true)}
            aria-label={`Shopping Bag (${totalItems} ${totalItems === 1 ? 'item' : 'items'})`}
            title={`Shopping Bag (${totalItems} ${totalItems === 1 ? 'item' : 'items'})`}
            className="relative p-1.5 sm:p-2 text-zinc-300 hover:text-luxury-gold transition-colors focus:outline-none focus:ring-1 focus:ring-luxury-gold rounded"
          >
            <FiShoppingBag className="w-5 h-5" />
            {totalItems > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-luxury-gold text-luxury-black font-bold text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-mono">
                {totalItems}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Expandable Search Input Bar */}
      {searchOpen && (
        <div className="bg-luxury-card border-b border-luxury-border px-4 py-3 animate-fadeIn">
          <form onSubmit={handleSearchSubmit} className="max-w-2xl mx-auto flex items-center gap-2">
            <FiSearch className="text-luxury-gold flex-shrink-0" />
            <input
              type="search"
              placeholder="Search perfumes by name, notes (e.g. oud, amber, bergamot), or collection..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus
              className="w-full bg-transparent border-none text-white placeholder-zinc-500 text-sm focus:outline-none"
            />
            <button
              type="submit"
              className="px-4 py-1.5 bg-luxury-gold text-luxury-black text-xs uppercase font-semibold tracking-wider rounded hover:bg-luxury-gold-light"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              className="p-1 text-zinc-400 hover:text-white text-xs"
              aria-label="Close search"
            >
              <FiX className="w-5 h-5" />
            </button>
          </form>
        </div>
      )}

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-luxury-card border-b border-luxury-border px-6 py-6 space-y-4 animate-fadeIn">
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
          <nav className="flex flex-col space-y-3" aria-label="Mobile Navigation">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`text-sm uppercase tracking-wider py-2 border-b border-luxury-border/40 ${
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
                className="text-sm uppercase tracking-wider py-2 text-yellow-300 font-semibold flex items-center gap-2"
              >
                <FiShield className="w-4 h-4" /> Admin Console
              </Link>
            )}

            <div className="pt-2 flex flex-col gap-2">
              {user ? (
                <Link
                  to="/my-account"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-2.5 text-center bg-luxury-gold/15 text-luxury-gold border border-luxury-gold/40 rounded text-xs uppercase tracking-wider font-semibold"
                >
                  My Patron Account ({user.name})
                </Link>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-2.5 text-center border border-luxury-gold text-luxury-gold rounded text-xs uppercase tracking-wider font-semibold"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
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
                Karachi Delivery: Free · Flat Rs. 250 Nationwide
              </div>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Navbar;
