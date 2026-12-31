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

const RECOMMENDED_SITEMAP = `// ======================================================
// MOSS & MERIDIAN - SALESFORCE PERSONALIZATION SITEMAP
// ======================================================

(function () {
  "use strict";

  // Prevent duplicate sitemap / listener registration on SPA re-eval
  if (window.__MM_SF_SITEMAP_INITIALIZED__) {
    return;
  }

  // Resolve SalesforceInteractions in both Sitemap Sandbox and window global
  const SI =
    typeof DataCloudInteractions !== "undefined"
      ? DataCloudInteractions
      : typeof SalesforceInteractions !== "undefined"
        ? SalesforceInteractions
        : window.DataCloudInteractions ||
          window.SalesforceInteractions ||
          (window.getSalesforceInteractions ? window.getSalesforceInteractions() : null);

  if (!SI || typeof SI.initSitemap !== "function") {
    console.error("Salesforce Personalization SDK is not loaded.");
    return;
  }

  // Compatibility helper if anything references window.productid()
  window.productid = function () {
    const el =
      document.querySelector('[data-sf-page-type="product"]') ||
      document.querySelector("[data-sf-product-id]");
    return el?.dataset.sfProductId || null;
  };

  SI.setLoggingLevel("debug");

  // ----------------------------------------------------
  // RESOLVERS (evaluated dynamically on each matched page)
  // ----------------------------------------------------
  const currentPath = () => window.location.pathname.replace(/\\/+$/, "") || "/";

  const productRoot = () =>
    document.querySelector('[data-sf-page-type="product"]') ||
    document.querySelector("[data-sf-product-id]");

  const productId = () => productRoot()?.dataset.sfProductId || null;
  const productName = () => productRoot()?.dataset.sfProductName || null;
  const productCategory = () => productRoot()?.dataset.sfCategory || null;
  const productPrice = () => Number(productRoot()?.dataset.sfPrice || 0);

  const hasAnalyticsConsent = () => {
    try {
      const raw = window.localStorage.getItem("mm_cookie_consent_v1");
      if (!raw) return false;
      return Boolean(JSON.parse(raw).analytics);
    } catch {
      return false;
    }
  };

  const consentStatus = () =>
    hasAnalyticsConsent() ? SI.ConsentStatus.OptIn : SI.ConsentStatus.OptOut;

  // ----------------------------------------------------
  // SITEMAP CONFIGURATION
  // ----------------------------------------------------
  // Standard Purchase, Order Placed, and Order Delivered events are sent once
  // per orderId by src/lib/personalization.js so there is a single sender.
  const sitemapConfig = {
    global: {
      listeners: [
        SI.listener("click", '[data-sf-action="add-to-cart"]', (event) => {
          if (!hasAnalyticsConsent()) return;
          const button = event.target.closest('[data-sf-action="add-to-cart"]');
          const card = button?.closest("[data-sf-product-id]") || productRoot();
          const id = button?.dataset.sfProductId || card?.dataset.sfProductId;
          if (!id) return;

          const qty = Number(button?.dataset.sfQuantity || 1);
          const price = Number(card?.dataset.sfPrice || 0);

          SI.sendEvent({
            interaction: {
              name: SI.CartInteractionName.AddToCart,
              lineItem: {
                catalogObjectType: "Product",
                catalogObjectId: id,
                quantity: qty,
                price,
                currency: "INR",
              },
            },
          });
        }),
        SI.listener("click", '[data-sf-action="remove-from-cart"]', (event) => {
          if (!hasAnalyticsConsent()) return;
          const button = event.target.closest('[data-sf-action="remove-from-cart"]');
          const id = button?.dataset.sfProductId;
          if (!id) return;

          SI.sendEvent({
            interaction: {
              name: SI.CartInteractionName.RemoveFromCart,
              lineItem: {
                catalogObjectType: "Product",
                catalogObjectId: id,
                quantity: 1,
              },
            },
          });
        }),
      ],
      onActionEvent: (actionEvent) => {
        actionEvent.source = actionEvent.source || {};
        actionEvent.source.channel = "Web";
        actionEvent.source.url = window.location.href;
        actionEvent.source.locale = navigator.language || "en-IN";
        return actionEvent;
      },
    },

    pageTypeDefault: {
      name: "default",
      interaction: {
        name: SI.PageView || "Default Page View",
      },
    },

    pageTypes: [
      {
        name: "Home",
        isMatch: () => currentPath() === "/",
        interaction: { name: SI.PageView || "Home Page View" },
      },
      {
        name: "Shop",
        isMatch: () => currentPath() === "/shop",
        interaction: { name: SI.PageView || "Product Listing View" },
      },
      {
        name: "Product Detail",
        isMatch: () =>
          new Promise((resolve) => {
            if (!/^\\/product\\/[^/]+$/.test(currentPath())) {
              return resolve(false);
            }
            SI.DisplayUtils.pageElementLoaded('[data-sf-page-type="product"]', "body")
              .then((el) => resolve(Boolean(el)))
              .catch(() => resolve(false));
          }),
        interaction: {
          name: SI.CatalogObjectInteractionName.ViewCatalogObject,
          catalogObject: {
            type: "Product",
            id: () => productId(),
            attributes: {
              name: () => productName(),
              category: () => productCategory(),
              price: () => productPrice(),
              currency: "INR",
            },
          },
        },
      },
      {
        name: "Collections",
        isMatch: () => currentPath() === "/collections",
        interaction: { name: SI.PageView || "Collections View" },
      },
      {
        name: "About",
        isMatch: () => currentPath() === "/about",
        interaction: { name: SI.PageView || "Our Story View" },
      },
      {
        name: "Cart",
        isMatch: () => currentPath() === "/cart",
        interaction: { name: SI.PageView || "Cart View" },
      },
      {
        name: "Checkout",
        isMatch: () => currentPath() === "/checkout",
        interaction: { name: SI.PageView || "Checkout Started" },
      },
      {
        name: "Order Confirmation",
        isMatch: () => currentPath() === "/order-success",
        interaction: { name: SI.PageView || "Order Confirmation View" },
      },
      {
        name: "Login",
        isMatch: () => currentPath() === "/login",
        interaction: { name: SI.PageView || "Login View" },
      },
      {
        name: "Registration",
        isMatch: () => currentPath() === "/register",
        interaction: { name: SI.PageView || "Registration View" },
      },
      {
        name: "Account",
        isMatch: () => currentPath() === "/account",
        interaction: { name: SI.PageView || "Account View" },
      },
    ],
  };

  // ----------------------------------------------------
  // SYNC CONSENT & INITIALIZE SITEMAP (NO DUPLICATE SI.init)
  // ----------------------------------------------------
  if (typeof SI.updateConsents === "function") {
    SI.updateConsents([
      {
        provider: "MossAndMeridian",
        purpose: SI.ConsentPurpose.Tracking,
        status: consentStatus(),
      },
    ]);
  }
  SI.initSitemap(sitemapConfig);
  window.__MM_SF_SITEMAP_INITIALIZED__ = true;
  console.log("MOSS & MERIDIAN: Salesforce Personalization sitemap configured.");
})();`;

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
              <dt>Salesforce Web SDK (`DataCloudInteractions` / `SalesforceInteractions`)</dt>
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
