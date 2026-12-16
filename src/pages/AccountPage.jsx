import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useConsent } from '../context/ConsentContext';
import { formatDate, formatINR } from '../lib/format';
import './AccountPage.css';

export default function AccountPage() {
  const { user, signOut, updateProfile } = useAuth();
  const { getUserOrders } = useCart();
  const { analyticsAllowed, openPreferences } = useConsent();
  const navigate = useNavigate();

  const currentName = user?.user_metadata?.full_name || '';
  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState(currentName);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);

  const orders = getUserOrders(user?.id);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setNotice(null);
    if (fullName.trim().length < 2) {
      setNotice({ type: 'error', text: 'Name must be at least 2 characters.' });
      return;
    }
    setSaving(true);
    try {
      const { error } = await updateProfile({ fullName });
      if (error) {
        setNotice({ type: 'error', text: error.message });
      } else {
        setNotice({ type: 'success', text: 'Your profile name has been updated.' });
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
              {orders.map((order) => (
                <article key={order.orderNumber} className="order-row">
                  <div className="order-row__top">
                    <div>
                      <p className="order-row__num">{order.orderNumber}</p>
                      <p className="order-row__date">{formatDate(order.createdAt)}</p>
                    </div>
                    <div className="order-row__right">
                      <span className="order-row__status">Demo Order Confirmed</span>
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
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
