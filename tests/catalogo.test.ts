import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { officialCatalog } from "@/data/catalogo";
import { clients } from "@/data/empresa";
import { matchesSearch } from "@/lib/commerce";
import { findIssues } from "@/lib/issues";

const { categories, products } = officialCatalog;
const inPublic = (url: string) => existsSync(path.join(process.cwd(), "public", url));

describe("catálogo oficial 2025", () => {
  it("traz os 97 produtos do PDF, cada um com endereço próprio", () => {
    expect(products).toHaveLength(97);
    expect(new Set(products.map((product) => product.slug)).size).toBe(97);
  });

  it("tem foto para todo produto, linha e cliente", () => {
    const missing = [
      ...products.map((product) => product.imageUrl),
      ...categories.map((category) => category.imageUrl),
      ...clients.map((client) => `/clientes/${client.file}.webp`),
    ].filter((url) => !url || !inPublic(url));
    expect(missing).toEqual([]);
  });

  it("liga todo produto a uma linha e nenhuma linha fica vazia", () => {
    const used = new Set(products.map((product) => product.categorySlug));
    expect([...used].sort()).toEqual(categories.map((category) => category.slug).sort());
  });

  it("não inventa preço: o PDF não traz valores", () => {
    expect(products.every((product) => product.pricePolicy === "consult" && product.priceCents === null)).toBe(true);
  });

  it("ordena os tamanhos do mesmo produto do menor para o maior", () => {
    const sizes = products
      .filter((product) => product.name === "Paçoca Caseira")
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((product) => product.weight);
    expect(sizes).toEqual(["120 g", "200 g", "280 g", "400 g", "550 g", "1,2 kg"]);
  });

  it("acha pelo termo que o cliente digita, com ou sem acento", () => {
    const search = (query: string) => {
      const names = new Map(categories.map((category) => [category.slug, category.name]));
      return products.filter((product) => matchesSearch(product, query, names.get(product.categorySlug ?? ""))).length;
    };
    expect(search("rapaduras")).toBe(5);
    expect(search("abobora")).toBe(2);
    expect(search("krocs")).toBe(5);
    expect(search("suspiro morango")).toBe(1);
    expect(search("chocolate belga")).toBe(0);
  });

  it("sinaliza as inconsistências impressas no próprio PDF", () => {
    const issues = findIssues(products);
    expect(issues.get("pacoca-caseira-200g")).toContain("referência 395 repetida");
    expect(issues.get("suspiro-coco-100g")).toEqual(["sem referência", "sem código de barras"]);
    expect(issues.get("suspiro-natural-100g")).toContain("código de barras 7898095040659 repetido");
    expect(issues.has("pe-de-moleque-cremoso-520g")).toBe(false);
  });
});
