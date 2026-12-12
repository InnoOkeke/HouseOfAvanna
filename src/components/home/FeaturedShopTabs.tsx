"use client";

import { useState } from "react";
import Link from "next/link";
import { ProductCard, ProductDTO } from "@/components/shop/ProductCard";

const TABS = [
  { key: "ALL", label: "All Featured" },
  { key: "WIGS", label: "Luxury Wigs" },
  { key: "BUNDLES", label: "Bundles & Frontals" },
  { key: "ACCESSORIES", label: "Accessories" },
];

export function FeaturedShopTabs({ products }: { products: ProductDTO[] }) {
  const [activeTab, setActiveTab] = useState("ALL");

  const filtered = products.filter((p) => {
    if (activeTab === "ALL") return true;
    if (activeTab === "WIGS") return p.category === "WIGS";
    if (activeTab === "BUNDLES") {
      return p.category === "BUNDLES" || p.category === "CLOSURES_FRONTALS";
    }
    return p.department === "ACCESSORIES";
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <span className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#A67C2E]">
            The Avanna Edit
          </span>
          <h2 className="font-serif italic text-3xl sm:text-5xl text-[#111111] mt-2">
            Luxury Hair &amp; Care Essentials
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2 rounded-full text-xs font-semibold tracking-[0.12em] uppercase transition-colors border ${
                activeTab === tab.key
                  ? "bg-[#111111] text-[#FFFFFF] border-[#111111]"
                  : "bg-[#FFFFFF] text-[#111111] border-[#E0DAD0] hover:border-[#111111]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
        {filtered.slice(0, 8).map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      <div className="text-center pt-2">
        <Link
          href="/shop"
          className="inline-flex items-center justify-center px-8 py-3.5 rounded-full bg-[#111111] text-[#FFFFFF] text-xs font-semibold tracking-[0.16em] uppercase hover:bg-[#A67C2E] transition-colors"
        >
          View All Hair &amp; Accessories →
        </Link>
      </div>
    </div>
  );
}
