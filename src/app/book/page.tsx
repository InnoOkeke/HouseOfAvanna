import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { BookClient } from "@/components/services/BookClient";

export const dynamic = "force-dynamic";

export default async function BookPage() {
  const services = await prisma.service.findMany({
    where: { active: true },
    orderBy: [{ sortOrder: "asc" }],
  });

  return (
    <Suspense
      fallback={
        <div className="max-w-5xl mx-auto px-4 py-16 text-sm text-[#7A756E]">
          Loading booking calendar...
        </div>
      }
    >
      <BookClient
        services={services.map((s) => ({
          ...s,
          category: s.category as "SALON" | "REVAMPS" | "MAKEUP",
        }))}
      />
    </Suspense>
  );
}
