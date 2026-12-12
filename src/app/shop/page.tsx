import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { ShopCatalogClient } from "@/components/shop/ShopCatalogClient";

export const dynamic = "force-dynamic";

export default async function ShopPage() {
  const products = await prisma.product.findMany({
    where: { active: true },
    orderBy: [{ featured: "desc" }, { createdAt: "asc" }],
    include: {
      variants: {
        where: { active: true },
        orderBy: { priceDeltaNgn: "asc" },
      },
    },
  });

  const serialized = products.map((p) => ({
    ...p,
    department: p.department as "HAIR" | "ACCESSORIES",
  }));

  return (
    <Suspense
      fallback={
        <div className="max-w-[1360px] mx-auto px-4 py-16 text-sm text-[#7A756E]">
          Loading Avanna boutique...
        </div>
      }
    >
      <ShopCatalogClient products={serialized} />
    </Suspense>
  );
}
