import { asc, count, eq } from "drizzle-orm";
import { ProductImage } from "@/components/Photo";
import { db } from "@/db";
import { categories, products } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { formatVolumes } from "@/lib/commerce";
import { deleteCategory, saveCategory } from "../../actions";
import { ActionForm, ConfirmButton } from "../../forms";

type Category = typeof categories.$inferSelect;

function CategoryForm({ category }: { category?: Category }) {
  const id = category?.id ?? "nova";
  return (
    <ActionForm action={saveCategory} submitLabel={category ? "Salvar linha" : "Criar linha"} className="mt-4 max-w-xl">
      {category && <input type="hidden" name="id" value={category.id} />}
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_7rem]">
        <div>
          <label htmlFor={`nome-${id}`} className="label">
            Nome
          </label>
          <input id={`nome-${id}`} name="name" required defaultValue={category?.name} className="field" />
        </div>
        <div>
          <label htmlFor={`ordem-${id}`} className="label">
            Ordem
          </label>
          <input id={`ordem-${id}`} name="sortOrder" type="number" defaultValue={category?.sortOrder ?? 100} className="field" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`descricao-${id}`} className="label">
            Descrição <span className="font-normal text-muted">(aparece na página inicial)</span>
          </label>
          <input id={`descricao-${id}`} name="description" defaultValue={category?.description ?? ""} className="field" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`foto-${id}`} className="label">
            {category?.imageUrl ? "Trocar foto" : "Foto"}
          </label>
          <input id={`foto-${id}`} name="photo" type="file" accept="image/jpeg,image/png,image/webp" className="max-w-full text-sm" />
        </div>
      </div>
    </ActionForm>
  );
}

export default async function AdminCategoriesPage() {
  await requireAdmin();
  const rows = await db
    .select({ category: categories, total: count(products.id) })
    .from(categories)
    .leftJoin(products, eq(products.categoryId, categories.id))
    .groupBy(categories.id)
    .orderBy(asc(categories.sortOrder), asc(categories.name));

  return (
    <>
      <h1 className="text-3xl font-bold">Linhas de produtos</h1>
      <ul className="mt-6 divide-y divide-line border-y border-line">
        {rows.map(({ category, total }) => (
          <li key={category.id} className="grid grid-cols-[5rem_minmax(0,1fr)] items-start gap-x-4 py-4">
            <span className="relative block h-16 rounded bg-surface p-1">
              <ProductImage src={category.imageUrl} alt="" />
            </span>
            <div>
              <p className="font-semibold">{category.name}</p>
              <p className="text-sm text-muted">{formatVolumes(total, "produto")}</p>
              <details className="mt-1">
                <summary className="min-h-9 text-sm font-medium text-navy">Editar</summary>
                <CategoryForm category={category} />
                <form action={deleteCategory} className="mt-4">
                  <input type="hidden" name="id" value={category.id} />
                  <ConfirmButton
                    message={`Excluir a linha ${category.name}? Os produtos continuam no catálogo, em "Outros produtos".`}
                  >
                    Excluir linha
                  </ConfirmButton>
                </form>
              </details>
            </div>
          </li>
        ))}
      </ul>
      <h2 className="mt-10 text-xl font-bold">Nova linha</h2>
      <CategoryForm />
    </>
  );
}
