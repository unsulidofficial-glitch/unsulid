'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '@/lib/api';
import { DUET_BUNDLE_PRICE, productsData } from '@/data/products';

export interface CartItem {
  id: string;
  slug: string;
  name: string;
  category: string;
  image: string;
  size: string;
  quantity: number;
  pricePlaceholder: string;
}

export interface CartBreakdown {
  rawSubtotal?: number;
  duetPairs?: number;
  duetDiscount?: number;
  totalBottles?: number;
  subtotal: number;
  shippingFee: number;
  freeShippingThreshold: number;
  amountNeededForFreeShipping: number;
  codFee: number;
  isCodAvailable: boolean;
  discountTotal: number;
  grandTotal: number;
  couponDetails?: any;
}

export function getUnitPriceBySlug(slug: string): number {
  const normalized = (slug || '').toLowerCase();
  if (normalized === 'black') return productsData.black.price;
  return productsData['high-class'].price;
}

interface CartContextType {
  items: CartItem[];
  isCartLoaded: boolean;
  cartCount: number;
  addToCart: (item: Omit<CartItem, 'id'>, options?: { openDrawer?: boolean }) => void;
  addDuetBundle: (quantity?: number, openDrawer?: boolean) => void;
  startDirectCheckout: (item: Omit<CartItem, 'id'>) => void;
  startDirectDuetCheckout: (quantity?: number) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  wishlist: Record<string, boolean>;
  toggleWishlist: (slug: string) => void;
  isWishlisted: (slug: string) => boolean;
  isCartDrawerOpen: boolean;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
  lastAddedItem: CartItem | null;
  dismissToast: () => void;
  appliedCoupon: string | null;
  applyCoupon: (code: string) => Promise<{ success: boolean; message: string }>;
  removeCoupon: () => void;
  breakdown: CartBreakdown;
  refreshBreakdown: (paymentMethod?: 'PREPAID' | 'COD', pinCode?: string) => Promise<CartBreakdown>;
}

const initialBreakdown: CartBreakdown = {
  rawSubtotal: 0,
  duetPairs: 0,
  duetDiscount: 0,
  totalBottles: 0,
  subtotal: 0,
  shippingFee: 0,
  freeShippingThreshold: 999,
  amountNeededForFreeShipping: 999,
  codFee: 0,
  isCodAvailable: true,
  discountTotal: 0,
  grandTotal: 0,
};

function mergeOrAddBottle(
  list: CartItem[],
  slug: 'high-class' | 'black',
  qty: number,
): CartItem[] {
  const prod = productsData[slug];
  const size = prod.availableSizes[0] || '50 ml Eau de Parfum';
  const itemId = `${prod.slug}-${size}`;
  const existing = list.find((i) => i.id === itemId);
  if (existing) {
    return list.map((i) => (i.id === itemId ? { ...i, quantity: i.quantity + qty } : i));
  }
  return [
    ...list,
    {
      id: itemId,
      slug: prod.slug,
      name: prod.name,
      category: prod.category,
      image: prod.gallery[0].src,
      size,
      quantity: qty,
      pricePlaceholder: prod.pricePlaceholder,
    },
  ];
}

