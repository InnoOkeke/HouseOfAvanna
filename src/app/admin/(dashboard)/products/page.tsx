"use client";

import { useEffect, useState } from "react";
import { formatMoney } from "@/lib/currency";

interface AdminVariant {
  id: string;
  sku: string;
  label: string;
  priceDeltaNgn: number;
  stockCount: number;
}

interface AdminProduct {
  id: string;
  name: string;
  slug: string;
  department: "HAIR" | "ACCESSORIES";
  category: string;
  basePriceNgn: number;
  active: boolean;
  variants: AdminVariant[];
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState("");
  const [department, setDepartment] = useState<"HAIR" | "ACCESSORIES">("HAIR");
  const [category, setCategory] = useState("WIGS");
  const [basePriceNgn, setBasePriceNgn] = useState(150000);
  const [shortDescription, setShortDescription] = useState("");
  const [variantLabel, setVariantLabel] = useState('20" · 200% Density');
  const [stockCount, setStockCount] = useState(5);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/admin/products");
    if (res.ok) {
      const data = await res.json();
      setProducts(data.products);
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function updateStock(productId: string, variantId: string, nextStock: number) {
    await fetch(`/api/admin/products/${productId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        variantStock: { variantId, stockCount: Math.max(0, nextStock) },
      }),
    });
    load();
  }

  async function createProduct(e: React.FormEvent) {
    e.preventDefault();
    const slug =
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") +
      "-" +
      Date.now().toString().slice(-3);

    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        slug,
        department,
        category,
        shortDescription: shortDescription || name,
        description: shortDescription || name,
        careRitual: "Cleanse gently and air dry flat.",
        basePriceNgn: Number(basePriceNgn),
        images: [
          department === "HAIR"
            ? "/images/wig-bone-straight.png"
            : "/images/accessory-silk-bonnet.png",
        ],
        featured: false,
        variants: [
          {
            sku: `AVN-${Date.now().toString().slice(-5)}`,
            label: variantLabel,
            priceDeltaNgn: 0,
            stockCount: Number(stockCount),
          },
        ],
      }),
    });

    if (res.ok) {
      setShowForm(false);
      setName("");
      setShortDescription("");
      load();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#A67C2E]">
            Catalog Management
          </p>
          <h1 className="font-serif italic text-3xl text-[#111111]">
            Products &amp; Inventory
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className="px-5 py-2.5 rounded-full bg-[#111111] text-[#FFFFFF] text-xs font-semibold tracking-wider uppercase"
        >
          {showForm ? "Close Form" : "+ Add Product"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={createProduct}
          className="bg-[#FFFFFF] border border-[#E0DAD0] rounded-2xl p-6 grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Product Name *"
            className="px-4 py-2.5 rounded-xl bg-[#F5F2EC] border border-[#E0DAD0] text-sm"
          />
          <select
            value={department}
            onChange={(e) => {
              const d = e.target.value as "HAIR" | "ACCESSORIES";
              setDepartment(d);
              setCategory(d === "HAIR" ? "WIGS" : "SILK_BONNETS");
            }}
            className="px-4 py-2.5 rounded-xl bg-[#F5F2EC] border border-[#E0DAD0] text-sm"
          >
            <option value="HAIR">HAIR</option>
            <option value="ACCESSORIES">ACCESSORIES</option>
          </select>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-4 py-2.5 rounded-xl bg-[#F5F2EC] border border-[#E0DAD0] text-sm"
          >
            <option value="WIGS">WIGS</option>
            <option value="BUNDLES">BUNDLES</option>
            <option value="CLOSURES_FRONTALS">CLOSURES_FRONTALS</option>
            <option value="SILK_BONNETS">SILK_BONNETS</option>
            <option value="LACE_ADHESIVES">LACE_ADHESIVES</option>
            <option value="STYLING_TOOLS">STYLING_TOOLS</option>
            <option value="HAIR_CARE">HAIR_CARE</option>
          </select>
          <input
            type="number"
            required
            value={basePriceNgn}
            onChange={(e) => setBasePriceNgn(Number(e.target.value))}
            placeholder="Base Price (NGN)"
            className="px-4 py-2.5 rounded-xl bg-[#F5F2EC] border border-[#E0DAD0] text-sm"
          />
          <input
            value={variantLabel}
            onChange={(e) => setVariantLabel(e.target.value)}
            placeholder="Default Variant Label"
            className="px-4 py-2.5 rounded-xl bg-[#F5F2EC] border border-[#E0DAD0] text-sm"
          />
          <input
            type="number"
            value={stockCount}
            onChange={(e) => setStockCount(Number(e.target.value))}
            placeholder="Initial Stock"
            className="px-4 py-2.5 rounded-xl bg-[#F5F2EC] border border-[#E0DAD0] text-sm"
          />
          <input
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            placeholder="Short description"
            className="sm:col-span-2 px-4 py-2.5 rounded-xl bg-[#F5F2EC] border border-[#E0DAD0] text-sm"
          />
          <button
            type="submit"
            className="sm:col-span-2 py-3 rounded-full bg-[#111111] text-[#FFFFFF] text-xs font-semibold tracking-wider uppercase"
          >
            Save Product
          </button>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-[#7A756E]">Loading products...</p>
      ) : (
        <div className="space-y-4">
          {products.map((p) => (
            <div
              key={p.id}
              className="bg-[#FFFFFF] border border-[#E0DAD0] rounded-2xl p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold tracking-widest uppercase text-[#A67C2E]">
                    {p.department} · {p.category}
                  </span>
                  <h2 className="font-semibold text-base text-[#111111]">
                    {p.name}
                  </h2>
                </div>
                <span className="font-bold text-sm text-[#111111]">
                  Base: {formatMoney(p.basePriceNgn, "NGN")}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {p.variants.map((v) => (
                  <div
                    key={v.id}
                    className="px-3.5 py-2.5 rounded-xl bg-[#F5F2EC] border border-[#E0DAD0] flex items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <p className="font-medium text-[#111111]">{v.label}</p>
                      <p className="text-[#7A756E]">
                        {v.sku} · {formatMoney(p.basePriceNgn + v.priceDeltaNgn, "NGN")}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateStock(p.id, v.id, v.stockCount - 1)}
                        className="w-7 h-7 rounded-full bg-[#FFFFFF] border border-[#E0DAD0] font-bold"
                      >
                        -
                      </button>
                      <span className="min-w-8 text-center font-bold">
                        {v.stockCount}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateStock(p.id, v.id, v.stockCount + 1)}
                        className="w-7 h-7 rounded-full bg-[#FFFFFF] border border-[#E0DAD0] font-bold"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
