import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

const patchSettingsSchema = z.object({
  usdRateNgn: z.number().int().positive().optional(),
  gbpRateNgn: z.number().int().positive().optional(),
  whatsappNumber: z.string().min(6).optional(),
  freeShippingThresholdNgn: z.number().int().nonnegative().optional(),
  localCourierFeeNgn: z.number().int().nonnegative().optional(),
  nationwideFeeNgn: z.number().int().nonnegative().optional(),
  internationalFeeNgn: z.number().int().nonnegative().optional(),
  studioAddress: z.string().min(4).optional(),
  studioHours: z.string().min(4).optional(),
  instagramHandle: z.string().min(2).optional(),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const settings =
    (await prisma.storeSettings.findUnique({ where: { id: "default" } })) ??
    (await prisma.storeSettings.create({ data: { id: "default" } }));
  return NextResponse.json({ settings });
}

export async function PATCH(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = patchSettingsSchema.parse(await req.json());
    const settings = await prisma.storeSettings.upsert({
      where: { id: "default" },
      update: body,
      create: { id: "default", ...body },
    });
    return NextResponse.json({ settings });
  } catch {
    return NextResponse.json(
      { error: "Failed to update store settings" },
      { status: 400 }
    );
  }
}
