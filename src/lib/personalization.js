/**
 * Salesforce Personalization / Salesforce Data Cloud Web SDK Bridge
 *
 * Supports:
 * - Salesforce Data Cloud Web SDK (`c360a.min.js` -> `POST .../web/event/...`)
 * - Marketing Cloud Personalization (`evergage.min.js`)
 * - Salesforce Interactions SDK Launcher Chrome Extension (late/async injection)
 *
 * Privacy & Consent Guarantees:
 * 1. Zero non-essential tracking events are dispatched before Analytics consent.
 * 2. Customer identity (id/email) is attached ONLY when BOTH authenticated AND
 *    Analytics consent is granted.
 * 3. External Salesforce SDK scripts load ONLY after Analytics consent is granted
 *    and only from validated Salesforce CDN HTTPS origins.
 * 4. View events are deduplicated to prevent duplicate beacon calls.
 */

const CONSENT_STORAGE_KEY = 'mm_cookie_consent_v1';
const BEACON_URL_STORAGE_KEY = 'mm_sf_beacon_url_v1';
const SENT_PURCHASES_STORAGE_KEY = 'mm_sf_sent_purchases_v1';
const SENT_ORDER_PLACED_STORAGE_KEY = 'mm_sf_sent_order_placed_v1';
const SENT_ORDER_DELIVERED_STORAGE_KEY = 'mm_sf_sent_order_delivered_v1';
const BEACON_SCRIPT_ID = 'mm-salesforce-interactions-sdk';

const ALLOWED_SF_HOSTS = [
  '.salesforce.com',
  '.c360a.salesforce.com',
  '.evgnet.com',
  '.evergage.com',
  '.force.com',
];

export const SF_EVENTS = Object.freeze({
  PAGE_VIEW: 'Page View',
  PRODUCT_VIEW: 'Product View',
  ADD_TO_CART: 'Add to Cart',
  REMOVE_FROM_CART: 'Remove from Cart',
  CART_VIEW: 'Cart View',
  CHECKOUT_STARTED: 'Checkout Started',
  ORDER_COMPLETED: 'Order Completed',
  ORDER_PLACED: 'Order Placed',
  ORDER_DELIVERED: 'Order Delivered',
  CATEGORY_VIEW: 'Category View',
  IDENTITY_SYNC: 'Identity Sync',
});

const lastViewTimestamps = new Map();
const sentPurchaseIds = new Set();
const sentOrderPlacedIds = new Set();
const sentOrderDeliveredIds = new Set();
let consentWarnedOnce = false;
let sdkWatchTimer = null;
let sdkHookedRef = null;
const pendingSdkQueue = [];

function hasOrderEventBeenSent(orderId, memorySet, storageKey) {
  if (!orderId || typeof window === 'undefined') return false;
  const key = String(orderId);
  if (memorySet.has(key)) return true;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.includes(key)) {
      memorySet.add(key);
      return true;
    }
  } catch {
    // Ignore storage read errors
  }
  return false;
}

function markOrderEventSent(orderId, memorySet, storageKey) {
  if (!orderId || typeof window === 'undefined') return;
  const key = String(orderId);
  memorySet.add(key);
  try {
    const raw = window.localStorage.getItem(storageKey);
    const existing = raw ? JSON.parse(raw) : [];
    const list = Array.isArray(existing) ? existing : [];
    if (!list.includes(key)) {
      const next = [key, ...list].slice(0, 50);
      window.localStorage.setItem(storageKey, JSON.stringify(next));
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function hasPurchaseBeenSent(orderId) {
  return hasOrderEventBeenSent(orderId, sentPurchaseIds, SENT_PURCHASES_STORAGE_KEY);
}

function markPurchaseSent(orderId) {
  markOrderEventSent(orderId, sentPurchaseIds, SENT_PURCHASES_STORAGE_KEY);
}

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

export function isValidSalesforceBeaconUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    return ALLOWED_SF_HOSTS.some((suffix) => host === suffix.slice(1) || host.endsWith(suffix));
  } catch {
    return false;
  }
}

export function getConfiguredBeaconUrl() {
  if (typeof document !== 'undefined') {
    const headBeacon = document.querySelector('script[src*="c360a.min.js"], script[src*="evergage.min.js"]');
    if (headBeacon?.src) return headBeacon.src;
  }
  const envUrl = import.meta.env.VITE_SALESFORCE_BEACON_URL?.trim();
  if (envUrl && isValidSalesforceBeaconUrl(envUrl)) {
    return envUrl;
  }
  try {
    const stored = window.localStorage.getItem(BEACON_URL_STORAGE_KEY)?.trim();
    if (stored && isValidSalesforceBeaconUrl(stored)) {
      return stored;
    }
  } catch {
    // Ignore storage errors
  }
  return '';
}

export function saveCustomBeaconUrl(rawUrl) {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) {
    window.localStorage.removeItem(BEACON_URL_STORAGE_KEY);
    return { ok: true, url: '' };
  }
  if (!isValidSalesforceBeaconUrl(trimmed)) {
    return {
      ok: false,
      error:
        'Please enter a valid HTTPS Salesforce CDN URL (*.c360a.salesforce.com, *.evgnet.com, *.salesforce.com, or *.evergage.com).',
    };
  }
  window.localStorage.setItem(BEACON_URL_STORAGE_KEY, trimmed);
  initSalesforceBeaconIfConsented();
  return { ok: true, url: trimmed };
}

