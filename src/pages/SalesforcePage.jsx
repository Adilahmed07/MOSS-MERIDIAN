import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useConsent } from '../context/ConsentContext';
import { useAuth } from '../context/AuthContext';
import {
  getPersonalizationDiagnostics,
  saveCustomBeaconUrl,
  SF_EVENTS,
  trackPersonalizationEvent,
} from '../lib/personalization';
import './SalesforcePage.css';

const RECOMMENDED_SITEMAP = `// MOSS & MERIDIAN — Salesforce Data Cloud / Personalization Sitemap
SalesforceInteractions.init({
  cookieDomain: window.location.hostname,
  consents: [
    {
      provider: 'MossAndMeridian',
      purpose: SalesforceInteractions.ConsentPurpose.Tracking,
      status: SalesforceInteractions.ConsentStatus.OptIn,
    },
  ],
}).then(() => {
  const getAttr = (selector, attr) => {
    const el = document.querySelector(selector);
    return el ? el.getAttribute(attr) : undefined;
  };

  const sitemapConfig = {
    global: {
      listeners: [
        SalesforceInteractions.listener('click', '[data-sf-action="add-to-cart"]', (e) => {
          const btn = e.currentTarget;
          const card = btn.closest('[data-sf-product-id]') || document.querySelector('[data-sf-page-type="product"]');
          if (!card) return;
          SalesforceInteractions.sendEvent({
            interaction: {
              name: SalesforceInteractions.CartInteractionName.AddToCart,
              lineItem: {
                catalogObjectType: 'Product',
                catalogObjectId: card.getAttribute('data-sf-product-id'),
                quantity: 1,
                price: Number(card.getAttribute('data-sf-price')) || 0,
                currency: 'INR',
                attributes: {
                  name: card.getAttribute('data-sf-product-name'),
                  category: card.getAttribute('data-sf-category'),
                },
              },
            },
          });
        }),
      ],
    },
    pageTypeDefault: {
      name: 'default',
      interaction: {
        name: 'Default Page',
        eventType: 'userEngagement',
      },
    },
    pageTypes: [
      {
        name: 'home',
        isMatch: () => window.location.pathname === '/',
        interaction: { name: 'Home Page View', eventType: 'userEngagement' },
      },
      {
        name: 'category',
        isMatch: () => window.location.pathname.startsWith('/shop'),
        interaction: {
          name: 'Category View',
          eventType: 'userEngagement',
          category: getAttr('[data-sf-page-type="category"]', 'data-sf-category') || 'All',
        },
      },
      {
        name: 'product_detail',
        isMatch: () =>
          new Promise((resolve) => {
            if (!window.location.pathname.startsWith('/product/')) return resolve(false);
            SalesforceInteractions.DisplayUtils.pageElementLoaded('[data-sf-page-type="product"]', 'body')
              .then((el) => resolve(Boolean(el)))
              .catch(() => resolve(false));
          }),
        interaction: {
          name: SalesforceInteractions.CatalogObjectInteractionName.ViewCatalogObject,
          catalogObject: {
            type: 'Product',
            id: () => getAttr('[data-sf-page-type="product"]', 'data-sf-product-id'),
            attributes: {
              name: () => getAttr('[data-sf-page-type="product"]', 'data-sf-product-name'),
              category: () => getAttr('[data-sf-page-type="product"]', 'data-sf-category'),
              price: () => Number(getAttr('[data-sf-page-type="product"]', 'data-sf-price')) || 0,
              currency: 'INR',
              url: () => window.location.href,
            },
          },
        },
      },
      {
        name: 'cart',
        isMatch: () => window.location.pathname === '/cart',
        interaction: { name: 'Cart View', eventType: 'userEngagement' },
      },
      {
        name: 'checkout',
        isMatch: () => window.location.pathname === '/checkout',
        interaction: { name: 'Checkout Started', eventType: 'userEngagement' },
      },
      {
        name: 'order_confirmation',
        isMatch: () => window.location.pathname === '/order-success',
        interaction: { name: 'Order Confirmation View', eventType: 'userEngagement' },
      },
    ],
  };

  SalesforceInteractions.initSitemap(sitemapConfig);
});`;

