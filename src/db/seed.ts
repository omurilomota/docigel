import { and, eq, inArray, notExists, sql } from "drizzle-orm";
import { officialCatalog } from "@/data/catalogo";
import { db } from "@/db";
import { categories, products, siteSettings } from "@/db/schema";

const IMPORT_KEY = "catalogo_importado";

/** Registros fictícios criados pela primeira versão do site. */
const OLD_DEMO_PRODUCTS = [
  "canudo-de-doce-de-leite",
  "pe-de-moca",
  "doce-de-abobora",
  "rapadura-com-mamao",
  "doce-de-leite-em-pedacos",
  "cocada",
  "pacoca-de-amendoim",
  "doce-de-mamao",
  "doce-de-batata-doce",
  "suspiro",
  "rapadura-tradicional",
  "doce-de-leite-cremoso",
];
const OLD_DEMO_CATEGORIES = ["doces-de-leite", "doces-de-frutas", "tradicionais"];

export async function isCatalogImported(): Promise<boolean> {
  const rows = await db
    .select({ id: siteSettings.id })
    .from(siteSettings)
    .where(eq(siteSettings.key, IMPORT_KEY));
  return rows.length > 0;
}

/**
 * Grava o catálogo oficial uma única vez. A partir daí quem manda é o painel:
 * reiniciar o servidor não desfaz edições nem recria produtos excluídos.
 */
export async function importOfficialCatalog(): Promise<void> {
  await db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(17897250)`);
    const done = await tx
      .select({ id: siteSettings.id })
      .from(siteSettings)
      .where(eq(siteSettings.key, IMPORT_KEY));
    if (done.length > 0) return;

    // Só sai o que era fictício e que ninguém editou no painel.
    await tx
      .delete(products)
      .where(
        and(
          inArray(products.slug, OLD_DEMO_PRODUCTS),
          eq(products.isDemo, true),
          eq(products.createdAt, products.updatedAt),
        ),
      );

    await tx
      .insert(categories)
      .values(officialCatalog.categories)
      .onConflictDoUpdate({
        target: categories.slug,
        set: {
          name: sql`excluded.name`,
          description: sql`excluded.description`,
          imageUrl: sql`excluded.image_url`,
          sortOrder: sql`excluded.sort_order`,
        },
      });
    const saved = await tx.select({ id: categories.id, slug: categories.slug }).from(categories);
    const categoryIds = new Map(saved.map((row) => [row.slug, row.id]));

    await tx
      .insert(products)
      .values(
        officialCatalog.products.map(({ categorySlug, saleUnit, ...product }) => ({
          ...product,
          unit: saleUnit,
          categoryId: categorySlug ? (categoryIds.get(categorySlug) ?? null) : null,
        })),
      )
      .onConflictDoNothing({ target: products.slug });

    await tx
      .delete(categories)
      .where(
        and(
          inArray(categories.slug, OLD_DEMO_CATEGORIES),
          notExists(
            tx
              .select({ id: products.id })
              .from(products)
              .where(eq(products.categoryId, categories.id)),
          ),
        ),
      );

    await tx.insert(siteSettings).values({ key: IMPORT_KEY, value: "2025" });
  });
}
