import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [orders, bookings, lowStockVariants, subscriberCount, productCount] =
    await Promise.all([
      prisma.order.findMany({
        orderBy: { createdAt: "desc" },
        take: 10,
        include: { items: true },
      }),
      prisma.booking.findMany({
        orderBy: { createdAt: "desc" },
        take: 10,
        include: { service: true },
      }),
      prisma.productVariant.findMany({
        where: { active: true, stockCount: { lte: 4 } },
        include: { product: true },
        orderBy: { stockCount: "asc" },
        take: 8,
      }),
      prisma.newsletterSubscriber.count(),
      prisma.product.count({ where: { active: true } }),
    ]);

  const paidOrders = await prisma.order.aggregate({
    where: { paymentStatus: "PAID" },
    _sum: { totalNgn: true },
    _count: true,
  });

  const allOrdersCount = await prisma.order.count();
  const pendingBookingsCount = await prisma.booking.count({
    where: { status: { in: ["PENDING", "CONFIRMED"] } },
  });

  return NextResponse.json({
    metrics: {
      totalRevenueNgn: paidOrders._sum.totalNgn || 0,
      paidOrdersCount: paidOrders._count,
      totalOrdersCount: allOrdersCount,
      pendingBookingsCount,
      productCount,
      subscriberCount,
    },
    recentOrders: orders,
    recentBookings: bookings,
    lowStockVariants,
  });
}
