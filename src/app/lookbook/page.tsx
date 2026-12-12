"use client";

import { useState } from "react";
import Link from "next/link";

const LOOKS = [
  {
    title: "Glass Bone Straight",
    category: "Wigs",
    image: "/images/hero-editorial.png",
    ctaLabel: "Shop Bone Straight",
    href: "/shop/avanna-royal-bone-straight-hd-wig",
  },
  {
    title: "Champagne Piano Highlights",
    category: "Color & Revamps",
    image: "/images/wig-piano-highlight.png",
    ctaLabel: "Shop Highlight Unit",
    href: "/shop/champagne-piano-highlight-wig",
  },
  {
    title: "Luminous Bridal Glam",
    category: "Makeup",
    image: "/images/service-makeup.png",
    ctaLabel: "Book Bridal Makeup",
    href: "/book?category=MAKEUP",
  },
  {
    title: "72-Hour Wig Restoration",
    category: "Color & Revamps",
    image: "/images/revamp-after.png",
    ctaLabel: "Book Wig Revamp",
    href: "/book?category=REVAMPS",
  },
  {
    title: "Raw Double-Drawn Bundles",
    category: "Wigs",
    image: "/images/bundles-raw-virgin.png",
    ctaLabel: "Shop Raw Bundles",
    href: "/shop/velvet-body-wave-raw-bundles",
  },
  {
    title: "The Lekki Studio Chair",
    category: "Salon",
    image: "/images/service-salon.png",
    ctaLabel: "Book Silk Press",
    href: "/book?category=SALON",
  },
];

export default function LookbookPage() {
  const [filter, setFilter] = useState("All");
  const cats = ["All", "Wigs", "Color & Revamps", "Makeup", "Salon"];

  const visible =
    filter === "All" ? LOOKS : LOOKS.filter((l) => l.category === filter);

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E0DAD0]">
        <div>
          <span className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#A67C2E]">
            @houseofavanna Archive
          </span>
          <h1 className="font-serif italic text-4xl sm:text-5xl text-[#111111] mt-2">
            The Avanna Lookbook
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {cats.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setFilter(c)}
              className={`px-4 py-2 rounded-full text-xs font-semibold tracking-wider uppercase border ${
                filter === c
                  ? "bg-[#111111] text-[#FFFFFF] border-[#111111]"
                  : "bg-[#FFFFFF] text-[#111111] border-[#E0DAD0]"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {visible.map((look) => (
          <div
            key={look.title}
            className="bg-[#FFFFFF] border border-[#E0DAD0] rounded-3xl overflow-hidden flex flex-col justify-between"
          >
            <div className="aspect-[4/5] bg-[#ECE7DF] overflow-hidden">
              <img
                src={look.image}
                alt={look.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 flex items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-bold tracking-[0.18em] uppercase text-[#A67C2E]">
                  {look.category}
                </span>
                <h2 className="font-serif italic text-2xl text-[#111111]">
                  {look.title}
                </h2>
              </div>
              <Link
                href={look.href}
                className="px-4 py-2.5 rounded-full bg-[#111111] text-[#FFFFFF] text-[11px] font-semibold tracking-wider uppercase shrink-0 hover:bg-[#A67C2E] transition-colors"
              >
                {look.ctaLabel}
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
