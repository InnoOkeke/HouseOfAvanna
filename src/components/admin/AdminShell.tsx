"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Calendar,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  ShoppingCart,
  X,
} from "lucide-react";

const LINKS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products & Stock", icon: Package },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/bookings", label: "Bookings", icon: Calendar },
  { href: "/admin/settings", label: "Store Settings", icon: Settings },
];

export function AdminShell({
  adminName,
  children,
}: {
  adminName: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [navOpen, setNavOpen] = useState(false);

  async function handleLogout() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const NavContent = (
    <div className="flex flex-col justify-between h-full p-5 bg-[#111111] text-[#F5F2EC]">
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <img src="/brand/icon.svg" alt="" className="w-7 h-7" />
            <div>
              <span className="font-serif italic text-xl text-[#FFFFFF]">
                Avanna<span className="text-[#C59B48]">.</span>
              </span>
              <span className="block text-[10px] tracking-[0.18em] uppercase text-[#9E9890]">
                Studio Admin
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setNavOpen(false)}
            className="lg:hidden p-1.5 rounded-lg border border-[#2B2927]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="space-y-1.5">
          {LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setNavOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold tracking-wider uppercase transition-colors ${
                  active
                    ? "bg-[#C59B48] text-[#111111]"
                    : "text-[#9E9890] hover:bg-[#1C1B1A] hover:text-[#FFFFFF]"
                }`}
              >
                <link.icon className="w-4 h-4" />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="pt-6 border-t border-[#2B2927] space-y-3">
        <p className="text-xs text-[#9E9890] truncate">{adminName}</p>
        <div className="flex items-center justify-between gap-2">
          <Link
            href="/"
            className="text-xs text-[#C59B48] hover:underline"
          >
            View Site →
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 text-xs text-[#9E9890] hover:text-[#FFFFFF]"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F2EC] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {NavContent}
      </aside>

      {/* Mobile Header + Drawer */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden bg-[#111111] text-[#FFFFFF] px-4 py-3 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setNavOpen(true)}
            className="p-2 rounded-lg border border-[#2B2927]"
          >
            <Menu className="w-4 h-4" />
          </button>
          <span className="font-serif italic text-xl">
            Avanna<span className="text-[#C59B48]">.</span> Admin
          </span>
          <Link href="/" className="text-xs text-[#C59B48]">
            Store
          </Link>
        </header>

        {navOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-[#111111]/60"
              onClick={() => setNavOpen(false)}
            />
            <div className="relative z-10 w-64 h-full">{NavContent}</div>
          </div>
        )}

        <div className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto">
          {children}
        </div>
      </div>
    </div>
  );
}
