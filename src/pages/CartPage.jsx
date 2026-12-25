import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useConsent } from '../context/ConsentContext';
import { formatINR, SHIPPING_THRESHOLD_INR } from '../lib/format';
import { SF_EVENTS, trackPersonalizationEvent } from '../lib/personalization';
import './CartPage.css';

export default function CartPage() {
  const { items, subtotal, deliveryFee, total, updateQuantity, removeFromCart } = useCart();
  const { user } = useAuth();
  const { analyticsAllowed } = useConsent();

  useEffect(() => {
    trackPersonalizationEvent(
      SF_EVENTS.CART_VIEW,
      {
        itemCount: items.reduce((s, i) => s + i.quantity, 0),
        subtotal,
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
  }, [items, subtotal, user, analyticsAllowed]);

  const remainingForFree = Math.max(0, SHIPPING_THRESHOLD_INR - subtotal);

  return (
    <div
      className="cart-page"
      data-sf-page-type="cart"
      data-sf-cart-count={items.reduce((s, i) => s + i.quantity, 0)}
      data-sf-cart-subtotal={subtotal}
      data-sf-cart-total={total}
      data-sf-currency="INR"
    >
      <section className="section section--tight cart-header">
        <div className="container">
          <p className="eyebrow">Your Selection</p>
          <h1 className="display-xl">Shopping Bag</h1>
        </div>
      </section>

      <section className="container cart-body">
        {items.length === 0 ? (
          <div className="cart-empty">
            <h2 className="display-md">Your shopping bag is currently empty.</h2>
            <p className="lead">
              Explore our glass terrariums, moss basins, and studio DIY kits to begin composing your
              own quiet world.
            </p>
            <Link to="/shop" className="btn btn--primary">
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="cart-layout">
            <div className="cart-items">
              {items.map((item) => (
                <article
                  key={item.id}
                  className="cart-item"
                  data-sf-product-id={item.id}
                  data-sf-product-name={item.name}
                  data-sf-category={item.category}
                  data-sf-price={item.price}
                >
                  <Link to={`/product/${item.id}`} className="cart-item__media media-frame">
                    <img
                      src={item.image}
                      alt={item.name}
                      onError={(e) => {
                        if (item.fallbackImage) e.currentTarget.src = item.fallbackImage;
                      }}
                    />
                  </Link>

                  <div className="cart-item__info">
                    <div className="cart-item__top">
                      <div>
                        <span className="eyebrow">{item.category}</span>
                        <h2 className="cart-item__title">
                          <Link to={`/product/${item.id}`}>{item.name}</Link>
                        </h2>
                        <p className="cart-item__meta">
                          {item.id} · {item.dimensions}
                        </p>
                      </div>
                      <p className="cart-item__line-total">
                        {formatINR(item.price * item.quantity)}
                      </p>
                    </div>

                    <div className="cart-item__controls">
                      <div className="cart-item__unit">Unit: {formatINR(item.price)}</div>

                      <div className="qty-stepper qty-stepper--sm" aria-label={`Quantity for ${item.name}`}>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          aria-label={`Decrease quantity of ${item.name}`}
                        >
                          −
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          aria-label={`Increase quantity of ${item.name}`}
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        className="cart-remove-btn"
                        data-sf-action="remove-from-cart"
                        data-sf-product-id={item.id}
                        onClick={() => removeFromCart(item.id)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </article>
              ))}

              <div className="cart-continue">
                <Link to="/shop" className="text-link">
                  Continue Shopping
                </Link>
              </div>
            </div>

            <aside className="cart-summary">
              <h2 className="display-md cart-summary__title">Order Summary</h2>

              {remainingForFree > 0 ? (
                <p className="cart-summary__shipping-note">
                  Add {formatINR(remainingForFree)} more for complimentary botanical crating &amp;
                  delivery.
                </p>
              ) : (
                <p className="cart-summary__shipping-note cart-summary__shipping-note--free">
                  Complimentary botanical crating &amp; delivery applied.
                </p>
              )}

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

              <Link to="/checkout" className="btn btn--primary btn--full">
                Proceed to Checkout
              </Link>
            </aside>
          </div>
        )}
      </section>
    </div>
  );
}
