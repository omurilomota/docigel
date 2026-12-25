import { db } from "@/db";
import { orderRequests } from "@/db/schema";
import { getCatalog } from "@/lib/catalog";
import {
  buildOrderMessage,
  orderTotals,
  packLabel,
  productTitle,
  refreshItems,
  validateBuyer,
} from "@/lib/commerce";

const MAX_ITEMS = 300;

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function readLines(value: unknown): { slug: string; qty: number }[] {
  if (!Array.isArray(value)) return [];
  return value
    .slice(0, MAX_ITEMS)
    .filter((line) => typeof line?.slug === "string" && Number.isInteger(line?.qty) && line.qty > 0);
}

/**
 * Guarda uma cópia da solicitação para o painel. O navegador manda só produto e
 * quantidade: nome, preço e texto são montados aqui, a partir do catálogo.
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body !== "object") {
    return Response.json({ ok: false, error: "Conteúdo inválido." }, { status: 400 });
  }

  const raw = (body.buyer ?? {}) as Record<string, unknown>;
  const buyer = {
    name: text(raw.name, 120),
    business: text(raw.business, 120),
    city: text(raw.city, 120),
    contact: text(raw.contact, 120),
  };
  const errors = validateBuyer(buyer);
  const { products } = await getCatalog();
  const { items } = refreshItems(readLines(body.items), products);
  if (Object.keys(errors).length > 0 || items.length === 0) {
    return Response.json({ ok: false, error: "Pedido incompleto.", errors }, { status: 422 });
  }

  const notes = text(body.notes, 800);
  const totals = orderTotals(items);
  try {
    await db.insert(orderRequests).values({
      buyerName: buyer.name,
      businessName: buyer.business,
      city: buyer.city,
      contact: buyer.contact,
      notes: notes || null,
      items: items.map((item) => ({
        slug: item.slug,
        name: productTitle(item),
        packaging: packLabel(item),
        unit: item.saleUnit,
        reference: item.reference,
        qty: item.qty,
      })),
      totalCents: totals.hasPriced ? totals.pricedCents : null,
      message: buildOrderMessage({ items, buyer, notes }),
    });
  } catch (error) {
    console.error("[pedidos] não foi possível registrar:", error);
    return Response.json({ ok: false, error: "Registro indisponível." }, { status: 503 });
  }
  return Response.json({ ok: true }, { status: 201 });
}
