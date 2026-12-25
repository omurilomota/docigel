"use server";

import { and, eq, ne } from "drizzle-orm";
import { revalidatePath, updateTag } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { categories, orderRequests, products, siteSettings } from "@/db/schema";
import {
  ADMIN_COOKIE,
  SESSION_SECONDS,
  createSession,
  requireAdmin,
  verifyPassword,
} from "@/lib/auth";
import { CATALOG_TAG, SETTINGS_TAG, SETTING_KEYS, type Settings } from "@/lib/catalog";
import { parsePriceCents, toWhatsAppNumber } from "@/lib/commerce";
import { discardImage, storeImage } from "@/lib/images";
import { slugify } from "@/lib/text";
import { PRICE_POLICY_LABELS } from "@/lib/types";

export interface FormState {
  error?: string;
  saved?: boolean;
}

function text(form: FormData, name: string): string {
  return String(form.get(name) ?? "").trim();
}

function integer(form: FormData, name: string, fallback: number): number {
  const value = Number.parseInt(text(form, name), 10);
  return Number.isFinite(value) ? value : fallback;
}

/** Atualiza na hora tudo o que o público vê. */
function publish() {
  updateTag(CATALOG_TAG);
  updateTag(SETTINGS_TAG);
  revalidatePath("/", "layout");
}

async function readPhoto(form: FormData, current: string | null): Promise<string | null> {
  const photo = form.get("photo");
  if (photo instanceof File && photo.size > 0) return storeImage(photo);
  return form.get("removePhoto") === "on" ? null : current;
}

const PHOTO_ERROR = "Não foi possível ler a foto. Envie um arquivo JPG, PNG ou WebP.";

/* ---------- Acesso ---------- */

export async function login(_previous: FormState, form: FormData): Promise<FormState> {
  if (!verifyPassword(String(form.get("password") ?? ""))) {
    // Atraso curto para dificultar tentativa em massa.
    await new Promise((resolve) => setTimeout(resolve, 600));
    return { error: "Senha incorreta." };
  }
  (await cookies()).set(ADMIN_COOKIE, createSession(), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_SECONDS,
    secure: process.env.NODE_ENV === "production",
  });
  redirect("/admin");
}

export async function logout(): Promise<void> {
  (await cookies()).delete(ADMIN_COOKIE);
  redirect("/admin/login");
}

/* ---------- Produtos ---------- */

async function freeProductSlug(base: string): Promise<string> {
  for (let attempt = 1; ; attempt++) {
    const slug = attempt === 1 ? base : `${base}-${attempt}`;
    const taken = await db.select({ id: products.id }).from(products).where(eq(products.slug, slug));
    if (taken.length === 0) return slug;
  }
}

export async function saveProduct(_previous: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();

  const name = text(form, "name");
  const unit = text(form, "saleUnit").toLowerCase();
  const pricePolicy = text(form, "pricePolicy");
  const rawPrice = text(form, "price");
  const priceCents = parsePriceCents(rawPrice);
  if (!name) return { error: "Informe o nome do produto." };
  if (!unit) return { error: "Informe a unidade de venda, como caixa ou fardo." };
  if (!(pricePolicy in PRICE_POLICY_LABELS)) return { error: "Escolha a política de preço." };
  if (rawPrice && priceCents === null) return { error: "Preço inválido. Escreva como 18,90." };
  if (pricePolicy === "public" && priceCents === null) {
    return { error: "Para mostrar o preço no site, preencha o valor." };
  }

  const id = integer(form, "id", 0);
  const [current] = id ? await db.select().from(products).where(eq(products.id, id)) : [];
  if (id && !current) return { error: "Este produto não existe mais." };

  let imageUrl: string | null;
  try {
    imageUrl = await readPhoto(form, current?.imageUrl ?? null);
  } catch {
    return { error: PHOTO_ERROR };
  }

  const weight = text(form, "weight") || null;
  const unitsPerPack = integer(form, "unitsPerPack", 0);
  const values = {
    name,
    weight,
    unit,
    unitsPerPack: unitsPerPack > 0 ? unitsPerPack : null,
    minQty: Math.max(1, integer(form, "minQty", 1)),
    packaging: text(form, "packaging") || null,
    categoryId: integer(form, "categoryId", 0) || null,
    brand: text(form, "brand") || null,
    description: text(form, "description") || null,
    reference: text(form, "reference") || null,
    ean: text(form, "ean").replace(/\D/g, "") || null,
    pricePolicy,
    priceCents,
    imageUrl,
    available: form.get("available") === "on",
    featured: form.get("featured") === "on",
    sortOrder: integer(form, "sortOrder", 0),
    updatedAt: new Date(),
  };

  if (current) {
    // O endereço da página não muda na edição, para não quebrar links já enviados.
    await db.update(products).set(values).where(eq(products.id, current.id));
    if (current.imageUrl !== imageUrl) await discardImage(current.imageUrl);
  } else {
    const slug = await freeProductSlug(slugify(`${name} ${weight ?? ""}`));
    await db.insert(products).values({ ...values, slug });
  }
  publish();
  redirect("/admin/produtos");
}

