"use client";

import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useShopStore } from "@/store/useShopStore";
import { formatMoney } from "@/lib/currency";

export function CartDrawer() {
  const { items, cartOpen, setCartOpen, updateQty, removeItem, currency, settings } =
    useShopStore();

  if (!cartOpen) return null;

  const subtotalNgn = items.reduce(
    (sum, item) => sum + item.unitPriceNgn * item.quantity,
    0
  );
  const threshold = settings.freeShippingThresholdNgn;
  const remaining = Math.max(0, threshold - subtotalNgn);
  const progressPct = Math.min(100, Math.round((subtotalNgn / Math.max(1, threshold)) * 100));

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-[#111111]/60"
        onClick={() => setCartOpen(false)}
      />

      <aside className="relative z-10 w-full max-w-md bg-[#F5F2EC] h-full flex flex-col border-l border-[#E0DAD0]">
        {/* Header */}
        <div className="px-6 py-5 bg-[#FFFFFF] border-b border-[#E0DAD0] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#111111]" />
            <h2 className="font-serif italic text-2xl text-[#111111]">
              Your Bag
            </h2>
            <span className="text-xs font-semibold text-[#7A756E]">
              ({items.reduce((s, i) => s + i.quantity, 0)})
            </span>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Close bag"
            className="w-10 h-10 rounded-full border border-[#E0DAD0] flex items-center justify-center hover:bg-[#F5F2EC]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Free Shipping Bar */}
        <div className="px-6 py-3.5 bg-[#FFFFFF] border-b border-[#E0DAD0]">
          <p className="text-xs text-[#111111] mb-2">
            {remaining === 0 ? (
              <span className="font-semibold text-[#A67C2E]">
                You&apos;ve unlocked complimentary Nigerian courier delivery.
              </span>
            ) : (
              <>
                Add{" "}
                <span className="font-semibold text-[#A67C2E]">
                  {formatMoney(remaining, currency, settings)}
                </span>{" "}
                more for complimentary Nigerian delivery.
              </>
            )}
          </p>
          <div className="w-full h-1.5 bg-[#E0DAD0] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#A67C2E] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {items.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-[#FFFFFF] border border-[#E0DAD0] flex items-center justify-center">
                <ShoppingBag className="w-6 h-6 text-[#7A756E]" />
              </div>
              <p className="font-serif italic text-2xl text-[#111111]">
                Your bag is empty
              </p>
              <p className="text-sm text-[#7A756E] max-w-xs mx-auto">
                Explore raw virgin bundles, HD glueless wigs, and silk care
                essentials crafted for lasting shine.
              </p>
              <Link
                href="/shop"
                onClick={() => setCartOpen(false)}
                className="inline-block mt-2 px-7 py-3 rounded-full bg-[#111111] text-[#FFFFFF] text-xs font-semibold tracking-[0.15em] uppercase"
              >
                Explore the Shop
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.variantId}
                className="bg-[#FFFFFF] border border-[#E0DAD0] rounded-xl p-3.5 flex gap-3.5"
              >
                <Link
                  href={`/shop/${item.slug}`}
                  onClick={() => setCartOpen(false)}
                  className="w-20 h-24 rounded-lg overflow-hidden bg-[#ECE7DF] shrink-0"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </Link>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/shop/${item.slug}`}
                        onClick={() => setCartOpen(false)}
                        className="text-sm font-semibold text-[#111111] leading-snug line-clamp-2 hover:text-[#A67C2E]"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeItem(item.variantId)}
                        aria-label="Remove item"
                        className="text-[#7A756E] hover:text-[#B8665A] p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-[#7A756E] mt-1">
                      {item.variantLabel}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="inline-flex items-center border border-[#E0DAD0] rounded-full bg-[#F5F2EC]">
                      <button
                        type="button"
                        onClick={() => updateQty(item.variantId, item.quantity - 1)}
                        aria-label="Decrease quantity"
                        className="w-7 h-7 flex items-center justify-center text-[#111111]"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2.5 text-xs font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.variantId, item.quantity + 1)}
                        aria-label="Increase quantity"
                        className="w-7 h-7 flex items-center justify-center text-[#111111]"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="text-sm font-semibold text-[#111111]">
                      {formatMoney(
                        item.unitPriceNgn * item.quantity,
                        currency,
                        settings
                      )}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="p-6 bg-[#FFFFFF] border-t border-[#E0DAD0] space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold tracking-[0.16em] uppercase text-[#7A756E]">
                Subtotal ({currency})
              </span>
              <span className="font-serif text-2xl text-[#111111]">
                {formatMoney(subtotalNgn, currency, settings)}
              </span>
            </div>
            <p className="text-xs text-[#7A756E]">
              Promo codes & delivery options calculated at checkout.
            </p>
            <div className="grid grid-cols-1 gap-2.5">
              <Link
                href="/checkout"
                onClick={() => setCartOpen(false)}
                className="w-full py-3.5 rounded-full bg-[#111111] text-[#FFFFFF] text-center text-xs font-semibold tracking-[0.16em] uppercase hover:bg-[#A67C2E] transition-colors"
              >
                Proceed to Checkout
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
