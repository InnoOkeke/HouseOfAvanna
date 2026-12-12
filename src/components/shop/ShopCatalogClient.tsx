"use client";

import { useState, useMemo, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { ProductCard, ProductDTO } from "@/components/shop/ProductCard";

const CATEGORY_LABELS: Record<string, string> = {
  ALL: "All Items",
  WIGS: "Luxury Wigs",
  BUNDLES: "Raw Bundles",
  CLOSURES_FRONTALS: "Closures & Frontals",
  SILK_BONNETS: "Silk Bonnets",
  LACE_ADHESIVES: "Lace Melt & Adhesives",
  STYLING_TOOLS: "Styling Tools",
  HAIR_CARE: "Hair Care & Elixirs",
};

export function ShopCatalogClient({ products }: { products: ProductDTO[] }) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialDept = searchParams.get("dept")?.toUpperCase() || "ALL";
  const initialCat = searchParams.get("category")?.toUpperCase() || "ALL";

  const [department, setDepartment] = useState<string>(initialDept);
  const [category, setCategory] = useState<string>(initialCat);
  const [texture, setTexture] = useState<string>("ALL");
  const [sortBy, setSortBy] = useState<string>("featured");
  const [search, setSearch] = useState<string>("");
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState<boolean>(false);

  useEffect(() => {
    const d = searchParams.get("dept")?.toUpperCase() || "ALL";
    const c = searchParams.get("category")?.toUpperCase() || "ALL";
    setDepartment(d);
    setCategory(c);
  }, [searchParams]);

  const textures = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (p.texture) set.add(p.texture);
    });
    return ["ALL", ...Array.from(set)];
  }, [products]);

  const filtered = useMemo(() => {
    return products
      .filter((p) => {
        if (department === "HAIR" || department === "ACCESSORIES") {
          if (p.department !== department) return false;
        }
        if (category !== "ALL" && p.category !== category) return false;
        if (texture !== "ALL" && p.texture !== texture) return false;
        if (inStockOnly && !p.variants.some((v) => v.stockCount > 0)) return false;
        if (search.trim()) {
          const q = search.trim().toLowerCase();
          const match =
            p.name.toLowerCase().includes(q) ||
            p.shortDescription.toLowerCase().includes(q) ||
            (p.texture?.toLowerCase().includes(q) ?? false);
          if (!match) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "price_asc") return a.basePriceNgn - b.basePriceNgn;
        if (sortBy === "price_desc") return b.basePriceNgn - a.basePriceNgn;
        return Number(b.featured) - Number(a.featured);
      });
  }, [products, department, category, texture, sortBy, search, inStockOnly]);

  function selectDept(next: string) {
    setDepartment(next);
    setCategory("ALL");
    if (next === "ALL") {
      router.replace("/shop", { scroll: false });
    } else {
      router.replace(`/shop?dept=${next.toLowerCase()}`, { scroll: false });
    }
  }

  const availableCategories = useMemo(() => {
    if (department === "HAIR") {
      return ["ALL", "WIGS", "BUNDLES", "CLOSURES_FRONTALS"];
    }
    if (department === "ACCESSORIES") {
      return ["ALL", "SILK_BONNETS", "LACE_ADHESIVES", "STYLING_TOOLS", "HAIR_CARE"];
    }
    return Object.keys(CATEGORY_LABELS);
  }, [department]);

  const FilterPanel = (
    <div className="space-y-6">
      <div>
        <h3 className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#A67C2E] mb-3">
          Category
        </h3>
        <div className="space-y-1.5">
          {availableCategories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                category === cat
                  ? "bg-[#111111] text-[#FFFFFF]"
                  : "text-[#111111] hover:bg-[#FFFFFF]"
              }`}
            >
              {CATEGORY_LABELS[cat] || cat}
            </button>
          ))}
        </div>
      </div>

      {department !== "ACCESSORIES" && (
        <div>
          <h3 className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#A67C2E] mb-3">
            Hair Texture
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {textures.map((tex) => (
              <button
                key={tex}
                type="button"
                onClick={() => setTexture(tex)}
                className={`px-3 py-1.5 rounded-full text-xs border transition-colors ${
                  texture === tex
                    ? "bg-[#111111] text-[#FFFFFF] border-[#111111]"
                    : "bg-[#FFFFFF] text-[#111111] border-[#E0DAD0]"
                }`}
              >
                {tex === "ALL" ? "All Textures" : tex}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="pt-2 border-t border-[#E0DAD0]">
        <label className="flex items-center gap-2.5 text-xs font-medium text-[#111111] cursor-pointer">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="w-4 h-4 accent-[#111111]"
          />
          <span>In-stock ready to ship only</span>
        </label>
      </div>
    </div>
  );

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E0DAD0]">
        <div>
          <span className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#A67C2E]">
            The Avanna Boutique
          </span>
          <h1 className="font-serif italic text-4xl sm:text-5xl text-[#111111] mt-2">
            {department === "HAIR"
              ? "Luxury Hair & Wigs"
              : department === "ACCESSORIES"
              ? "Hair & Beauty Accessories"
              : "Shop Hair & Accessories"}
          </h1>
          <p className="text-sm text-[#7A756E] mt-2 max-w-xl">
            Single-donor raw virgin units, glueless HD lace wigs, silk bonnets,
            and salon-grade styling tools.
          </p>
        </div>

        {/* Department Pills */}
        <div className="flex flex-wrap gap-2">
          {[
            { key: "ALL", label: "All Departments" },
            { key: "HAIR", label: "Hair Sales & Wigs" },
            { key: "ACCESSORIES", label: "Accessories" },
          ].map((d) => (
            <button
              key={d.key}
              type="button"
              onClick={() => selectDept(d.key)}
              className={`px-5 py-2.5 rounded-full text-xs font-semibold tracking-[0.14em] uppercase border transition-colors ${
                department === d.key
                  ? "bg-[#111111] text-[#FFFFFF] border-[#111111]"
                  : "bg-[#FFFFFF] text-[#111111] border-[#E0DAD0] hover:border-[#111111]"
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      {/* Search & Sort Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#7A756E] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search wigs, bundles, silk bonnets..."
            className="w-full pl-11 pr-4 py-2.5 rounded-full bg-[#FFFFFF] border border-[#E0DAD0] text-sm focus:outline-none focus:border-[#111111]"
          />
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#FFFFFF] border border-[#E0DAD0] text-xs font-semibold uppercase tracking-wider"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters</span>
          </button>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort products"
            className="px-4 py-2.5 rounded-full bg-[#FFFFFF] border border-[#E0DAD0] text-xs font-semibold text-[#111111] focus:outline-none"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Sidebar + Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="hidden lg:block lg:col-span-3 bg-[#FFFFFF] border border-[#E0DAD0] rounded-2xl p-5 sticky top-24">
          {FilterPanel}
        </aside>

        <div className="lg:col-span-9">
          {filtered.length === 0 ? (
            <div className="bg-[#FFFFFF] border border-[#E0DAD0] rounded-2xl p-12 text-center space-y-3">
              <p className="font-serif italic text-2xl text-[#111111]">
                No matching items found
              </p>
              <p className="text-sm text-[#7A756E]">
                Try clearing a texture or category filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setDepartment("ALL");
                  setCategory("ALL");
                  setTexture("ALL");
                  setSearch("");
                  setInStockOnly(false);
                }}
                className="px-6 py-2.5 rounded-full bg-[#111111] text-[#FFFFFF] text-xs font-semibold tracking-wider uppercase"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
          <div
            className="fixed inset-0 bg-[#111111]/60"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 w-[85%] max-w-sm bg-[#F5F2EC] h-full p-6 overflow-y-auto flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#E0DAD0]">
                <h2 className="font-serif italic text-2xl">Filters</h2>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="w-9 h-9 rounded-full bg-[#FFFFFF] border border-[#E0DAD0] flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {FilterPanel}
            </div>
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="w-full py-3.5 rounded-full bg-[#111111] text-[#FFFFFF] text-xs font-semibold tracking-[0.16em] uppercase mt-6"
            >
              Show {filtered.length} Results
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
