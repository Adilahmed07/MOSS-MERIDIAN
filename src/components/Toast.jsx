import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import './Toast.css';

export default function Toast() {
  const { toastMessage } = useCart();

  if (!toastMessage) return null;

  return (
    <div className="mm-toast" role="status" aria-live="polite">
      <span className="mm-toast__dot" aria-hidden="true" />
      <span className="mm-toast__text">{toastMessage}</span>
      <Link to="/cart" className="mm-toast__link">
        View Bag
      </Link>
    </div>
  );
}
