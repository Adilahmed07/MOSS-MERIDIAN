import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  buildEstimatedDeliveryWindow,
  buildOrderEmailSummary,
  formatINR,
  getBotanicalCareTip,
} from '../lib/format';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useConsent } from '../context/ConsentContext';
import { SF_EVENTS, trackPersonalizationEvent } from '../lib/personalization';
import './OrderSuccessPage.css';

export default function OrderSuccessPage() {
  const location = useLocation();
  const { user } = useAuth();
  const { analyticsAllowed } = useConsent();
  const { getLastOrder, updateOrderStatus } = useCart();
  const initialOrder = location.state?.order || getLastOrder();
  const [order, setOrder] = useState(() =>
    initialOrder
      ? {
          status: 'Order Placed',
          trackingCode: `MM-TRK-${initialOrder.orderNumber}`,
          estimatedDelivery: buildEstimatedDeliveryWindow(initialOrder.createdAt),
          botanicalCareTip: getBotanicalCareTip(initialOrder.items?.[0]?.category),
          ...initialOrder,
        }
      : null
  );
  const trackedOrderPlacedRef = useRef('');

  const summary = useMemo(() => buildOrderEmailSummary(order), [order]);

  useEffect(() => {
    if (!order || !analyticsAllowed) return;

    const customerIdentity = user?.id
      ? {
          id: user.id,
          email: user.email || order.customer?.email || '',
          fullName: user.user_metadata?.full_name || order.customer?.fullName || '',
        }
      : order.customer?.email
        ? {
            email: order.customer.email,
            fullName: order.customer.fullName || '',
          }
        : null;

    // Single standard Salesforce Purchase sender (deduplicated per orderNumber across refreshes)
    trackPersonalizationEvent(
      SF_EVENTS.ORDER_COMPLETED,
      {
        orderNumber: order.orderNumber,
        total: order.total,
        items: order.items.map((i) => ({
          productId: i.id,
          quantity: i.quantity,
          price: i.price,
        })),
      },
      customerIdentity
    );

    if (trackedOrderPlacedRef.current === order.orderNumber) return;
    trackedOrderPlacedRef.current = order.orderNumber;

    trackPersonalizationEvent(
      SF_EVENTS.ORDER_PLACED,
      {
        orderNumber: order.orderNumber,
        orderStatus: order.status || 'Order Placed',
        trackingCode: order.trackingCode,
        estimatedDelivery: order.estimatedDelivery,
        botanicalCareTip: order.botanicalCareTip,
        subtotal: order.subtotal,
        deliveryFee: order.deliveryFee,
        total: order.total,
        customerName: order.customer?.fullName || '',
        customerEmail: order.customer?.email || '',
        customerPhone: order.customer?.phone || '',
        shippingAddress: order.customer?.address || '',
        paymentMethod: order.paymentMethod || '',
        ...summary,
      },
      customerIdentity
    );
  }, [order, summary, user, analyticsAllowed]);

  const handleMarkDelivered = () => {
    if (!order) return;
    const deliveredAt = new Date().toISOString();
    const updated = updateOrderStatus(order.orderNumber, 'Order Delivered', deliveredAt);
    const nextOrder = updated || { ...order, status: 'Order Delivered', deliveredAt };
    setOrder(nextOrder);

    const customerIdentity = user
      ? { id: user.id, email: user.email, fullName: user.user_metadata?.full_name || '' }
      : null;

    trackPersonalizationEvent(
      SF_EVENTS.ORDER_DELIVERED,
      {
        orderNumber: nextOrder.orderNumber,
        orderStatus: 'Order Delivered',
        trackingCode: nextOrder.trackingCode,
        estimatedDelivery: nextOrder.estimatedDelivery,
        botanicalCareTip: nextOrder.botanicalCareTip,
        subtotal: nextOrder.subtotal,
        deliveryFee: nextOrder.deliveryFee,
        total: nextOrder.total,
        customerName: nextOrder.customer?.fullName || '',
        customerEmail: nextOrder.customer?.email || '',
        customerPhone: nextOrder.customer?.phone || '',
        shippingAddress: nextOrder.customer?.address || '',
        paymentMethod: nextOrder.paymentMethod || '',
        ...summary,
      },
      customerIdentity
    );
  };

  return (
    <div
      className="success-page section"
      data-sf-page-type="order_confirmation"
      data-sf-order-id={order?.orderNumber || ''}
      data-sf-order-status={order?.status || 'Order Placed'}
      data-sf-tracking-code={order?.trackingCode || ''}
      data-sf-estimated-delivery={order?.estimatedDelivery || ''}
      data-sf-care-tip={order?.botanicalCareTip || ''}
      data-sf-order-subtotal={order?.subtotal || 0}
      data-sf-order-delivery={order?.deliveryFee || 0}
      data-sf-order-total={order?.total || 0}
      data-sf-order-formatted-total={summary.formattedTotal}
      data-sf-order-formatted-subtotal={summary.formattedSubtotal}
      data-sf-order-item-count={summary.itemCount}
      data-sf-order-product-ids={summary.productIds}
      data-sf-order-product-names={summary.productNames}
      data-sf-order-primary-product-id={summary.primaryProductId}
      data-sf-order-primary-product={summary.primaryProductName}
      data-sf-order-primary-price={summary.primaryProductPrice}
      data-sf-order-product-prices={summary.productPrices}
      data-sf-order-product-category={summary.primaryProductCategory}
      data-sf-order-product-image={summary.primaryProductImageUrl}
      data-sf-order-summary={summary.orderSummary}
      data-sf-order-items={JSON.stringify(summary.lineItems)}
      data-sf-customer-id={user?.id || ''}
      data-sf-customer-name={order?.customer?.fullName || ''}
      data-sf-customer-email={order?.customer?.email || ''}
      data-sf-customer-phone={order?.customer?.phone || ''}
      data-sf-shipping-address={order?.customer?.address || ''}
      data-sf-payment-method={order?.paymentMethod || ''}
      data-sf-currency="INR"
    >
      <div className="container success-card">
        {/* Original Botanical Terrarium Confirmation Visual */}
        <svg
          width="96"
          height="96"
          viewBox="0 0 96 96"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="success-illustration"
          aria-hidden="true"
        >
          <path
            d="M24 72C24 45 34 22 48 22C62 22 72 45 72 72H24Z"
            stroke="#1C2E24"
            strokeWidth="1.5"
          />
          <rect x="20" y="72" width="56" height="6" rx="1" fill="#1C2E24" />
          <path
            d="M48 64V38M48 53C41.5 51.5 37 46 36.5 39C43 40 46.8 45.2 48 53ZM48 48C54.5 46.5 59 41 59.5 34C53 35 49.2 40.2 48 48Z"
            stroke="#2F4839"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M30 70C35 62 42 62 48 66C54 62 61 62 66 70"
            stroke="#849680"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <circle cx="48" cy="14" r="3" fill="#B56C50" />
        </svg>

        <p className="eyebrow">{order?.status || 'Demo Order Confirmed'}</p>
        <h1 className="display-lg">
          {order?.status === 'Order Delivered'
            ? 'Your little world has arrived.'
            : 'Your little world is being prepared.'}
        </h1>
        <p className="lead success-card__sub">
          Thank you for placing this demonstration order with MOSS &amp; MERIDIAN. No payment was
          processed.
        </p>

        {order ? (
          <div className="success-receipt">
            <div className="success-receipt__meta">
              <div>
                <span className="eyebrow">Demo Order Number</span>
                <p className="success-receipt__num">{order.orderNumber}</p>
              </div>
              <div>
                <span className="eyebrow">Total Amount</span>
                <p className="success-receipt__num">{formatINR(order.total)}</p>
              </div>
            </div>

            <div className="success-receipt__ship">
              <p>
                <strong>Recipient:</strong> {order.customer.fullName} ({order.customer.email})
              </p>
              <p>
                <strong>Dispatch To:</strong> {order.customer.address}
              </p>
              <p>
                <strong>Tracking Reference:</strong> {order.trackingCode}
              </p>
              <p>
                <strong>Estimated Delivery:</strong> {order.estimatedDelivery}
              </p>
              <p>
                <strong>Flow:</strong> {order.paymentMethod}
              </p>
            </div>

            <ul className="success-receipt__items">
              {order.items.map((item) => (
                <li key={item.id}>
                  <span>
                    {item.name} × {item.quantity} ({formatINR(item.price)} each)
                  </span>
                  <span>{formatINR(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>

            {order.botanicalCareTip && (
              <div className="success-receipt__care">
                <span className="eyebrow">Botanical Care Note</span>
                <p>{order.botanicalCareTip}</p>
              </div>
            )}

            <div className="success-receipt__delivery-trigger">
              <span
                className={`success-status-pill ${
                  order.status === 'Order Delivered' ? 'success-status-pill--done' : ''
                }`}
              >
                Status: {order.status || 'Order Placed'}
              </span>
              {order.status !== 'Order Delivered' && (
                <button
                  type="button"
                  className="btn btn--outline btn--sm"
                  data-sf-action="mark-delivered"
                  data-sf-order-id={order.orderNumber}
                  onClick={handleMarkDelivered}
                >
                  Simulate Delivery Confirmation
                </button>
              )}
            </div>
          </div>
        ) : (
          <p className="notice" style={{ maxWidth: '460px', marginInline: 'auto' }}>
            Your demo order has been recorded. Continue exploring our botanical ecosystems below.
          </p>
        )}

        <div className="success-actions">
          <Link to="/shop" className="btn btn--primary">
            Continue Shopping
          </Link>
          <Link to="/" className="btn btn--outline">
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}
