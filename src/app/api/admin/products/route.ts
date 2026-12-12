import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

const variantInput = z.object({
  sku: z.string().min(2),
  label: z.string().min(1),
  lengthInches: z.number().int().nullable().optional(),
  density: z.string().nullable().optional(),
  laceSize: z.string().nullable().optional(),
  color: z.string().nullable().optional(),
  priceDeltaNgn: z.number().int().default(0),
  stockCount: z.number().int().nonnegative().default(5),
});

const createProductSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2),
  department: z.enum(["HAIR", "ACCESSORIES"]),
  category: z.enum([
    "WIGS",
    "BUNDLES",
    "CLOSURES_FRONTALS",
    "SILK_BONNETS",
    "LACE_ADHESIVES",
    "STYLING_TOOLS",
    "HAIR_CARE",
  ]),
  shortDescription: z.string().min(4),
  description: z.string().min(4),
  careRitual: z.string().min(4),
  texture: z.string().nullable().optional(),
  laceType: z.string().nullable().optional(),
  badge: z.string().nullable().optional(),
  basePriceNgn: z.number().int().positive(),
  images: z.array(z.string()).min(1),
  featured: z.boolean().default(false),
  variants: z.array(variantInput).min(1),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
    include: { variants: { orderBy: { priceDeltaNgn: "asc" } } },
  });
  return NextResponse.json({ products });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = createProductSchema.parse(await req.json());
    const { variants, ...prod } = body;
    const product = await prisma.product.create({
      data: {
        ...prod,
        variants: { create: variants },
      },
      include: { variants: true },
    });
    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Failed to create product";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
