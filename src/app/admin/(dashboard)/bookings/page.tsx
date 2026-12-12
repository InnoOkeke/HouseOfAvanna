"use client";

import { useEffect, useState } from "react";
import { formatMoney } from "@/lib/currency";

interface BookingRow {
  id: string;
  bookingCode: string;
  customerName: string;
  phone: string;
  preferredDate: string;
  timeSlot: string;
  wigDropoffDate: string | null;
  totalNgn: number;
  depositNgn: number;
  depositPaid: boolean;
  status: string;
  service: { name: string; category: string };
}

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/admin/bookings");
    if (res.ok) {
      const data = await res.json();
      setBookings(data.bookings);
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function updateBooking(
    id: string,
    patch: { status?: string; depositPaid?: boolean }
  ) {
    await fetch(`/api/admin/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    load();
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#A67C2E]">
          Salon, Revamps &amp; Makeup
        </p>
        <h1 className="font-serif italic text-3xl text-[#111111]">Bookings</h1>
      </div>

      {loading ? (
        <p className="text-sm text-[#7A756E]">Loading bookings...</p>
      ) : bookings.length === 0 ? (
        <div className="bg-[#FFFFFF] border border-[#E0DAD0] rounded-2xl p-10 text-center text-sm text-[#7A756E]">
          No bookings yet.
        </div>
      ) : (
        <div className="space-y-3">
          {bookings.map((b) => (
            <div
              key={b.id}
              className="bg-[#FFFFFF] border border-[#E0DAD0] rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <p className="text-xs font-bold tracking-wider uppercase text-[#A67C2E]">
                  {b.bookingCode} · {b.service.category}
                </p>
                <p className="font-semibold text-base text-[#111111]">
                  {b.customerName} — {b.service.name}
                </p>
                <p className="text-xs text-[#7A756E]">
                  {b.preferredDate} @ {b.timeSlot} · {b.phone}
                  {b.wigDropoffDate ? ` · Drop-off: ${b.wigDropoffDate}` : ""}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs font-bold text-[#111111]">
                  Deposit: {formatMoney(b.depositNgn, "NGN")}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    updateBooking(b.id, { depositPaid: !b.depositPaid })
                  }
                  className={`px-3 py-2 rounded-xl text-xs font-semibold border ${
                    b.depositPaid
                      ? "bg-[#F5F2EC] border-[#A67C2E] text-[#A67C2E]"
                      : "bg-[#F5F2EC] border-[#E0DAD0] text-[#7A756E]"
                  }`}
                >
                  {b.depositPaid ? "Deposit Paid" : "Deposit Unpaid"}
                </button>

                <select
                  value={b.status}
                  onChange={(e) => updateBooking(b.id, { status: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-[#111111] text-[#FFFFFF] text-xs font-semibold"
                >
                  {["PENDING", "CONFIRMED", "IN_PROGRESS", "COMPLETED", "CANCELLED"].map(
                    (s) => (
                      <option key={s} value={s}>
                        {s.replaceAll("_", " ")}
                      </option>
                    )
                  )}
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