export async function toggleProduct(form: FormData): Promise<void> {
  await requireAdmin();
  const id = integer(form, "id", 0);
  const [current] = await db.select().from(products).where(eq(products.id, id));
  if (!current) return;
  const change =
    text(form, "field") === "featured"
      ? { featured: !current.featured }
      : { available: !current.available };
  await db.update(products).set({ ...change, updatedAt: new Date() }).where(eq(products.id, id));
  publish();
}

export async function deleteProduct(form: FormData): Promise<void> {
  await requireAdmin();
  const [removed] = await db
    .delete(products)
    .where(eq(products.id, integer(form, "id", 0)))
    .returning({ imageUrl: products.imageUrl });
  await discardImage(removed?.imageUrl);
  publish();
}

/* ---------- Categorias ---------- */

export async function saveCategory(_previous: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const name = text(form, "name");
  if (!name) return { error: "Informe o nome da linha." };

  const id = integer(form, "id", 0);
  const [current] = id ? await db.select().from(categories).where(eq(categories.id, id)) : [];
  if (id && !current) return { error: "Esta linha não existe mais." };

  const slug = current?.slug ?? slugify(name);
  const [conflict] = await db
    .select({ id: categories.id })
    .from(categories)
    .where(and(eq(categories.slug, slug), ne(categories.id, id)));
  if (conflict) return { error: "Já existe uma linha com esse nome." };

  let imageUrl: string | null;
  try {
    imageUrl = await readPhoto(form, current?.imageUrl ?? null);
  } catch {
    return { error: PHOTO_ERROR };
  }

  const values = {
    name,
    description: text(form, "description") || null,
    sortOrder: integer(form, "sortOrder", 0),
    imageUrl,
  };
  if (current) {
    await db.update(categories).set(values).where(eq(categories.id, current.id));
    if (current.imageUrl !== imageUrl) await discardImage(current.imageUrl);
  } else {
    await db.insert(categories).values({ ...values, slug });
  }
  publish();
  return { saved: true };
}

/** Os produtos da linha continuam no catálogo, em "Outros produtos". */
export async function deleteCategory(form: FormData): Promise<void> {
  await requireAdmin();
  const id = integer(form, "id", 0);
  const removed = await db.transaction(async (tx) => {
    await tx.update(products).set({ categoryId: null }).where(eq(products.categoryId, id));
    return tx.delete(categories).where(eq(categories.id, id)).returning({ imageUrl: categories.imageUrl });
  });
  await discardImage(removed[0]?.imageUrl);
  publish();
}

/* ---------- Configurações e pedidos ---------- */

export async function saveSettings(_previous: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const whatsapp = toWhatsAppNumber(text(form, "whatsapp"));
  if (!/^\d{12,13}$/.test(whatsapp)) {
    return { error: "WhatsApp inválido. Escreva o DDD e o número, como (18) 99820-7039." };
  }

  for (const field of Object.keys(SETTING_KEYS) as (keyof Settings)[]) {
    const value = field === "whatsapp" ? whatsapp : text(form, field);
    await db
      .insert(siteSettings)
      .values({ key: SETTING_KEYS[field], value })
      .onConflictDoUpdate({ target: siteSettings.key, set: { value, updatedAt: new Date() } });
  }
  publish();
  return { saved: true };
}

const ORDER_STATUSES = ["nova", "em atendimento", "confirmada", "cancelada"];

export async function updateOrderStatus(form: FormData): Promise<void> {
  await requireAdmin();
  const status = text(form, "status");
  if (!ORDER_STATUSES.includes(status)) return;
  await db.update(orderRequests).set({ status }).where(eq(orderRequests.id, integer(form, "id", 0)));
  revalidatePath("/admin", "layout");
}
