import { asc, eq } from "drizzle-orm";
import Link from "next/link";
import { ProductImage } from "@/components/Photo";
import { db } from "@/db";
import { categories, products } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { rowToProduct } from "@/lib/catalog";
import { formatBRL, matchesSearch, packLabel, productTitle } from "@/lib/commerce";
import { findIssues } from "@/lib/issues";
import { PRICE_POLICY_LABELS } from "@/lib/types";
import { deleteProduct, toggleProduct } from "../../actions";
import { ConfirmButton } from "../../forms";

type Props = { searchParams: Promise<{ q?: string; conferir?: string }> };

export default async function AdminProductsPage({ searchParams }: Props) {
  await requireAdmin();
  const { q = "", conferir } = await searchParams;

  const rows = await db
    .select({ product: products, category: categories })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .orderBy(asc(categories.sortOrder), asc(products.sortOrder), asc(products.name));
  const all = rows.map(({ product, category }) => ({
    id: product.id,
    categoryName: category?.name ?? "Sem linha",
    ...rowToProduct(product, category?.slug ?? null),
  }));
  const issues = findIssues(all);
  const visible = all.filter(
    (product) => matchesSearch(product, q, product.categoryName) && (!conferir || issues.has(product.slug)),
  );
  const smallButton = "min-h-9 text-sm font-medium text-navy underline underline-offset-4";

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">Produtos</h1>
        <Link href="/admin/produtos/novo" className="btn btn-navy">
          Novo produto
        </Link>
      </div>

      <form className="mt-5 flex max-w-xl gap-2">
        <input
          type="search"
          name="q"
          defaultValue={q}
          aria-label="Buscar produto"
          placeholder="Nome, linha ou referência"
          className="field"
        />
        {conferir && <input type="hidden" name="conferir" value="1" />}
        <button type="submit" className="btn btn-line">
          Buscar
        </button>
      </form>

      {issues.size > 0 && (
        <p className="mt-4">
          {conferir ? (
            <>
              Mostrando só cadastros a conferir.{" "}
              <Link href="/admin/produtos" className="link">
                Ver todos
              </Link>
            </>
          ) : (
            <Link href="/admin/produtos?conferir=1" className="link">
              {issues.size} {issues.size === 1 ? "cadastro" : "cadastros"} a conferir
            </Link>
          )}
        </p>
      )}

      <p className="mt-6 text-muted">
        {visible.length} de {all.length} produtos
      </p>
      <ul className="mt-2 divide-y divide-line border-y border-line">
        {visible.map((product) => (
          <li
            key={product.id}
            className="grid grid-cols-[4rem_minmax(0,1fr)] items-center gap-x-4 gap-y-2 py-3 lg:grid-cols-[4rem_minmax(0,1.6fr)_minmax(0,1fr)_auto]"
          >
            <span className="relative block h-14 rounded bg-surface p-1">
              <ProductImage src={product.imageUrl} alt="" />
            </span>
            <div>
              <p className="font-semibold">
                {productTitle(product)}
                {!product.available && <span className="ml-2 text-sm font-medium text-danger">Fora do pedido</span>}
                {product.featured && <span className="ml-2 text-sm font-medium text-muted">Destaque</span>}
              </p>
              <p className="text-sm text-muted">
                {packLabel(product)}
                {product.reference && <>, ref. {product.reference}</>}
              </p>
              {issues.has(product.slug) && (
                <p className="text-sm font-medium text-[#8a4b00]">
                  Conferir: {issues.get(product.slug)?.join("; ")}
                </p>
              )}
            </div>
            <p className="max-lg:col-start-2 text-sm">
              {product.categoryName}
              <br />
              <span className="text-muted">
                {PRICE_POLICY_LABELS[product.pricePolicy]}
                {product.priceCents != null && <>, {formatBRL(product.priceCents)}</>}
              </span>
            </p>
            <div className="flex flex-wrap items-center gap-x-4 max-lg:col-start-2">
              <Link
                href={`/admin/produtos/${product.id}`}
                prefetch={false}
                className={`flex items-center ${smallButton}`}
              >
                Editar
              </Link>
              <form action={toggleProduct}>
                <input type="hidden" name="id" value={product.id} />
                <input type="hidden" name="field" value="available" />
                <button type="submit" className={smallButton}>
                  {product.available ? "Desativar" : "Ativar"}
                </button>
              </form>
              <form action={toggleProduct}>
                <input type="hidden" name="id" value={product.id} />
                <input type="hidden" name="field" value="featured" />
                <button type="submit" className={smallButton}>
                  {product.featured ? "Tirar destaque" : "Destacar"}
                </button>
              </form>
              <form action={deleteProduct}>
                <input type="hidden" name="id" value={product.id} />
                <ConfirmButton message={`Excluir ${productTitle(product)} do catálogo?`}>Excluir</ConfirmButton>
              </form>
            </div>
          </li>
        ))}
      </ul>
      {visible.length === 0 && <p className="mt-6">Nenhum produto com esse filtro.</p>}
    </>
  );
}
