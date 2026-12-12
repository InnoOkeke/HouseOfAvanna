"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ChevronDown, MessageCircle, ShoppingBag } from "lucide-react";
import { ProductCard, ProductDTO } from "@/components/shop/ProductCard";
import { useShopStore } from "@/store/useShopStore";
import { formatMoney } from "@/lib/currency";
import { buildProductInquiryWhatsAppUrl } from "@/lib/whatsapp";

export function ProductDetailClient({
  product,
  related,
}: {
  product: ProductDTO;
  related: ProductDTO[];
}) {
  const { currency, settings, addItem } = useShopStore();
  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants[0]?.id || ""
  );
  const [activeImage, setActiveImage] = useState(0);
  const [openAccordion, setOpenAccordion] = useState<"care" | "shipping" | null>(
    "care"
  );

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ||
    product.variants[0];
  const priceNgn =
    product.basePriceNgn + (selectedVariant?.priceDeltaNgn ?? 0);
  const inStock = (selectedVariant?.stockCount ?? 0) > 0;

  function handleAddToBag() {
    if (!selectedVariant || !inStock) return;
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      department: product.department,
      variantId: selectedVariant.id,
      variantLabel: selectedVariant.label,
      unitPriceNgn: priceNgn,
      imageUrl: product.images[0] || "/images/wig-bone-straight.png",
      maxStock: selectedVariant.stockCount,
    });
  }

  const waUrl = buildProductInquiryWhatsAppUrl({
    whatsappNumber: settings.whatsappNumber,
    productName: product.name,
    variantLabel: selectedVariant?.label,
    priceNgn,
    currency,
    rates: settings,
  });

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-14 pb-28 lg:pb-16 space-y-16">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-[#7A756E]">
        <Link href="/" className="hover:text-[#111111]">
          Home
        </Link>
        <span>/</span>
        <Link
          href={`/shop?dept=${product.department.toLowerCase()}`}
          className="hover:text-[#111111]"
        >
          {product.department === "HAIR" ? "Hair Sales" : "Accessories"}
        </Link>
        <span>/</span>
        <span className="text-[#111111] font-medium truncate">
          {product.name}
        </span>
      </nav>

      {/* Main Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Gallery */}
        <div className="lg:col-span-7 space-y-4">
          <div className="aspect-[4/5] bg-[#ECE7DF] rounded-3xl overflow-hidden border border-[#E0DAD0]">
            <img
              src={
                product.images[activeImage] ||
                product.images[0] ||
                "/images/wig-bone-straight.png"
              }
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
          {product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {product.images.map((img, idx) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setActiveImage(idx)}
                  className={`w-20 h-24 rounded-xl overflow-hidden border-2 shrink-0 ${
                    activeImage === idx
                      ? "border-[#111111]"
                      : "border-[#E0DAD0] opacity-70"
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.name} view ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Sticky Details */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6 bg-[#FFFFFF] border border-[#E0DAD0] rounded-3xl p-6 sm:p-8">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#A67C2E]">
                {product.department === "HAIR"
                  ? "Avanna Raw Hair"
                  : "Avanna Care & Tools"}
              </span>
              {product.badge && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#111111] text-[#FFFFFF] text-[10px] font-bold tracking-wider uppercase">
                  {product.badge}
                </span>
              )}
            </div>

            <h1 className="font-serif italic text-3xl sm:text-4xl text-[#111111] leading-tight">
              {product.name}
            </h1>

            <div className="flex items-baseline justify-between gap-4 pt-1">
              <span className="text-2xl sm:text-3xl font-bold text-[#111111]">
                {formatMoney(priceNgn, currency, settings)}
              </span>
              <span
                className={`text-xs font-semibold ${
                  inStock ? "text-[#A67C2E]" : "text-[#B8665A]"
                }`}
              >
                {inStock
                  ? `In Stock (${selectedVariant?.stockCount} available)`
                  : "Out of Stock"}
              </span>
            </div>
          </div>

          <p className="text-sm text-[#7A756E] leading-relaxed">
            {product.description}
          </p>

          {/* Variant Selector */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold tracking-[0.16em] uppercase text-[#111111]">
                Select Option
              </span>
              {selectedVariant && (
                <span className="text-xs text-[#7A756E]">
                  SKU: {selectedVariant.sku}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 gap-2">
              {product.variants.map((v) => {
                const vPrice = product.basePriceNgn + v.priceDeltaNgn;
                const active = v.id === selectedVariant?.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVariantId(v.id)}
                    className={`w-full px-4 py-3 rounded-xl border text-left flex items-center justify-between gap-3 transition-colors ${
                      active
                        ? "bg-[#111111] text-[#FFFFFF] border-[#111111]"
                        : "bg-[#F5F2EC] text-[#111111] border-[#E0DAD0] hover:border-[#111111]"
                    }`}
                  >
                    <span className="text-xs sm:text-sm font-medium">
                      {v.label}
                    </span>
                    <span className="text-xs sm:text-sm font-bold shrink-0">
                      {formatMoney(vPrice, currency, settings)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2.5 pt-2">
            <button
              type="button"
              disabled={!inStock}
              onClick={handleAddToBag}
              className="w-full py-4 rounded-full bg-[#111111] text-[#FFFFFF] text-xs font-semibold tracking-[0.16em] uppercase flex items-center justify-center gap-2 hover:bg-[#A67C2E] transition-colors disabled:opacity-40"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{inStock ? "Add to Bag" : "Currently Sold Out"}</span>
            </button>

            <a
              href={waUrl}
              target="_blank"
              rel="noreferrer"
              className="w-full py-3.5 rounded-full bg-[#F5F2EC] border border-[#E0DAD0] text-[#111111] text-xs font-semibold tracking-[0.14em] uppercase flex items-center justify-center gap-2 hover:border-[#111111] transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#A67C2E]" />
              <span>Order / Ask on WhatsApp</span>
            </a>
          </div>

          {/* Specs Summary */}
          {(product.texture || product.laceType) && (
            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-[#E0DAD0] text-xs">
              {product.texture && (
                <div>
                  <span className="block text-[#7A756E] uppercase tracking-wider text-[10px]">
                    Texture
                  </span>
                  <span className="font-semibold text-[#111111]">
                    {product.texture}
                  </span>
                </div>
              )}
              {product.laceType && (
                <div>
                  <span className="block text-[#7A756E] uppercase tracking-wider text-[10px]">
                    Construction
                  </span>
                  <span className="font-semibold text-[#111111]">
                    {product.laceType}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Accordions */}
          <div className="border-t border-[#E0DAD0] divide-y divide-[#E0DAD0]">
            <div>
              <button
                type="button"
                onClick={() =>
                  setOpenAccordion(openAccordion === "care" ? null : "care")
                }
                className="w-full py-4 flex items-center justify-between text-xs font-bold tracking-[0.16em] uppercase text-[#111111]"
              >
                <span>Care &amp; Longevity Ritual</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${
                    openAccordion === "care" ? "rotate-180" : ""
                  }`}
                />
              </button>
              {openAccordion === "care" && (
                <p className="pb-4 text-xs text-[#7A756E] leading-relaxed">
                  {product.careRitual}
                </p>
              )}
            </div>

            <div>
              <button
                type="button"
                onClick={() =>
                  setOpenAccordion(
                    openAccordion === "shipping" ? null : "shipping"
                  )
                }
                className="w-full py-4 flex items-center justify-between text-xs font-bold tracking-[0.16em] uppercase text-[#111111]"
              >
                <span>Delivery &amp; Studio Pickup</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${
                    openAccordion === "shipping" ? "rotate-180" : ""
                  }`}
                />
              </button>
              {openAccordion === "shipping" && (
                <ul className="pb-4 space-y-1.5 text-xs text-[#7A756E]">
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-[#A67C2E]" />
                    Complimentary Salon Pickup in Lekki Phase 1, Lagos
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-[#A67C2E]" />
                    24–48h Lagos courier · 2–4 business days nationwide
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-[#A67C2E]" />
                    3–6 business days worldwide DHL dispatch
                  </li>
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="pt-8 border-t border-[#E0DAD0] space-y-6">
          <h2 className="font-serif italic text-3xl text-[#111111]">
            Pair With
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Mobile Sticky Bottom Add-to-Bag Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 lg:hidden bg-[#FFFFFF] border-t border-[#E0DAD0] px-4 py-3 flex items-center justify-between gap-3">
        <div>
          <p className="text-[10px] uppercase tracking-wider text-[#7A756E]">
            {selectedVariant?.label}
          </p>
          <p className="text-base font-bold text-[#111111]">
            {formatMoney(priceNgn, currency, settings)}
          </p>
        </div>
        <button
          type="button"
          disabled={!inStock}
          onClick={handleAddToBag}
          className="px-6 py-3 rounded-full bg-[#111111] text-[#FFFFFF] text-xs font-semibold tracking-[0.14em] uppercase shrink-0"
        >
          {inStock ? "Add to Bag" : "Sold Out"}
        </button>
      </div>
    </div>
  );
}
