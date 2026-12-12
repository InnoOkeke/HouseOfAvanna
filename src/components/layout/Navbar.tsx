"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import { useShopStore } from "@/store/useShopStore";
import { CurrencyCode } from "@/lib/currency";

const NAV_LINKS = [
  { href: "/shop?dept=hair", label: "Shop Hair" },
  { href: "/shop?dept=accessories", label: "Accessories" },
  { href: "/services", label: "Services" },
  { href: "/services?category=REVAMPS", label: "Revamps" },
  { href: "/lookbook", label: "Lookbook" },
  { href: "/about", label: "Maison" },
];

const CURRENCIES: { code: CurrencyCode; label: string }[] = [
  { code: "NGN", label: "₦ NGN" },
  { code: "USD", label: "$ USD" },
  { code: "GBP", label: "£ GBP" },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const items = useShopStore((s) => s.items);
  const currency = useShopStore((s) => s.currency);
  const setCurrency = useShopStore((s) => s.setCurrency);
  const setCartOpen = useShopStore((s) => s.setCartOpen);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const itemCount = mounted
    ? items.reduce((sum, i) => sum + i.quantity, 0)
    : 0;

  return (
    <>
      {/* Top Announcement Bar */}
      <div className="bg-[#111111] text-[#F5F2EC] text-[10px] sm:text-xs tracking-[0.08em] sm:tracking-[0.16em] uppercase py-2 px-3 sm:px-4 text-center border-b border-[#2B2927] leading-relaxed">
        Complimentary Lagos courier on orders over{" "}
        <span className="text-[#C59B48] font-semibold">₦250,000</span> · Code{" "}
        <span className="text-[#C59B48] font-semibold">AVANNA10</span> for 10% off
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-40 bg-[#F5F2EC] border-b border-[#E0DAD0]">
        <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 h-[68px] sm:h-[72px] flex items-center justify-between gap-2 sm:gap-4">
          {/* Mobile Left Menu Button */}
          <div className="flex items-center gap-1 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#EAE4DA] transition-colors"
            >
              <Menu className="w-5 h-5 text-[#111111]" />
            </button>
            <Link
              href="/shop"
              aria-label="Search store"
              className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#EAE4DA] transition-colors"
            >
              <Search className="w-4 h-4 text-[#111111]" />
            </Link>
          </div>

          {/* Brand Wordmark */}
          <Link
            href="/"
            className="flex items-center gap-2.5 shrink-0"
            aria-label="House of Avanna Home"
          >
            <img
              src="/brand/icon.svg"
              alt=""
              className="w-7 h-7 sm:w-8 sm:h-8"
            />
            <div className="leading-none">
              <span className="block text-[9px] tracking-[0.3em] uppercase text-[#7A756E] font-medium">
                HOUSE OF
              </span>
              <span className="font-serif italic text-2xl sm:text-[28px] text-[#111111] tracking-tight">
                Avanna<span className="text-[#A67C2E]">.</span>
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-7">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-xs font-semibold tracking-[0.14em] uppercase text-[#111111] hover:text-[#A67C2E] transition-colors whitespace-nowrap"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Currency Switcher (Desktop & Tablet) */}
            <div className="hidden sm:flex items-center bg-[#FFFFFF] border border-[#E0DAD0] rounded-full p-0.5">
              {CURRENCIES.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => setCurrency(c.code)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wider transition-colors ${
                    currency === c.code
                      ? "bg-[#111111] text-[#FFFFFF]"
                      : "text-[#7A756E] hover:text-[#111111]"
                  }`}
                >
                  {c.code}
                </button>
              ))}
            </div>

            <Link
              href="/shop"
              aria-label="Search store"
              className="hidden lg:flex w-10 h-10 items-center justify-center rounded-full hover:bg-[#EAE4DA] transition-colors"
            >
              <Search className="w-4 h-4 text-[#111111]" />
            </Link>

            <Link
              href="/book"
              className="hidden md:inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#111111] text-[#FFFFFF] text-xs font-semibold tracking-[0.14em] uppercase hover:bg-[#A67C2E] transition-colors whitespace-nowrap"
            >
              Book Now
            </Link>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label="Open shopping bag"
              className="relative w-11 h-11 flex items-center justify-center rounded-full bg-[#FFFFFF] border border-[#E0DAD0] hover:border-[#111111] transition-colors"
            >
              <ShoppingBag className="w-4 h-4 text-[#111111]" />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-[#A67C2E] text-[#FFFFFF] text-[10px] font-bold flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Menu */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#111111]/60"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-[84%] max-w-sm bg-[#F5F2EC] h-full flex flex-col justify-between p-6 overflow-y-auto z-10 border-r border-[#E0DAD0]">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-[#E0DAD0]">
                <div className="flex items-center gap-2.5">
                  <img src="/brand/icon.svg" alt="" className="w-7 h-7" />
                  <span className="font-serif italic text-2xl text-[#111111]">
                    Avanna<span className="text-[#A67C2E]">.</span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="w-10 h-10 flex items-center justify-center rounded-full bg-[#FFFFFF] border border-[#E0DAD0]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="py-6 flex flex-col gap-1">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="py-3.5 px-2 text-base font-medium tracking-wide text-[#111111] border-b border-[#E0DAD0]/60 flex items-center justify-between"
                  >
                    <span>{link.label}</span>
                    <span className="text-[#A67C2E]">→</span>
                  </Link>
                ))}
                <Link
                  href="/contact"
                  className="py-3.5 px-2 text-base font-medium tracking-wide text-[#111111] border-b border-[#E0DAD0]/60 flex items-center justify-between"
                >
                  <span>Contact & FAQ</span>
                  <span className="text-[#A67C2E]">→</span>
                </Link>
              </div>

              {/* Mobile Currency Selector */}
              <div className="pt-2">
                <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#7A756E] mb-3">
                  Currency
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {CURRENCIES.map((c) => (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => setCurrency(c.code)}
                      className={`py-2.5 rounded-lg text-xs font-semibold border transition-colors ${
                        currency === c.code
                          ? "bg-[#111111] text-[#FFFFFF] border-[#111111]"
                          : "bg-[#FFFFFF] text-[#111111] border-[#E0DAD0]"
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-6 space-y-3">
              <Link
                href="/book"
                className="block w-full py-3.5 text-center rounded-full bg-[#111111] text-[#FFFFFF] text-xs font-semibold tracking-[0.16em] uppercase"
              >
                Book Appointment
              </Link>
              <Link
                href="/shop"
                className="block w-full py-3.5 text-center rounded-full bg-[#FFFFFF] border border-[#111111] text-[#111111] text-xs font-semibold tracking-[0.16em] uppercase"
              >
                Shop All Hair & Accessories
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
