import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import {
  buildEstimatedDeliveryWindow,
  formatINR,
  getBotanicalCareTip,
} from '../lib/format';
import { SF_EVENTS, splitFullName, trackPersonalizationEvent } from '../lib/personalization';
import './CheckoutPage.css';

const DEMO_PAYMENT_METHODS = [
  {
    id: 'demo-upi',
    label: 'Simulated UPI Instant Confirmation',
    desc: 'Demo flow — simulates an instant UPI approval without any live transaction.',
  },
  {
    id: 'demo-card',
    label: 'Simulated Studio Voucher / Card Approval',
    desc: 'Demo flow — no real card numbers are requested or collected.',
  },
  {
    id: 'demo-cod',
    label: 'Pay on Delivery (Demo Preview)',
    desc: 'Demo flow — simulates white-glove doorstep payment upon delivery.',
  },
];

export default function CheckoutPage() {
  const { items, subtotal, deliveryFee, total, clearCart, recordDemoOrder } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.user_metadata?.full_name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.user_metadata?.phone_number || '');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('demo-upi');
  const [errors, setErrors] = useState({});
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    if (items.length === 0) return;
    trackPersonalizationEvent(
      SF_EVENTS.CHECKOUT_STARTED,
      {
        subtotal,
        deliveryFee,
        total,
        itemCount: items.reduce((s, i) => s + i.quantity, 0),
        items: items.map((i) => ({
          productId: i.id,
          productName: i.name,
          category: i.category,
          price: i.price,
          quantity: i.quantity,
        })),
      },
      user ? { id: user.id, email: user.email } : null
    );
  }, [items, subtotal, deliveryFee, total, user]);

  if (items.length === 0) {
    return (
      <section className="section container" style={{ textAlign: 'center', paddingBlock: '6rem' }}>
        <p className="eyebrow">Checkout</p>
        <h1 className="display-lg" style={{ marginTop: '0.65rem', marginBottom: '1rem' }}>
          Your bag is empty.
        </h1>
        <p className="lead" style={{ marginBottom: '1.75rem' }}>
          Add a botanical edition before proceeding to checkout.
        </p>
        <Link to="/shop" className="btn btn--primary">
          Explore the Shop
        </Link>
      </section>
    );
  }

  const validate = () => {
    const next = {};
    if (fullName.trim().length < 2) next.fullName = 'Please enter the recipient full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!/^[+\d\s()-]{8,15}$/.test(phone.trim())) {
      next.phone = 'Please enter a valid 10-digit phone number.';
    }
    if (address.trim().length < 8) next.address = 'Please enter a complete street address.';
    if (city.trim().length < 2) next.city = 'Please enter your city.';
    if (!/^\d{6}$/.test(pincode.trim())) {
      next.pincode = 'Please enter a valid 6-digit PIN code.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    if (!validate()) return;

    setPlacing(true);
    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const createdAt = new Date().toISOString();
    const orderNumber = `MM-${new Date().getFullYear()}-${randomCode}`;
    const trackingCode = `MM-TRK-${new Date().getFullYear()}-${randomCode}`;

    const orderRecord = {
      orderNumber,
      trackingCode,
      status: 'Order Placed',
      createdAt,
      estimatedDelivery: buildEstimatedDeliveryWindow(createdAt),
      botanicalCareTip: getBotanicalCareTip(items[0]?.category),
      userId: user?.id || null,
      customer: {
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: `${address.trim()}, ${city.trim()} — ${pincode.trim()}`,
      },
      paymentMethod:
        DEMO_PAYMENT_METHODS.find((m) => m.id === paymentMethod)?.label || 'Simulated Demo',
      items: [...items],
      subtotal,
      deliveryFee,
      total,
    };

    recordDemoOrder(orderRecord);

    // Dispatch real-time buyer identity, email & phone for Data Cloud / MCN activation
    const cleanFullName = fullName.trim();
    const { firstName, lastName } = splitFullName(cleanFullName);
    window.dispatchEvent(
      new CustomEvent('mm:checkout-customer', {
        detail: {
          ...(user?.id ? { customerId: user.id } : {}),
          firstName,
          lastName,
          fullName: cleanFullName,
          email: email.trim().toLowerCase(),
          phoneNumber: phone.trim(),
          source: 'checkout',
        },
      })
    );

    clearCart();
    navigate('/order-success', { state: { order: orderRecord }, replace: true });
  };

  return (
    <div
      className="checkout-page"
      data-sf-page-type="checkout"
      data-sf-cart-subtotal={subtotal}
      data-sf-cart-total={total}
      data-sf-currency="INR"
    >
      <section className="section section--tight checkout-head">
        <div className="container">
          <p className="eyebrow">Botanical Dispatch · Static Demo</p>
          <h1 className="display-xl">Checkout</h1>
        </div>
      </section>

      <section className="container checkout-grid">
        <form onSubmit={handlePlaceOrder} className="checkout-form" noValidate>
          <div className="notice notice--warning">
            <strong>Static Demo Checkout:</strong> This checkout simulates order placement for
            demonstration purposes. Do not enter real banking or card credentials.
          </div>

          <div className="checkout-block">
            <h2 className="display-md">1. Customer &amp; Delivery Details</h2>
            <div className="checkout-fields">
              <div className="field">
                <label htmlFor="co-name" className="field__label">
                  Full Name
                </label>
                <input
                  id="co-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className={`field__input ${errors.fullName ? 'field__input--error' : ''}`}
                  placeholder="Recipient full name"
                />
                {errors.fullName && <span className="field__error">{errors.fullName}</span>}
              </div>

              <div className="checkout-row-2">
                <div className="field">
                  <label htmlFor="co-email" className="field__label">
                    Email Address
                  </label>
                  <input
                    id="co-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`field__input ${errors.email ? 'field__input--error' : ''}`}
                    placeholder="you@example.com"
                  />
                  {errors.email && <span className="field__error">{errors.email}</span>}
                </div>

                <div className="field">
                  <label htmlFor="co-phone" className="field__label">
                    Phone Number
                  </label>
                  <input
                    id="co-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className={`field__input ${errors.phone ? 'field__input--error' : ''}`}
                    placeholder="+91 98765 43210"
                  />
                  {errors.phone && <span className="field__error">{errors.phone}</span>}
                </div>
              </div>

              <div className="field">
                <label htmlFor="co-address" className="field__label">
                  Delivery Street Address
                </label>
                <textarea
                  id="co-address"
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className={`field__textarea ${errors.address ? 'field__input--error' : ''}`}
                  placeholder="House/Apartment number, street, landmark"
                />
                {errors.address && <span className="field__error">{errors.address}</span>}
              </div>

              <div className="checkout-row-2">
                <div className="field">
                  <label htmlFor="co-city" className="field__label">
                    City
                  </label>
                  <input
                    id="co-city"
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className={`field__input ${errors.city ? 'field__input--error' : ''}`}
                    placeholder="e.g. Bengaluru"
                  />
                  {errors.city && <span className="field__error">{errors.city}</span>}
                </div>

                <div className="field">
                  <label htmlFor="co-pin" className="field__label">
                    PIN Code
                  </label>
                  <input
                    id="co-pin"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    className={`field__input ${errors.pincode ? 'field__input--error' : ''}`}
                    placeholder="560001"
                  />
                  {errors.pincode && <span className="field__error">{errors.pincode}</span>}
                </div>
              </div>
            </div>
          </div>

          <div className="checkout-block">
            <h2 className="display-md">2. Simulated Payment Method (Demo Only)</h2>
            <div className="payment-options">
              {DEMO_PAYMENT_METHODS.map((method) => (
                <label
                  key={method.id}
                  className={`payment-option ${
                    paymentMethod === method.id ? 'payment-option--active' : ''
                  }`}
                >
                  <input
                    type="radio"
                    name="demoPayment"
                    value={method.id}
                    checked={paymentMethod === method.id}
                    onChange={() => setPaymentMethod(method.id)}
                  />
                  <div>
                    <p className="payment-option__title">{method.label}</p>
                    <p className="payment-option__desc">{method.desc}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <button type="submit" className="btn btn--primary btn--full" disabled={placing}>
            {placing ? 'Confirming Demo Order...' : `Complete Demo Order · ${formatINR(total)}`}
          </button>
        </form>

        <aside className="checkout-summary">
          <h2 className="display-md">Order Summary</h2>
          <ul className="checkout-summary__items">
            {items.map((item) => (
              <li key={item.id} className="checkout-summary__item">
                <img src={item.image} alt={item.name} />
                <div>
                  <p className="checkout-summary__name">{item.name}</p>
                  <p className="checkout-summary__qty">Qty {item.quantity}</p>
                </div>
                <span className="checkout-summary__price">
                  {formatINR(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <dl className="cart-summary__rows">
            <div>
              <dt>Subtotal</dt>
              <dd>{formatINR(subtotal)}</dd>
            </div>
            <div>
              <dt>Botanical Delivery</dt>
              <dd>{deliveryFee === 0 ? 'Complimentary' : formatINR(deliveryFee)}</dd>
            </div>
            <div className="cart-summary__total">
              <dt>Total</dt>
              <dd>{formatINR(total)}</dd>
            </div>
          </dl>
        </aside>
      </section>
    </div>
  );
}
