import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { usePrefersReducedMotion } from '../hooks/useMotion';
import AnnouncementBar from './AnnouncementBar';
import Navbar from './Navbar';
import CartDrawer from './CartDrawer';
import Footer from './Footer';
import LuxuryLoader from './LuxuryLoader';
import WhatsAppFloat from './WhatsAppFloat';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function CustomerLayout() {
  const { pathname } = useLocation();
  const prefersReduced = usePrefersReducedMotion();

  return (
    <div className="min-h-screen flex flex-col bg-[#070707] text-luxury-text antialiased selection:bg-luxury-gold selection:text-luxury-black">
      <LuxuryLoader />
      <ScrollToTop />
      <AnnouncementBar />
      <Navbar />
      <CartDrawer />
      <main className="flex-1 bg-[#070707]">
        <motion.div
          key={pathname}
          initial={prefersReduced ? false : { opacity: 0, y: 7 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
        >
          <Outlet />
        </motion.div>
      </main>
      <Footer />
      <WhatsAppFloat />
    </div>
  );
}
