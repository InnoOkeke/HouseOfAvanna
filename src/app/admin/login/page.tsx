"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@houseofavanna.com");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials");
        setLoading(false);
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#111111] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#F5F2EC] border border-[#E0DAD0] rounded-3xl p-8 space-y-6">
        <div className="text-center space-y-2">
          <img
            src="/brand/icon.svg"
            alt="House of Avanna"
            className="w-12 h-12 mx-auto"
          />
          <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#A67C2E]">
            House of Avanna
          </p>
          <h1 className="font-serif italic text-3xl text-[#111111]">
            Studio Admin Sign In
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#7A756E] mb-1.5">
              Admin Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-[#FFFFFF] border border-[#E0DAD0] text-sm focus:outline-none focus:border-[#111111]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#7A756E] mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter studio password"
              className="w-full px-4 py-3 rounded-xl bg-[#FFFFFF] border border-[#E0DAD0] text-sm focus:outline-none focus:border-[#111111]"
            />
          </div>

          {error && (
            <p className="text-xs text-[#B8665A] bg-[#FFFFFF] border border-[#B8665A] rounded-lg p-3">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-full bg-[#111111] text-[#FFFFFF] text-xs font-semibold tracking-[0.16em] uppercase hover:bg-[#A67C2E] transition-colors disabled:opacity-50"
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <div className="pt-4 border-t border-[#E0DAD0] text-center">
          <Link
            href="/"
            className="text-xs text-[#7A756E] hover:text-[#111111] underline underline-offset-4"
          >
            ← Back to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
