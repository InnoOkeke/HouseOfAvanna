import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const department = searchParams.get("department")?.toUpperCase();
    const category = searchParams.get("category")?.toUpperCase();
    const texture = searchParams.get("texture");
    const laceType = searchParams.get("laceType");
    const search = searchParams.get("q")?.trim();
    const featured = searchParams.get("featured");
    const sort = searchParams.get("sort") || "featured";

    const where: Record<string, unknown> = { active: true };
    if (department === "HAIR" || department === "ACCESSORIES") {
      where.department = department;
    }
    if (category) {
      where.category = category;
    }
    if (texture) {
      where.texture = texture;
    }
    if (laceType) {
      where.laceType = { contains: laceType, mode: "insensitive" };
    }
    if (featured === "true") {
      where.featured = true;
    }
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { shortDescription: { contains: search, mode: "insensitive" } },
        { texture: { contains: search, mode: "insensitive" } },
      ];
    }

    const orderBy =
      sort === "price_asc"
        ? { basePriceNgn: "asc" as const }
        : sort === "price_desc"
        ? { basePriceNgn: "desc" as const }
        : sort === "newest"
        ? { createdAt: "desc" as const }
        : [{ featured: "desc" as const }, { createdAt: "asc" as const }];

    const products = await prisma.product.findMany({
      where,
      orderBy,
      include: {
        variants: {
          where: { active: true },
          orderBy: { priceDeltaNgn: "asc" },
        },
      },
    });

    return NextResponse.json({ products });
  } catch (error) {
    console.error("GET /api/products error:", error);
    return NextResponse.json(
      { error: "Failed to fetch products" },
      { status: 500 }
    );
  }
}
