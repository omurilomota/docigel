import { capitalize, normalizeText } from "./text";
import type { Product } from "./types";

/* ---------- Produto ---------- */

export function productTitle(product: Pick<Product, "name" | "weight">): string {
  return product.weight ? `${product.name} ${product.weight}` : product.name;
}

/** "Caixa com 28 unidades" */
export function packLabel(product: Pick<Product, "saleUnit" | "unitsPerPack">): string {
  const unit = capitalize(product.saleUnit);
  return product.unitsPerPack ? `${unit} com ${product.unitsPerPack} unidades` : unit;
}

/** "1 caixa", "3 caixas" */
export function formatVolumes(qty: number, unit: string): string {
  const plural = qty !== 1 && /[aeiouy]$/i.test(unit) ? `${unit}s` : unit;
  return `${qty} ${plural}`;
}

export function isValidEan13(code: string): boolean {
  if (!/^\d{13}$/.test(code)) return false;
  const digits = [...code].map(Number);
  const sum = digits.slice(0, 12).reduce((acc, digit, i) => acc + digit * (i % 2 ? 3 : 1), 0);
  return (10 - (sum % 10)) % 10 === digits[12];
}

/** Remove da versão pública o preço que não é público. */
export function toPublicProduct(product: Product): Product {
  return product.pricePolicy === "public" ? product : { ...product, priceCents: null };
}

/* ---------- Preço ---------- */

export function formatBRL(cents: number): string {
  return (cents / 100)
    .toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
    .replace(/\u00a0/g, " ");
}

/** Aceita "18,90", "18.90", "1.234,56" e "R$ 18". Devolve centavos ou null. */
export function parsePriceCents(raw: string): number | null {
  const cleaned = raw.replace(/[^\d.,]/g, "");
  if (!cleaned) return null;
  const separator = Math.max(cleaned.lastIndexOf(","), cleaned.lastIndexOf("."));
  const decimals = separator === -1 ? "" : cleaned.slice(separator + 1);
  const hasCents = separator !== -1 && decimals.length <= 2;
  const integer = (hasCents ? cleaned.slice(0, separator) : cleaned).replace(/[.,]/g, "");
  const value = Number(`${integer || "0"}.${hasCents ? decimals || "0" : "0"}`);
  return Number.isFinite(value) ? Math.round(value * 100) : null;
}

/* ---------- Lista de pedido ---------- */

export type ListedProduct = Pick<
  Product,
  | "slug"
  | "name"
  | "weight"
  | "imageUrl"
  | "saleUnit"
  | "unitsPerPack"
  | "minQty"
  | "reference"
  | "pricePolicy"
  | "priceCents"
>;

export interface OrderItem extends ListedProduct {
  qty: number;
}

export const MAX_QTY = 9999;

function toListed(product: ListedProduct): ListedProduct {
  const { slug, name, weight, imageUrl, saleUnit, unitsPerPack, minQty, reference, pricePolicy, priceCents } = product;
  return { slug, name, weight, imageUrl, saleUnit, unitsPerPack, minQty, reference, pricePolicy, priceCents };
}

/** Define a quantidade de um produto. Zero tira da lista; abaixo do mínimo sobe para o mínimo. */
export function setItemQty(items: OrderItem[], product: ListedProduct, qty: number): OrderItem[] {
  if (!Number.isFinite(qty) || qty <= 0) return items.filter((item) => item.slug !== product.slug);
  const next = Math.min(MAX_QTY, Math.max(product.minQty, Math.round(qty)));
  return items.some((item) => item.slug === product.slug)
    ? items.map((item) => (item.slug === product.slug ? { ...item, qty: next } : item))
    : [...items, { ...toListed(product), qty: next }];
}

/** Lê a lista salva no navegador descartando o que não estiver íntegro. */
export function parseItems(raw: unknown): OrderItem[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (item): item is OrderItem =>
      typeof item?.slug === "string" &&
      typeof item?.name === "string" &&
      typeof item?.saleUnit === "string" &&
      Number.isInteger(item?.qty) &&
      item.qty > 0,
  );
}

/** Atualiza preço, embalagem e disponibilidade da lista com o catálogo atual. */
export function refreshItems(
  items: Pick<OrderItem, "slug" | "qty">[],
  catalog: Product[],
): { items: OrderItem[]; missing: string[] } {
  const bySlug = new Map(catalog.map((product) => [product.slug, product]));
  const result: { items: OrderItem[]; missing: string[] } = { items: [], missing: [] };
  for (const { slug, qty } of items) {
    const product = bySlug.get(slug);
    if (product?.available) result.items = setItemQty(result.items, product, qty);
    else result.missing.push(slug);
  }
  return result;
}

