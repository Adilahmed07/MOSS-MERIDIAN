/**
 * Salesforce Personalization / Salesforce Interactions Web SDK Bridge
 *
 * Designed for static e-commerce deployments integrating with Salesforce
 * Personalization (Data Cloud Web SDK / Marketing Cloud Personalization).
 *
 * Privacy & Consent Guarantees:
 * 1. Zero non-essential tracking events are dispatched before Analytics consent.
 * 2. Customer identity (id/email) is attached ONLY when BOTH authenticated AND
 *    Analytics consent is granted.
 * 3. Optional VITE_SALESFORCE_BEACON_URL is dynamically injected ONLY after
 *    Analytics consent is granted.
 * 4. View events are deduplicated to prevent duplicate beacon calls.
 */

const CONSENT_STORAGE_KEY = 'mm_cookie_consent_v1';
const BEACON_SCRIPT_ID = 'mm-salesforce-interactions-sdk';

export const SF_EVENTS = Object.freeze({
  PRODUCT_VIEW: 'Product View',
  ADD_TO_CART: 'Add to Cart',
  REMOVE_FROM_CART: 'Remove from Cart',
  CART_VIEW: 'Cart View',
  CHECKOUT_STARTED: 'Checkout Started',
  ORDER_COMPLETED: 'Order Completed',
  CATEGORY_VIEW: 'Category View',
  IDENTITY_SYNC: 'Identity Sync',
});

let lastViewSignature = '';
let lastViewTimestamp = 0;

export function readConsentPreferences() {
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return {
      essential: true,
      analytics: Boolean(parsed.analytics),
      marketing: Boolean(parsed.marketing),
      updatedAt: parsed.updatedAt || null,
    };
  } catch {
    return null;
  }
}

export function hasAnalyticsConsent() {
  const prefs = readConsentPreferences();
  return Boolean(prefs?.analytics);
}

/**
 * Dynamically loads the Salesforce Personalization Web SDK script if configured
 * via VITE_SALESFORCE_BEACON_URL and only after Analytics consent is granted.
 */
export function initSalesforceBeaconIfConsented() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  if (!hasAnalyticsConsent()) return false;

  const beaconUrl = import.meta.env.VITE_SALESFORCE_BEACON_URL?.trim();
  if (!beaconUrl) return false;

  if (document.getElementById(BEACON_SCRIPT_ID)) {
    return true;
  }

  const script = document.createElement('script');
  script.id = BEACON_SCRIPT_ID;
  script.src = beaconUrl;
  script.async = true;
  script.onload = () => {
    syncSalesforceConsent(readConsentPreferences());
  };
  document.head.appendChild(script);
  return true;
}

/**
 * Propagates visitor consent choices into SalesforceInteractions SDK if present.
 */
export function syncSalesforceConsent(prefs) {
  if (typeof window === 'undefined' || !prefs) return;
  const sdk = window.SalesforceInteractions;
  if (!sdk || typeof sdk.updateConsents !== 'function') return;

  try {
    sdk.updateConsents([
      {
        provider: 'MossAndMeridian',
        purpose: sdk.ConsentPurpose?.Tracking || 'Tracking',
        status: prefs.analytics
          ? sdk.ConsentStatus?.OptIn || 'Opt In'
          : sdk.ConsentStatus?.OptOut || 'Opt Out',
      },
      {
        provider: 'MossAndMeridian',
        purpose: sdk.ConsentPurpose?.Personalization || 'Personalization',
        status: prefs.marketing
          ? sdk.ConsentStatus?.OptIn || 'Opt In'
          : sdk.ConsentStatus?.OptOut || 'Opt Out',
      },
    ]);
  } catch {
    // Ignore if external SDK expects a custom consent schema
  }
}