function normalizeLoadedItems(raw: CartItem[]): CartItem[] {
  let normalized: CartItem[] = [];
  for (const item of raw) {
    const qty = Math.max(1, Number(item.quantity) || 1);
    if (item.slug === 'duo-set' || item.slug === 'the-inaugural-duet') {
      normalized = mergeOrAddBottle(normalized, 'high-class', qty);
      normalized = mergeOrAddBottle(normalized, 'black', qty);
    } else if (item.slug === 'high-class' || item.slug === 'black') {
      normalized = mergeOrAddBottle(normalized, item.slug, qty);
    }
  }
  return normalized;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<Record<string, boolean>>({});
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [lastAddedItem, setLastAddedItem] = useState<CartItem | null>(null);
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [breakdown, setBreakdown] = useState<CartBreakdown>(initialBreakdown);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from localStorage on client mount
  useEffect(() => {
    try {
      const savedItems = localStorage.getItem('unsulid_cart');
      if (savedItems) {
        const parsed = JSON.parse(savedItems);
        if (Array.isArray(parsed)) {
          setItems(normalizeLoadedItems(parsed));
        }
      }
      const savedWishlist = localStorage.getItem('unsulid_wishlist');
      if (savedWishlist) {
        setWishlist(JSON.parse(savedWishlist));
      }
      const savedCoupon = localStorage.getItem('unsulid_coupon');
      if (savedCoupon) {
        setAppliedCoupon(savedCoupon);
      }
    } catch {
      // LocalStorage not available or invalid
    }
    setIsLoaded(true);
  }, []);

  // Save to localStorage whenever state updates (client only)
  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem('unsulid_cart', JSON.stringify(items));
    } catch {}
  }, [items, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem('unsulid_wishlist', JSON.stringify(wishlist));
    } catch {}
  }, [wishlist, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    try {
      if (appliedCoupon) {
        localStorage.setItem('unsulid_coupon', appliedCoupon);
      } else {
        localStorage.removeItem('unsulid_coupon');
      }
    } catch {}
  }, [appliedCoupon, isLoaded]);

  const refreshBreakdown = useCallback(
    async (paymentMethod: 'PREPAID' | 'COD' = 'PREPAID', pinCode?: string): Promise<CartBreakdown> => {
      if (items.length === 0) {
        const empty = { ...initialBreakdown };
        setBreakdown(empty);
        return empty;
      }

      try {
        const res = await api.cart.calculate({
          items: items.map((i) => ({ productId: i.slug, quantity: i.quantity })),
          paymentMethod,
          couponCode: appliedCoupon || undefined,
          pinCode,
        });

        if (res?.breakdown) {
          setBreakdown(res.breakdown);
          return res.breakdown;
        }
      } catch (err: any) {
        // Offline / fallback calculation matching backend Duet bundle rules
        let rawSubtotal = 0;
        let hcQty = 0;
        let blackQty = 0;
        let totalBottles = 0;
        for (const i of items) {
          const price = getUnitPriceBySlug(i.slug);
          rawSubtotal += price * i.quantity;
          totalBottles += i.quantity;
          if (i.slug === 'high-class') hcQty += i.quantity;
          if (i.slug === 'black') blackQty += i.quantity;
        }
        const duetPairs = Math.min(hcQty, blackQty);
        const perPairSavings =
          productsData['high-class'].price + productsData.black.price - DUET_BUNDLE_PRICE;
        const duetDiscount = Math.max(0, duetPairs * perPairSavings);
        const subtotal = Math.max(0, rawSubtotal - duetDiscount);
        const shippingFee = subtotal >= 999 ? 0 : 99;
        const codFee = paymentMethod === 'COD' ? 50 : 0;
        const fallback: CartBreakdown = {
          rawSubtotal,
          duetPairs,
          duetDiscount,
          totalBottles,
          subtotal,
          shippingFee,
          freeShippingThreshold: 999,
          amountNeededForFreeShipping: Math.max(0, 999 - subtotal),
          codFee,
          isCodAvailable: true,
          discountTotal: 0,
          grandTotal: subtotal + shippingFee + codFee,
        };
        setBreakdown(fallback);
        return fallback;
      }
      return initialBreakdown;
    },
    [items, appliedCoupon]
  );

  // Recalculate whenever items or applied coupon change
  useEffect(() => {
    if (isLoaded) {
      refreshBreakdown();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, appliedCoupon, isLoaded]);

  const cartCount = items.reduce((acc, item) => acc + item.quantity, 0);

  const addDuetBundle = useCallback((quantity: number = 1, openDrawer: boolean = true) => {
    const qty = Math.max(1, Math.floor(quantity));
    setItems((prevItems) => {
      let next = mergeOrAddBottle(prevItems, 'high-class', qty);
      next = mergeOrAddBottle(next, 'black', qty);
      try {
        localStorage.setItem('unsulid_cart', JSON.stringify(next));
      } catch {}
      return next;
    });

    if (openDrawer) {
      const duet = productsData['the-inaugural-duet'];
      const toastId = `duet-${Date.now()}`;
      setLastAddedItem({
        id: toastId,
        slug: duet.slug,
        name: `${duet.name} (2 Bottles)`,
        category: duet.category,
        image: duet.gallery[0].src,
        size: 'HIGH CLASS 50ml + BLACK 50ml EDP',
        quantity: qty,
        pricePlaceholder: duet.pricePlaceholder,
      });
      setIsCartDrawerOpen(true);
      setTimeout(() => {
        setLastAddedItem((current) => (current?.id === toastId ? null : current));
      }, 4000);
    }
  }, []);

  const addToCart = (
    newItem: Omit<CartItem, 'id'>,
    options: { openDrawer?: boolean } = {}
  ) => {
    if (newItem.slug === 'the-inaugural-duet' || newItem.slug === 'duo-set') {
      addDuetBundle(newItem.quantity || 1, options.openDrawer !== false);
      return;
    }
    const itemId = `${newItem.slug}-${newItem.size}`;
    setItems((prevItems) => {
      const existing = prevItems.find((i) => i.id === itemId);
      const nextItems = existing
        ? prevItems.map((i) =>
            i.id === itemId ? { ...i, quantity: i.quantity + newItem.quantity } : i
          )
        : [...prevItems, { ...newItem, id: itemId }];
      try {
        localStorage.setItem('unsulid_cart', JSON.stringify(nextItems));
      } catch {}
      return nextItems;
    });

    if (options.openDrawer !== false) {
      setLastAddedItem({ ...newItem, id: itemId });
      setIsCartDrawerOpen(true);
      setTimeout(() => {
        setLastAddedItem((current) => (current?.id === itemId ? null : current));
      }, 4000);
    }
  };

  const startDirectDuetCheckout = useCallback((quantity: number = 1) => {
    const qty = Math.max(1, Math.floor(quantity));
    let next = mergeOrAddBottle([], 'high-class', qty);
    next = mergeOrAddBottle(next, 'black', qty);
    try {
      localStorage.setItem('unsulid_cart', JSON.stringify(next));
    } catch {}
    setIsCartDrawerOpen(false);
    setItems(next);
  }, []);

  const startDirectCheckout = useCallback(
    (newItem: Omit<CartItem, 'id'>) => {
      if (newItem.slug === 'the-inaugural-duet' || newItem.slug === 'duo-set') {
        startDirectDuetCheckout(newItem.quantity || 1);
        return;
      }
      const qty = Math.max(1, Math.floor(newItem.quantity || 1));
      const itemId = `${newItem.slug}-${newItem.size}`;
      const nextItems: CartItem[] = [{ ...newItem, quantity: qty, id: itemId }];
      try {
        localStorage.setItem('unsulid_cart', JSON.stringify(nextItems));
      } catch {}
      setIsCartDrawerOpen(false);
      setItems(nextItems);
    },
    [startDirectDuetCheckout]
  );

  const removeFromCart = (id: string) => {
    setItems((prev) => {
      const next = prev.filter((i) => i.id !== id);
      try {
        localStorage.setItem('unsulid_cart', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(id);
      return;
    }
    setItems((prev) => {
      const next = prev.map((item) => (item.id === id ? { ...item, quantity } : item));
      try {
        localStorage.setItem('unsulid_cart', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const clearCart = () => {
    setItems([]);
    setAppliedCoupon(null);
    setBreakdown(initialBreakdown);
  };

  const applyCoupon = async (code: string) => {
    if (!code || !code.trim()) {
      return { success: false, message: 'Please enter a coupon code' };
    }
    try {
      const res = await api.coupons.apply(code.trim(), breakdown.subtotal);
      if (res?.isValid) {
        setAppliedCoupon(res.code);
        return { success: true, message: res.message };
      }
      return { success: false, message: 'Invalid coupon' };
    } catch (err: any) {
      return { success: false, message: err.message || 'Could not apply coupon' };
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
  };

  const toggleWishlist = (slug: string) => {
    setWishlist((prev) => ({
      ...prev,
      [slug]: !prev[slug],
    }));
  };

  const isWishlisted = (slug: string) => {
    return !!wishlist[slug];
  };

  const openCartDrawer = () => setIsCartDrawerOpen(true);
  const closeCartDrawer = () => setIsCartDrawerOpen(false);
  const dismissToast = () => setLastAddedItem(null);

  return (
    <CartContext.Provider
      value={{
        items,
        isCartLoaded: isLoaded,
        cartCount,
        addToCart,
        addDuetBundle,
        startDirectCheckout,
        startDirectDuetCheckout,
        removeFromCart,
        updateQuantity,
        clearCart,
        wishlist,
        toggleWishlist,
        isWishlisted,
        isCartDrawerOpen,
        openCartDrawer,
        closeCartDrawer,
        lastAddedItem,
        dismissToast,
        appliedCoupon,
        applyCoupon,
        removeCoupon,
        breakdown,
        refreshBreakdown,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
