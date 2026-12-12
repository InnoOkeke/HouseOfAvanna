"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { CurrencyCode, CurrencyRates, DEFAULT_RATES } from "@/lib/currency";

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  department: "HAIR" | "ACCESSORIES";
  variantId: string;
  variantLabel: string;
  unitPriceNgn: number;
  imageUrl: string;
  quantity: number;
  maxStock: number;
}

export interface StorePublicSettings extends CurrencyRates {
  whatsappNumber: string;
  freeShippingThresholdNgn: number;
  localCourierFeeNgn: number;
  nationwideFeeNgn: number;
  internationalFeeNgn: number;
  studioAddress: string;
  studioHours: string;
  instagramHandle: string;
}

const DEFAULT_SETTINGS: StorePublicSettings = {
  ...DEFAULT_RATES,
  whatsappNumber: "2348091234567",
  freeShippingThresholdNgn: 250000,
  localCourierFeeNgn: 7500,
  nationwideFeeNgn: 15000,
  internationalFeeNgn: 65000,
  studioAddress: "14 Admiralty Way, Lekki Phase 1, Lagos",
  studioHours: "Tue – Sat: 9:00 AM – 7:00 PM · Sun: 12:00 PM – 6:00 PM",
  instagramHandle: "@houseofavanna",
};

interface ShopState {
  items: CartItem[];
  currency: CurrencyCode;
  cartOpen: boolean;
  settings: StorePublicSettings;
  setCurrency: (currency: CurrencyCode) => void;
  setCartOpen: (open: boolean) => void;
  setSettings: (settings: StorePublicSettings) => void;
  addItem: (item: Omit<CartItem, "quantity">, qty?: number) => void;
  updateQty: (variantId: string, qty: number) => void;
  removeItem: (variantId: string) => void;
  clearCart: () => void;
}

export const useShopStore = create<ShopState>()(
  persist(
    (set, get) => ({
      items: [],
      currency: "NGN",
      cartOpen: false,
      settings: DEFAULT_SETTINGS,
      setCurrency: (currency) => set({ currency }),
      setCartOpen: (cartOpen) => set({ cartOpen }),
      setSettings: (settings) => set({ settings }),
      addItem: (item, qty = 1) => {
        const existing = get().items.find((i) => i.variantId === item.variantId);
        if (existing) {
          const nextQty = Math.min(item.maxStock, existing.quantity + qty);
          set({
            items: get().items.map((i) =>
              i.variantId === item.variantId ? { ...i, quantity: nextQty } : i
            ),
            cartOpen: true,
          });
        } else {
          set({
            items: [...get().items, { ...item, quantity: Math.min(item.maxStock, qty) }],
            cartOpen: true,
          });
        }
      },
      updateQty: (variantId, qty) => {
        if (qty <= 0) {
          set({ items: get().items.filter((i) => i.variantId !== variantId) });
          return;
        }
        set({
          items: get().items.map((i) =>
            i.variantId === variantId
              ? { ...i, quantity: Math.min(i.maxStock, qty) }
              : i
          ),
        });
      },
      removeItem: (variantId) =>
        set({ items: get().items.filter((i) => i.variantId !== variantId) }),
      clearCart: () => set({ items: [] }),
    }),
    {
      name: "avanna-shop-storage",
      partialize: (state) => ({
        items: state.items,
        currency: state.currency,
      }),
    }
  )
);
