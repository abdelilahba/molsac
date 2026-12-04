"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { Product, FlashPromo } from "@/types";

export interface CartItem {
  product: Product;
  quantity: number;
}

interface StoreContextValue {
  // Cart
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: number) => void;
  updateCartQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;

  // Wishlist
  wishlistIds: number[];
  wishlistCount: number;
  isWishlisted: (productId: number) => boolean;
  toggleWishlist: (productId: number) => void;
  onlyFavorites: boolean;
  setOnlyFavorites: (val: boolean) => void;

  // Recently Viewed
  recentIds: number[];
  markViewed: (productId: number) => void;

  // Flash Promos
  activePromos: FlashPromo[];
  validatePromoCode: (codeInput: string, subtotal: number) => {
    valid: boolean;
    promo?: FlashPromo;
    discountAmount: number;
    errorFr?: string;
    errorAr?: string;
  };

  // Order Tracking Modal
  isTrackingOpen: boolean;
  trackingPhone: string;
  openTrackingModal: (phone?: string) => void;
  closeTrackingModal: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_KEY = "bidan_cart_v1";
const WISHLIST_KEY = "bidan_wishlist_v1";
const RECENT_KEY = "bidan_recent_v1";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlistIds, setWishlistIds] = useState<number[]>([]);
  const [recentIds, setRecentIds] = useState<number[]>([]);
  const [activePromos, setActivePromos] = useState<FlashPromo[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [isTrackingOpen, setIsTrackingOpen] = useState(false);
  const [trackingPhone, setTrackingPhone] = useState("");

  // Hydrate persisted cart, wishlist, recently viewed & fetch live promos
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_KEY);
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        if (Array.isArray(parsed)) setCart(parsed);
      }

      const savedWishlist = localStorage.getItem(WISHLIST_KEY);
      if (savedWishlist) {
        const parsed = JSON.parse(savedWishlist);
        if (Array.isArray(parsed)) setWishlistIds(parsed.map(Number).filter((n) => !isNaN(n)));
      }

      const savedRecent = localStorage.getItem(RECENT_KEY);
      if (savedRecent) {
        const parsed = JSON.parse(savedRecent);
        if (Array.isArray(parsed)) setRecentIds(parsed.map(Number).filter((n) => !isNaN(n)));
      }
    } catch {
      // ignore localStorage read errors
    } finally {
      setHydrated(true);
    }

    fetch("/api/promos")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json?.success && Array.isArray(json.data)) {
          setActivePromos(json.data);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore quota errors
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlistIds));
    } catch {
      // ignore
    }
  }, [wishlistIds, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(recentIds));
    } catch {
      // ignore
    }
  }, [recentIds, hydrated]);

  const addToCart = useCallback((product: Product, quantity = 1) => {
    if (!product.inStock) return;
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: Math.min(20, item.quantity + quantity) }
            : item
        );
      }
      return [...prev, { product, quantity: Math.max(1, quantity) }];
    });
    setIsCartOpen(true);
  }, []);

  const removeFromCart = useCallback((productId: number) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  }, []);

  const updateCartQuantity = useCallback((productId: number, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((item) => item.product.id !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId
          ? { ...item, quantity: Math.min(20, quantity) }
          : item
      )
    );
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const isWishlisted = useCallback(
    (productId: number) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const toggleWishlist = useCallback((productId: number) => {
    setWishlistIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [productId, ...prev]
    );
  }, []);

  const markViewed = useCallback((productId: number) => {
    setRecentIds((prev) => [productId, ...prev.filter((id) => id !== productId)].slice(0, 6));
  }, []);

  const validatePromoCode = useCallback(
    (codeInput: string, subtotal: number) => {
      const clean = codeInput.trim().toUpperCase();
      if (!clean) {
        return { valid: false, discountAmount: 0, errorFr: "Entrez un code promo.", errorAr: "أدخلي كود الخصم." };
      }

      const promo = activePromos.find(
        (p) => p.code && p.code.trim().toUpperCase() === clean && p.isActive
      );
      if (!promo) {
        return {
          valid: false,
          discountAmount: 0,
          errorFr: "Code promo invalide ou expiré.",
          errorAr: "كود الخصم غير صالح أو منتهي الصلاحية.",
        };
      }

      if (promo.minOrder && subtotal < promo.minOrder) {
        return {
          valid: false,
          discountAmount: 0,
          errorFr: `Commande minimum de ${promo.minOrder} DH requise.`,
          errorAr: `الحد الأدنى للطلب هو ${promo.minOrder} درهم.`,
        };
      }

      const discountAmount =
        promo.discountType === "PERCENT"
          ? Math.round((subtotal * promo.discount) / 100)
          : Math.min(subtotal, promo.discount);

      return { valid: true, promo, discountAmount };
    },
    [activePromos]
  );

  const openTrackingModal = useCallback((phone?: string) => {
    if (phone) setTrackingPhone(phone);
    setIsTrackingOpen(true);
  }, []);

  const closeTrackingModal = useCallback(() => setIsTrackingOpen(false), []);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        cart,
        cartCount,
        cartSubtotal,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        isCartOpen,
        setIsCartOpen,
        wishlistIds,
        wishlistCount: wishlistIds.length,
        isWishlisted,
        toggleWishlist,
        onlyFavorites,
        setOnlyFavorites,
        recentIds,
        markViewed,
        activePromos,
        validatePromoCode,
        isTrackingOpen,
        trackingPhone,
        openTrackingModal,
        closeTrackingModal,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
