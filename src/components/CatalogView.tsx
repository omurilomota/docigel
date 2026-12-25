"use client";

import { useSearchParams } from "next/navigation";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { buildWhatsAppUrl, matchesSearch } from "@/lib/commerce";
import { PRICE_POLICY_LABELS, type Catalog, type PricePolicy } from "@/lib/types";
import { Icon } from "./Icon";
import { ProductGrid } from "./ProductCard";

interface Filters {
  q: string;
  categoria: string;
  marca: string;
  preco: string;
}

const NO_FILTERS: Filters = { q: "", categoria: "", marca: "", preco: "" };

function readFilters(params: { get: (key: string) => string | null }): Filters {
  return {
    q: params.get("q") ?? "",
    categoria: params.get("categoria") ?? "",
    marca: params.get("marca") ?? "",
    preco: params.get("preco") ?? "",
  };
}

function toQueryString(filters: Filters): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value.trim()) params.set(key, value.trim());
  }
  return params.toString();
}

export function CatalogView({ categories, products, whatsapp }: Catalog & { whatsapp: string }) {
  const params = useSearchParams();
  const urlKey = params.toString();
  const [filters, setFilters] = useState(() => readFilters(params));
  const [seenUrl, setSeenUrl] = useState(urlKey);

  // Clicar em "Catálogo" no menu volta para a lista completa.
  if (urlKey !== seenUrl) {
    setSeenUrl(urlKey);
    if (urlKey === "") setFilters(NO_FILTERS);
  }

  // Mantém o endereço igual aos filtros: dá para compartilhar e voltar.
  const queryString = toQueryString(filters);
  useEffect(() => {
    const timer = setTimeout(() => {
      if (window.location.search.slice(1) === queryString) return;
      window.history.replaceState(null, "", queryString ? `?${queryString}` : window.location.pathname);
    }, 300);
    return () => clearTimeout(timer);
  }, [queryString]);

  const query = useDeferredValue(filters.q);
  const { categoria, marca, preco } = filters;

  // Tudo que bate com a busca, antes de escolher a linha: alimenta as contagens.
  const matching = useMemo(() => {
    const names = new Map(categories.map((category) => [category.slug, category.name]));
    return products.filter(
      (product) =>
        (!marca || product.brand === marca) &&
        (!preco || product.pricePolicy === preco) &&
        matchesSearch(product, query, names.get(product.categorySlug ?? "")),
    );
  }, [categories, products, marca, preco, query]);

  const groups = useMemo(() => {
    const known = new Set(categories.map((category) => category.slug));
    return [
      ...categories.map(({ slug, name }) => ({
        slug,
        name,
        products: matching.filter((product) => product.categorySlug === slug),
      })),
      {
        slug: "outros",
        name: "Outros produtos",
        products: matching.filter((product) => !known.has(product.categorySlug ?? "")),
      },
    ];
  }, [categories, matching]);

  const visible = groups.filter(
    (group) => group.products.length > 0 && (!categoria || group.slug === categoria),
  );
  const total = visible.reduce((sum, group) => sum + group.products.length, 0);
  const brands = [...new Set(products.flatMap((product) => product.brand ?? []))].sort();
  const policies = [...new Set(products.map((product) => product.pricePolicy))];

  const update = (patch: Partial<Filters>) => setFilters((current) => ({ ...current, ...patch }));

  function chooseCategory(slug: string) {
    update({ categoria: slug });
    document.getElementById("resultados")?.scrollIntoView({ block: "start" });
  }

  const options = [
    { slug: "", name: "Todos", count: matching.length },
    ...groups
      .filter((group) => group.slug !== "outros" || group.products.length > 0)
      .map((group) => ({ slug: group.slug, name: group.name, count: group.products.length })),
  ];

  return (
    <div className="wrap pb-16 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-x-10">
      <div className="sticky top-0 z-20 -mx-4 border-b border-line bg-white px-4 pt-3 sm:-mx-6 sm:px-6 md:top-[4.25rem] lg:mx-0 lg:max-h-[calc(100dvh-4.25rem)] lg:self-start lg:overflow-y-auto lg:border-0 lg:px-1 lg:pt-8 lg:pb-8">
        <label htmlFor="busca" className="sr-only">
          Buscar no catálogo
        </label>
        <div className="relative">
          <Icon
            name="search"
            className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted"
          />
          <input
            id="busca"
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            value={filters.q}
            onChange={(event) => update({ q: event.target.value })}
            onKeyDown={(event) => {
              if (event.key === "Enter") event.currentTarget.blur();
            }}
            placeholder="Produto ou referência"
            className="field pl-10"
          />
        </div>

        <ul
          aria-label="Linhas de produtos"
          className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-3 sm:-mx-6 sm:px-6 lg:mx-0 lg:mt-5 lg:flex-col lg:gap-0 lg:p-0"
        >
          {options.map(({ slug, name, count }) => {
            const active = categoria === slug;
            return (
              <li key={slug || "todos"} className="shrink-0">
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => chooseCategory(slug)}
                  className={`flex min-h-10 w-full items-center gap-2 rounded-md border px-3 text-left text-[15px] whitespace-nowrap transition-colors lg:justify-between lg:rounded-none lg:border-0 lg:border-l-4 lg:whitespace-normal ${
                    active
                      ? "border-navy bg-navy font-semibold text-white lg:border-brand lg:bg-surface lg:text-navy"
                      : "border-line bg-white text-ink hover:bg-surface lg:border-line"
                  } ${count === 0 ? "opacity-50" : ""}`}
                >
                  {name}
                  <span
                    className={`text-sm font-normal tabular-nums ${active ? "text-white/80 lg:text-muted" : "text-muted"}`}
                  >
                    {count}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div id="resultados" className="scroll-mt-36 pt-5 md:scroll-mt-52 lg:scroll-mt-20 lg:pt-8">
        <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <p role="status">
            <span className="font-semibold">{total}</span>{" "}
            {total === 1 ? "produto" : "produtos"}
            {filters.q.trim() && <> para “{filters.q.trim()}”</>}
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {brands.length > 1 && (
              <label className="flex items-center gap-2 text-sm">
                Marca
                <select
                  value={marca}
                  onChange={(event) => update({ marca: event.target.value })}
                  className="field w-auto py-1.5 pr-8"
                >
                  <option value="">Todas</option>
                  {brands.map((brand) => (
                    <option key={brand}>{brand}</option>
                  ))}
                </select>
              </label>
            )}
            {policies.length > 1 && (
              <label className="flex items-center gap-2 text-sm">
                Preço
                <select
                  value={preco}
                  onChange={(event) => update({ preco: event.target.value })}
                  className="field w-auto py-1.5 pr-8"
                >
                  <option value="">Todos</option>
                  {policies.map((policy: PricePolicy) => (
                    <option key={policy} value={policy}>
                      {PRICE_POLICY_LABELS[policy]}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
        </div>

        {visible.map((group, index) => (
          <section key={group.slug} aria-labelledby={`linha-${group.slug}`} className="mt-4 mb-10">
            <h2 id={`linha-${group.slug}`} className="mb-3 text-xl font-bold sm:text-2xl">
              {group.name}
            </h2>
            <ProductGrid products={group.products} eagerCount={index === 0 ? 8 : 0} />
          </section>
        ))}

        {total === 0 && (
          <div className="mt-6 max-w-lg">
            <h2 className="text-xl font-bold">Nenhum produto encontrado</h2>
            <p className="mt-2 text-muted">
              Confira a escrita ou tire um dos filtros. Se o produto não estiver no catálogo, a equipe
              comercial responde pelo WhatsApp.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button type="button" onClick={() => setFilters(NO_FILTERS)} className="btn btn-navy">
                Ver todos os produtos
              </button>
              <a
                href={buildWhatsAppUrl(
                  whatsapp,
                  filters.q.trim()
                    ? `Olá! Procurei por "${filters.q.trim()}" no catálogo e não encontrei. Vocês trabalham com esse produto?`
                    : undefined,
                )}
                target="_blank"
                rel="noreferrer"
                className="btn btn-line"
              >
                Perguntar no WhatsApp
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
