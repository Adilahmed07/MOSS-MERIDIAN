import React from 'react';
import { Link } from 'react-router-dom';
import { useConsent } from '../context/ConsentContext';

export default function LegalPage({ type = 'privacy' }) {
  const { openPreferences } = useConsent();
  const isPrivacy = type === 'privacy';

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: '760px' }}>
        <p className="eyebrow">MOSS &amp; MERIDIAN · Legal</p>
        <h1 className="display-lg" style={{ marginTop: '0.6rem', marginBottom: '1.5rem' }}>
          {isPrivacy ? 'Privacy Policy & Cookie Notice' : 'Terms & Conditions'}
        </h1>

        {isPrivacy ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', color: 'var(--ink-muted)' }}>
            <p className="lead">
              We treat your personal data with the same stewardship we bring to our botanical
              habitats—minimal collection, transparent consent, and zero silent tracking.
            </p>
            <h2 className="display-md" style={{ marginTop: '0.75rem' }}>
              Essential Storage &amp; Authentication
            </h2>
            <p>
              Essential browser storage keeps your shopping bag items intact across page refreshes
              and preserves your cookie preference. Account passwords are salted and cryptographically
              hashed in the browser using Web Crypto PBKDF2-SHA256 before persistence—plaintext
              passwords are never stored in localStorage, sessionStorage, or client code.
            </p>
            <h2 className="display-md" style={{ marginTop: '0.75rem' }}>
              Optional Analytics &amp; Personalization
            </h2>
            <p>
              Product view, cart, and order telemetry intended for future Salesforce Personalization
              integration remains inactive until you explicitly enable Analytics consent. You may
              update or withdraw your consent at any time.
            </p>
            <div style={{ marginTop: '0.75rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => openPreferences(true)}
              >
                Manage Cookie Preferences
              </button>
              <Link to="/" className="btn btn--outline">
                Return Home
              </Link>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', color: 'var(--ink-muted)' }}>
            <p className="lead">
              Every MOSS &amp; MERIDIAN creation is composed with living botanical material, making
              each vessel subtly unique in moss contour, stone grain, and foliage posture.
            </p>
            <h2 className="display-md" style={{ marginTop: '0.75rem' }}>
              Living Ecosystems &amp; Care
            </h2>
            <p>
              Orders placed on this showcase storefront use a simulated demo checkout flow—no real
              financial transactions are executed. Actual botanical commissions include a 14-day
              studio acclimatization period and printed care guidance.
            </p>
            <div style={{ marginTop: '0.75rem' }}>
              <Link to="/shop" className="btn btn--primary">
                Explore the Collection
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
