import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

// Core Eager Layout & Landing Page (minimal initial payload)
import CustomerLayout from './components/CustomerLayout';
import Home from './pages/Home';

// Lazy-loaded Storefront Pages (downloaded only when visited)
const Shop = lazy(() => import('./pages/Shop'));
const BestSelling = lazy(() => import('./pages/BestSelling'));
const PremiumCollection = lazy(() => import('./pages/PremiumCollection'));
const ClassicCollection = lazy(() => import('./pages/ClassicCollection'));
const ImpressionCollection = lazy(() => import('./pages/ImpressionCollection'));
const Collections = lazy(() => import('./pages/Collections'));
const BundlePage = lazy(() => import('./pages/BundlePage'));
const ProductDetails = lazy(() => import('./pages/ProductDetails'));
const Cart = lazy(() => import('./pages/Cart'));
const Checkout = lazy(() => import('./pages/Checkout'));
const CustomerLogin = lazy(() => import('./pages/CustomerLogin'));
const CustomerRegister = lazy(() => import('./pages/CustomerRegister'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const MyAccount = lazy(() => import('./pages/MyAccount'));
const AboutUs = lazy(() => import('./pages/AboutUs'));
const ContactUs = lazy(() => import('./pages/ContactUs'));
const Reviews = lazy(() => import('./pages/Reviews'));
const ShippingPolicy = lazy(() => import('./pages/ShippingPolicy'));
const ReturnRefundPolicy = lazy(() => import('./pages/ReturnRefundPolicy'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const TermsAndConditions = lazy(() => import('./pages/TermsAndConditions'));

// Lazy-loaded Admin Console (zero bytes sent to regular shoppers)
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminOrders = lazy(() => import('./pages/admin/AdminOrders'));
const AdminProducts = lazy(() => import('./pages/admin/AdminProducts'));
const AdminReviews = lazy(() => import('./pages/admin/AdminReviews'));
const AdminReturns = lazy(() => import('./pages/admin/AdminReturns'));
const AdminCustomers = lazy(() => import('./pages/admin/AdminCustomers'));
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings'));
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin'));

const RouteFallback = () => (
  <div className="min-h-[60vh] flex flex-col items-center justify-center bg-[#070707] text-luxury-gold gap-3">
    <div className="w-8 h-8 rounded-full border border-luxury-gold/30 border-t-luxury-gold animate-spin" aria-hidden="true" />
    <span className="text-[11px] uppercase tracking-[0.26em] text-zinc-400 font-serif">
      Preparing Atelier
    </span>
  </div>
);

export default function App() {
  return (
    <BrowserRouter>
        <AuthProvider>
          <CartProvider>
            <Suspense fallback={<RouteFallback />}>
              <Routes>
              {/* Customer Storefront Routes */}
              <Route element={<CustomerLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/shop" element={<Shop />} />
                <Route path="/alma-perfumes-collection" element={<Shop />} />
                <Route path="/best-selling" element={<BestSelling />} />

                {/* Collections & Aliases */}
                <Route path="/collection/premium" element={<PremiumCollection />} />
                <Route path="/premium-collection" element={<PremiumCollection />} />
                <Route path="/collection/classic" element={<ClassicCollection />} />
                <Route path="/classic-collection" element={<ClassicCollection />} />
                <Route path="/collection/impressions" element={<ImpressionCollection />} />
                <Route path="/collections" element={<Collections />} />
                <Route path="/bundle" element={<BundlePage />} />

                {/* Product Details */}
                <Route path="/product/:slug" element={<ProductDetails />} />

                {/* Public Customer Reviews */}
                <Route path="/reviews" element={<Reviews />} />

                {/* Commerce Flows */}
                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<Checkout />} />

                {/* Authentication */}
                <Route path="/login" element={<CustomerLogin />} />
                <Route path="/register" element={<CustomerRegister />} />
                <Route path="/signup" element={<CustomerRegister />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/my-account" element={<MyAccount />} />

                {/* Brand & Policies with Aliases */}
                <Route path="/about" element={<AboutUs />} />
                <Route path="/about-us" element={<AboutUs />} />
                <Route path="/contact" element={<ContactUs />} />
                <Route path="/contact-us" element={<ContactUs />} />
                <Route path="/shipping-policy" element={<ShippingPolicy />} />
                <Route path="/return-policy" element={<ReturnRefundPolicy />} />
                <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                <Route path="/terms" element={<TermsAndConditions />} />
                <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
              </Route>

              {/* Dedicated Admin Login Route */}
              <Route path="/admin/login" element={<AdminLogin />} />

              {/* Admin Console Routes */}
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboard />} />
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="orders" element={<AdminOrders />} />
                <Route path="products" element={<AdminProducts />} />
                <Route path="reviews" element={<AdminReviews />} />
                <Route path="returns" element={<AdminReturns />} />
                <Route path="customers" element={<AdminCustomers />} />
                <Route path="settings" element={<AdminSettings />} />
              </Route>

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
