import { formatBRL, packLabel, productTitle } from "@/lib/commerce";
import { PRICE_POLICY_LABELS, type Product } from "@/lib/types";
import { AddToList } from "./AddToList";
import { IntentLink } from "./IntentLink";
import { ProductImage } from "./Photo";

type Priced = Pick<Product, "pricePolicy" | "priceCents" | "saleUnit">;

export function PriceLine({ product, large = false }: { product: Priced; large?: boolean }) {
  if (product.pricePolicy !== "public" || product.priceCents == null) {
    const policy = product.pricePolicy === "clients" ? "clients" : "consult";
    return <p className={large ? "text-muted" : "text-[13px] text-muted"}>{PRICE_POLICY_LABELS[policy]}</p>;
  }
  return (
    <p className={`font-bold text-ink ${large ? "text-2xl" : "text-base"}`}>
      {formatBRL(product.priceCents)}{" "}
      <span className="text-[13px] font-normal text-muted">por {product.saleUnit}</span>
    </p>
  );
}

export function ProductCard({ product, eager = false }: { product: Product; eager?: boolean }) {
  return (
    <article className="flex flex-col rounded-lg border border-line bg-white">
      <IntentLink href={`/catalogo/${product.slug}`} className="group flex grow flex-col rounded-t-lg">
        <div className="relative aspect-[4/3] rounded-t-[7px] bg-surface p-3">
          <ProductImage src={product.imageUrl} alt={productTitle(product)} eager={eager} />
        </div>
        <div className="px-3 pt-3">
          <h3 className="text-[15px] leading-snug font-semibold text-ink group-hover:underline sm:text-base sm:leading-snug">
            {product.name} <span className="whitespace-nowrap">{product.weight}</span>
          </h3>
          <p className="mt-1 mb-0.5 text-[13px] leading-snug text-muted">
            {packLabel(product)}
            {product.minQty > 1 && <>, mínimo {product.minQty}</>}
          </p>
          <PriceLine product={product} />
        </div>
      </IntentLink>
      <div className="p-3">
        <AddToList product={product} />
      </div>
    </article>
  );
}

export function ProductGrid({ products, eagerCount = 0 }: { products: Product[]; eagerCount?: number }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
      {products.map((product, index) => (
        <li key={product.slug} className="grid">
          <ProductCard product={product} eager={index < eagerCount} />
        </li>
      ))}
    </ul>
  );
}
