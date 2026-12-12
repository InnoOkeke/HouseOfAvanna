import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { ServicesMenuClient } from "@/components/services/ServicesMenuClient";

export const dynamic = "force-dynamic";

export default async function ServicesPage() {
  const services = await prisma.service.findMany({
    where: { active: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });

  return (
    <Suspense
      fallback={
        <div className="max-w-[1360px] mx-auto px-4 py-16 text-sm text-[#7A756E]">
          Loading services menu...
        </div>
      }
    >
      <ServicesMenuClient
        services={services.map((s) => ({
          ...s,
          category: s.category as "SALON" | "REVAMPS" | "MAKEUP",
        }))}
      />
    </Suspense>
  );
}
