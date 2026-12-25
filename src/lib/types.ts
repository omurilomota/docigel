/** public = mostra o preço; consult = sob consulta; clients = só para clientes. */
export type PricePolicy = "public" | "consult" | "clients";

export interface Category {
  slug: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  sortOrder: number;
}

export interface Product {
  slug: string;
  /** Nome sem o peso, que fica em `weight`. */
  name: string;
  weight: string | null;
  categorySlug: string | null;
  brand: string | null;
  description: string | null;
  imageUrl: string | null;
  /** O que se pede: caixa, fardo, pacote, display, cartela... */
  saleUnit: string;
  /** Quantas unidades vêm em cada caixa/fardo/pacote. */
  unitsPerPack: number | null;
  /** Detalhe extra da embalagem, quando existir. */
  packaging: string | null;
  minQty: number;
  reference: string | null;
  ean: string | null;
  pricePolicy: PricePolicy;
  /** Só é preenchido na área pública quando a política é `public`. */
  priceCents: number | null;
  available: boolean;
  featured: boolean;
  sortOrder: number;
}

export interface Catalog {
  categories: Category[];
  products: Product[];
}

export const PRICE_POLICY_LABELS: Record<PricePolicy, string> = {
  public: "Preço público",
  consult: "Preço sob consulta",
  clients: "Preço para clientes",
};
