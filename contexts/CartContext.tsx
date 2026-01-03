'use client';

import React, { createContext, useState, useEffect, useContext } from 'react';
import { useAuth } from './AuthContext';
import { Cart, CartItem } from '@/types/cart';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';

interface CartContextType {
  cart: Cart | null;
  cartItems: CartItem[];
  cartCount: number;
  subtotal: number;
  loading: boolean;
  addToCart: (item: CartItem) => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  refreshCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { currentUser } = useAuth();
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(false);

  // Load cart when user changes
  useEffect(() => {
    if (currentUser) {
      loadCart();
    } else {
      setCart(null);
    }
  }, [currentUser]);

  const loadCart = async () => {
    if (!currentUser) return;

    setLoading(true);
    try {
      const cartRef = doc(db, 'carts', currentUser.uid);
      const cartSnap = await getDoc(cartRef);

      if (cartSnap.exists()) {
        const data = cartSnap.data();
        setCart({
          userId: currentUser.uid,
          items: data.items || [],
          subtotal: data.subtotal || 0,
          updatedAt: data.updatedAt?.toDate() || new Date(),
        });
      } else {
        // Initialize empty cart
        setCart({
          userId: currentUser.uid,
          items: [],
          subtotal: 0,
          updatedAt: new Date(),
        });
      }
    } catch (error) {
      console.error('Error loading cart:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveCart = async (updatedCart: Cart) => {
    if (!currentUser) return;

    try {
      const cartRef = doc(db, 'carts', currentUser.uid);
      await setDoc(cartRef, {
        userId: currentUser.uid,
        items: updatedCart.items,
        subtotal: updatedCart.subtotal,
        updatedAt: serverTimestamp(),
      });
      setCart(updatedCart);
    } catch (error) {
      console.error('Error saving cart:', error);
      throw error;
    }
  };

  const addToCart = async (item: CartItem) => {
    if (!currentUser) {
      throw new Error('You must be logged in to add items to cart');
    }

    const currentCart = cart || {
      userId: currentUser.uid,
      items: [],
      subtotal: 0,
      updatedAt: new Date(),
    };

    // Check if item already in cart
    const existingItemIndex = currentCart.items.findIndex(
      (i) => i.productId === item.productId
    );

    let updatedItems: CartItem[];
    if (existingItemIndex > -1) {
      // Item already in cart, don't add duplicate (digital products)
      throw new Error('Product already in cart');
    } else {
      // Add new item
      updatedItems = [...currentCart.items, item];
    }

    const newSubtotal = updatedItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

    const updatedCart: Cart = {
      ...currentCart,
      items: updatedItems,
      subtotal: newSubtotal,
      updatedAt: new Date(),
    };

    await saveCart(updatedCart);
  };

  const removeFromCart = async (productId: string) => {
    if (!currentUser || !cart) return;

    const updatedItems = cart.items.filter((item) => item.productId !== productId);
    const newSubtotal = updatedItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

    const updatedCart: Cart = {
      ...cart,
      items: updatedItems,
      subtotal: newSubtotal,
      updatedAt: new Date(),
    };

    await saveCart(updatedCart);
  };

  const clearCart = async () => {
    if (!currentUser) return;

    const emptyCart: Cart = {
      userId: currentUser.uid,
      items: [],
      subtotal: 0,
      updatedAt: new Date(),
    };

    await saveCart(emptyCart);
  };

  const refreshCart = async () => {
    await loadCart();
  };

  const cartItems = cart?.items || [];
  const cartCount = cartItems.length;
  const subtotal = cart?.subtotal || 0;

  const value: CartContextType = {
    cart,
    cartItems,
    cartCount,
    subtotal,
    loading,
    addToCart,
    removeFromCart,
    clearCart,
    refreshCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
