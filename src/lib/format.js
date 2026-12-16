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
