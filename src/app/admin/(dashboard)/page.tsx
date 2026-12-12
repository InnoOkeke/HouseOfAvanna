import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatMoney } from "@/lib/currency";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const [paidAgg, totalOrders, pendingBookings, productCount, lowStock, recentOrders] =
    await Promise.all([
      prisma.order.aggregate({
        where: { paymentStatus: "PAID" },
        _sum: { totalNgn: true },
        _count: true,
      }),
      prisma.order.count(),
      prisma.booking.count({
        where: { status: { in: ["PENDING", "CONFIRMED"] } },
      }),
      prisma.product.count({ where: { active: true } }),
      prisma.productVariant.findMany({
        where: { active: true, stockCount: { lte: 4 } },
        include: { product: true },
        orderBy: { stockCount: "asc" },
        take: 6,
      }),
      prisma.order.findMany({
        orderBy: { createdAt: "desc" },
        take: 6,
        include: { items: true },
      }),
    ]);

  const cards = [
    {
      label: "Paid Revenue",
      value: formatMoney(paidAgg._sum.totalNgn || 0, "NGN"),
      sub: `${paidAgg._count} paid orders`,
    },
    {
      label: "Total Orders",
      value: String(totalOrders),
      sub: "Paystack & WhatsApp",
    },
    {
      label: "Active Bookings",
      value: String(pendingBookings),
      sub: "Salon, Revamps & Makeup",
    },
    {
      label: "Active Products",
      value: String(productCount),
      sub: "Hair & Accessories",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#A67C2E]">
            Studio Dashboard
          </p>
          <h1 className="font-serif italic text-3xl sm:text-4xl text-[#111111]">
            Overview
          </h1>
        </div>
        <Link
          href="/admin/products"
          className="px-5 py-2.5 rounded-full bg-[#111111] text-[#FFFFFF] text-xs font-semibold tracking-wider uppercase"
        >
          Manage Catalog
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <div
            key={c.label}
            className="bg-[#FFFFFF] border border-[#E0DAD0] rounded-2xl p-5 space-y-1"
          >
            <p className="text-[11px] font-bold tracking-[0.16em] uppercase text-[#7A756E]">
              {c.label}
            </p>
            <p className="font-serif text-2xl sm:text-3xl text-[#111111]">
              {c.value}
            </p>
            <p className="text-xs text-[#A67C2E]">{c.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#FFFFFF] border border-[#E0DAD0] rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif italic text-2xl text-[#111111]">
              Recent Orders
            </h2>
            <Link
              href="/admin/orders"
              className="text-xs font-semibold text-[#A67C2E]"
            >
              View All →
            </Link>
          </div>
          {recentOrders.length === 0 ? (
            <p className="text-sm text-[#7A756E]">No orders placed yet.</p>
          ) : (
            <div className="space-y-3">
              {recentOrders.map((o) => (
                <div
                  key={o.id}
                  className="flex items-center justify-between text-xs pb-2.5 border-b border-[#E0DAD0]/70"
                >
                  <div>
                    <p className="font-bold text-[#111111]">
                      {o.orderNumber} · {o.customerName}
                    </p>
                    <p className="text-[#7A756E]">
                      {o.paymentChannel} · {o.paymentStatus}
                    </p>
                  </div>
                  <span className="font-bold text-[#111111]">
                    {formatMoney(o.totalNgn, "NGN")}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-[#FFFFFF] border border-[#E0DAD0] rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif italic text-2xl text-[#111111]">
              Low Stock Watch
            </h2>
            <Link
              href="/admin/products"
              className="text-xs font-semibold text-[#A67C2E]"
            >
              Update Stock →
            </Link>
          </div>
          {lowStock.length === 0 ? (
            <p className="text-sm text-[#7A756E]">All variants well stocked.</p>
          ) : (
            <div className="space-y-3">
              {lowStock.map((v) => (
                <div
                  key={v.id}
                  className="flex items-center justify-between text-xs pb-2.5 border-b border-[#E0DAD0]/70"
                >
                  <div>
                    <p className="font-bold text-[#111111]">{v.product.name}</p>
                    <p className="text-[#7A756E]">{v.label}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#F5F2EC] border border-[#B8665A] text-[#B8665A] font-bold">
                    {v.stockCount} left
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
