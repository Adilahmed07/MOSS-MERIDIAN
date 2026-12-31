import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useConsent } from '../context/ConsentContext';
import {
  buildEstimatedDeliveryWindow,
  buildOrderEmailSummary,
  formatDate,
  formatINR,
  getBotanicalCareTip,
} from '../lib/format';
import { SF_EVENTS, trackPersonalizationEvent } from '../lib/personalization';
import './AccountPage.css';

export default function AccountPage() {
  const { user, signOut, updateProfile } = useAuth();
  const { getUserOrders, updateOrderStatus } = useCart();
  const { analyticsAllowed, openPreferences } = useConsent();
  const navigate = useNavigate();

  const currentName = user?.user_metadata?.full_name || '';
  const currentPhone = user?.user_metadata?.phone_number || '';
  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState(currentName);
  const [phoneNumber, setPhoneNumber] = useState(currentPhone);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);
  const [orders, setOrders] = useState(() => getUserOrders(user?.id));

  const handleMarkOrderDelivered = (order) => {
    if (!order) return;
    const deliveredAt = new Date().toISOString();
    const updated = updateOrderStatus(order.orderNumber, 'Order Delivered', deliveredAt);
    const nextOrder = updated || { ...order, status: 'Order Delivered', deliveredAt };
    setOrders((prev) =>
      prev.map((o) => (o.orderNumber === order.orderNumber ? nextOrder : o))
    );

    const summary = buildOrderEmailSummary(nextOrder);
    trackPersonalizationEvent(
      SF_EVENTS.ORDER_DELIVERED,
      {
        orderNumber: nextOrder.orderNumber,
        orderStatus: 'Order Delivered',
        orderDate: nextOrder.createdAt || '',
        trackingCode: nextOrder.trackingCode || `MM-TRK-${nextOrder.orderNumber}`,
        estimatedDelivery:
          nextOrder.estimatedDelivery || buildEstimatedDeliveryWindow(nextOrder.createdAt),
        botanicalCareTip:
          nextOrder.botanicalCareTip || getBotanicalCareTip(nextOrder.items?.[0]?.category),
        subtotal: nextOrder.subtotal,
        deliveryFee: nextOrder.deliveryFee,
        total: nextOrder.total,
        customerName: nextOrder.customer?.fullName || currentName,
        customerEmail: nextOrder.customer?.email || user?.email || '',
        customerPhone: nextOrder.customer?.phone || currentPhone,
        shippingAddress: nextOrder.customer?.address || '',
        paymentMethod: nextOrder.paymentMethod || '',
        ...summary,
      },
      user?.id
        ? {
            id: user.id,
            email: user.email || nextOrder.customer?.email || '',
            fullName: currentName || nextOrder.customer?.fullName || '',
          }
        : nextOrder.customer?.email
          ? {
              email: nextOrder.customer.email,
              fullName: nextOrder.customer.fullName || '',
            }
          : null
    );
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setNotice(null);
    if (fullName.trim().length < 2) {
      setNotice({ type: 'error', text: 'Name must be at least 2 characters.' });
      return;
    }
    if (phoneNumber.trim() && !/^[+\d\s()-]{8,16}$/.test(phoneNumber.trim())) {
      setNotice({ type: 'error', text: 'Please enter a valid phone number.' });
      return;
    }
    setSaving(true);
    try {
      const { error } = await updateProfile({ fullName, phoneNumber });
      if (error) {
        setNotice({ type: 'error', text: error.message });
      } else {
        setNotice({ type: 'success', text: 'Your profile details have been updated.' });
        setEditing(false);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/', { replace: true });
  };

  return (
    <div
      className="account-page"
      data-sf-page-type="account"
      data-sf-customer-id={user?.id || ''}
    >
      <section className="section section--tight account-hero">
        <div className="container account-hero__inner">
          <div>
            <p className="eyebrow">Member Conservatory</p>
            <h1 className="display-lg">
              Welcome, {currentName || user?.email?.split('@')[0] || 'Collector'}
            </h1>
            <p className="lead">
              Manage your botanical profile and review orders placed with MOSS &amp; MERIDIAN.
            </p>
          </div>
          <button type="button" className="btn btn--outline" onClick={handleLogout}>
            Log Out
          </button>
        </div>
      </section>

      <section className="container account-grid">
        {/* Profile Card */}
        <div className="account-panel">
          <div className="account-panel__head">
            <h2 className="display-md">Profile Details</h2>
            {!editing && (
              <button
                type="button"
                className="text-link"
                onClick={() => {
                  setFullName(currentName);
                  setPhoneNumber(currentPhone);
                  setEditing(true);
                  setNotice(null);
                }}
              >
                Edit Profile
              </button>
            )}
          </div>

          {notice && (
            <div
              className={`notice ${
                notice.type === 'error' ? 'notice--error' : 'notice--success'
              }`}
              style={{ marginBottom: '1.25rem' }}
            >
              {notice.text}
            </div>
          )}

          {editing ? (
            <form onSubmit={handleSaveProfile} className="account-edit-form">
              <div className="field">
                <label htmlFor="acc-name" className="field__label">
                  Full Name
                </label>
                <input
                  id="acc-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="field__input"
                />
              </div>
              <div className="field">
                <label htmlFor="acc-phone" className="field__label">
                  Phone Number
                </label>
                <input
                  id="acc-phone"
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="field__input"
                  placeholder="+91 98765 43210"
                />
              </div>
              <div className="account-edit-actions">
                <button type="submit" className="btn btn--primary btn--sm" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  type="button"
                  className="btn btn--outline btn--sm"
                  onClick={() => setEditing(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <dl className="account-details">
              <div>
                <dt>Full Name</dt>
                <dd>{currentName || 'Not provided'}</dd>
              </div>
              <div>
                <dt>Registered Email</dt>
                <dd>{user?.email}</dd>
              </div>
              <div>
                <dt>Phone Number</dt>
                <dd>{currentPhone || 'Not provided'}</dd>
              </div>
              <div>
                <dt>Member Since</dt>
                <dd>{formatDate(user?.created_at)}</dd>
              </div>
              <div>
                <dt>Verification Status</dt>
                <dd>{user?.email_confirmed_at ? 'Verified Email' : 'Pending Verification'}</dd>
              </div>
              <div>
                <dt>Personalization Tracking</dt>
                <dd>
                  {analyticsAllowed ? 'Enabled' : 'Disabled'}{' '}
                  <button
                    type="button"
                    className="auth-link-btn"
                    style={{ marginLeft: '0.5rem' }}
                    onClick={() => openPreferences(true)}
                  >
                    Cookie Settings
                  </button>
                </dd>
              </div>
            </dl>
          )}
        </div>

        {/* Order History */}
        <div className="account-panel">
          <div className="account-panel__head">
            <h2 className="display-md">Order History</h2>
            <Link to="/shop" className="text-link">
              Explore Editions
            </Link>
          </div>

          {orders.length === 0 ? (
            <div className="account-empty-orders">
              <p>You have not placed any orders on this device yet.</p>
              <Link to="/shop" className="btn btn--primary btn--sm">
                Browse the Collection
              </Link>
            </div>
          ) : (
            <div className="orders-list">
              {orders.map((order) => {
                const summary = buildOrderEmailSummary(order);
                const status = order.status || 'Order Placed';
                const trackingCode = order.trackingCode || `MM-TRK-${order.orderNumber}`;
                const estimatedDelivery =
                  order.estimatedDelivery || buildEstimatedDeliveryWindow(order.createdAt);
                const careTip =
                  order.botanicalCareTip || getBotanicalCareTip(order.items?.[0]?.category);

                return (
                  <article
                    key={order.orderNumber}
                    className="order-row"
                    data-sf-order-id={order.orderNumber}
                    data-sf-order-status={status}
                    data-sf-tracking-code={trackingCode}
                    data-sf-estimated-delivery={estimatedDelivery}
                    data-sf-care-tip={careTip}
                    data-sf-order-subtotal={order.subtotal || 0}
                    data-sf-order-delivery={order.deliveryFee || 0}
                    data-sf-order-total={order.total || 0}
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
                    data-sf-customer-name={order.customer?.fullName || currentName}
                    data-sf-customer-email={order.customer?.email || user?.email || ''}
                    data-sf-customer-phone={order.customer?.phone || currentPhone}
                    data-sf-shipping-address={order.customer?.address || ''}
                    data-sf-payment-method={order.paymentMethod || ''}
                    data-sf-currency="INR"
                  >
                    <div className="order-row__top">
                      <div>
                        <p className="order-row__num">{order.orderNumber}</p>
                        <p className="order-row__date">{formatDate(order.createdAt)}</p>
                      </div>
                      <div className="order-row__right">
                        <span className="order-row__status">{status}</span>
                        <span className="order-row__total">{formatINR(order.total)}</span>
                      </div>
                    </div>
                    <ul className="order-row__items">
                      {order.items.map((item) => (
                        <li key={item.id}>
                          {item.name} × {item.quantity} — {formatINR(item.price * item.quantity)}
                        </li>
                      ))}
                    </ul>
                    <div className="order-row__footer">
                      <span className="order-row__track">Tracking: {trackingCode}</span>
                      {status !== 'Order Delivered' && (
                        <button
                          type="button"
                          className="btn btn--outline btn--sm"
                          data-sf-action="mark-delivered"
                          data-sf-order-id={order.orderNumber}
                          onClick={() => handleMarkOrderDelivered(order)}
                        >
                          Simulate Delivery Confirmation
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
