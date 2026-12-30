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
  // Resolve SalesforceInteractions in both Sitemap Sandbox and window global
  const SI =
    typeof DataCloudInteractions !== "undefined"
      ? DataCloudInteractions
      : typeof SalesforceInteractions !== "undefined"
        ? SalesforceInteractions
        : window.DataCloudInteractions ||
          window.SalesforceInteractions ||
          (window.getSalesforceInteractions ? window.getSalesforceInteractions() : null);

  if (!SI) {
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
  const productRoot = () =>
    document.querySelector('[data-sf-page-type="product"]') ||
    document.querySelector("[data-sf-product-id]");

  const productId = () => productRoot()?.dataset.sfProductId || null;
  const productName = () => productRoot()?.dataset.sfProductName || null;
  const productCategory = () => productRoot()?.dataset.sfCategory || null;
  const productPrice = () => Number(productRoot()?.dataset.sfPrice || 0);

  const orderScope = (scopeEl) =>
    scopeEl || document.querySelector('[data-sf-page-type="order_confirmation"]') || document.querySelector("[data-sf-order-id]");
  const orderAttr = (scopeEl, attr, fallback = "") => orderScope(scopeEl)?.dataset?.[attr] || fallback;
  const orderId = (scopeEl) => orderAttr(scopeEl, "sfOrderId", null);
  const orderTotal = (scopeEl) => Number(orderAttr(scopeEl, "sfOrderTotal", 0));
  const orderSubtotal = (scopeEl) => Number(orderAttr(scopeEl, "sfOrderSubtotal", 0));
  const orderDeliveryFee = (scopeEl) => Number(orderAttr(scopeEl, "sfOrderDelivery", 0));
  const orderLineItems = (scopeEl) => {
    try {
      const raw = orderAttr(scopeEl, "sfOrderItems", "");
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed)
        ? parsed.map(({ catalogObjectType, catalogObjectId, quantity, price }) => ({
            catalogObjectType: catalogObjectType || "Product",
            catalogObjectId,
            quantity: Number(quantity || 1),
            price: Number(price || 0),
          }))
        : [];
    } catch {
      return [];
    }
  };

  const sendOrderEmailEngagement = (eventName, statusOverride, scopeEl) => {
    const el = orderScope(scopeEl);
    const id = orderId(el);
    if (!id) return;

    const email = orderAttr(el, "sfCustomerEmail");
    const cid = orderAttr(el, "sfCustomerId");
    const fullName = orderAttr(el, "sfCustomerName");

    SI.sendEvent({
      interaction: {
        name: eventName,
        eventType: "userEngagement",
        orderId: id,
        orderStatus: statusOverride || orderAttr(el, "sfOrderStatus", eventName),
        trackingCode: orderAttr(el, "sfTrackingCode"),
        estimatedDelivery: orderAttr(el, "sfEstimatedDelivery"),
        botanicalCareTip: orderAttr(el, "sfCareTip"),
        productId: orderAttr(el, "sfOrderPrimaryProductId"),
        productIds: orderAttr(el, "sfOrderProductIds"),
        productName: orderAttr(el, "sfOrderPrimaryProduct"),
        productNames: orderAttr(el, "sfOrderProductNames"),
        productPrice: Number(orderAttr(el, "sfOrderPrimaryPrice", 0)),
        productPrices: orderAttr(el, "sfOrderProductPrices"),
        productCategory: orderAttr(el, "sfOrderProductCategory"),
        productImageUrl: orderAttr(el, "sfOrderProductImage"),
        itemCount: Number(orderAttr(el, "sfOrderItemCount", 0)),
        subtotal: orderSubtotal(el),
        deliveryFee: orderDeliveryFee(el),
        totalValue: orderTotal(el),
        formattedTotal: orderAttr(el, "sfOrderFormattedTotal"),
        formattedSubtotal: orderAttr(el, "sfOrderFormattedSubtotal"),
        currency: "INR",
        orderSummary: orderAttr(el, "sfOrderSummary"),
        customerName: fullName,
        customerEmail: email,
        customerPhone: orderAttr(el, "sfCustomerPhone"),
        shippingAddress: orderAttr(el, "sfShippingAddress"),
        paymentMethod: orderAttr(el, "sfPaymentMethod"),
      },
      ...(email || cid
        ? {
            user: {
              ...(cid
                ? {
                    identities: {
                      customerId: cid,
                      ...(email ? { emailAddress: email } : {}),
                    },
                  }
                : {}),
              attributes: {
                ...(cid ? { customerId: cid } : {}),
                ...(email ? { email } : {}),
                ...(fullName ? { fullName } : {}),
                isAnonymous: 0,
              },
            },
          }
        : {}),
    });
  };

  const hasAnalyticsConsent = () => {
    try {
      const raw = window.localStorage.getItem("mm_cookie_consent_v1");
      if (!raw) return true; // Allows Sitemap Debug testing before banner choice if needed
      return Boolean(JSON.parse(raw).analytics);
    } catch {
      return true;
    }
  };

  const consentStatus = () =>
    hasAnalyticsConsent() ? SI.ConsentStatus.OptIn : SI.ConsentStatus.OptOut;

  // ----------------------------------------------------
  // SITEMAP CONFIGURATION
  // ----------------------------------------------------
  const sitemapConfig = {
    global: {
      listeners: [
        SI.listener("click", '[data-sf-action="add-to-cart"]', (event) => {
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
        SI.listener("click", '[data-sf-action="mark-delivered"]', (event) => {
          const button = event.target.closest('[data-sf-action="mark-delivered"]');
          const scopeEl =
            button?.closest("[data-sf-order-id]") ||
            document.querySelector('[data-sf-page-type="order_confirmation"]');
          if (!scopeEl) return;
          sendOrderEmailEngagement("Order Delivered", "Order Delivered", scopeEl);
        }),
      ],
      onActionEvent: (actionEvent) => {
        if (
          actionEvent?.interaction?.name === SI.OrderInteractionName.Purchase &&
          window.location.pathname === "/order-success"
        ) {
          const currentOrderId = orderId();
          if (currentOrderId && window.__MM_SF_SENT_ORDER_PLACED__ !== currentOrderId) {
            window.__MM_SF_SENT_ORDER_PLACED__ = currentOrderId;
            window.setTimeout(() => {
              sendOrderEmailEngagement("Order Placed", "Order Placed");
            }, 0);
          }
        }
        return actionEvent;
      },
    },

    pageTypeDefault: {
      name: "default",
      interaction: {
        name: "Default Page View",
        eventType: "userEngagement",
      },
    },

    pageTypes: [
      {
        name: "Home",
        isMatch: () => window.location.pathname === "/",
        interaction: { name: "Home Page View", eventType: "userEngagement" },
      },
      {
        name: "Product Listing",
        isMatch: () => window.location.pathname === "/shop",
        interaction: { name: "Product Listing View", eventType: "userEngagement" },
      },
      {
        name: "Product Detail",
        isMatch: () =>
          new Promise((resolve) => {
            if (!/^\\/product\\/[^/]+\\/?$/.test(window.location.pathname)) {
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
        isMatch: () => window.location.pathname === "/collections",
        interaction: { name: "Collections View", eventType: "userEngagement" },
      },
      {
        name: "About",
        isMatch: () => window.location.pathname === "/about",
        interaction: { name: "Our Story View", eventType: "userEngagement" },
      },
      {
        name: "Cart",
        isMatch: () => window.location.pathname === "/cart",
        interaction: { name: "Cart View", eventType: "userEngagement" },
      },
      {
        name: "Checkout",
        isMatch: () => window.location.pathname === "/checkout",
        interaction: { name: "Checkout Started", eventType: "userEngagement" },
      },
      {
        name: "Order Confirmation",
        isMatch: () =>
          new Promise((resolve) => {
            if (window.location.pathname !== "/order-success") return resolve(false);
            SI.DisplayUtils.pageElementLoaded('[data-sf-page-type="order_confirmation"]', "body")
              .then((el) => resolve(Boolean(el)))
              .catch(() => resolve(false));
          }),
        interaction: {
          name: SI.OrderInteractionName.Purchase,
          order: {
            id: () => orderId() || "MM-DEMO-ORDER",
            totalValue: () => orderTotal(),
            currency: "INR",
            lineItems: () => orderLineItems(),
          },
        },
      },
      {
        name: "Login",
        isMatch: () => window.location.pathname === "/login",
        interaction: { name: "Login View", eventType: "userEngagement" },
      },
      {
        name: "Registration",
        isMatch: () => window.location.pathname === "/register",
        interaction: { name: "Registration View", eventType: "userEngagement" },
      },
      {
        name: "Account",
        isMatch: () => window.location.pathname === "/account",
        interaction: { name: "Account View", eventType: "userEngagement" },
      },
    ],
  };

  // ----------------------------------------------------
  // ENSURE CONSENT & INITIALIZE SITEMAP
  // ----------------------------------------------------
  const registerSitemap = () => {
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
    console.log("MOSS & MERIDIAN: Salesforce Personalization sitemap configured.");
  };

  const configReady =
    typeof SI.getAnonymousId === "function" && Boolean(SI.getAnonymousId());

  if (configReady) {
    registerSitemap();
  } else {
    SI.init({
      cookieDomain: window.location.hostname,
      consents: [
        {
          provider: "MossAndMeridian",
          purpose: SI.ConsentPurpose.Tracking,
          status: consentStatus(),
        },
      ],
    })
      .then(registerSitemap)
      .catch(registerSitemap);
  }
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
