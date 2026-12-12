"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { useShopStore } from "@/store/useShopStore";
import { cleanWhatsAppNumber } from "@/lib/whatsapp";

export function Footer() {
  const pathname = usePathname();
  const settings = useShopStore((s) => s.settings);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setStatus(null);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        setStatus(data.message || "Subscribed.");
        setEmail("");
      } else {
        setStatus(data.error || "Could not subscribe.");
      }
    } catch {
      setStatus("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const waUrl = `https://wa.me/${cleanWhatsAppNumber(settings.whatsappNumber)}`;

  return (
    <footer className="bg-[#111111] text-[#F5F2EC] border-t border-[#2B2927]">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <img
              src="/brand/logo-light.svg"
              alt="House of Avanna"
              className="h-24 w-auto object-contain"
            />
            <p className="text-sm text-[#9E9890] leading-relaxed max-w-sm">
              A modern beauty maison dedicated to raw virgin wigs, restorative
              hair revamps, luxury salon care, and radiant makeup artistry.
            </p>
            <div className="text-xs text-[#9E9890] space-y-1.5">
              <p className="text-[#F5F2EC] font-medium">
                {settings.studioAddress}
              </p>
              <p>{settings.studioHours}</p>
            </div>
          </div>

          {/* Shop Column */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#C59B48]">
              Shop
            </h3>
            <ul className="space-y-2.5 text-sm text-[#9E9890]">
              <li>
                <Link href="/shop?dept=hair" className="hover:text-[#FFFFFF]">
                  Luxury Hair & Wigs
                </Link>
              </li>
              <li>
                <Link href="/shop?category=BUNDLES" className="hover:text-[#FFFFFF]">
                  Raw Virgin Bundles
                </Link>
              </li>
              <li>
                <Link href="/shop?dept=accessories" className="hover:text-[#FFFFFF]">
                  Silk & Hair Accessories
                </Link>
              </li>
              <li>
                <Link href="/shop?category=LACE_ADHESIVES" className="hover:text-[#FFFFFF]">
                  Lace Melt & Tools
                </Link>
              </li>
            </ul>
          </div>

          {/* Salon & Maison Column */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#C59B48]">
              Maison
            </h3>
            <ul className="space-y-2.5 text-sm text-[#9E9890]">
              <li>
                <Link href="/services" className="hover:text-[#FFFFFF]">
                  Salon Menu
                </Link>
              </li>
              <li>
                <Link href="/services?category=REVAMPS" className="hover:text-[#FFFFFF]">
                  Wig Revamp Spa
                </Link>
              </li>
              <li>
                <Link href="/book" className="hover:text-[#FFFFFF]">
                  Book Appointment
                </Link>
              </li>
              <li>
                <Link href="/lookbook" className="hover:text-[#FFFFFF]">
                  Lookbook
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#FFFFFF]">
                  Contact & FAQ
                </Link>
              </li>
            </ul>
          </div>

          {/* VIP Newsletter Column */}
          <div className="lg:col-span-4 space-y-4">
            <h3 className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#C59B48]">
              The Avanna Private List
            </h3>
            <p className="text-sm text-[#9E9890]">
              First access to rare raw hair drops, seasonal revamp openings, and
              bridal slots.
            </p>
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                className="flex-1 px-4 py-3 rounded-full bg-[#1C1B1A] border border-[#2B2927] text-sm text-[#FFFFFF] placeholder:text-[#9E9890] focus:outline-none focus:border-[#C59B48]"
              />
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3 rounded-full bg-[#C59B48] text-[#111111] text-xs font-bold tracking-[0.16em] uppercase hover:bg-[#FFFFFF] transition-colors disabled:opacity-60"
              >
                {loading ? "Joining..." : "Join"}
              </button>
            </form>
            {status && <p className="text-xs text-[#C59B48]">{status}</p>}

            <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-[#9E9890]">
              <a
                href={waUrl}
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-4 hover:text-[#FFFFFF]"
              >
                WhatsApp Concierge
              </a>
              <span>·</span>
              <span>{settings.instagramHandle}</span>
              <span>·</span>
              <Link href="/admin" className="hover:text-[#FFFFFF]">
                Studio Admin
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-[#2B2927] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#9E9890]">
          <p>© {new Date().getFullYear()} House of Avanna. All rights reserved.</p>
          <p className="tracking-[0.16em] uppercase">
            Luxury Hair Salon · Wigs & Revamps · Makeup Artistry
          </p>
        </div>
      </div>
    </footer>
  );
}
