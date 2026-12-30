import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { calculateDeliveryFee } from '../lib/format';
import {
  SF_EVENTS,
  sendCustomerToSalesforce,
  splitFullName,
  trackPersonalizationEvent,
} from '../lib/personalization';
import { useAuth } from './AuthContext';

const CART_STORAGE_KEY = 'mm_cart_items_v1';
const ORDERS_STORAGE_KEY = 'mm_demo_orders_v1';
const LAST_ORDER_STORAGE_KEY = 'mm_last_demo_order_v1';

const CartContext = createContext(null);

function readStoredCart() {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = useState(() => readStoredCart());
  const [toastMessage, setToastMessage] = useState(null);
  const lastCartProfileSigRef = useRef('');

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 2800);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const customerIdentity = useMemo(
    () => (user ? { id: user.id, email: user.email } : null),
    [user]
  );

  const addToCart = useCallback(
    (product, quantity = 1) => {
      if (!product || quantity < 1) return;
      setItems((prev) => {
        const existing = prev.find((i) => i.id === product.id);
        if (existing) {
          return prev.map((i) =>
            i.id === product.id ? { ...i, quantity: i.quantity + quantity } : i
          );
        }
        return [
          ...prev,
          {
            id: product.id,
            name: product.name,
            price: product.price,
            category: product.category,
            image: product.images?.[0] || product.fallbackImage,
            fallbackImage: product.fallbackImage,
            dimensions: product.dimensions,
            quantity,
          },
        ];
      });

      trackPersonalizationEvent(
        SF_EVENTS.ADD_TO_CART,
        {
          productId: product.id,
          productName: product.name,
          category: product.category,
          price: product.price,
          quantity,
          url: `/product/${product.id}`,
        },
        customerIdentity
      );

      if (user?.id && user?.email && window.__MM_IDENTITY_SYNCED_ID__ !== user.id) {
        const phone = user.user_metadata?.phone_number || '';
        const fullName = user.user_metadata?.full_name || '';
        const sig = `${user.id}|${user.email}|${phone}|${fullName}`;
        if (sig !== lastCartProfileSigRef.current) {
          const { firstName, lastName } = splitFullName(fullName);
          const synced = sendCustomerToSalesforce(
            {
              customerId: user.id,
              firstName,
              lastName,
              fullName,
              email: user.email,
              phoneNumber: phone,
              source: 'cart_session_sync',
            },
            'add_to_cart'
          );
          if (synced) {
            lastCartProfileSigRef.current = sig;
          }
        }
      }

      showToast(`${product.name} added to your bag`);
    },
    [customerIdentity, showToast, user]
  );

  const updateQuantity = useCallback((productId, nextQty) => {
    if (nextQty <= 0) {
      setItems((prev) => prev.filter((i) => i.id !== productId));
      return;
    }
    setItems((prev) =>
      prev.map((i) => (i.id === productId ? { ...i, quantity: Math.min(20, nextQty) } : i))
    );
  }, []);

  const removeFromCart = useCallback(
    (productId) => {
      setItems((prev) => {
        const target = prev.find((i) => i.id === productId);
        if (target) {
          trackPersonalizationEvent(
            SF_EVENTS.REMOVE_FROM_CART,
            {
              productId: target.id,
              productName: target.name,
              category: target.category,
              price: target.price,
              quantity: target.quantity,
            },
            customerIdentity
          );
        }
        return prev.filter((i) => i.id !== productId);
      });
    },
    [customerIdentity]
  );

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const recordDemoOrder = useCallback(
    (order) => {
      if (!order) return;
      try {
        window.localStorage.setItem(LAST_ORDER_STORAGE_KEY, JSON.stringify(order));
        if (order.userId) {
          const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
          const existing = raw ? JSON.parse(raw) : [];
          const nextOrders = [order, ...(Array.isArray(existing) ? existing : [])].slice(0, 25);
          window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(nextOrders));
        }
      } catch {
        // Ignore storage errors
      }
    },
    []
  );

  const getLastOrder = useCallback(() => {
    try {
      const raw = window.localStorage.getItem(LAST_ORDER_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, []);

  const updateOrderStatus = useCallback((orderNumber, nextStatus, deliveredAt = new Date().toISOString()) => {
    if (!orderNumber || !nextStatus) return null;
    let updatedOrder = null;
    try {
      const lastRaw = window.localStorage.getItem(LAST_ORDER_STORAGE_KEY);
      const lastParsed = lastRaw ? JSON.parse(lastRaw) : null;
      if (lastParsed && lastParsed.orderNumber === orderNumber) {
        updatedOrder = { ...lastParsed, status: nextStatus, deliveredAt };
        window.localStorage.setItem(LAST_ORDER_STORAGE_KEY, JSON.stringify(updatedOrder));
      }

      const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
      const existing = raw ? JSON.parse(raw) : [];
      if (Array.isArray(existing)) {
        const nextOrders = existing.map((o) => {
          if (o.orderNumber !== orderNumber) return o;
          const next = { ...o, status: nextStatus, deliveredAt };
          updatedOrder = next;
          return next;
        });
        window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(nextOrders));
      }
    } catch {
      // Ignore storage errors
    }
    return updatedOrder;
  }, []);

  const getUserOrders = useCallback((userId) => {
    if (!userId) return [];
    try {
      const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) return [];
      return parsed.filter((o) => o.userId === userId);
    } catch {
      return [];
    }
  }, []);

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  const deliveryFee = useMemo(() => calculateDeliveryFee(subtotal), [subtotal]);
  const total = subtotal + deliveryFee;

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        deliveryFee,
        total,
        toastMessage,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        recordDemoOrder,
        getLastOrder,
        updateOrderStatus,
        getUserOrders,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
