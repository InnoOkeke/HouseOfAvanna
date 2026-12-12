import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const hasDatabaseUrl = Boolean(process.env.DATABASE_URL);
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({
      ok: true,
      hasDatabaseUrl,
      dbConnected: true,
    });
  } catch (error) {
    const err = error instanceof Error ? error : new Error(String(error));
    return NextResponse.json(
      {
        ok: false,
        hasDatabaseUrl,
        dbConnected: false,
        errorName: err.name,
        errorMessage: err.message,
      },
      { status: 500 }
    );
  }
}
