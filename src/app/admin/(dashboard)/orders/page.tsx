"use client";

import { useEffect, useState } from "react";
import { formatMoney } from "@/lib/currency";

interface OrderRow {
  id: string;
  orderNumber: string;
  customerName: string;
  email: string;
  phone: string;
  deliveryMethod: string;
  totalNgn: number;
  paymentChannel: string;
  paymentStatus: string;
  fulfillmentStatus: string;
  createdAt: string;
}

const FULFILLMENT_OPTIONS = [
  "NEW",
  "PROCESSING",
  "READY_FOR_PICKUP",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/admin/orders");
    if (res.ok) {
      const data = await res.json();
      setOrders(data.orders);
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function updateOrder(
    id: string,
    patch: { fulfillmentStatus?: string; paymentStatus?: string }
  ) {
    await fetch(`/api/admin/orders/${id}`, {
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
          E-Commerce Fulfillment
        </p>
        <h1 className="font-serif italic text-3xl text-[#111111]">Orders</h1>
      </div>

      {loading ? (
        <p className="text-sm text-[#7A756E]">Loading orders...</p>
      ) : orders.length === 0 ? (
        <div className="bg-[#FFFFFF] border border-[#E0DAD0] rounded-2xl p-10 text-center text-sm text-[#7A756E]">
          No customer orders yet.
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <div
              key={o.id}
              className="bg-[#FFFFFF] border border-[#E0DAD0] rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <p className="text-xs font-bold tracking-wider uppercase text-[#A67C2E]">
                  {o.orderNumber} · {o.paymentChannel}
                </p>
                <p className="font-semibold text-base text-[#111111]">
                  {o.customerName}
                </p>
                <p className="text-xs text-[#7A756E]">
                  {o.phone} · {o.deliveryMethod.replaceAll("_", " ")}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span className="font-bold text-base text-[#111111]">
                  {formatMoney(o.totalNgn, "NGN")}
                </span>

                <select
                  value={o.paymentStatus}
                  onChange={(e) =>
                    updateOrder(o.id, { paymentStatus: e.target.value })
                  }
                  className="px-3 py-2 rounded-xl bg-[#F5F2EC] border border-[#E0DAD0] text-xs font-semibold"
                >
                  {["PENDING", "PAID", "FAILED", "REFUNDED"].map((s) => (
                    <option key={s} value={s}>
                      Pay: {s}
                    </option>
                  ))}
                </select>

                <select
                  value={o.fulfillmentStatus}
                  onChange={(e) =>
                    updateOrder(o.id, { fulfillmentStatus: e.target.value })
                  }
                  className="px-3 py-2 rounded-xl bg-[#111111] text-[#FFFFFF] text-xs font-semibold"
                >
                  {FULFILLMENT_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s.replaceAll("_", " ")}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
