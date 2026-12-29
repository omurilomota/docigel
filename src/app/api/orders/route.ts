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

/* Freio simples contra envio em massa: em memória, por instância do servidor. */
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 8;
const hits = new Map<string, number[]>();

function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return (forwarded?.split(",")[0] ?? request.headers.get("x-real-ip") ?? "local").trim();
}

function rateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((time) => now - time < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) {
    for (const [other, times] of hits) {
      if (!times.some((time) => now - time < RATE_WINDOW_MS)) hits.delete(other);
    }
  }
  return false;
}

/** Aceita só chamadas do próprio site; bloqueia origem estranha quando o navegador a informa. */
function foreignOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host !== host;
  } catch {
    return true;
  }
}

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
  if (foreignOrigin(request)) {
    return Response.json({ ok: false, error: "Origem não permitida." }, { status: 403 });
  }
  if (rateLimited(clientKey(request))) {
    return Response.json(
      { ok: false, error: "Muitas solicitações em pouco tempo. Tente novamente mais tarde." },
      { status: 429 },
    );
  }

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
