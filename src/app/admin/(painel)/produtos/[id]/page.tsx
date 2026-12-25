import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { products } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { productTitle } from "@/lib/commerce";
import { ProductForm } from "../ProductForm";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  if (!/^\d{1,9}$/.test(id)) notFound();
  const [product] = await db.select().from(products).where(eq(products.id, Number(id)));
  if (!product) notFound();
  return (
    <>
      <h1 className="text-3xl font-bold">{productTitle(product)}</h1>
      <ProductForm key={product.updatedAt?.toISOString()} product={product} />
    </>
  );
}
