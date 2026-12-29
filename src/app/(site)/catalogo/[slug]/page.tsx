import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToList } from "@/components/AddToList";
import { Icon } from "@/components/Icon";
import { ProductImage } from "@/components/Photo";
import { PriceLine, ProductGrid } from "@/components/ProductCard";
import { getCatalog } from "@/lib/catalog";
import { formatVolumes, isValidEan13, packLabel, productTitle } from "@/lib/commerce";

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const { products } = await getCatalog();
  return products.map(({ slug }) => ({ slug }));
}

async function findProduct(params: Props["params"]) {
  const { slug } = await params;
  const catalog = await getCatalog();
  const product = catalog.products.find((item) => item.slug === slug);
  if (!product) notFound();
  return { ...catalog, product };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { product } = await findProduct(params);
  const title = productTitle(product);
  return {
    title,
    description: `${title} para revenda. ${packLabel(product)}. Peça pelo WhatsApp da Docigel.`,
    alternates: { canonical: `/catalogo/${product.slug}` },
    openGraph: product.imageUrl ? { title, images: [product.imageUrl] } : undefined,
    twitter: product.imageUrl ? { card: "summary_large_image", title, images: [product.imageUrl] } : undefined,
  };
}

export default async function ProductPage({ params }: Props) {
  const { product, products, categories } = await findProduct(params);
  const title = productTitle(product);
  const category = categories.find(({ slug }) => slug === product.categorySlug);

  // Primeiro os outros tamanhos do mesmo produto, depois o resto da linha.
  const related = products
    .filter((item) => item.slug !== product.slug && item.categorySlug === product.categorySlug)
    .sort((a, b) => Number(b.name === product.name) - Number(a.name === product.name))
    .slice(0, 4);

  const facts = [
    ["Embalagem", packLabel(product)],
    ["Conteúdo", product.packaging],
    ["Peso da unidade", product.weight],
    ["Pedido mínimo", product.minQty > 1 ? formatVolumes(product.minQty, product.saleUnit) : null],
    ["Marca", product.brand],
    ["Referência", product.reference],
    ["Código de barras", product.ean && isValidEan13(product.ean) ? product.ean : null],
  ].filter((fact): fact is [string, string] => Boolean(fact[1]));

  return (
    <div className="wrap pt-4 pb-14 sm:pt-6">
      <nav aria-label="Você está em" className="text-sm text-muted">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link href="/catalogo" className="underline-offset-4 hover:underline">
              Catálogo
            </Link>
          </li>
          {category && (
            <li className="flex items-center gap-1.5">
              <Icon name="chevron" className="size-3.5" />
              <Link
                href={`/catalogo?categoria=${category.slug}`}
                className="underline-offset-4 hover:underline"
              >
                {category.name}
              </Link>
            </li>
          )}
        </ol>
      </nav>

      <div className="mt-4 grid gap-6 md:grid-cols-2 md:gap-10 lg:gap-14">
        <div className="relative aspect-[4/3] self-start rounded-lg bg-surface p-6 sm:p-10">
          <ProductImage src={product.imageUrl} alt={title} eager />
        </div>

        <div>
          <h1 className="text-[1.75rem] font-bold sm:text-4xl">{title}</h1>
          <p className="mt-2 text-lg text-muted">{packLabel(product)}</p>
          {product.description && <p className="mt-4">{product.description}</p>}

          <div className="mt-5">
            <PriceLine product={product} large />
          </div>
          <div className="mt-4 max-w-xs">
            <AddToList product={product}>Adicionar ao pedido</AddToList>
          </div>
          {product.available && (
            <p className="mt-2 text-sm text-muted">Quantidade em {formatVolumes(2, product.saleUnit).slice(2)}.</p>
          )}

          <dl className="mt-8 divide-y divide-line border-y border-line">
            {facts.map(([label, value]) => (
              <div key={label} className="grid grid-cols-[9.5rem_minmax(0,1fr)] gap-4 py-2.5">
                <dt className="text-muted">{label}</dt>
                <dd className="font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-14" aria-labelledby="relacionados">
          <h2 id="relacionados" className="mb-4 text-xl font-bold sm:text-2xl">
            Da mesma linha
          </h2>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  );
}
