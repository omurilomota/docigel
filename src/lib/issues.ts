import { isValidEan13 } from "./commerce";
import type { Product } from "./types";

type Checked = Pick<Product, "slug" | "reference" | "ean" | "imageUrl">;

/** Aponta cadastros que merecem conferência: sem foto, referência ou código repetido, dígito errado. */
export function findIssues(products: Checked[]): Map<string, string[]> {
  const count = (key: "reference" | "ean") => {
    const totals = new Map<string, number>();
    for (const product of products) {
      const value = product[key];
      if (value) totals.set(value, (totals.get(value) ?? 0) + 1);
    }
    return totals;
  };
  const references = count("reference");
  const codes = count("ean");

  const issues = new Map<string, string[]>();
  for (const { slug, reference, ean, imageUrl } of products) {
    const found: string[] = [];
    if (!imageUrl) found.push("sem foto");
    if (!reference) found.push("sem referência");
    else if ((references.get(reference) ?? 0) > 1) found.push(`referência ${reference} repetida`);
    if (!ean) found.push("sem código de barras");
    else if (!isValidEan13(ean)) found.push(`código de barras ${ean} inválido`);
    else if ((codes.get(ean) ?? 0) > 1) found.push(`código de barras ${ean} repetido`);
    if (found.length > 0) issues.set(slug, found);
  }
  return issues;
}
