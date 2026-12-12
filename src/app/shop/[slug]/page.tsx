import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProductDetailClient } from "@/components/shop/ProductDetailClient";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const product = await prisma.product.findUnique({
    where: { slug, active: true },
    include: {
      variants: {
        where: { active: true },
        orderBy: { priceDeltaNgn: "asc" },
      },
    },
  });

  if (!product) {
    notFound();
  }

  const related = await prisma.product.findMany({
    where: {
      active: true,
      id: { not: product.id },
      department: product.department,
    },
    take: 4,
    include: {
      variants: {
        where: { active: true },
        orderBy: { priceDeltaNgn: "asc" },
      },
    },
  });

  return (
    <ProductDetailClient
      product={{
        ...product,
        department: product.department as "HAIR" | "ACCESSORIES",
      }}
      related={related.map((r) => ({
        ...r,
        department: r.department as "HAIR" | "ACCESSORIES",
      }))}
    />
  );
}
