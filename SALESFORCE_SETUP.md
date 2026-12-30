# MOSS & MERIDIAN — Netlify Static Deployment & Salesforce Personalization Guide

This storefront is a **100% static React + Vite application** pre-configured for **Netlify** (`netlify.toml` and `public/_redirects`) using browser `localStorage` persistence (cart, demo orders, newsletter, consent, and PBKDF2-SHA256 hashed user accounts) and **Salesforce Personalization** activity tracking.

---

## 1. Deploying on Netlify (Browser / Drag & Drop or GitHub)

### Option A: Netlify Drop (Browser Only — Fastest)
1. *(Optional)* If you already have your Salesforce Web SDK CDN URL, add it to `.env`:
   ```env
   VITE_SALESFORCE_BEACON_URL=https://cdn.evgnet.com/beacon/<account>/<dataset>/scripts/evergage.min.js
   ```
   and run `npm run build`.
2. Open **https://app.netlify.com/drop** in Chrome.
3. Drag and drop the **`dist`** folder into Netlify Drop.

### Option B: GitHub + Netlify
1. Connect your repository in Netlify (`Build command: npm run build`, `Publish directory: dist` — read automatically from `netlify.toml`).
2. Add `VITE_SALESFORCE_BEACON_URL` under **Site configuration → Environment variables** and trigger a deploy.

---

## 2. Salesforce Personalization Tracking Architecture

All tracking is centralized in `src/lib/personalization.js` and gated by visitor consent from `src/context/ConsentContext.jsx`.

- **Before consent:** `VITE_SALESFORCE_BEACON_URL` is **not** loaded and zero tracking events fire.
- **After Analytics consent (`Accept All` or `Customize → Analytics`):** The beacon script loads dynamically and `SalesforceInteractions.updateConsents(...)` is synced.

### Tracked Lifecycle Events
Formatted for `window.SalesforceInteractions.sendEvent(...)`, `window.Evergage.sendEvent(...)`, and `window.mmDataLayer`:
- `Category View` (`/shop` and category/collection filters)
- `Product View` (`/product/:id`)
- `Add to Cart` & `Remove from Cart`
- `Cart View` (`/cart`)
- `Checkout Started` (`/checkout`)
- `Order Completed` / `Purchase` (`/order-success`)
- `Order Placed` (`userEngagement` on `/order-success` with extracted product name, price, summary, tracking code, estimated delivery, and botanical care note for MCN email merge fields)
- `Order Delivered` (`userEngagement` triggered via `Simulate Delivery Confirmation` on `/order-success` or `/account`)
- `Identity Sync` (after authentication + Analytics consent)

### Consistent DOM Selectors
- Page type: `[data-sf-page-type]` (`home`, `category`, `product`, `collections`, `about`, `cart`, `checkout`, `order_confirmation`, `login`, `register`, `account`)
- Product attributes: `[data-sf-product-id]`, `[data-sf-product-name]`, `[data-sf-category]`, `[data-sf-collection]`, `[data-sf-price]`, `[data-sf-currency="INR"]`, `[data-sf-availability]`, `[data-sf-url]`
- Action buttons: `[data-sf-action="add-to-cart"]`, `[data-sf-action="remove-from-cart"]`, `[data-sf-action="mark-delivered"]`
- Cart / Order attributes: `[data-sf-cart-count]`, `[data-sf-cart-subtotal]`, `[data-sf-cart-total]`, `[data-sf-order-id]`, `[data-sf-order-status]`, `[data-sf-order-total]`, `[data-sf-order-formatted-total]`, `[data-sf-order-primary-product]`, `[data-sf-order-primary-price]`, `[data-sf-order-product-names]`, `[data-sf-order-product-prices]`, `[data-sf-order-summary]`, `[data-sf-tracking-code]`, `[data-sf-estimated-delivery]`, `[data-sf-care-tip]`, `[data-sf-customer-email]`, `[data-sf-shipping-address]`
- Authenticated account: `[data-sf-customer-id]`

### Verifying Events in Chrome DevTools Console
After accepting Analytics cookies, open Chrome DevTools Console and inspect:
```js
window.mmDataLayer
```