function resolveRawSalesforceSdk() {
  if (typeof window === 'undefined') return null;
  return (
    window.DataCloudInteractions ||
    window.SalesforceInteractions ||
    window.Evergage ||
    null
  );
}

function getSalesforceSdk() {
  if (typeof window === 'undefined') return null;
  if (typeof window.getSalesforceInteractions === 'function') {
    return window.getSalesforceInteractions() || resolveRawSalesforceSdk();
  }
  return resolveRawSalesforceSdk();
}

function isHeadBeaconActive() {
  if (typeof document === 'undefined') return false;
  return Boolean(
    document.querySelector('script[src*="cdn.c360a.salesforce.com/beacon/c360a/"]')
  );
}

if (typeof window !== 'undefined' && typeof window.getSalesforceInteractions !== 'function') {
  window.getSalesforceInteractions = () => resolveRawSalesforceSdk();
}

/**
 * Ensures Data Cloud / Personalization SDK receives OptIn/OptOut consent.
 */
export function syncSalesforceConsent(prefs) {
  if (typeof window === 'undefined' || !prefs) return false;
  const sdk = getSalesforceSdk();
  if (!sdk) return false;

  const consents = [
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
  ];

  try {
    if (typeof sdk.updateConsents === 'function') {
      sdk.updateConsents(consents);
      return true;
    }
  } catch {
    // Ignore if external SDK expects custom initialization
  }
  return false;
}

