import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import BrandLogo from './BrandLogo';
import { useConsent } from '../context/ConsentContext';
import { saveNewsletterSubscriber } from '../lib/localStore';
import './Footer.css';

export default function Footer() {
  const { openPreferences } = useConsent();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState(null);

  const handleNewsletter = (e) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!cleaned || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setStatus({ type: 'error', text: 'Please enter a valid email address.' });
      return;
    }
    saveNewsletterSubscriber(cleaned);
    setStatus({
      type: 'success',
      text: 'Thank you. Seasonal notes from our botanical studio will arrive shortly.',
    });
    setEmail('');
  };

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__grid">
          <div className="site-footer__brand">
            <BrandLogo variant="light" />
            <p className="site-footer__tagline">
              A little world of your own. Handcrafted closed glass ecosystems, miniature woodland
              landscapes, and quiet botanical objects composed in Bengaluru.
            </p>
            <div className="site-footer__socials">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="site-footer__social-link"
              >
                Instagram
              </a>
              <a
                href="https://pinterest.com"
                target="_blank"
                rel="noreferrer"
                className="site-footer__social-link"
              >
                Pinterest
              </a>
            </div>
          </div>

          <div className="site-footer__col">
            <h3 className="site-footer__heading">Explore</h3>
            <ul className="site-footer__list">
              <li>
                <Link to="/shop">Shop All Objects</Link>
              </li>
              <li>
                <Link to="/collections">Curated Collections</Link>
              </li>
              <li>
                <Link to="/shop?category=Glass%20Terrariums">Glass Terrariums</Link>
              </li>
              <li>
                <Link to="/shop?category=Miniature%20Forests">Miniature Forests</Link>
              </li>
              <li>
                <Link to="/shop?category=DIY%20Botanical%20Kits">DIY Botanical Kits</Link>
              </li>
              <li>
                <Link to="/about">Our Story</Link>
              </li>
            </ul>
          </div>

          <div className="site-footer__col">
            <h3 className="site-footer__heading">Customer Care</h3>
            <ul className="site-footer__list">
              <li>
                <Link to="/account">My Account</Link>
              </li>
              <li>
                <Link to="/cart">Shopping Bag</Link>
              </li>
              <li>
                <Link to="/about#process">Ecosystem Care Guide</Link>
              </li>
              <li>
                <Link to="/privacy">Privacy Policy</Link>
              </li>
              <li>
                <Link to="/terms">Terms &amp; Conditions</Link>
              </li>
              <li>
                <button
                  type="button"
                  className="site-footer__link-btn"
                  onClick={() => openPreferences(true)}
                >
                  Cookie Settings
                </button>
              </li>
            </ul>
          </div>

          <div className="site-footer__col site-footer__newsletter">
            <h3 className="site-footer__heading">Studio Journal &amp; Dispatch</h3>
            <p className="site-footer__contact">
              14 Lavelle Road, Shanthala Nagar
              <br />
              Bengaluru 560001 · hello@mossandmeridian.in
              <br />
              +91 80 4128 9400
            </p>
            <form onSubmit={handleNewsletter} className="footer-form" noValidate>
              <label htmlFor="footer-newsletter-email" className="sr-only">
                Email address for newsletter
              </label>
              <input
                id="footer-newsletter-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                className="footer-form__input"
              />
              <button type="submit" className="btn btn--ivory btn--sm">
                Subscribe
              </button>
            </form>
            {status && (
              <p
                className={`footer-form__msg ${
                  status.type === 'error' ? 'footer-form__msg--error' : ''
                }`}
              >
                {status.text}
              </p>
            )}
          </div>
        </div>

        <div className="site-footer__bottom">
          <p>© {new Date().getFullYear()} MOSS &amp; MERIDIAN Botanical Atelier. All rights reserved.</p>
          <div className="site-footer__legal">
            <Link to="/privacy">Privacy</Link>
            <Link to="/terms">Terms</Link>
            <Link to="/salesforce">Salesforce SDK</Link>
            <button type="button" onClick={() => openPreferences(true)}>
              Cookie Preferences
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
