import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getExchangeRate } from "@/lib/currency";
import { initializePaystackTransaction } from "@/lib/paystack";
import { buildOrderWhatsAppUrl } from "@/lib/whatsapp";

const orderItemInput = z.object({
  variantId: z.string().min(1),
  quantity: z.number().int().min(1).max(20),
});

const createOrderSchema = z.object({
  customerName: z.string().min(2).max(120),
  email: z.string().email(),
  phone: z.string().min(6).max(40),
  shippingAddress: z.string().min(3).max(300),
  city: z.string().min(2).max(100),
  state: z.string().min(2).max(100),
  country: z.string().min(2).max(100).default("Nigeria"),
  deliveryMethod: z.enum([
    "SALON_PICKUP",
    "LOCAL_COURIER",
    "EXPRESS_NATIONWIDE",
    "INTERNATIONAL",
  ]),
  currency: z.enum(["NGN", "USD", "GBP"]).default("NGN"),
  paymentChannel: z.enum(["PAYSTACK", "WHATSAPP"]),
  promoCode: z.string().optional(),
  notes: z.string().max(1000).optional(),
  items: z.array(orderItemInput).min(1),
});

function makeOrderNumber(): string {
  const rand = Math.floor(1000 + Math.random() * 9000);
  const tail = Date.now().toString().slice(-4);
  return `HOA-${tail}${rand}`;
}

export async function POST(req: NextRequest) {
  try {
    const body = createOrderSchema.parse(await req.json());

    const settings =
      (await prisma.storeSettings.findUnique({ where: { id: "default" } })) ??
      (await prisma.storeSettings.create({ data: { id: "default" } }));

    const variantIds = body.items.map((i) => i.variantId);
    const dbVariants = await prisma.productVariant.findMany({
      where: { id: { in: variantIds }, active: true },
      include: { product: true },
    });

    if (dbVariants.length !== variantIds.length) {
      return NextResponse.json(
        { error: "One or more selected items are unavailable." },
        { status: 400 }
      );
    }

    const variantMap = new Map(dbVariants.map((v) => [v.id, v]));
    let subtotalNgn = 0;

    const preparedItems = body.items.map((item) => {
      const v = variantMap.get(item.variantId)!;
      if (!v.product.active) {
        throw new Error(`${v.product.name} is no longer available.`);
      }
      if (v.stockCount < item.quantity) {
        throw new Error(
          `Only ${v.stockCount} left in stock for ${v.product.name} (${v.label}).`
        );
      }
      const unitPriceNgn = Math.max(0, v.product.basePriceNgn + v.priceDeltaNgn);
      subtotalNgn += unitPriceNgn * item.quantity;
      return {
        productId: v.productId,
        variantId: v.id,
        productName: v.product.name,
        variantLabel: v.label,
        unitPriceNgn,
        quantity: item.quantity,
        imageUrl: v.product.images[0] || "/images/wig-bone-straight.png",
      };
    });

    let discountNgn = 0;
    let appliedPromo: string | null = null;
    if (body.promoCode?.trim()) {
      const promo = await prisma.promoCode.findUnique({
        where: { code: body.promoCode.trim().toUpperCase() },
      });
      if (promo && promo.active && subtotalNgn >= promo.minOrderNgn) {
        discountNgn = Math.round((subtotalNgn * promo.discountPercent) / 100);
        appliedPromo = promo.code;
      }
    }

    let shippingNgn = 0;
    if (body.deliveryMethod === "LOCAL_COURIER") {
      shippingNgn =
        subtotalNgn >= settings.freeShippingThresholdNgn
          ? 0
          : settings.localCourierFeeNgn;
    } else if (body.deliveryMethod === "EXPRESS_NATIONWIDE") {
      shippingNgn =
        subtotalNgn >= settings.freeShippingThresholdNgn
          ? 0
          : settings.nationwideFeeNgn;
    } else if (body.deliveryMethod === "INTERNATIONAL") {
      shippingNgn = settings.internationalFeeNgn;
    }

    const totalNgn = Math.max(0, subtotalNgn - discountNgn + shippingNgn);
    const orderNumber = makeOrderNumber();
    const paystackRef =
      body.paymentChannel === "PAYSTACK" ? `PAY-${orderNumber}` : null;

    const exchangeRate = getExchangeRate(body.currency, {
      usdRateNgn: settings.usdRateNgn,
      gbpRateNgn: settings.gbpRateNgn,
    });

    const createdOrder = await prisma.$transaction(async (tx) => {
      for (const item of preparedItems) {
        const updated = await tx.productVariant.updateMany({
          where: { id: item.variantId, stockCount: { gte: item.quantity } },
          data: { stockCount: { decrement: item.quantity } },
        });
        if (updated.count === 0) {
          throw new Error(`Insufficient stock for ${item.productName}.`);
        }
      }

      if (appliedPromo) {
        await tx.promoCode.update({
          where: { code: appliedPromo },
          data: { usageCount: { increment: 1 } },
        });
      }

      return tx.order.create({
        data: {
          orderNumber,
          customerName: body.customerName,
          email: body.email,
          phone: body.phone,
          shippingAddress: body.shippingAddress,
          city: body.city,
          state: body.state,
          country: body.country,
          deliveryMethod: body.deliveryMethod,
          currency: body.currency,
          exchangeRate,
          subtotalNgn,
          shippingNgn,
          discountNgn,
          totalNgn,
          promoCode: appliedPromo,
          paymentChannel: body.paymentChannel,
          paymentStatus: "PENDING",
          fulfillmentStatus: "NEW",
          paystackRef,
          notes: body.notes || null,
          items: { create: preparedItems },
        },
        include: { items: true },
      });
    });

    const origin =
      req.headers.get("origin") ||
      process.env.NEXT_PUBLIC_SITE_URL ||
      "http://localhost:3000";

    if (body.paymentChannel === "PAYSTACK" && paystackRef) {
      const payment = await initializePaystackTransaction({
        email: body.email,
        amountNgn: totalNgn,
        reference: paystackRef,
        callbackUrl: `${origin}/orders/${orderNumber}`,
        metadata: {
          orderNumber,
          customerName: body.customerName,
        },
      });
      return NextResponse.json(
        {
          order: createdOrder,
          paymentMode: payment.mode,
          checkoutUrl: payment.authorizationUrl,
        },
        { status: 201 }
      );
    }

    const whatsappUrl = buildOrderWhatsAppUrl({
      whatsappNumber: settings.whatsappNumber,
      orderNumber,
      customerName: body.customerName,
      items: preparedItems,
      totalNgn,
      deliveryMethod: body.deliveryMethod,
      currency: body.currency,
      rates: {
        usdRateNgn: settings.usdRateNgn,
        gbpRateNgn: settings.gbpRateNgn,
      },
    });

    return NextResponse.json(
      {
        order: createdOrder,
        whatsappUrl,
        receiptUrl: `/orders/${orderNumber}`,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Please check your checkout details and try again." },
        { status: 400 }
      );
    }
    const msg = error instanceof Error ? error.message : "Failed to create order.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
