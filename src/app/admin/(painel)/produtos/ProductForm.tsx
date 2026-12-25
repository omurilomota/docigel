import { asc } from "drizzle-orm";
import Link from "next/link";
import { ProductImage } from "@/components/Photo";
import { db } from "@/db";
import { categories, products } from "@/db/schema";
import { saveProduct } from "../../actions";
import { ActionForm } from "../../forms";

interface FieldProps {
  name: string;
  label: string;
  hint?: string;
  defaultValue?: string | number | null;
  type?: "text" | "number";
  required?: boolean;
  list?: string;
  className?: string;
}

function Field({ name, label, hint, defaultValue, className = "", type = "text", ...input }: FieldProps) {
  return (
    <div className={className}>
      <label htmlFor={name} className="label">
        {label}
        {hint && <span className="font-normal text-muted"> ({hint})</span>}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        defaultValue={defaultValue ?? ""}
        min={type === "number" ? 0 : undefined}
        className="field"
        {...input}
      />
    </div>
  );
}

function Check({ name, label, defaultChecked }: { name: string; label: string; defaultChecked: boolean }) {
  return (
    <label className="flex min-h-11 items-center gap-3">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="size-5 accent-navy" />
      {label}
    </label>
  );
}

export async function ProductForm({ product }: { product?: typeof products.$inferSelect }) {
  const lines = await db
    .select({ id: categories.id, name: categories.name })
    .from(categories)
    .orderBy(asc(categories.sortOrder), asc(categories.name));
  const price = product?.priceCents != null ? (product.priceCents / 100).toFixed(2).replace(".", ",") : "";

  return (
    <ActionForm action={saveProduct} submitLabel="Salvar produto" className="mt-6 max-w-3xl">
      {product && <input type="hidden" name="id" value={product.id} />}

      <div className="grid grid-cols-2 gap-x-5 gap-y-5 sm:grid-cols-6">
        <Field name="name" label="Nome" required defaultValue={product?.name} className="col-span-2 sm:col-span-4" />
        <Field name="weight" label="Peso" hint="ex.: 200 g" defaultValue={product?.weight} className="sm:col-span-2" />

        <Field name="saleUnit" label="Vendido por" required list="unidades" defaultValue={product?.unit ?? "caixa"} className="sm:col-span-2" />
        <datalist id="unidades">
          {["caixa", "fardo", "pacote", "display", "cartela", "unidade"].map((unit) => (
            <option key={unit} value={unit} />
          ))}
        </datalist>
        <Field name="unitsPerPack" label="Unidades em cada" type="number" defaultValue={product?.unitsPerPack} className="sm:col-span-2" />
        <Field name="minQty" label="Pedido mínimo" type="number" defaultValue={product?.minQty ?? 1} className="sm:col-span-2" />

        <div className="col-span-2 sm:col-span-3">
          <label htmlFor="categoryId" className="label">
            Linha
          </label>
          <select id="categoryId" name="categoryId" defaultValue={product?.categoryId ?? ""} className="field">
            <option value="">Sem linha</option>
            {lines.map((line) => (
              <option key={line.id} value={line.id}>
                {line.name}
              </option>
            ))}
          </select>
        </div>
        <Field name="brand" label="Marca" defaultValue={product ? product.brand : "Docigel"} className="col-span-2 sm:col-span-3" />

        <Field name="reference" label="Referência" defaultValue={product?.reference} className="sm:col-span-2" />
        <Field name="ean" label="Código de barras" defaultValue={product?.ean} className="sm:col-span-2" />
        <Field name="sortOrder" label="Ordem na linha" type="number" defaultValue={product?.sortOrder ?? 0} className="col-span-2" />

        <div className="col-span-2 sm:col-span-3">
          <label htmlFor="pricePolicy" className="label">
            Preço no site
          </label>
          <select id="pricePolicy" name="pricePolicy" defaultValue={product?.pricePolicy ?? "consult"} className="field">
            <option value="consult">Sob consulta</option>
            <option value="public">Mostrar para todos</option>
            <option value="clients">Só para clientes, sem mostrar o valor</option>
          </select>
        </div>
        <Field name="price" label="Valor em R$" hint="por caixa, fardo..." defaultValue={price} className="col-span-2 sm:col-span-3" />

        <Field name="packaging" label="Detalhe da embalagem" hint="opcional" defaultValue={product?.packaging} className="col-span-2 sm:col-span-6" />
        <div className="col-span-2 sm:col-span-6">
          <label htmlFor="description" className="label">
            Descrição <span className="font-normal text-muted">(opcional)</span>
          </label>
          <textarea id="description" name="description" rows={3} defaultValue={product?.description ?? ""} className="field" />
        </div>

        <div className="col-span-2 flex flex-wrap items-center gap-5 sm:col-span-6">
          <span className="relative block h-28 w-36 rounded bg-surface p-2">
            <ProductImage src={product?.imageUrl ?? null} alt="Foto atual" eager />
          </span>
          <div>
            <label htmlFor="photo" className="label">
              {product?.imageUrl ? "Trocar foto" : "Foto"}
            </label>
            <input id="photo" name="photo" type="file" accept="image/jpeg,image/png,image/webp" className="max-w-full text-sm" />
            {product?.imageUrl && <Check name="removePhoto" label="Remover a foto atual" defaultChecked={false} />}
          </div>
        </div>

        <div className="col-span-2 flex flex-wrap gap-x-8 sm:col-span-6">
          <Check name="available" label="Disponível para pedido" defaultChecked={product?.available ?? true} />
          <Check name="featured" label="Destaque na página inicial" defaultChecked={product?.featured ?? false} />
        </div>
      </div>

      <p className="mt-2">
        <Link href="/admin/produtos" className="link">
          Voltar sem salvar
        </Link>
      </p>
    </ActionForm>
  );
}
