import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import BrandLogo from './BrandLogo';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { PRODUCTS } from '../data/products';
import { formatINR } from '../lib/format';
import './Header.css';

export default function Header() {
  const { itemCount } = useCart();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [isScrolled, setIsScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState('');
  const searchInputRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setSearchOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [searchOpen]);

  const trimmed = query.trim().toLowerCase();
  const quickMatches = trimmed
    ? PRODUCTS.filter(
        (p) =>
          p.name.toLowerCase().includes(trimmed) ||
          p.category.toLowerCase().includes(trimmed) ||
          p.shortDescription.toLowerCase().includes(trimmed)
      ).slice(0, 4)
    : [];

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const cleaned = query.trim();
    setSearchOpen(false);
    if (cleaned) {
      navigate(`/shop?q=${encodeURIComponent(cleaned)}`);
    } else {
      navigate('/shop');
    }
  };

  const firstName = user?.user_metadata?.full_name?.split(' ')[0];

  return (
    <header className={`site-header ${isScrolled ? 'site-header--scrolled' : ''}`}>
      <div className="container site-header__inner">
        <button
          type="button"
          className="header-mobile-toggle"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
        >
          <span className={`hamburger ${mobileOpen ? 'hamburger--open' : ''}`} />
        </button>

        <div className="site-header__brand">
          <BrandLogo variant="dark" />
        </div>

        <nav className="site-nav" aria-label="Primary Navigation">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `site-nav__link ${isActive ? 'site-nav__link--active' : ''}`
            }
          >
            Home
          </NavLink>
          <NavLink
            to="/shop"
            className={({ isActive }) =>
              `site-nav__link ${isActive ? 'site-nav__link--active' : ''}`
            }
          >
            Shop
          </NavLink>
          <NavLink
            to="/collections"
            className={({ isActive }) =>
              `site-nav__link ${isActive ? 'site-nav__link--active' : ''}`
            }
          >
            Collections
          </NavLink>
          <NavLink
            to="/about"
            className={({ isActive }) =>
              `site-nav__link ${isActive ? 'site-nav__link--active' : ''}`
            }
          >
            Our Story
          </NavLink>
        </nav>

        <div className="site-header__actions">
          <button
            type="button"
            className="header-icon-btn"
            onClick={() => setSearchOpen((o) => !o)}
            aria-label="Search botanical catalog"
            aria-expanded={searchOpen}
          >
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.4" />
              <path d="M16.5 16.5L21 21" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          </button>

          <Link
            to={isAuthenticated ? '/account' : '/login'}
            className="header-icon-btn header-icon-btn--account"
            aria-label={isAuthenticated ? `Account (${firstName || 'Signed in'})` : 'Sign in to account'}
            title={isAuthenticated ? `Signed in as ${firstName || user?.email}` : 'Sign in'}
          >
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="8.5" r="3.75" stroke="currentColor" strokeWidth="1.4" />
              <path
                d="M5 19.5C5.9 15.9 8.7 14 12 14C15.3 14 18.1 15.9 19 19.5"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
            {isAuthenticated && <span className="header-account-dot" aria-hidden="true" />}
          </Link>

          <Link
            to="/cart"
            className="header-icon-btn header-bag-btn"
            aria-label={`Shopping bag with ${itemCount} items`}
          >
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M6.5 8.5H17.5L18.5 20H5.5L6.5 8.5Z"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
              <path
                d="M9 8.5V6.8C9 5.14 10.34 3.8 12 3.8C13.66 3.8 15 5.14 15 6.8V8.5"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
            <span className="header-bag-count" data-testid="cart-badge">
              {itemCount}
            </span>
          </Link>
        </div>
      </div>

      {searchOpen && (
        <div className="search-drawer">
          <div className="container search-drawer__inner">
            <form onSubmit={handleSearchSubmit} className="search-drawer__form">
              <input
                ref={searchInputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search glass terrariums, pillow moss, DIY kits, brass mister..."
                className="search-drawer__input"
                aria-label="Search products"
              />
              <button type="submit" className="btn btn--primary btn--sm">
                Search
              </button>
              <button
                type="button"
                className="search-drawer__close"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
              >
                Close
              </button>
            </form>

            {quickMatches.length > 0 && (
              <div className="search-drawer__results">
                {quickMatches.map((item) => (
                  <Link
                    key={item.id}
                    to={`/product/${item.id}`}
                    className="search-result-item"
                    onClick={() => setSearchOpen(false)}
                  >
                    <img
                      src={item.images[0]}
                      alt={item.name}
                      className="search-result-item__img"
                    />
                    <div>
                      <p className="search-result-item__name">{item.name}</p>
                      <p className="search-result-item__meta">
                        {item.category} · {formatINR(item.price)}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {mobileOpen && (
        <div className="mobile-drawer" role="dialog" aria-label="Mobile Navigation">
          <nav className="mobile-drawer__nav">
            <NavLink to="/" end className="mobile-drawer__link">
              Home
            </NavLink>
            <NavLink to="/shop" className="mobile-drawer__link">
              Shop All
            </NavLink>
            <NavLink to="/collections" className="mobile-drawer__link">
              Collections
            </NavLink>
            <NavLink to="/about" className="mobile-drawer__link">
              Our Story
            </NavLink>
            <NavLink to={isAuthenticated ? '/account' : '/login'} className="mobile-drawer__link">
              {isAuthenticated ? `Account (${firstName || 'Profile'})` : 'Sign In / Register'}
            </NavLink>
            <NavLink to="/cart" className="mobile-drawer__link">
              Shopping Bag ({itemCount})
            </NavLink>
          </nav>
        </div>
      )}
    </header>
  );
}
