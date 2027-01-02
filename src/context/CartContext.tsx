// src/context/CartContext.tsx
import type React from "react";
import { useEffect, useState } from "react";
import { products } from "../data/products";
import {
  CART_STORAGE_KEY,
  addLine,
  restoreCart,
  serializeCart,
  setLineQuantity,
} from "../lib/cart";
import type { CartItem } from "../types";
import { CartContext } from "./cart";
import { useToast } from "./toast";

// The cart survives a reload: it is saved to localStorage (slug, size and quantity only) and
// rebuilt against the current menu on load, so prices and stock always come from products.ts.
const loadCart = (): CartItem[] => {
  try {
    return restoreCart(localStorage.getItem(CART_STORAGE_KEY), products);
  } catch {
    return [];
  }
};

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>(loadCart);
  const { showToast } = useToast();

  useEffect(() => {
    try {
      if (cartItems.length > 0) localStorage.setItem(CART_STORAGE_KEY, serializeCart(cartItems));
      else localStorage.removeItem(CART_STORAGE_KEY);
    } catch {
      // Private mode or storage full: the cart still works for this visit.
    }
  }, [cartItems]);

  const addToCart = (product: CartItem) => {
    // Prevent adding items that are out of stock and not backorderable
    if (!product.inStock && !product.backorder) {
      showToast(`${product.name} is currently out of stock and cannot be added to your cart.`);
      return;
    }

    const existed = cartItems.some(
      (item) => item.id === product.id && item.size.label === product.size.label,
    );
    const { items, quantity } = addLine(cartItems, product);
    setCartItems(items);
    showToast(
      existed
        ? `Increased quantity of ${product.name} (${product.size.label}). Total for this item: ${quantity}`
        : `${product.name} (${product.size.label}) added to your cart! Total for this item: ${quantity}`,
    );
  };

  const removeFromCart = (index: number) => {
    setCartItems(cartItems.filter((_, i) => i !== index));
    showToast(`Item removed from cart.`);
  };

  const updateQuantity = (index: number, quantity: number) => {
    if (quantity < 1) return;
    setCartItems(setLineQuantity(cartItems, index, quantity));
    showToast(`Updated quantity.`);
  };

  const clearCart = () => {
    setCartItems([]);
    showToast("Cart cleared.");
  };

  const totalPrice = cartItems.reduce((total, item) => total + item.size.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        totalPrice,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
