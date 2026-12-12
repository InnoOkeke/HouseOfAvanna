import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { verifyPaystackTransaction } from "@/lib/paystack";

const verifySchema = z.object({
  reference: z.string().min(3),
  orderNumber: z.string().optional(),
  bookingCode: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = verifySchema.parse(await req.json());
    const result = await verifyPaystackTransaction(body.reference);
    if (!result.verified) {
      return NextResponse.json(
        { verified: false, error: "Payment verification failed." },
        { status: 400 }
      );
    }

    if (body.orderNumber) {
      const order = await prisma.order.update({
        where: { orderNumber: body.orderNumber },
        data: { paymentStatus: "PAID" },
        include: { items: true },
      });
      return NextResponse.json({ verified: true, mode: result.mode, order });
    }

    if (body.bookingCode) {
      const booking = await prisma.booking.update({
        where: { bookingCode: body.bookingCode },
        data: { depositPaid: true, status: "CONFIRMED" },
        include: { service: true },
      });
      return NextResponse.json({ verified: true, mode: result.mode, booking });
    }

    return NextResponse.json({ verified: true, mode: result.mode });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid verify request" }, { status: 400 });
    }
    return NextResponse.json(
      { error: "Unable to verify payment" },
      { status: 500 }
    );
  }
}