export interface OrderTotals {
  items: number;
  /** Soma de caixas, fardos e pacotes. */
  volumes: number;
  pricedCents: number;
  hasPriced: boolean;
  hasUnpriced: boolean;
}

export function orderTotals(items: OrderItem[]): OrderTotals {
  const priced = items.filter((item) => item.pricePolicy === "public" && item.priceCents != null);
  return {
    items: items.length,
    volumes: items.reduce((sum, item) => sum + item.qty, 0),
    pricedCents: priced.reduce((sum, item) => sum + (item.priceCents ?? 0) * item.qty, 0),
    hasPriced: priced.length > 0,
    hasUnpriced: priced.length < items.length,
  };
}

/* ---------- Comprador ---------- */

export interface Buyer {
  name: string;
  business: string;
  city: string;
  contact: string;
}

export type BuyerErrors = Partial<Record<keyof Buyer, string>>;

export function validateBuyer(buyer: Buyer): BuyerErrors {
  const errors: BuyerErrors = {};
  if (buyer.name.trim().length < 2) errors.name = "Informe o seu nome.";
  if (buyer.business.trim().length < 2) errors.business = "Informe o nome do estabelecimento.";
  if (buyer.city.trim().length < 2) errors.city = "Informe a cidade.";
  if (buyer.contact.replace(/\D/g, "").length < 10) errors.contact = "Informe um telefone com DDD.";
  return errors;
}

/* ---------- WhatsApp ---------- */

/** Só dígitos, com o 55 na frente quando a pessoa digitou apenas DDD e número. */
export function toWhatsAppNumber(value: string): string {
  const digits = value.replace(/\D/g, "").replace(/^0+/, "");
  return digits.length === 10 || digits.length === 11 ? `55${digits}` : digits;
}

/** "5518998207039" vira "(18) 99820-7039". */
export function formatPhone(value: string): string {
  const local = toWhatsAppNumber(value).replace(/^55(?=\d{10,11}$)/, "");
  const match = local.match(/^(\d{2})(\d{4,5})(\d{4})$/);
  return match ? `(${match[1]}) ${match[2]}-${match[3]}` : value;
}

export function buildWhatsAppUrl(phone: string, message?: string): string {
  const base = `https://wa.me/${toWhatsAppNumber(phone)}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function buildOrderMessage(input: {
  items: OrderItem[];
  buyer: Buyer;
  notes: string;
}): string {
  const { items, buyer } = input;
  const totals = orderTotals(items);

  const lines = ["*Solicitação de pedido Docigel*", ""];
  items.forEach((item, index) => {
    const details = [
      packLabel(item),
      item.reference ? `ref. ${item.reference}` : null,
      item.pricePolicy === "public" && item.priceCents != null
        ? formatBRL(item.priceCents * item.qty)
        : null,
    ].filter(Boolean);
    lines.push(`${index + 1}. *${formatVolumes(item.qty, item.saleUnit)}* de ${productTitle(item)}`);
    lines.push(`   ${details.join(", ")}`);
  });

  lines.push("", `Total: ${formatVolumes(totals.items, "produto")}, ${formatVolumes(totals.volumes, "volume")}`);
  if (totals.hasPriced) {
    const label = totals.hasUnpriced ? "Subtotal dos itens com preço" : "Total";
    lines.push(`${label}: ${formatBRL(totals.pricedCents)}`);
  }

  lines.push(
    "",
    "*Comprador*",
    `Nome: ${buyer.name.trim()}`,
    `Estabelecimento: ${buyer.business.trim()}`,
    `Cidade: ${buyer.city.trim()}`,
    `Contato: ${buyer.contact.trim()}`,
  );

  const notes = input.notes.trim();
  if (notes) lines.push("", "*Observações*", notes);

  lines.push("", "Aguardo a confirmação de preço, disponibilidade e prazo de entrega.");
  return lines.join("\n");
}

/* ---------- Busca ---------- */

/** Ignora acento, maiúscula e plural: "pacocas 200g" acha "Paçoca Caseira 200 g". */
export function matchesSearch(product: Product, query: string, categoryName = ""): boolean {
  const tokens = normalizeText(query).split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return true;
  const haystack = normalizeText(
    [
      productTitle(product),
      categoryName,
      product.brand,
      product.description,
      product.saleUnit,
      product.reference && `ref ${product.reference}`,
      product.ean,
    ]
      .filter(Boolean)
      .join(" "),
  );
  return tokens.every((token) =>
    haystack.includes(token.length > 3 ? token.replace(/s$/, "") : token),
  );
}
