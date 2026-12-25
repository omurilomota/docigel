import { eq } from "drizzle-orm";
import { db } from "@/db";
import { productImages } from "@/db/schema";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d{1,9}$/.test(id)) return new Response(null, { status: 404 });

  const [image] = await db
    .select({ data: productImages.data })
    .from(productImages)
    .where(eq(productImages.id, Number(id)));
  if (!image) return new Response(null, { status: 404 });

  // Trocar a foto gera outro número, então este endereço nunca muda de conteúdo.
  return new Response(new Uint8Array(image.data), {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
