import type { Metadata } from "next";
import { CatalogView } from "@/components/CatalogView";
import { getCatalog, getSettings } from "@/lib/catalog";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { categoria } = await searchParams;
  const category = (await getCatalog()).categories.find(({ slug }) => slug === categoria);
  if (!category) {
    return {
      title: "Catálogo de produtos",
      description:
        "Todos os produtos Docigel com foto, peso, unidades por caixa e referência. Monte a lista e peça pelo WhatsApp.",
      alternates: { canonical: "/catalogo" },
    };
  }
  return {
    title: category.name,
    description: `${category.name} Docigel para revenda: ${category.description ?? "veja os produtos"}.`,
    alternates: { canonical: `/catalogo?categoria=${category.slug}` },
  };
}

// Os produtos já vão prontos no HTML; o navegador só cuida de busca e filtros.
export default async function CatalogPage({ searchParams }: Props) {
  await searchParams;
  const [catalog, settings] = await Promise.all([getCatalog(), getSettings()]);
  return (
    <>
      <div className="bg-surface">
        <div className="wrap py-5 sm:py-7">
          <h1 className="text-[1.75rem] font-bold sm:text-4xl">Catálogo</h1>
          <p className="mt-1.5 max-w-2xl text-muted">
            Escolha as quantidades e envie a lista. Preço, disponibilidade e prazo são confirmados pela
            equipe comercial.
          </p>
        </div>
      </div>
      <CatalogView {...catalog} whatsapp={settings.whatsapp} />
    </>
  );
}
