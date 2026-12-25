import { asc, eq } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { cache } from "react";
import { officialCatalog } from "@/data/catalogo";
import { company } from "@/data/empresa";
import { db } from "@/db";
import { categories, products, siteSettings } from "@/db/schema";
import { importOfficialCatalog, isCatalogImported } from "@/db/seed";
import { toPublicProduct } from "./commerce";
import type { Catalog, PricePolicy, Product } from "./types";

export const CATALOG_TAG = "catalogo";
export const SETTINGS_TAG = "configuracoes";

let importing: Promise<void> | undefined;

async function ensureImported() {
  if (await isCatalogImported()) return;
  // O build só lê. Quem grava o catálogo no banco é o servidor em execução.
  if (process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD) {
    throw new Error("catálogo ainda não importado");
  }
  importing ??= importOfficialCatalog().finally(() => {
    importing = undefined;
  });
  await importing;
}

type ProductRow = typeof products.$inferSelect;

export function rowToProduct(row: ProductRow, categorySlug: string | null): Product {
  return {
    slug: row.slug,
    name: row.name,
    weight: row.weight,
    categorySlug,
    brand: row.brand,
    description: row.description,
    imageUrl: row.imageUrl,
    saleUnit: row.unit,
    unitsPerPack: row.unitsPerPack,
    packaging: row.packaging,
    minQty: row.minQty,
    reference: row.reference,
    ean: row.ean,
    pricePolicy: row.pricePolicy as PricePolicy,
    priceCents: row.priceCents,
    available: row.available,
    featured: row.featured,
    sortOrder: row.sortOrder,
  };
}

const readCatalog = unstable_cache(
  async (): Promise<Catalog> => {
    await ensureImported();
    const [categoryRows, productRows] = await Promise.all([
      db.select().from(categories).orderBy(asc(categories.sortOrder), asc(categories.name)),
      db
        .select({ product: products, categorySlug: categories.slug })
        .from(products)
        .leftJoin(categories, eq(products.categoryId, categories.id))
        .orderBy(asc(products.sortOrder), asc(products.name)),
    ]);
    if (productRows.length === 0) throw new Error("catálogo vazio");
    return {
      categories: categoryRows.map(({ slug, name, description, imageUrl, sortOrder }) => ({
        slug,
        name,
        description,
        imageUrl,
        sortOrder,
      })),
      products: productRows.map((row) => toPublicProduct(rowToProduct(row.product, row.categorySlug))),
    };
  },
  ["catalogo-v2"],
  { tags: [CATALOG_TAG], revalidate: 300 },
);

/** Catálogo público. Se o banco falhar, o site continua no ar com o catálogo do arquivo. */
export const getCatalog = cache(async (): Promise<Catalog> => {
  try {
    return await readCatalog();
  } catch (error) {
    console.warn("[catalogo] usando o arquivo local:", error instanceof Error ? error.message : error);
    return officialCatalog;
  }
});

export interface Settings {
  whatsapp: string;
  email: string;
  address: string;
  hours: string;
  instagramUrl: string;
  facebookUrl: string;
}

/** Chave no banco de cada configuração editável no painel. */
export const SETTING_KEYS: Record<keyof Settings, string> = {
  whatsapp: "whatsapp_number",
  email: "email",
  address: "address",
  hours: "hours",
  instagramUrl: "instagram_url",
  facebookUrl: "facebook_url",
};

function defaultSettings(): Settings {
  return {
    whatsapp:
      process.env.WHATSAPP_NUMBER || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || company.whatsapp,
    email: company.email,
    address: company.address,
    hours: "",
    instagramUrl: company.instagramUrl,
    facebookUrl: company.facebookUrl,
  };
}

const readSettings = unstable_cache(
  async () => db.select({ key: siteSettings.key, value: siteSettings.value }).from(siteSettings),
  ["configuracoes-v2"],
  { tags: [SETTINGS_TAG], revalidate: 300 },
);

export const getSettings = cache(async (): Promise<Settings> => {
  const settings = defaultSettings();
  try {
    const saved = new Map((await readSettings()).map((row) => [row.key, row.value.trim()]));
    for (const field of Object.keys(SETTING_KEYS) as (keyof Settings)[]) {
      settings[field] = saved.get(SETTING_KEYS[field]) || settings[field];
    }
  } catch (error) {
    console.warn("[configuracoes] usando o padrão:", error instanceof Error ? error.message : error);
  }
  return settings;
});