export default function SalesforcePage() {
  const { analyticsAllowed, openPreferences } = useConsent();
  const { user } = useAuth();
  const [diag, setDiag] = useState(() => getPersonalizationDiagnostics());
  const [beaconInput, setBeaconInput] = useState(() => diag?.beaconUrl || '');
  const [feedback, setFeedback] = useState(null);
  const [copiedSitemap, setCopiedSitemap] = useState(false);

  const refreshDiag = () => {
    setDiag(getPersonalizationDiagnostics());
  };

  useEffect(() => {
    const onInteraction = () => refreshDiag();
    window.addEventListener('mm:interaction', onInteraction);
    const timer = window.setInterval(refreshDiag, 1000);
    return () => {
      window.removeEventListener('mm:interaction', onInteraction);
      window.clearInterval(timer);
    };
  }, []);

  const handleSaveBeacon = (e) => {
    e.preventDefault();
    setFeedback(null);
    const res = saveCustomBeaconUrl(beaconInput);
    if (!res.ok) {
      setFeedback({ type: 'error', text: res.error });
      return;
    }
    refreshDiag();
    setFeedback({
      type: 'success',
      text: res.url
        ? 'Salesforce Web SDK URL saved. If Analytics consent is enabled, the beacon is now loading.'
        : 'Custom Salesforce Web SDK URL cleared.',
    });
  };

  const handleSendTestEvent = () => {
    setFeedback(null);
    if (!analyticsAllowed) {
      setFeedback({
        type: 'error',
        text: 'Enable Analytics & Personalization cookies first so tracking is permitted.',
      });
      openPreferences(true);
      return;
    }
    const ok = trackPersonalizationEvent(
      SF_EVENTS.PAGE_VIEW,
      {
        pageType: 'diagnostics_test',
        url: '/salesforce',
        title: 'Salesforce Diagnostics Test',
      },
      user ? { id: user.id, email: user.email } : null
    );
    refreshDiag();
    if (ok) {
      setFeedback({
        type: 'success',
        text: diag?.sdkHasSendEvent
          ? 'Test event logged to Console and sent via SalesforceInteractions.sendEvent() — check Network tab for web/event/.'
          : 'Test event logged to Console and window.mmDataLayer. Connect your Salesforce Web SDK URL above (or enable your Salesforce Chrome extension) to send /web/event/ network requests.',
      });
    }
  };

  const handleCopySitemap = async () => {
    try {
      await navigator.clipboard.writeText(RECOMMENDED_SITEMAP);
      setCopiedSitemap(true);
      window.setTimeout(() => setCopiedSitemap(false), 2400);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <div className="sf-page" data-sf-page-type="salesforce_diagnostics">
      <section className="section section--tight sf-head">
        <div className="container">
          <p className="eyebrow">Salesforce Data Cloud &amp; Personalization</p>
          <h1 className="display-lg">SDK Connector &amp; Sitemap Debug</h1>
          <p className="lead">
            Verify cookie consent, connect your Salesforce Data Cloud / Personalization Web SDK URL
            (`c360a.min.js` or `evergage.min.js`), and copy the React SPA-ready Sitemap config.
          </p>
        </div>
      </section>

      <section className="container sf-grid">
        <div className="sf-panel">
          <h2 className="display-md">1. Connection Status</h2>
          <dl className="sf-status-list">
            <div>
              <dt>Analytics &amp; Personalization Consent</dt>
              <dd>
                <span className={`sf-pill ${analyticsAllowed ? 'sf-pill--ok' : 'sf-pill--warn'}`}>
                  {analyticsAllowed ? 'Granted' : 'Not Granted'}
                </span>
                <button
                  type="button"
                  className="auth-link-btn"
                  style={{ marginLeft: '0.75rem' }}
                  onClick={() => openPreferences(true)}
                >
                  Cookie Settings
                </button>
              </dd>
            </div>
            <div>
              <dt>Salesforce Web SDK (`window.SalesforceInteractions`)</dt>
              <dd>
                <span className={`sf-pill ${diag?.sdkHasSendEvent ? 'sf-pill--ok' : 'sf-pill--warn'}`}>
                  {diag?.sdkHasSendEvent ? 'Loaded & Ready' : 'Not Detected on Page'}
                </span>
              </dd>
            </div>
            <div>
              <dt>Pending SDK Queue</dt>
              <dd>{diag?.queuedCount ?? 0} event(s)</dd>
            </div>
          </dl>

          {!diag?.sdkHasSendEvent && (
            <div className="notice notice--warning" style={{ marginBottom: '1.25rem' }}>
              <strong>Why Network (`web/event/`) is empty:</strong>{' '}
              <code>window.SalesforceInteractions</code> is not currently loaded on this page.
              Paste your Data Cloud Web SDK CDN URL below (or set{' '}
              <code>VITE_SALESFORCE_BEACON_URL</code> in Netlify) to send live{' '}
              <code>/web/event/</code> network requests.
            </div>
          )}

          <form onSubmit={handleSaveBeacon} className="sf-form">
            <div className="field">
              <label htmlFor="sf-beacon-url" className="field__label">
                Salesforce Web SDK CDN URL (c360a.min.js / evergage.min.js)
              </label>
              <input
                id="sf-beacon-url"
                type="url"
                value={beaconInput}
                onChange={(e) => setBeaconInput(e.target.value)}
                className="field__input"
                placeholder="https://cdn.c360a.salesforce.com/beacon/c360a/.../scripts/c360a.min.js"
              />
              <span className="field__hint">
                Saved in this browser&apos;s localStorage (or configure{' '}
                <code>VITE_SALESFORCE_BEACON_URL</code> in Netlify Environment Variables for all
                visitors).
              </span>
            </div>

            {feedback && (
              <div
                className={`notice ${
                  feedback.type === 'error' ? 'notice--error' : 'notice--success'
                }`}
              >
                {feedback.text}
              </div>
            )}

            <div className="sf-actions">
              <button type="submit" className="btn btn--primary btn--sm">
                Save SDK URL
              </button>
              <button type="button" className="btn btn--outline btn--sm" onClick={handleSendTestEvent}>
                Fire Test Event
              </button>
            </div>
          </form>
        </div>

        <div className="sf-panel">
          <div className="sf-panel__head">
            <h2 className="display-md">
              2. Captured Events ({diag?.capturedEvents?.length || 0})
            </h2>
            <Link to="/shop" className="text-link">
              Browse Shop
            </Link>
          </div>

          {!diag?.capturedEvents?.length ? (
            <p className="sf-empty">
              No events captured yet in this page session. Accept Analytics cookies and browse
              products, add items to your bag, or click &ldquo;Fire Test Event&rdquo;.
            </p>
          ) : (
            <div className="sf-events-list">
              {[...diag.capturedEvents].reverse().map((ev, i) => (
                <article key={`${ev.timestamp}-${i}`} className="sf-event-item">
                  <div className="sf-event-item__top">
                    <strong>{ev.event}</strong>
                    <span>{new Date(ev.timestamp).toLocaleTimeString()}</span>
                  </div>
                  <pre className="sf-event-item__json">
                    {JSON.stringify(ev.salesforcePayload, null, 2)}
                  </pre>
                </article>
              ))}
            </div>
          )}
        </div>

        <div className="sf-panel sf-panel--full">
          <div className="sf-panel__head">
            <h2 className="display-md">3. Ready-to-Use Sitemap JS (For Sitemap Debug / Data Cloud)</h2>
            <button type="button" className="btn btn--outline btn--sm" onClick={handleCopySitemap}>
              {copiedSitemap ? 'Copied Sitemap' : 'Copy Sitemap JS'}
            </button>
          </div>
          <p className="sf-empty" style={{ marginBottom: '1rem' }}>
            Paste this into the <strong>Salesforce Interactions SDK Launcher</strong> Sitemap
            Editor. On SPA navigation, the app automatically calls{' '}
            <code>SalesforceInteractions.reinit()</code> so every route transition evaluates and
            appears in Sitemap Debug Monitor + Network <code>web/event/</code>.
          </p>
          <pre className="sf-sitemap-code">{RECOMMENDED_SITEMAP}</pre>
        </div>
      </section>
    </div>
  );
}
