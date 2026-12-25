import { eq } from "drizzle-orm";
import sharp from "sharp";
import { db } from "@/db";
import { productImages } from "@/db/schema";

const PREFIX = "/imagens/";

/** Reduz a foto, converte para WebP e guarda no banco. Devolve o endereço público. */
export async function storeImage(file: File): Promise<string> {
  const data = await sharp(Buffer.from(await file.arrayBuffer()))
    .rotate() // respeita a orientação gravada pelo celular
    .resize(900, 900, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer();
  const [row] = await db
    .insert(productImages)
    .values({ data })
    .returning({ id: productImages.id });
  return `${PREFIX}${row.id}`;
}

/** Apaga uma foto enviada pelo painel que deixou de ser usada. */
export async function discardImage(url: string | null | undefined): Promise<void> {
  if (!url?.startsWith(PREFIX)) return;
  const id = Number(url.slice(PREFIX.length));
  if (Number.isInteger(id)) await db.delete(productImages).where(eq(productImages.id, id));
}
