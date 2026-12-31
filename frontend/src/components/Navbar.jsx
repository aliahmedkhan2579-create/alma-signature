import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { FiShoppingBag, FiUser, FiSearch, FiMenu, FiX, FiShield, FiPhone, FiChevronDown, FiArrowRight } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useScrolled, usePrefersReducedMotion } from '../hooks/useMotion';
import { api } from '../services/api';
import { resolveProductMedia } from '../utils/productAssets';
import masterLogo from '../assets/alma-master-logo-tight.webp';
import headerLogo from '../assets/alma-master-logo-header.webp';

const LUXURY_EASE = [0.22, 1, 0.36, 1];

export const Navbar = () => {
  const { totalItems, setIsCartOpen, lastAddedTimestamp } = useCart();
  const { user, isAdmin } = useAuth();
  const scrolled = useScrolled(16);
  const prefersReduced = usePrefersReducedMotion();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [collectionsDropdownOpen, setCollectionsDropdownOpen] = useState(false);
  const [catalogProducts, setCatalogProducts] = useState([]);

  const searchInputRef = useRef(null);
  const dropdownTimerRef = useRef(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      const t = setTimeout(() => searchInputRef.current?.focus(), 80);
      if (catalogProducts.length === 0) {
        api.getProducts().then((res) => {
          if (res?.success && Array.isArray(res.data)) {
            setCatalogProducts(res.data);
          }
        }).catch(() => {});
      }
      return () => clearTimeout(t);
    }
  }, [searchOpen, catalogProducts.length]);

  // Close drawers/overlays cleanly on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setCollectionsDropdownOpen(false);
  }, [pathname]);

  // Close overlays on Escape key
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setMobileMenuOpen(false);
        setCollectionsDropdownOpen(false);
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

  const quickMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q || catalogProducts.length === 0) return [];
    return catalogProducts
      .filter((p) => {
        const title = (p.title || p.name || '').toLowerCase();
        const notes = `${p.top_notes || ''} ${p.heart_notes || ''} ${p.base_notes || ''}`.toLowerCase();
        const cats = (p.categories || []).join(' ').toLowerCase();
        return title.includes(q) || notes.includes(q) || cats.includes(q);
      })
      .slice(0, 4);
  }, [searchQuery, catalogProducts]);

  const openDropdown = () => {
    if (dropdownTimerRef.current) clearTimeout(dropdownTimerRef.current);
    setCollectionsDropdownOpen(true);
  };

  const closeDropdownDelayed = () => {
    if (dropdownTimerRef.current) clearTimeout(dropdownTimerRef.current);
    dropdownTimerRef.current = setTimeout(() => {
      setCollectionsDropdownOpen(false);
    }, 150);
  };

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'Shop', path: '/shop' },
    { label: 'Premium Perfumes', path: '/collection/premium', highlight: true },
    { label: 'Classic Impressions', path: '/collection/classic' },
    {
      label: 'Collections',
      path: '/collections',
      dropdown: [
        { label: 'All Portfolios', desc: 'Complete Maison Overview', path: '/collections' },
        { label: 'Premium Perfumes', desc: 'Haute Parfumerie Reserve', path: '/collection/premium' },
        { label: 'Classic Impressions', desc: 'Refined Daily Signatures', path: '/collection/classic' },
        { label: 'Signature Impressions', desc: 'Men · Unisex · Female', path: '/collection/impressions' }
      ]
    },
    { label: 'Reviews', path: '/reviews' },
    { label: 'About', path: '/about' },
    { label: 'Contact', path: '/contact' }
  ];

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] border-b ${
        scrolled
          ? 'bg-[#060606]/95 backdrop-blur-xl border-luxury-gold/35 shadow-[0_14px_40px_rgba(0,0,0,0.88)]'
          : 'bg-luxury-black/85 backdrop-blur-md border-luxury-border/70'
      }`}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
        {/* Mobile Hamburger Toggle */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-expanded={mobileMenuOpen}
          aria-label={mobileMenuOpen ? 'Close main navigation menu' : 'Open main navigation menu'}
          className="lg:hidden p-1.5 sm:p-2 text-zinc-300 hover:text-luxury-gold transition-transform duration-200 active:scale-90 focus:outline-none focus:ring-1 focus:ring-luxury-gold rounded flex-shrink-0"
        >
          {mobileMenuOpen ? <FiX className="w-6 h-6 animate-fadeIn" /> : <FiMenu className="w-6 h-6" />}
        </button>

        {/* Main Brand Section: Authentic Official Alma Signature Logo */}
        <div className="flex items-center gap-3 xl:gap-4 flex-shrink-0 min-w-0">
          <Link to="/" className="flex items-center gap-2 group py-1" aria-label="Alma Signature Home">
            <img
              src={headerLogo}
              alt="Alma Signature Luxury Perfumes"
              className="header-logo-img h-9 sm:h-10 xl:h-12 w-auto max-w-[100px] sm:max-w-[110px] xl:max-w-[130px] object-contain transition-transform group-hover:scale-[1.03] duration-300 drop-shadow-[0_2px_8px_rgba(212,175,55,0.25)]"
            />
          </Link>

          <div className="hidden 2xl:flex items-center gap-2 pl-4 border-l border-luxury-border/60 text-xs text-zinc-400 whitespace-nowrap">
            <FiPhone className="text-luxury-gold w-3 h-3 flex-shrink-0" />
            <span>0336 3468045</span>
          </div>
        </div>

        {/* Desktop Navigation Links with Animated Active Gold Indicator & Dropdown */}
        <nav className="hidden lg:flex items-center justify-center gap-2.5 xl:gap-5 min-w-0" aria-label="Main Navigation">
          {navLinks.map((link) => {
            if (link.dropdown) {
              const isDropdownActive =
                pathname === '/collections' ||
                pathname.startsWith('/collection/');

              return (
                <div
                  key={link.path}
                  className="relative"
                  onMouseEnter={openDropdown}
                  onMouseLeave={closeDropdownDelayed}
                >
                  <div className="flex items-center gap-1">
                    <NavLink
                      to={link.path}
                      className={({ isActive }) =>
                        `text-[10px] xl:text-[11px] uppercase tracking-[0.03em] xl:tracking-[0.08em] whitespace-nowrap font-medium transition-colors duration-200 hover:text-luxury-gold py-1.5 relative flex items-center gap-1 ${
                          isActive || isDropdownActive ? 'text-luxury-gold font-semibold' : 'text-zinc-300'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <span>{link.label}</span>
                          <FiChevronDown
                            className={`w-3 h-3 transition-transform duration-200 ${
                              collectionsDropdownOpen ? 'rotate-180 text-luxury-gold' : ''
                            }`}
                          />
                          {isActive && (
                            <motion.span
                              layoutId="navbar-active-indicator"
                              transition={{ duration: 0.35, ease: LUXURY_EASE }}
                              className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-luxury-gold-dark via-luxury-gold-light to-luxury-gold"
                            />
                          )}
                        </>
                      )}
                    </NavLink>
                  </div>

                  {/* Sophisticated Dropdown Panel */}
                  <AnimatePresence>
                    {collectionsDropdownOpen && (
                      <motion.div
                        initial={prefersReduced ? false : { opacity: 0, y: 8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={prefersReduced ? false : { opacity: 0, y: 6, scale: 0.98 }}
                        transition={{ duration: 0.22, ease: LUXURY_EASE }}
                        onMouseEnter={openDropdown}
                        onMouseLeave={closeDropdownDelayed}
                        className="absolute left-1/2 -translate-x-1/2 top-full pt-3 z-50 w-64"
                      >
                        <div className="bg-[#0e0e0e]/98 backdrop-blur-xl border border-luxury-gold/35 rounded-xl p-2 shadow-[0_20px_50px_rgba(0,0,0,0.9)] space-y-1">
                          {link.dropdown.map((sub) => (
                            <Link
                              key={sub.path}
                              to={sub.path}
                              onClick={() => setCollectionsDropdownOpen(false)}
                              className="block px-3.5 py-2.5 rounded-lg hover:bg-luxury-gold/10 border border-transparent hover:border-luxury-gold/25 transition-all group"
                            >
                              <span className="text-xs font-serif text-white group-hover:text-luxury-gold block transition-colors">
                                {sub.label}
                              </span>
                              <span className="text-[10px] text-zinc-500 block">
                                {sub.desc}
                              </span>
                            </Link>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            }

            return (
              <NavLink
                key={link.path}
                to={link.path}
                className={({ isActive }) =>
                  `text-[10px] xl:text-[11px] uppercase tracking-[0.03em] xl:tracking-[0.08em] whitespace-nowrap font-medium transition-colors duration-200 hover:text-luxury-gold py-1.5 relative ${
                    isActive
                      ? 'text-luxury-gold font-semibold'
                      : link.highlight
                      ? 'text-yellow-400/90 font-semibold'
                      : 'text-zinc-300'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{link.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="navbar-active-indicator"
                        transition={{ duration: 0.35, ease: LUXURY_EASE }}
                        className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-luxury-gold-dark via-luxury-gold-light to-luxury-gold"
                      />
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Action Controls */}
        <div className="flex items-center gap-1 sm:gap-2.5 flex-shrink-0">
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

          <Link
            to={user ? '/my-account' : '/login'}
            aria-label={user ? `My Account (${user.name})` : 'Sign In to Account'}
            title={user ? `My Account (${user.name})` : 'Sign In to Account'}
            className="p-1.5 sm:p-2 text-zinc-300 hover:text-luxury-gold active:scale-90 transition-all duration-200 focus:outline-none focus:ring-1 focus:ring-luxury-gold rounded"
          >
            <FiUser className="w-5 h-5" />
          </Link>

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

      {/* Expandable Search Bar with Live Catalog Quick-Match Suggestions */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={prefersReduced ? false : { opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: LUXURY_EASE }}
            className="overflow-hidden bg-[#0e0e0e] border-b border-luxury-gold/25"
          >
            <div className="max-w-2xl mx-auto px-4 py-3.5 space-y-2.5">
              <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
                <FiSearch className="text-luxury-gold flex-shrink-0" />
                <input
                  ref={searchInputRef}
                  type="search"
                  placeholder="Search perfumes by name, notes (e.g. saffron, oud, jasmine), or collection..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      e.preventDefault();
                      setSearchOpen(false);
                    }
                  }}
                  className="w-full bg-transparent border-none text-white placeholder-zinc-500 text-sm focus:outline-none"
                />
                <button
                  type="submit"
                  className="btn-sheen px-4 py-1.5 bg-luxury-gold text-luxury-black text-xs uppercase font-semibold tracking-wider rounded hover:bg-luxury-gold-light active:scale-95 transition-all"
                >
                  Search
                </button>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="p-1 text-zinc-400 hover:text-white text-xs transition-colors"
                  aria-label="Close search"
                >
                  <FiX className="w-5 h-5" />
                </button>
              </form>

              {quickMatches.length > 0 && (
                <div className="pt-2 border-t border-luxury-border/60 grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {quickMatches.map((item) => {
                    const priceVal = Number(
                      item.sale_price !== null && item.sale_price < item.regular_price
                        ? item.sale_price
                        : item.price || item.regular_price
                    );
                    return (
                      <Link
                        key={item.id}
                        to={`/product/${item.slug}`}
                        onClick={() => setSearchOpen(false)}
                        className="flex items-center justify-between gap-3 p-2 rounded-lg bg-[#141414] border border-luxury-border/70 hover:border-luxury-gold/50 transition-colors group"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={resolveProductMedia(item).webp300}
                            alt={item.title || item.name}
                            onError={(e) => { e.target.onerror = null; e.target.src = resolveProductMedia(item).fallbackUrl; }}
                            className="w-9 h-9 object-contain rounded bg-black flex-shrink-0"
                          />
                          <div className="min-w-0">
                            <span className="text-xs font-serif text-white group-hover:text-luxury-gold block truncate">
                              {item.title || item.name}
                            </span>
                            <span className="text-[10px] text-zinc-500 font-mono">
                              Rs. {priceVal.toLocaleString()}
                            </span>
                          </div>
                        </div>
                        <FiArrowRight className="w-3.5 h-3.5 text-zinc-500 group-hover:text-luxury-gold flex-shrink-0" />
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Smooth Mobile Drawer Menu with Staggered Entrances */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={prefersReduced ? false : { opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: LUXURY_EASE }}
            className="lg:hidden overflow-hidden bg-luxury-card border-b border-luxury-border"
          >
            <div className="px-6 py-6 space-y-4">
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
                  <motion.div
                    key={link.path}
                    initial={prefersReduced ? false : { opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.25, delay: Math.min(idx * 0.035, 0.24), ease: LUXURY_EASE }}
                  >
                    <Link
                      to={link.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`block text-sm uppercase tracking-wider py-2.5 border-b border-luxury-border/40 transition-colors ${
                        link.highlight ? 'text-luxury-gold font-semibold' : 'text-zinc-200 hover:text-luxury-gold'
                      }`}
                    >
                      {link.label}
                    </Link>
                  </motion.div>
                ))}

                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileMenuOpen(false)}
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
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
