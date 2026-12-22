import React, { useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, useLocation, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ConsentProvider, useConsent } from './context/ConsentContext';
import { CartProvider } from './context/CartContext';
import {
  notifySalesforceRouteChange,
  SF_EVENTS,
  trackPersonalizationEvent,
} from './lib/personalization';
import Header from './components/Header';
import Footer from './components/Footer';
import CookieConsent from './components/CookieConsent';
import Toast from './components/Toast';
import ProtectedRoute from './components/ProtectedRoute';

import HomePage from './pages/HomePage';
import ShopPage from './pages/ShopPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CollectionsPage from './pages/CollectionsPage';
import AboutPage from './pages/AboutPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AccountPage from './pages/AccountPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderSuccessPage from './pages/OrderSuccessPage';
import LegalPage from './pages/LegalPage';
import SalesforcePage from './pages/SalesforcePage';

function ScrollToTop() {
  const { pathname, search, hash } = useLocation();
  const { user } = useAuth();
  const { analyticsAllowed } = useConsent();
  const hasMountedRef = useRef(false);

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  useEffect(() => {
    if (hasMountedRef.current) {
      notifySalesforceRouteChange();
    } else {
      hasMountedRef.current = true;
    }

    trackPersonalizationEvent(
      SF_EVENTS.PAGE_VIEW,
      {
        pageType: pathname === '/' ? 'home' : pathname.replace(/^\//, '').split('/')[0],
        url: `${pathname}${search}`,
        title: document.title,
      },
      user ? { id: user.id, email: user.email, fullName: user.user_metadata?.full_name } : null
    );
  }, [pathname, search, user, analyticsAllowed]);

  return null;
}

function NotFoundPage() {
  return (
    <section className="section container" style={{ textAlign: 'center', paddingBlock: '6rem' }}>
      <p className="eyebrow">404 · Page Not Found</p>
      <h1 className="display-lg" style={{ marginTop: '0.65rem', marginBottom: '1rem' }}>
        This path leads back to the conservatory.
      </h1>
      <p className="lead" style={{ marginBottom: '1.75rem' }}>
        The page you requested could not be found.
      </p>
      <Link to="/" className="btn btn--primary">
        Return Home
      </Link>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ConsentProvider>
        <AuthProvider>
          <CartProvider>
            <ScrollToTop />
            <div className="site-shell">
              <Header />
              <main id="main-content">
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/shop" element={<ShopPage />} />
                  <Route path="/product/:id" element={<ProductDetailPage />} />
                  <Route path="/collections" element={<CollectionsPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route
                    path="/account"
                    element={
                      <ProtectedRoute>
                        <AccountPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="/cart" element={<CartPage />} />
                  <Route path="/checkout" element={<CheckoutPage />} />
                  <Route path="/order-success" element={<OrderSuccessPage />} />
                  <Route path="/privacy" element={<LegalPage type="privacy" />} />
                  <Route path="/terms" element={<LegalPage type="terms" />} />
                  <Route path="/salesforce" element={<SalesforcePage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </main>
              <Footer />
              <CookieConsent />
              <Toast />
            </div>
          </CartProvider>
        </AuthProvider>
      </ConsentProvider>
    </BrowserRouter>
  );
}
