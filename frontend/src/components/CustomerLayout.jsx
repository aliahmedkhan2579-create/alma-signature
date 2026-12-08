import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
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

  return (
    <div className="min-h-screen flex flex-col bg-luxury-black text-luxury-text antialiased selection:bg-luxury-gold selection:text-luxury-black">
      <LuxuryLoader />
      <ScrollToTop />
      <AnnouncementBar />
      <Navbar />
      <CartDrawer />
      <main className="flex-1">
        <div key={pathname} className="animate-page-enter">
          <Outlet />
        </div>
      </main>
      <Footer />
      <WhatsAppFloat />
    </div>
  );
}
