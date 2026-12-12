import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

const patchProductSchema = z.object({
  name: z.string().min(2).optional(),
  basePriceNgn: z.number().int().positive().optional(),
  featured: z.boolean().optional(),
  active: z.boolean().optional(),
  badge: z.string().nullable().optional(),
  variantStock: z
    .object({
      variantId: z.string(),
      stockCount: z.number().int().nonnegative(),
    })
    .optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { id } = await context.params;
    const body = patchProductSchema.parse(await req.json());

    if (body.variantStock) {
      await prisma.productVariant.update({
        where: { id: body.variantStock.variantId },
        data: { stockCount: body.variantStock.stockCount },
      });
    }

    const { variantStock: _vs, ...rest } = body;
    const product = await prisma.product.update({
      where: { id },
      data: rest,
      include: { variants: { orderBy: { priceDeltaNgn: "asc" } } },
    });

    return NextResponse.json({ product });
  } catch {
    return NextResponse.json({ error: "Failed to update product" }, { status: 400 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { id } = await context.params;
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete product" }, { status: 400 });
  }
}
