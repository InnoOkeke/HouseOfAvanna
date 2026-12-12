"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { useShopStore } from "@/store/useShopStore";
import { formatMoney } from "@/lib/currency";

export interface ProductVariantDTO {
  id: string;
  sku: string;
  label: string;
  lengthInches: number | null;
  density: string | null;
  laceSize: string | null;
  color: string | null;
  priceDeltaNgn: number;
  stockCount: number;
}

export interface ProductDTO {
  id: string;
  slug: string;
  name: string;
  department: "HAIR" | "ACCESSORIES";
  category: string;
  shortDescription: string;
  description: string;
  careRitual: string;
  texture: string | null;
  laceType: string | null;
  badge: string | null;
  basePriceNgn: number;
  images: string[];
  featured: boolean;
  variants: ProductVariantDTO[];
}

export function ProductCard({ product }: { product: ProductDTO }) {
  const { currency, settings, addItem } = useShopStore();
  const firstVariant =
    product.variants.find((v) => v.stockCount > 0) || product.variants[0];

  const startingPrice = product.basePriceNgn + (firstVariant?.priceDeltaNgn ?? 0);
  const inStock = product.variants.some((v) => v.stockCount > 0);

  function handleQuickAdd(e: React.MouseEvent) {
    e.preventDefault();
    if (!firstVariant || firstVariant.stockCount <= 0) return;
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      department: product.department,
      variantId: firstVariant.id,
      variantLabel: firstVariant.label,
      unitPriceNgn: product.basePriceNgn + firstVariant.priceDeltaNgn,
      imageUrl: product.images[0] || "/images/wig-bone-straight.png",
      maxStock: firstVariant.stockCount,
    });
  }

  return (
    <div className="group bg-[#FFFFFF] border border-[#E0DAD0] rounded-2xl overflow-hidden flex flex-col justify-between transition-colors hover:border-[#A67C2E]">
      <Link href={`/shop/${product.slug}`} className="block relative overflow-hidden">
        <div className="aspect-[4/5] bg-[#ECE7DF] overflow-hidden">
          <img
            src={product.images[0] || "/images/wig-bone-straight.png"}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </div>
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {product.badge && (
            <span className="px-2.5 py-1 rounded-full bg-[#111111] text-[#FFFFFF] text-[10px] font-bold tracking-[0.14em] uppercase">
              {product.badge}
            </span>
          )}
          <span className="px-2.5 py-1 rounded-full bg-[#F5F2EC] border border-[#E0DAD0] text-[#111111] text-[10px] font-semibold tracking-[0.12em] uppercase">
            {product.department === "HAIR" ? "Hair" : "Accessory"}
          </span>
        </div>
      </Link>

      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <Link href={`/shop/${product.slug}`}>
            <h3 className="font-medium text-sm sm:text-base text-[#111111] leading-snug group-hover:text-[#A67C2E] transition-colors">
              {product.name}
            </h3>
          </Link>
          <p className="text-xs text-[#7A756E] mt-1.5 line-clamp-2">
            {product.shortDescription}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E0DAD0]/70">
          <div>
            <span className="block text-[10px] uppercase tracking-[0.14em] text-[#7A756E]">
              {product.variants.length > 1 ? "From" : "Price"}
            </span>
            <span className="text-sm sm:text-base font-bold text-[#111111]">
              {formatMoney(startingPrice, currency, settings)}
            </span>
          </div>

          <button
            type="button"
            disabled={!inStock}
            onClick={handleQuickAdd}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#111111] text-[#FFFFFF] text-[11px] font-semibold tracking-[0.12em] uppercase hover:bg-[#A67C2E] transition-colors disabled:opacity-40"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{inStock ? "Add" : "Sold Out"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
