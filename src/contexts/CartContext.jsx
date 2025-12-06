import { createContext, useContext, useEffect, useState } from 'react';

const STORAGE_KEY = 'demo-cart';

const CartContext = createContext();

const readCart = () => {
  if (typeof window === 'undefined') return [];
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (err) {
    console.error(err);
    return [];
  }
};

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState(readCart);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = (payload) => {
    setItems((prev) => {
      const existing = prev.find(
        (item) =>
          item.id === payload.id &&
          item.variant === payload.variant &&
          item.size === payload.size,
      );
      if (existing) {
        return prev.map((item) =>
          item === existing
            ? { ...item, quantity: item.quantity + payload.quantity }
            : item,
        );
      }
      return [...prev, payload];
    });
  };

  const updateQty = (id, variant, delta) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.id === id && item.variant === variant
            ? { ...item, quantity: Math.max(1, item.quantity + delta) }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const removeItem = (id, variant) => {
    setItems((prev) => prev.filter((item) => item.id !== id || item.variant !== variant));
  };

  const clear = () => setItems([]);

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const count = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{ items, addItem, updateQty, removeItem, clear, total, count }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
