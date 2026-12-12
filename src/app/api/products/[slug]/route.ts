import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const product = await prisma.product.findUnique({
      where: { slug, active: true },
      include: {
        variants: {
          where: { active: true },
          orderBy: { priceDeltaNgn: "asc" },
        },
      },
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const related = await prisma.product.findMany({
      where: {
        active: true,
        id: { not: product.id },
        department: product.department,
      },
      take: 4,
      include: {
        variants: {
          where: { active: true },
          orderBy: { priceDeltaNgn: "asc" },
        },
      },
    });

    return NextResponse.json({ product, related });
  } catch (error) {
    console.error("GET /api/products/[slug] error:", error);
    return NextResponse.json({ error: "Failed to load product" }, { status: 500 });
  }
}