function toSalesforcePayload(eventName, payload, customerIdentity) {
  const userSection =
    customerIdentity?.id && hasAnalyticsConsent()
      ? {
          identities: {
            customerId: customerIdentity.id,
            emailAddress: customerIdentity.email || undefined,
          },
          attributes: customerIdentity.fullName
            ? { fullName: customerIdentity.fullName }
            : undefined,
        }
      : undefined;

  switch (eventName) {
    case SF_EVENTS.PRODUCT_VIEW:
      return {
        interaction: {
          name: 'Product View',
          catalogObject: {
            type: 'Product',
            id: payload.productId,
            attributes: {
              name: payload.productName,
              category: payload.category,
              collection: payload.collection,
              price: payload.price,
              currency: 'INR',
              url: payload.url,
              imageUrl: payload.imageUrl,
              availability: payload.availability,
            },
          },
        },
        ...(userSection ? { user: userSection } : {}),
      };

    case SF_EVENTS.ADD_TO_CART:
    case SF_EVENTS.REMOVE_FROM_CART:
      return {
        interaction: {
          name: eventName,
          lineItem: {
            catalogObjectType: 'Product',
            catalogObjectId: payload.productId,
            quantity: payload.quantity,
            price: payload.price,
            currency: 'INR',
            attributes: {
              name: payload.productName,
              category: payload.category,
              url: payload.url,
            },
          },
        },
        ...(userSection ? { user: userSection } : {}),
      };

    case SF_EVENTS.CART_VIEW:
    case SF_EVENTS.CHECKOUT_STARTED:
      return {
        interaction: {
          name: eventName,
          currency: 'INR',
          subtotal: payload.subtotal,
          total: payload.total ?? payload.subtotal,
          lineItems: (payload.items || []).map((item) => ({
            catalogObjectType: 'Product',
            catalogObjectId: item.productId,
            quantity: item.quantity,
            price: item.price,
            attributes: {
              name: item.productName,
              category: item.category,
            },
          })),
        },
        ...(userSection ? { user: userSection } : {}),
      };

    case SF_EVENTS.ORDER_COMPLETED:
      return {
        interaction: {
          name: 'Order Completed',
          order: {
            id: payload.orderNumber,
            currency: 'INR',
            totalValue: payload.total,
            subtotal: payload.subtotal,
            deliveryFee: payload.deliveryFee,
            lineItems: (payload.items || []).map((item) => ({
              catalogObjectType: 'Product',
              catalogObjectId: item.productId,
              quantity: item.quantity,
              price: item.price,
              attributes: {
                name: item.productName,
                category: item.category,
              },
            })),
          },
        },
        ...(userSection ? { user: userSection } : {}),
      };

    default:
      return {
        interaction: {
          name: eventName,
          ...payload,
        },
        ...(userSection ? { user: userSection } : {}),
      };
  }
}

/**
 * Dispatches consent-gated events to SalesforceInteractions / Evergage / custom bridge.
 */
export function trackPersonalizationEvent(eventName, payload = {}, customerIdentity = null) {
  if (typeof window === 'undefined') return false;
  if (!hasAnalyticsConsent()) return false;

  const now = Date.now();
  if (
    eventName === SF_EVENTS.PRODUCT_VIEW ||
    eventName === SF_EVENTS.CART_VIEW ||
    eventName === SF_EVENTS.CATEGORY_VIEW
  ) {
    const signature = `${eventName}:${payload?.productId || payload?.category || 'view'}`;
    if (signature === lastViewSignature && now - lastViewTimestamp < 1200) {
      return false;
    }
    lastViewSignature = signature;
    lastViewTimestamp = now;
  }

  const sfEvent = toSalesforcePayload(eventName, payload, customerIdentity);
  const envelope = {
    event: eventName,
    timestamp: new Date(now).toISOString(),
    currency: 'INR',
    payload,
    salesforcePayload: sfEvent,
    ...(customerIdentity?.id
      ? {
          user: {
            id: customerIdentity.id,
            email: customerIdentity.email || undefined,
          },
        }
      : {}),
  };

  // Expose read-only runtime queue for Salesforce Sitemap debugging (only when consented)
  window.mmDataLayer = window.mmDataLayer || [];
  window.mmDataLayer.push(envelope);

  // 1. Official Salesforce Interactions Web SDK (Data Cloud / Personalization)
  if (
    window.SalesforceInteractions &&
    typeof window.SalesforceInteractions.sendEvent === 'function'
  ) {
    window.SalesforceInteractions.sendEvent(sfEvent);
  }

  // 2. Legacy Interaction Studio / Evergage global if present
  if (window.Evergage && typeof window.Evergage.sendEvent === 'function') {
    window.Evergage.sendEvent(sfEvent);
  }

  // 3. Optional custom bridge callback
  if (typeof window.__MM_SF_BRIDGE__ === 'function') {
    window.__MM_SF_BRIDGE__(envelope);
  }

  return true;
}

export function clearPersonalizationIdentity() {
  if (typeof window === 'undefined') return;
  if (
    window.SalesforceInteractions &&
    typeof window.SalesforceInteractions.reinit === 'function'
  ) {
    try {
      window.SalesforceInteractions.reinit();
    } catch {
      // Ignore reinit issues
    }
  }
  if (typeof window.__MM_SF_CLEAR_IDENTITY__ === 'function') {
    window.__MM_SF_CLEAR_IDENTITY__();
  }
}