function toSalesforcePayload(eventName, payload, customerIdentity, sdk = null) {
  const cleanEmail = customerIdentity?.email
    ? String(customerIdentity.email).trim().toLowerCase()
    : '';
  const userSection =
    (customerIdentity?.id || cleanEmail) && hasAnalyticsConsent()
      ? {
          identities: {
            ...(customerIdentity.id ? { customerId: customerIdentity.id } : {}),
            ...(cleanEmail ? { emailAddress: cleanEmail } : {}),
          },
          ...(customerIdentity.fullName
            ? { attributes: { fullName: customerIdentity.fullName } }
            : {}),
        }
      : undefined;

  switch (eventName) {
    case SF_EVENTS.PAGE_VIEW:
      return {
        interaction: {
          name: 'Page View',
          eventType: 'userEngagement',
          pageType: payload.pageType,
          url: payload.url,
          title: payload.title,
        },
        ...(userSection ? { user: userSection } : {}),
      };

    case SF_EVENTS.CATEGORY_VIEW:
      return {
        interaction: {
          name: 'Category View',
          eventType: 'userEngagement',
          category: payload.category,
          collection: payload.collection,
          searchQuery: payload.searchQuery,
        },
        ...(userSection ? { user: userSection } : {}),
      };

    case SF_EVENTS.PRODUCT_VIEW:
      return {
        interaction: {
          name:
            sdk?.CatalogObjectInteractionName?.ViewCatalogObject || 'View Catalog Object',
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
      return {
        interaction: {
          name: sdk?.CartInteractionName?.AddToCart || 'Add To Cart',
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

    case SF_EVENTS.REMOVE_FROM_CART:
      return {
        interaction: {
          name: sdk?.CartInteractionName?.RemoveFromCart || 'Remove From Cart',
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
          eventType: 'userEngagement',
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
          name: sdk?.OrderInteractionName?.Purchase || 'Purchase',
          order: {
            id: String(payload.orderNumber),
            totalValue: Number(payload.total || 0),
            currency: 'INR',
            lineItems: (payload.items || []).map((item) => ({
              catalogObjectType: 'Product',
              catalogObjectId: String(item.productId),
              quantity: Number(item.quantity || 1),
              price: Number(item.price || 0),
            })),
          },
        },
        ...(userSection ? { user: userSection } : {}),
      };

    case SF_EVENTS.ORDER_PLACED:
    case SF_EVENTS.ORDER_DELIVERED:
      return {
        interaction: {
          name: eventName,
          eventType: 'userEngagement',
          orderId: payload.orderNumber,
          orderStatus: payload.orderStatus || eventName,
          orderDate: payload.orderDate || '',
          trackingCode: payload.trackingCode || '',
          estimatedDelivery: payload.estimatedDelivery || '',
          botanicalCareTip: payload.botanicalCareTip || '',
          productId: payload.primaryProductId || '',
          productIds: payload.productIds || '',
          productName: payload.primaryProductName || '',
          productNames: payload.productNames || '',
          productPrice: Number(payload.primaryProductPrice || 0),
          productPrices: payload.productPrices || '',
          productCategory: payload.primaryProductCategory || '',
          productImageUrl: payload.primaryProductImageUrl || '',
          itemCount: Number(payload.itemCount || 0),
          subtotal: Number(payload.subtotal || 0),
          deliveryFee: Number(payload.deliveryFee || 0),
          totalValue: Number(payload.total || 0),
          formattedTotal: payload.formattedTotal || '',
          formattedSubtotal: payload.formattedSubtotal || '',
          currency: 'INR',
          orderSummary: payload.orderSummary || '',
          customerName: payload.customerName || '',
          customerEmail: payload.customerEmail || '',
          customerPhone: payload.customerPhone || '',
          shippingAddress: payload.shippingAddress || '',
          paymentMethod: payload.paymentMethod || '',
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

function dispatchToSdk(sdk, eventName, sfEvent) {
  try {
    const result = sdk.sendEvent(sfEvent);
    if (result && typeof result.then === 'function') {
      result
        .then(() => {
          console.info(`[MOSS & MERIDIAN][Salesforce SDK -> sendEvent] ${eventName}`);
        })
        .catch((err) => {
          console.warn(
            `[MOSS & MERIDIAN][Salesforce SDK Async Error] ${eventName}:`,
            err?.message || err
          );
        });
    } else {
      console.info(`[MOSS & MERIDIAN][Salesforce SDK -> sendEvent] ${eventName}`);
    }
    return true;
  } catch (err) {
    console.warn(`[MOSS & MERIDIAN][Salesforce SDK Error] ${eventName}:`, err?.message || err);
    return false;
  }
}

function flushPendingQueue() {
  const sdk = getSalesforceSdk();
  if (!sdk || typeof sdk.sendEvent !== 'function') return false;
  if (!hasAnalyticsConsent()) return false;

  if (sdkHookedRef !== sdk) {
    sdkHookedRef = sdk;
    syncSalesforceConsent(readConsentPreferences());
    console.info('[MOSS & MERIDIAN][Salesforce SDK] Connected & Consent Synced (Opt In)');
  } else {
    syncSalesforceConsent(readConsentPreferences());
  }

  while (pendingSdkQueue.length > 0) {
    const item = pendingSdkQueue.shift();
    const payloadToSend = item.rawSfEvent
      ? item.rawSfEvent
      : toSalesforcePayload(item.eventName, item.payload, item.customerIdentity, sdk);
    dispatchToSdk(sdk, item.eventName, payloadToSend);
  }
  return true;
}

export function splitFullName(fullName = '') {
  const cleaned = String(fullName || '').trim();
  if (!cleaned) return { firstName: '', lastName: '' };
  const parts = cleaned.split(/\s+/);
  return {
    firstName: parts[0] || '',
    lastName: parts.slice(1).join(' ') || '',
  };
}

export function normalizePhoneE164(rawPhone = '') {
  const trimmed = String(rawPhone || '').trim();
  if (!trimmed) return '';
  const digitsOnly = trimmed.replace(/[^\d+]/g, '');
  if (!digitsOnly) return '';
  if (digitsOnly.startsWith('+')) return digitsOnly;
  if (digitsOnly.length === 10) return `+91${digitsOnly}`;
  return `+${digitsOnly}`;
}

/**
 * Sends Data Cloud engagement + profile events (`identity`, `contactPointEmail`, `contactPointPhone`)
 * using the local `mm_...` customerId as the external website identifier.
 */
export function sendCustomerToSalesforce(customer, eventName = 'registration') {
  if (typeof window === 'undefined') return false;
  if (!hasAnalyticsConsent()) {
    console.warn(
      `[MOSS & MERIDIAN][Customer Profile Paused] "${eventName}" skipped until Analytics consent is granted.`
    );
    return false;
  }

  if (typeof window.getSalesforceInteractions !== 'function') {
    console.error('Salesforce Interactions SDK not available');
    return false;
  }

  if (!customer || !customer.email) {
    console.error('Customer email is missing');
    return false;
  }

  startSdkWatcher();

  const sdk = getSalesforceSdk();
  const normalizedPhone = normalizePhoneE164(customer.phoneNumber || customer.phone || '');
  const externalCustomerId = customer.customerId || customer.id || undefined;
  const fullName =
    customer.fullName ||
    [customer.firstName, customer.lastName].filter(Boolean).join(' ').trim();

  const interactionName =
    eventName === 'registration'
      ? 'Registration Successful'
      : eventName === 'login'
        ? 'Login Successful'
        : eventName === 'checkout'
          ? 'Checkout Customer Identified'
          : eventName === 'add_to_cart'
            ? 'Cart Customer Identified'
            : 'Profile Updated';

  // 1. Send Website Engagement event AND identify the customer using the local mm_... ID.
  const identityEvent = {
    interaction: {
      name: interactionName,
      eventType: 'userEngagement',
    },
    user: {
      ...(externalCustomerId
        ? {
            identities: {
              customerId: externalCustomerId,
              emailAddress: customer.email,
            },
          }
        : {}),
      attributes: {
        eventType: 'identity',
        ...(externalCustomerId ? { customerId: externalCustomerId } : {}),
        firstName: customer.firstName || '',
        lastName: customer.lastName || '',
        ...(fullName ? { fullName } : {}),
        email: customer.email,
        isAnonymous: 0,
      },
    },
  };

  // 2. Send the customer's email to the Contact Point Email stream.
  const emailEvent = {
    user: {
      attributes: {
        eventType: 'contactPointEmail',
        email: customer.email,
      },
    },
  };

  // 3. Send phone only when provided.
  const phoneEvent = normalizedPhone
    ? {
        user: {
          attributes: {
            eventType: 'contactPointPhone',
            phoneNumber: normalizedPhone,
          },
        },
      }
    : null;

  const eventsToSend = [
    { name: `${interactionName} + identity`, rawSfEvent: identityEvent },
    { name: `contactPointEmail (${eventName})`, rawSfEvent: emailEvent },
    ...(phoneEvent ? [{ name: `contactPointPhone (${eventName})`, rawSfEvent: phoneEvent }] : []),
  ];

  window.mmDataLayer = window.mmDataLayer || [];
  eventsToSend.forEach((entry) => {
    const envelope = {
      event: entry.name,
      timestamp: new Date().toISOString(),
      salesforcePayload: entry.rawSfEvent,
    };
    window.mmDataLayer.push(envelope);
    window.dispatchEvent(new CustomEvent('mm:interaction', { detail: envelope }));
  });

  if (sdk && typeof sdk.sendEvent === 'function') {
    syncSalesforceConsent(readConsentPreferences());
    eventsToSend.forEach((entry) => {
      dispatchToSdk(sdk, entry.name, entry.rawSfEvent);
    });
  } else {
    eventsToSend.forEach((entry) => {
      pendingSdkQueue.push({ eventName: entry.name, rawSfEvent: entry.rawSfEvent });
    });
  }

  if (externalCustomerId) {
    window.__MM_IDENTITY_SYNCED_ID__ = externalCustomerId;
  }

  // Log only non-sensitive metadata (never passwords, emails, or phone numbers).
  console.info('[MOSS & MERIDIAN][Identity Sync]', {
    eventName,
    interactionName,
    customerId: externalCustomerId || null,
    source: customer.source || eventName,
  });

  return true;
}

if (typeof window !== 'undefined') {
  window.sendCustomerToSalesforce = sendCustomerToSalesforce;
}

if (typeof window !== 'undefined' && !window.__MM_PROFILE_LISTENERS_ATTACHED__) {
  window.__MM_PROFILE_LISTENERS_ATTACHED__ = true;

  window.addEventListener('mm:login-success', (event) => {
    sendCustomerToSalesforce(event.detail, 'login');
  });

  window.addEventListener('mm:registration-success', (event) => {
    sendCustomerToSalesforce(event.detail, 'registration');
  });

  window.addEventListener('mm:checkout-customer', (event) => {
    sendCustomerToSalesforce(event.detail, 'checkout');
  });

  window.addEventListener('mm:profile-updated', (event) => {
    sendCustomerToSalesforce(event.detail, 'profile_update');
  });
}

/**
 * Watches continuously for SalesforceInteractions (including late injection from
 * the Salesforce Interactions SDK Launcher Chrome extension).
 */
export function startSdkWatcher() {
  if (typeof window === 'undefined' || sdkWatchTimer) return;
  sdkWatchTimer = window.setInterval(() => {
    const sdk = getSalesforceSdk();
    if (sdk && hasAnalyticsConsent()) {
      flushPendingQueue();
    }
  }, 500);
}

/**
 * Re-evaluates active Salesforce Sitemap pageTypes on React SPA route transitions.
 */
export function notifySalesforceRouteChange() {
  if (typeof window === 'undefined') return;
  if (!hasAnalyticsConsent()) return;

  const sdk = getSalesforceSdk();
  if (!sdk) return;

  window.setTimeout(() => {
    syncSalesforceConsent(readConsentPreferences());
    if (typeof sdk.reinit === 'function') {
      try {
        sdk.reinit();
        console.info('[MOSS & MERIDIAN][Salesforce SDK] Sitemap reinit() on SPA route change');
      } catch {
        // Ignore if sitemap is not initialized
      }
    }
  }, 90);
}

/**
 * Dynamically loads the Salesforce Personalization Web SDK script if configured
 * via VITE_SALESFORCE_BEACON_URL or saved in localStorage, ONLY after Analytics consent.
 */
export function initSalesforceBeaconIfConsented() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  if (!hasAnalyticsConsent()) return false;

  startSdkWatcher();

  // If the Data Cloud beacon is already included in index.html <head>, do not append a duplicate <script>.
  if (isHeadBeaconActive()) {
    flushPendingQueue();
    return true;
  }

  const beaconUrl = getConfiguredBeaconUrl();
  if (!beaconUrl) {
    flushPendingQueue();
    return false;
  }

  const existing = document.getElementById(BEACON_SCRIPT_ID);
  if (existing) {
    if (existing.src === beaconUrl) {
      flushPendingQueue();
      return true;
    }
    existing.remove();
  }

  const script = document.createElement('script');
  script.id = BEACON_SCRIPT_ID;
  script.src = beaconUrl;
  script.async = true;
  script.onload = () => {
    console.info('[MOSS & MERIDIAN][Salesforce Beacon] Loaded', beaconUrl);
    syncSalesforceConsent(readConsentPreferences());
    flushPendingQueue();
  };
  script.onerror = () => {
    console.error('[MOSS & MERIDIAN][Salesforce Beacon] Failed to load script:', beaconUrl);
  };
  document.head.appendChild(script);
  return true;
}

/**
 * Dispatches consent-gated events to SalesforceInteractions / Evergage / mmDataLayer / Console.
 */
export function trackPersonalizationEvent(eventName, payload = {}, customerIdentity = null) {
  if (typeof window === 'undefined') return false;

  if (!hasAnalyticsConsent()) {
    if (!consentWarnedOnce) {
      consentWarnedOnce = true;
      console.warn(
        '[MOSS & MERIDIAN][Tracking Paused] Analytics & Personalization cookie consent has not been granted yet. Click "Accept All" or enable Analytics in Cookie Settings to capture events.'
      );
    }
    return false;
  }

  startSdkWatcher();

  const now = Date.now();
  if (eventName === SF_EVENTS.ORDER_COMPLETED) {
    if (!payload?.orderNumber || !Array.isArray(payload?.items) || payload.items.length === 0) {
      return false;
    }
    if (hasPurchaseBeenSent(payload.orderNumber)) {
      return false;
    }
    markPurchaseSent(payload.orderNumber);
  } else if (eventName === SF_EVENTS.ORDER_PLACED) {
    if (!payload?.orderNumber) return false;
    if (hasOrderEventBeenSent(payload.orderNumber, sentOrderPlacedIds, SENT_ORDER_PLACED_STORAGE_KEY)) {
      return false;
    }
    markOrderEventSent(payload.orderNumber, sentOrderPlacedIds, SENT_ORDER_PLACED_STORAGE_KEY);
  } else if (eventName === SF_EVENTS.ORDER_DELIVERED) {
    if (!payload?.orderNumber) return false;
    if (hasOrderEventBeenSent(payload.orderNumber, sentOrderDeliveredIds, SENT_ORDER_DELIVERED_STORAGE_KEY)) {
      return false;
    }
    markOrderEventSent(payload.orderNumber, sentOrderDeliveredIds, SENT_ORDER_DELIVERED_STORAGE_KEY);
  } else if (
    eventName === SF_EVENTS.PRODUCT_VIEW ||
    eventName === SF_EVENTS.CART_VIEW ||
    eventName === SF_EVENTS.CATEGORY_VIEW ||
    eventName === SF_EVENTS.PAGE_VIEW
  ) {
    const signature = `${eventName}:${payload?.productId || payload?.category || payload?.url || 'view'}`;
    const prev = lastViewTimestamps.get(signature) || 0;
    if (now - prev < 1200) {
      return false;
    }
    lastViewTimestamps.set(signature, now);
  }

  const sdk = getSalesforceSdk();
  const sfEvent = toSalesforcePayload(eventName, payload, customerIdentity, sdk);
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

  // 1. Runtime DataLayer + CustomEvent for Sitemap listeners & debugging
  window.mmDataLayer = window.mmDataLayer || [];
  window.mmDataLayer.push(envelope);
  window.dispatchEvent(new CustomEvent('mm:interaction', { detail: envelope }));

  // 2. Console statement for every tracked user interaction (non-sensitive summary)
  console.info(`[MOSS & MERIDIAN][Interaction] ${eventName}`, {
    event: eventName,
    timestamp: envelope.timestamp,
    currency: envelope.currency,
    productId: payload?.productId || undefined,
    orderNumber: payload?.orderNumber || undefined,
    customerId: customerIdentity?.id || undefined,
  });

  // 3. Dispatch to DataCloudInteractions / SalesforceInteractions
  // When c360a.min.js is loaded in <head> with an embedded Sitemap, the Sitemap
  // handles Page/Catalog/Cart/View events via initSitemap + reinit; we send
  // Identity Sync, standard Purchase (Order Completed), order lifecycle custom events
  // (Order Placed / Order Delivered), and diagnostic test events directly.
  const embeddedSitemapHandlesEvent =
    isHeadBeaconActive() &&
    eventName !== SF_EVENTS.IDENTITY_SYNC &&
    eventName !== SF_EVENTS.ORDER_COMPLETED &&
    eventName !== SF_EVENTS.ORDER_PLACED &&
    eventName !== SF_EVENTS.ORDER_DELIVERED &&
    payload?.pageType !== 'diagnostics_test';

  if (!embeddedSitemapHandlesEvent) {
    if (sdk && typeof sdk.sendEvent === 'function') {
      syncSalesforceConsent(readConsentPreferences());
      dispatchToSdk(sdk, eventName, sfEvent);
    } else {
      pendingSdkQueue.push({ eventName, payload, customerIdentity });
    }
  }

  // 4. Optional custom bridge callback
  if (typeof window.__MM_SF_BRIDGE__ === 'function') {
    window.__MM_SF_BRIDGE__(envelope);
  }

  return true;
}

export function clearPersonalizationIdentity() {
  if (typeof window === 'undefined') return;
  delete window.__MM_IDENTITY_SYNCED_ID__;
  console.info('[MOSS & MERIDIAN][Interaction] Identity Cleared');
  const sdk = getSalesforceSdk();
  if (sdk && typeof sdk.reinit === 'function') {
    try {
      sdk.reinit();
    } catch {
      // Ignore reinit issues
    }
  }
  if (typeof window.__MM_SF_CLEAR_IDENTITY__ === 'function') {
    window.__MM_SF_CLEAR_IDENTITY__();
  }
}

export function getPersonalizationDiagnostics() {
  if (typeof window === 'undefined') return null;
  const sdk = getSalesforceSdk();
  return {
    analyticsConsent: hasAnalyticsConsent(),
    beaconUrl: getConfiguredBeaconUrl() || null,
    sdkDetected: Boolean(sdk),
    sdkHasSendEvent: Boolean(sdk && typeof sdk.sendEvent === 'function'),
    queuedCount: pendingSdkQueue.length,
    capturedEvents: Array.isArray(window.mmDataLayer) ? [...window.mmDataLayer] : [],
  };
}
