import type { Metadata } from "next";
import Form from "next/form";
import Image from "next/image";
import Link from "next/link";
import { ClientLogos } from "@/components/ClientLogos";
import { Icon } from "@/components/Icon";
import { IntentLink } from "@/components/IntentLink";
import { Photo } from "@/components/Photo";
import { ProductCard } from "@/components/ProductCard";
import { company, regions } from "@/data/empresa";
import { getCatalog, getSettings } from "@/lib/catalog";
import { toWhatsAppNumber } from "@/lib/commerce";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export const revalidate = 300;

export default async function HomePage() {
  const [{ categories, products }, settings] = await Promise.all([getCatalog(), getSettings()]);
  const featured = products.filter((product) => product.featured && product.available).slice(0, 4);

  const business = {
    "@context": "https://schema.org",
    "@type": "WholesaleStore",
    name: company.name,
    description: "Distribuidora de doces tradicionais brasileiros para o varejo.",
    slogan: company.tagline,
    foundingDate: "1980",
    email: settings.email,
    telephone: `+${toWhatsAppNumber(settings.whatsapp)}`,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Rua Número 2, 559, Distrito Industrial III",
      addressLocality: "Junqueirópolis",
      addressRegion: "SP",
      postalCode: "17897-250",
      addressCountry: "BR",
    },
    areaServed: regions.map((region) => `${region}, SP`),
    sameAs: [company.site, settings.instagramUrl, settings.facebookUrl],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(business).replace(/</g, "\\u003c") }}
      />

      <section className="bg-brand">
        <div className="wrap grid items-center gap-x-8 gap-y-6 pt-8 pb-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] md:py-10 lg:py-12">
          <div>
            <h1 className="text-[2rem] font-extrabold sm:text-[2.5rem] lg:text-[3.25rem] lg:leading-[1.05]">
              Doces tradicionais para abastecer a sua loja
            </h1>
            <p className="mt-4 max-w-md text-[17px] text-navy lg:text-lg">
              São {products.length} produtos com peso, embalagem e referência. Monte a lista e envie o
              pedido pelo WhatsApp.
            </p>
            <Form action="/catalogo" role="search" className="mt-6 flex max-w-lg gap-2">
              <label htmlFor="busca-inicio" className="sr-only">
                Buscar no catálogo
              </label>
              <input
                id="busca-inicio"
                name="q"
                type="search"
                enterKeyHint="search"
                autoComplete="off"
                placeholder="Paçoca, rapadura, suspiro..."
                className="field min-h-12 border-navy"
              />
              <button type="submit" className="btn btn-navy min-h-12 px-4 sm:px-6">
                <Icon name="search" className="size-5 sm:hidden" />
                <span className="max-sm:sr-only">Buscar</span>
              </button>
            </Form>
            <p className="mt-4">
              <Link
                href="/catalogo"
                prefetch
                className="font-semibold text-navy underline decoration-2 underline-offset-4"
              >
                Ver o catálogo completo
              </Link>
            </p>
          </div>
          <Photo
            name="embalagens"
            alt="Embalagens Docigel: rapadura, paçoca, pé de moleque, doce de mocotó e maria mole"
            sizes="(min-width: 1240px) 640px, (min-width: 768px) 52vw, 70vw"
            priority
            className="h-auto w-full"
          />
        </div>
      </section>

      <section className="wrap py-10 sm:py-14" aria-labelledby="linhas">
        <h2 id="linhas" className="text-2xl font-bold sm:text-3xl">
          Linhas de produtos
        </h2>
        <ul className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
          {categories.map((category) => (
            <li key={category.slug} className="grid min-w-0 max-lg:last:odd:col-span-2">
              <IntentLink
                href={`/catalogo?categoria=${category.slug}`}
                className="group flex min-w-0 flex-col rounded-lg bg-surface p-3 transition-colors hover:bg-brand sm:p-5"
              >
                {category.imageUrl && (
                  <Image
                    src={category.imageUrl}
                    alt=""
                    width={480}
                    height={300}
                    unoptimized
                    className="h-28 w-full object-contain sm:h-44 lg:h-48"
                  />
                )}
                <h3 className="mt-3 text-base font-bold sm:mt-4 sm:text-xl">{category.name}</h3>
                {category.description && (
                  <p className="mt-1 text-[13px] leading-snug text-muted group-hover:text-navy sm:text-[15px]">
                    {category.description}
                  </p>
                )}
              </IntentLink>
            </li>
          ))}
        </ul>
      </section>

      {featured.length > 0 && (
        <section className="border-t border-line" aria-labelledby="destaques">
          <div className="wrap py-10 sm:py-14">
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              <h2 id="destaques" className="text-2xl font-bold sm:text-3xl">
                Destaques do catálogo
              </h2>
              <Link href="/catalogo" className="link">
                Todos os produtos
              </Link>
            </div>
            <ul className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {featured.map((product) => (
                <li key={product.slug} className="grid">
                  <ProductCard product={product} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="border-t border-line" aria-labelledby="onde">
        <div className="wrap grid gap-8 py-10 sm:py-14 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-12">
          <Photo
            name="gondola"
            alt="Ilha de supermercado abastecida com paçocas, suspiros e marias moles Docigel"
            sizes="(min-width: 1240px) 480px, (min-width: 768px) 40vw, 70vw"
            className="aspect-[4/3] w-full rounded-lg object-cover object-[50%_35%] md:aspect-[4/5]"
          />
          <div>
            <h2 id="onde" className="text-2xl font-bold sm:text-3xl">
              Nas gôndolas do interior paulista
            </h2>
            <p className="mt-4 max-w-xl text-[17px]">
              A Docigel sai de Junqueirópolis para atender as regiões de{" "}
              {regions.slice(0, -1).join(", ")} e {regions.at(-1)}. Estas são algumas das redes que
              vendem os nossos doces:
            </p>
            <ClientLogos limit={12} className="mt-6" />
            <p className="mt-6">
              <Link href="/sobre" className="link">
                Conheça a empresa
              </Link>
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
