"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Clock } from "lucide-react";
import { useShopStore } from "@/store/useShopStore";
import { formatMoney } from "@/lib/currency";

export interface ServiceDTO {
  id: string;
  slug: string;
  name: string;
  category: "SALON" | "REVAMPS" | "MAKEUP";
  description: string;
  durationMins: number;
  priceNgn: number;
  depositNgn: number;
  requiresWigDropoff: boolean;
}

const CATS = [
  { key: "ALL", label: "All Services" },
  { key: "SALON", label: "Hair Salon" },
  { key: "REVAMPS", label: "Wig Revamps" },
  { key: "MAKEUP", label: "Makeup Artistry" },
];

export function ServicesMenuClient({ services }: { services: ServiceDTO[] }) {
  const searchParams = useSearchParams();
  const { currency, settings } = useShopStore();
  const [activeCat, setActiveCat] = useState(
    searchParams.get("category")?.toUpperCase() || "ALL"
  );

  useEffect(() => {
    const c = searchParams.get("category")?.toUpperCase() || "ALL";
    setActiveCat(c);
  }, [searchParams]);

  const filtered = services.filter((s) =>
    activeCat === "ALL" ? true : s.category === activeCat
  );

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16 space-y-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E0DAD0]">
        <div>
          <span className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#A67C2E]">
            House of Avanna Studio Menu
          </span>
          <h1 className="font-serif italic text-4xl sm:text-5xl text-[#111111] mt-2">
            Salon, Revamps &amp; Makeup
          </h1>
          <p className="text-sm text-[#7A756E] mt-2 max-w-xl">
            Every appointment includes personalized texture consultation, gentle
            scalp care, and signature styling polish.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {CATS.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => setActiveCat(c.key)}
              className={`px-4 py-2.5 rounded-full text-xs font-semibold tracking-[0.12em] uppercase border transition-colors ${
                activeCat === c.key
                  ? "bg-[#111111] text-[#FFFFFF] border-[#111111]"
                  : "bg-[#FFFFFF] text-[#111111] border-[#E0DAD0] hover:border-[#111111]"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((svc) => (
          <div
            key={svc.id}
            className="bg-[#FFFFFF] border border-[#E0DAD0] rounded-2xl p-6 flex flex-col justify-between gap-6 hover:border-[#A67C2E] transition-colors"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="px-3 py-1 rounded-full bg-[#F5F2EC] border border-[#E0DAD0] text-[10px] font-bold tracking-[0.16em] uppercase text-[#A67C2E]">
                  {svc.category}
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-[#7A756E]">
                  <Clock className="w-3.5 h-3.5" />
                  {svc.durationMins} mins
                </span>
              </div>

              <h2 className="font-serif italic text-2xl text-[#111111]">
                {svc.name}
              </h2>
              <p className="text-sm text-[#7A756E] leading-relaxed">
                {svc.description}
              </p>
              {svc.requiresWigDropoff && (
                <p className="text-xs font-medium text-[#B8665A]">
                  • Requires wig drop-off 48–72 hours prior (or mail-in).
                </p>
              )}
            </div>

            <div className="pt-4 border-t border-[#E0DAD0] flex items-center justify-between gap-3">
              <div>
                <span className="block text-[10px] uppercase tracking-wider text-[#7A756E]">
                  Service Fee (Deposit{" "}
                  {formatMoney(svc.depositNgn, currency, settings)})
                </span>
                <span className="text-xl font-bold text-[#111111]">
                  {formatMoney(svc.priceNgn, currency, settings)}
                </span>
              </div>

              <Link
                href={`/book?service=${svc.slug}`}
                className="px-5 py-2.5 rounded-full bg-[#111111] text-[#FFFFFF] text-xs font-semibold tracking-[0.14em] uppercase hover:bg-[#A67C2E] transition-colors shrink-0"
              >
                Book →
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
