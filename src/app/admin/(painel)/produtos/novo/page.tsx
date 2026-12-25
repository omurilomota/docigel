import { requireAdmin } from "@/lib/auth";
import { ProductForm } from "../ProductForm";

export default async function NewProductPage() {
  await requireAdmin();
  return (
    <>
      <h1 className="text-3xl font-bold">Novo produto</h1>
      <ProductForm />
    </>
  );
}
