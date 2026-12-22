import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { formatINR } from '../lib/format';
import { useAuth } from '../context/AuthContext';
import { SF_EVENTS, trackPersonalizationEvent } from '../lib/personalization';
import './OrderSuccessPage.css';

export default function OrderSuccessPage() {
  const location = useLocation();
  const { user } = useAuth();
  const order = location.state?.order;

  useEffect(() => {
    if (!order) return;
    trackPersonalizationEvent(
      SF_EVENTS.ORDER_COMPLETED,
      {
        orderNumber: order.orderNumber,
        subtotal: order.subtotal,
        deliveryFee: order.deliveryFee,
        total: order.total,
        items: order.items.map((i) => ({
          productId: i.id,
          productName: i.name,
          category: i.category,
          price: i.price,
          quantity: i.quantity,
        })),
      },
      user ? { id: user.id, email: user.email } : null
    );
  }, [order, user]);

  return (
    <div
      className="success-page section"
      data-sf-page-type="order_confirmation"
      data-sf-order-id={order?.orderNumber || ''}
      data-sf-order-total={order?.total || 0}
      data-sf-order-items={
        order
          ? JSON.stringify(
              order.items.map((i) => ({
                catalogObjectType: 'Product',
                catalogObjectId: i.id,
                quantity: i.quantity,
                price: i.price,
              }))
            )
          : '[]'
      }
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

        <p className="eyebrow">Demo Order Confirmed</p>
        <h1 className="display-lg">Your little world is being prepared.</h1>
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
                <strong>Flow:</strong> {order.paymentMethod}
              </p>
            </div>

            <ul className="success-receipt__items">
              {order.items.map((item) => (
                <li key={item.id}>
                  <span>
                    {item.name} × {item.quantity}
                  </span>
                  <span>{formatINR(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>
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
