import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const promoSchema = z.object({
  code: z.string().min(2).max(32),
  subtotalNgn: z.number().int().nonnegative(),
});

export async function POST(req: NextRequest) {
  try {
    const body = promoSchema.parse(await req.json());
    const promo = await prisma.promoCode.findUnique({
      where: { code: body.code.trim().toUpperCase() },
    });

    if (!promo || !promo.active) {
      return NextResponse.json(
        { error: "Invalid or expired promo code." },
        { status: 404 }
      );
    }

    if (body.subtotalNgn < promo.minOrderNgn) {
      return NextResponse.json(
        {
          error: `Minimum order of ₦${promo.minOrderNgn.toLocaleString(
            "en-NG"
          )} required for ${promo.code}.`,
        },
        { status: 400 }
      );
    }

    const discountNgn = Math.round((body.subtotalNgn * promo.discountPercent) / 100);
    return NextResponse.json({
      code: promo.code,
      discountPercent: promo.discountPercent,
      discountNgn,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid promo payload" }, { status: 400 });
    }
    return NextResponse.json({ error: "Could not validate promo" }, { status: 500 });
  }
}
