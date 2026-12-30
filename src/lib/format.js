const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export function formatINR(amount) {
  if (typeof amount !== 'number' || Number.isNaN(amount)) return '₹0';
  return inrFormatter.format(amount);
}

export function formatDate(isoString) {
  if (!isoString) return '—';
  try {
    return new Intl.DateTimeFormat('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}

export const SHIPPING_THRESHOLD_INR = 5000;
export const STANDARD_DELIVERY_INR = 250;

export function calculateDeliveryFee(subtotal) {
  if (subtotal <= 0) return 0;
  return subtotal >= SHIPPING_THRESHOLD_INR ? 0 : STANDARD_DELIVERY_INR;
}

const CARE_TIPS_BY_CATEGORY = {
  'Glass Terrariums':
    'Place in bright, indirect morning light. Light interior misting every 4–6 weeks maintains natural condensation.',
  'Miniature Forests':
    'Keep away from harsh midday sun and mist gently when the top soil stone feels dry to the touch.',
  'Moss Gardens':
    'Mist lightly with filtered or rainwater 2–3 times a week to keep cushion moss velvety and vibrant.',
  'DIY Botanical Kits':
    'Layer charcoal beneath your substrate before misting lightly to establish a clean micro-climate.',
  'Designer Plant Accessories':
    'Wipe brass and stoneware with a soft dry cloth after misting to preserve their natural studio patina.',
};

export function getBotanicalCareTip(category) {
  return (
    CARE_TIPS_BY_CATEGORY[category] ||
    'Keep your living arrangement in bright indirect light and mist gently with filtered water as needed.'
  );
}

export function buildEstimatedDeliveryWindow(isoString = new Date().toISOString()) {
  try {
    const base = new Date(isoString);
    const start = new Date(base);
    start.setDate(base.getDate() + 3);
    const end = new Date(base);
    end.setDate(base.getDate() + 5);
    const fmt = new Intl.DateTimeFormat('en-IN', { month: 'short', day: 'numeric' });
    return `${fmt.format(start)} – ${fmt.format(end)} (Climate-Safe Botanical Dispatch)`;
  } catch {
    return '3–5 business days (Climate-Safe Botanical Dispatch)';
  }
}

export function resolveAbsoluteAssetUrl(pathOrUrl = '') {
  if (!pathOrUrl) return '';
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  if (typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}${pathOrUrl.startsWith('/') ? '' : '/'}${pathOrUrl}`;
  }
  return pathOrUrl;
}

export function buildOrderEmailSummary(order) {
  if (!order) {
    return {
      itemCount: 0,
      primaryProductId: '',
      primaryProductName: '',
      primaryProductPrice: 0,
      primaryProductCategory: '',
      primaryProductImageUrl: '',
      productIds: '',
      productNames: '',
      productPrices: '',
      orderSummary: '',
      formattedTotal: '₹0',
      formattedSubtotal: '₹0',
      lineItems: [],
    };
  }

  const items = Array.isArray(order.items) ? order.items : [];
  const first = items[0] || {};
  const itemCount = items.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);
  const productIds = items.map((i) => i.id).filter(Boolean).join(', ');
  const productNames = items.map((i) => `${i.name} × ${i.quantity}`).join(', ');
  const productPrices = items
    .map((i) => `${formatINR(i.price)} × ${i.quantity}`)
    .join(', ');
  const orderSummary = items
    .map((i) => `${i.name} (${i.quantity} × ${formatINR(i.price)} = ${formatINR(i.price * i.quantity)})`)
    .join(' | ');

  const lineItems = items.map((i) => ({
    catalogObjectType: 'Product',
    catalogObjectId: i.id,
    name: i.name,
    category: i.category || '',
    quantity: i.quantity,
    price: i.price,
    lineTotal: i.price * i.quantity,
    imageUrl: resolveAbsoluteAssetUrl(i.image || i.fallbackImage || ''),
  }));

  return {
    itemCount,
    primaryProductId: first.id || '',
    primaryProductName: first.name || '',
    primaryProductPrice: Number(first.price || 0),
    primaryProductCategory: first.category || '',
    primaryProductImageUrl: resolveAbsoluteAssetUrl(first.image || first.fallbackImage || ''),
    productIds,
    productNames,
    productPrices,
    orderSummary,
    formattedTotal: formatINR(Number(order.total || 0)),
    formattedSubtotal: formatINR(Number(order.subtotal || 0)),
    lineItems,
  };
}
