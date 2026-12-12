import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { initializePaystackTransaction } from "@/lib/paystack";
import { buildBookingWhatsAppUrl } from "@/lib/whatsapp";

const bookingSchema = z.object({
  serviceId: z.string().min(1),
  customerName: z.string().min(2).max(120),
  email: z.string().email(),
  phone: z.string().min(6).max(40),
  preferredDate: z.string().min(4).max(32),
  timeSlot: z.string().min(2).max(32),
  wigDropoffDate: z.string().max(32).optional(),
  notes: z.string().max(1000).optional(),
  currency: z.enum(["NGN", "USD", "GBP"]).default("NGN"),
  paymentChannel: z.enum(["PAYSTACK", "WHATSAPP"]),
});

function makeBookingCode(): string {
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `AVN-BK-${rand}`;
}

export async function POST(req: NextRequest) {
  try {
    const body = bookingSchema.parse(await req.json());
    const service = await prisma.service.findUnique({
      where: { id: body.serviceId, active: true },
    });
    if (!service) {
      return NextResponse.json(
        { error: "Selected service is unavailable." },
        { status: 404 }
      );
    }

    const settings =
      (await prisma.storeSettings.findUnique({ where: { id: "default" } })) ??
      (await prisma.storeSettings.create({ data: { id: "default" } }));

    const bookingCode = makeBookingCode();
    const paystackRef =
      body.paymentChannel === "PAYSTACK" ? `DEP-${bookingCode}` : null;

    const booking = await prisma.booking.create({
      data: {
        bookingCode,
        serviceId: service.id,
        customerName: body.customerName,
        email: body.email,
        phone: body.phone,
        preferredDate: body.preferredDate,
        timeSlot: body.timeSlot,
        wigDropoffDate: body.wigDropoffDate || null,
        notes: body.notes || null,
        currency: body.currency,
        totalNgn: service.priceNgn,
        depositNgn: service.depositNgn,
        paymentChannel: body.paymentChannel,
        paystackRef,
        status: "PENDING",
      },
      include: { service: true },
    });

    const origin =
      req.headers.get("origin") ||
      process.env.NEXT_PUBLIC_SITE_URL ||
      "http://localhost:3000";

    if (body.paymentChannel === "PAYSTACK" && paystackRef) {
      const payment = await initializePaystackTransaction({
        email: body.email,
        amountNgn: service.depositNgn,
        reference: paystackRef,
        callbackUrl: `${origin}/book?confirmed=${encodeURIComponent(bookingCode)}`,
        metadata: { bookingCode, serviceName: service.name },
      });
      return NextResponse.json(
        {
          booking,
          paymentMode: payment.mode,
          checkoutUrl: payment.authorizationUrl,
        },
        { status: 201 }
      );
    }

    const whatsappUrl = buildBookingWhatsAppUrl({
      whatsappNumber: settings.whatsappNumber,
      bookingCode,
      customerName: body.customerName,
      serviceName: service.name,
      preferredDate: body.preferredDate,
      timeSlot: body.timeSlot,
      depositNgn: service.depositNgn,
      currency: body.currency,
      rates: {
        usdRateNgn: settings.usdRateNgn,
        gbpRateNgn: settings.gbpRateNgn,
      },
    });

    return NextResponse.json({ booking, whatsappUrl }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Please complete all required booking fields." },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Failed to save booking." },
      { status: 500 }
    );
  }
}
