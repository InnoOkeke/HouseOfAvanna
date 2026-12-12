import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const contactSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  phone: z.string().max(40).optional(),
  topic: z.string().min(2).max(80),
  message: z.string().min(5).max(2000),
});

export async function POST(req: NextRequest) {
  try {
    const data = contactSchema.parse(await req.json());
    const record = await prisma.contactMessage.create({ data });
    return NextResponse.json({ ok: true, id: record.id });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Please complete all required fields." },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Failed to submit your message." },
      { status: 500 }
    );
  }
}
