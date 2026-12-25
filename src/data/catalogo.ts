import { slugify } from "@/lib/text";
import type { Catalog, Category, Product } from "@/lib/types";

/**
 * Catálogo Docigel 2025, transcrito do PDF oficial na ordem das páginas:
 * https://docigel.com.br/wp-content/uploads/2026/04/Catalogo-Docigel-2025-web.pdf
 *
 * Nome, peso, embalagem, referência e código de barras são os impressos no PDF
 * (só a acentuação foi corrigida). O PDF não traz preços, por isso tudo entra
 * como "sob consulta". Campo ausente no PDF fica ausente aqui.
 *
 * Este arquivo alimenta o banco na primeira execução e serve de reserva se o
 * banco cair. Depois disso, o catálogo é mantido pelo painel em /admin.
 */

const categories: Omit<Category, "sortOrder" | "imageUrl">[] = [
  { slug: "amendoim-e-crocantes", name: "Amendoim e crocantes", description: "Paçoca caseira, lisa e rolha, pé de moleque e crocante" },
  { slug: "doces-tradicionais", name: "Doces tradicionais", description: "Abóbora, batata, banana, geleia cristal, manjar e torrone" },
  { slug: "suspiros-e-maria-mole", name: "Suspiros e maria mole", description: "Suspiro em oito sabores, maria mole e sorvete seco" },
  { slug: "coco-e-leite", name: "Coco e leite", description: "Cocada, doce de leite com coco e fondant de leite" },
  { slug: "cones-e-canudos", name: "Cones e canudos", description: "Canudos recheados, canudo para rechear, barquinhas e copo suíço" },
  { slug: "rapaduras", name: "Rapaduras", description: "Tradicional, com mamão, amendoim, coco e gengibre" },
  { slug: "mocotos-e-gelatinas", name: "Mocotó e gelatina", description: "Doce de mocotó, geleia mineira e doce de gelatina" },
  { slug: "linha-sorvete", name: "Linha sorvete", description: "Pó para sorvete, coberturas, casquinhas, liga e emulsificante" },
  { slug: "snacks-e-salgados", name: "Snacks e salgados", description: "Pele suína frita Krocs, tradicional e lemon pepper" },
];

interface Row {
  name: string;
  weight?: string;
  cat: string;
  unit: string;
  pack: number;
  ref?: string;
  ean?: string;
  brand?: string;
  packaging?: string;
  /** Produtos emoldurados no catálogo impresso. */
  featured?: boolean;
}

const AMENDOIM = "amendoim-e-crocantes";
const DOCES = "doces-tradicionais";
const SUSPIROS = "suspiros-e-maria-mole";
const COCO = "coco-e-leite";
const CONES = "cones-e-canudos";
const RAPADURAS = "rapaduras";
const MOCOTO = "mocotos-e-gelatinas";
const SORVETE = "linha-sorvete";
const SNACKS = "snacks-e-salgados";

const rows: Row[] = [
  // Página 4
  { name: "Copo Suíço", weight: "150 g", cat: CONES, unit: "caixa", pack: 28, ref: "66", ean: "7898095045326" },
  { name: "Canudo de Chocolate", weight: "200 g", cat: CONES, unit: "caixa", pack: 16, ref: "67", ean: "7898095045319" },
  { name: "Canudo de Leite", weight: "200 g", cat: CONES, unit: "caixa", pack: 16, ref: "602", ean: "7898095043940" },
  { name: "Canudo Frito Especial Tradicional", weight: "120 g", cat: CONES, unit: "caixa", pack: 26, ref: "38", ean: "7898095041663" },
  { name: "Copo de Banana", weight: "150 g", cat: DOCES, unit: "caixa", pack: 28, ref: "499", ean: "7898095043025" },
  { name: "Doce de Abóbora", weight: "275 g", cat: DOCES, unit: "caixa", pack: 28, ref: "13", ean: "7898095040741" },
  { name: "Doce de Abóbora", weight: "100 g", cat: DOCES, unit: "caixa", pack: 28, ref: "377", ean: "7898095040130" },
  { name: "Doce de Batata", weight: "300 g", cat: DOCES, unit: "caixa", pack: 20, ref: "14", ean: "7898095041625" },
  { name: "Maria Mole Cobertura de Chocolate", weight: "100 g", cat: SUSPIROS, unit: "caixa", pack: 28, ref: "39", ean: "7898095041618" },
  { name: "Sorvete Seco", weight: "80 g", cat: SUSPIROS, unit: "caixa", pack: 16, ref: "712", ean: "7898050460163" },
  { name: "Suspiro", weight: "120 g", cat: SUSPIROS, unit: "caixa", pack: 27, ref: "32", ean: "7898095040147" },
  { name: "Maria Mole", weight: "100 g", cat: SUSPIROS, unit: "caixa", pack: 24, ref: "20", ean: "7898095040123" },
  { name: "Maria Mole", weight: "200 g", cat: SUSPIROS, unit: "caixa", pack: 24, ref: "392", ean: "7898095040734" },
  // Página 6
  { name: "Suspiro Leite Condensado", weight: "100 g", cat: SUSPIROS, unit: "caixa", pack: 40, ref: "783", ean: "7898095040642" },
  { name: "Suspiro Morango", weight: "100 g", cat: SUSPIROS, unit: "caixa", pack: 40, ref: "781", ean: "7898095040635" },
  { name: "Suspiro Natural", weight: "100 g", cat: SUSPIROS, unit: "caixa", pack: 40, ref: "782", ean: "7898095040659" },
  { name: "Suspiro Uva", weight: "100 g", cat: SUSPIROS, unit: "caixa", pack: 40, ref: "051", ean: "7898095045234" },
  { name: "Suspiro Limão", cat: SUSPIROS, unit: "caixa", pack: 40, ref: "52", ean: "7898095045241" },
  { name: "Suspiro Maracujá", weight: "100 g", cat: SUSPIROS, unit: "caixa", pack: 40, ref: "765", ean: "7898095040659" },
  { name: "Suspiro Algodão Doce", weight: "100 g", cat: SUSPIROS, unit: "caixa", pack: 40, ref: "764", ean: "7898095045043" },
  { name: "Suspiro Coco", weight: "100 g", cat: SUSPIROS, unit: "caixa", pack: 40 },
  { name: "Arroz Caramelizado", weight: "100 g", cat: AMENDOIM, unit: "caixa", pack: 16, ref: "784", ean: "7898095040666" },
  // Página 8
  { name: "Paçoca Caseira", weight: "200 g", cat: AMENDOIM, unit: "caixa", pack: 100, ref: "395", ean: "7898095040918" },
  { name: "Paçoca Caseira", weight: "280 g", cat: AMENDOIM, unit: "caixa", pack: 50, ref: "394", ean: "7898095040017" },
  { name: "Paçoca Caseira", weight: "400 g", cat: AMENDOIM, unit: "caixa", pack: 50, ref: "395", ean: "7898095040802" },
  { name: "Paçoca Caseira", weight: "550 g", cat: AMENDOIM, unit: "caixa", pack: 25, ref: "581", ean: "7898095040451" },
  { name: "Paçoca Lisa", weight: "200 g", cat: AMENDOIM, unit: "caixa", pack: 100, ref: "396", ean: "7898050460025" },
  { name: "Paçoca Lisa", weight: "280 g", cat: AMENDOIM, unit: "caixa", pack: 50, ref: "397", ean: "7898095040000" },
  { name: "Paçoca Lisa", weight: "400 g", cat: AMENDOIM, unit: "caixa", pack: 50, ref: "398", ean: "7898095040819" },
  { name: "Paçoca Lisa", weight: "550 g", cat: AMENDOIM, unit: "caixa", pack: 25, ref: "582", ean: "7898095040437" },
  { name: "Pé de Moleque", weight: "200 g", cat: AMENDOIM, unit: "caixa", pack: 100, ref: "500", ean: "7898050460032" },
  { name: "Pé de Moleque", weight: "280 g", cat: AMENDOIM, unit: "caixa", pack: 50, ref: "401", ean: "7898095040055" },
  { name: "Pé de Moleque", weight: "400 g", cat: AMENDOIM, unit: "caixa", pack: 50, ref: "402", ean: "7898095040796" },
  { name: "Pé de Moleque", weight: "550 g", cat: AMENDOIM, unit: "caixa", pack: 25, ref: "580", ean: "7898095040444" },
  // Página 10
  { name: "Bananada", weight: "200 g", cat: DOCES, unit: "caixa", pack: 25, ref: "5", ean: "7898050460109" },
  { name: "Bananada", weight: "370 g", cat: DOCES, unit: "caixa", pack: 25, ref: "369", ean: "7898050460729" },
  { name: "Doce de Gelatina", weight: "200 g", cat: MOCOTO, unit: "caixa", pack: 40, ref: "15", ean: "7898095040727" },
  { name: "Doce de Mocotó Morango", weight: "100 g", cat: MOCOTO, unit: "caixa", pack: 24, ref: "381", ean: "7898095040512" },
  { name: "Doce de Mocotó Tradicional", weight: "100 g", cat: MOCOTO, unit: "caixa", pack: 24, ref: "422", ean: "7898095040079" },
  { name: "Geleia Cristal", weight: "200 g", cat: DOCES, unit: "caixa", pack: 25, ref: "18", ean: "7898050460393" },
  { name: "Geleia Cristal", weight: "370 g", cat: DOCES, unit: "caixa", pack: 25, ref: "432", ean: "7898050460745" },
  { name: "Geleia de Mocotó Mineira", weight: "250 g", cat: MOCOTO, unit: "caixa", pack: 30, ref: "74", ean: "7898095040550" },
  { name: "Manjar de Frutas", weight: "200 g", cat: DOCES, unit: "caixa", pack: 25, ref: "69", ean: "7898050460115" },
  { name: "Manjar de Frutas", weight: "370 g", cat: DOCES, unit: "caixa", pack: 25, ref: "388", ean: "7898050460282" },
  { name: "Torrone", weight: "200 g", cat: DOCES, unit: "caixa", pack: 32, ref: "33", ean: "7898095040703" },
  { name: "Doce de Mocotó", weight: "140 g", cat: MOCOTO, unit: "caixa", pack: 30, ref: "21", ean: "7898095045074" },
  // Página 12
  { name: "Paçoca Caseira", weight: "1,2 kg", cat: AMENDOIM, unit: "caixa", pack: 10, ref: "431", ean: "7898095041311" },
  { name: "Paçoca Caseira Palito", weight: "360 g", cat: AMENDOIM, unit: "caixa", pack: 30, ref: "750", ean: "7898095044114" },
  { name: "Paçoca Caseira", weight: "120 g", cat: AMENDOIM, unit: "caixa", pack: 15, ref: "708", ean: "7898095043926" },
  { name: "Paçoca Rolha Tradicional", weight: "300 g", cat: AMENDOIM, unit: "caixa", pack: 24, ref: "31", ean: "7898050460614" },
  { name: "Paçoca Rolha Tradicional", weight: "330 g", cat: AMENDOIM, unit: "caixa", pack: 12, ref: "561", ean: "7898095040352" },
  { name: "Pé de Moleque Cremoso", weight: "520 g", cat: AMENDOIM, unit: "caixa", pack: 12, ref: "773", ean: "7898095040567", featured: true },
  { name: "Rapadura Tradicional", weight: "400 g", cat: RAPADURAS, unit: "caixa", pack: 30, ref: "463", ean: "7898095043841" },
  { name: "Rapadura com Mamão", weight: "400 g", cat: RAPADURAS, unit: "caixa", pack: 30, ref: "466", ean: "7898095043858" },
  { name: "Rapadura com Amendoim", weight: "400 g", cat: RAPADURAS, unit: "caixa", pack: 30, ref: "461", ean: "7898095045302" },
  { name: "Rapadura com Coco", weight: "400 g", cat: RAPADURAS, unit: "caixa", pack: 30, ref: "460", ean: "7898095045289" },
  { name: "Rapadura com Gengibre", weight: "400 g", cat: RAPADURAS, unit: "caixa", pack: 30, ref: "760", ean: "7898095045296" },
  { name: "Crocante", weight: "220 g", cat: AMENDOIM, unit: "caixa", pack: 25, ref: "375", ean: "7898095040680" },
  // Página 14
  { name: "Cocada Branca", weight: "300 g", cat: COCO, unit: "caixa", pack: 35, ref: "35", ean: "7898050460138" },
  { name: "Cocada Queimada", weight: "300 g", cat: COCO, unit: "caixa", pack: 35, ref: "552", ean: "7898050460445" },
  { name: "Doce de Leite com Coco Branco", weight: "300 g", cat: COCO, unit: "caixa", pack: 35, ref: "493", ean: "7898095041632" },
  { name: "Doce de Leite com Coco Queimado", weight: "300 g", cat: COCO, unit: "caixa", pack: 35, ref: "494", ean: "7898050461649" },
  { name: "Doce de Leite com Coco Pingado", weight: "270 g", cat: COCO, unit: "caixa", pack: 25, ref: "723", ean: "7898050461885" },
  { name: "Doce de Leite Pingado", weight: "270 g", cat: COCO, unit: "caixa", pack: 25, ref: "723", ean: "7898050461885" },
  { name: "Fondant de Leite", weight: "200 g", cat: COCO, unit: "caixa", pack: 25, ref: "383", ean: "7898050460419" },
  { name: "Cocada Caseira", weight: "250 g", cat: COCO, unit: "caixa", pack: 12, ean: "7898050460457" },
  { name: "Brinde Balas Docigel (mix)", cat: DOCES, unit: "display", pack: 30, ref: "48", ean: "7898095045227" },
  // Página 16
  { name: "Canudo Frito para Rechear", weight: "300 g", cat: CONES, unit: "caixa", pack: 12, ref: "57", ean: "7898095045258", packaging: "Embalagem com 50 canudos", featured: true },
  { name: "Barquinhas Assadas", weight: "100 g", cat: CONES, unit: "fardo", pack: 15, ref: "00036", ean: "7898095045128", featured: true },
  { name: "Pele Suína Frita Krocs", weight: "50 g", cat: SNACKS, unit: "fardo", pack: 20, ref: "751", ean: "7898172990044", brand: "Krocs" },
  { name: "Pele Suína Frita Krocs", weight: "100 g", cat: SNACKS, unit: "fardo", pack: 20, ref: "748", ean: "7898172990150", brand: "Krocs", featured: true },
  { name: "Pele Suína Frita Krocs", weight: "200 g", cat: SNACKS, unit: "fardo", pack: 20, ref: "749", ean: "7898172990082", brand: "Krocs" },
  { name: "Pele Suína Frita Krocs Lemon Pepper", weight: "100 g", cat: SNACKS, unit: "fardo", pack: 20, ref: "752", ean: "7898172990334", brand: "Krocs" },
  { name: "Pele Suína Frita Krocs para Fritar", weight: "40 g", cat: SNACKS, unit: "cartela", pack: 20, ref: "753", ean: "7898172990181", brand: "Krocs" },
  // Página 18
  { name: "Emulsificante", weight: "90 g", cat: SORVETE, unit: "caixa", pack: 50, ref: "382", ean: "7898095040208" },
  { name: "Liga Neutra", weight: "40 g", cat: SORVETE, unit: "pacote", pack: 10, ref: "389", ean: "7898095040192" },
  { name: "Cascão", weight: "180 g", cat: SORVETE, unit: "caixa", pack: 12, ref: "775", ean: "7898095040628" },
  { name: "Casquinha", weight: "100 g", cat: SORVETE, unit: "caixa", pack: 30, ref: "774", ean: "7898095040598" },
  { name: "Sacos para Gelinho", cat: SORVETE, unit: "caixa", pack: 50, ref: "413", ean: "7898095040185", packaging: "Embalagem com 95 saquinhos" },
  { name: "Sacos para Gelinho Geladão", cat: SORVETE, unit: "caixa", pack: 50, ref: "722", ean: "7898095040420", packaging: "Embalagem com 95 saquinhos" },
  { name: "Cobertura Selecta Morango", weight: "300 g", cat: SORVETE, unit: "caixa", pack: 24, ref: "374", ean: "7896411800222", brand: "Selecta" },
  { name: "Cobertura Selecta Caramelo", weight: "300 g", cat: SORVETE, unit: "caixa", pack: 24, ref: "372", ean: "7896411800215", brand: "Selecta" },
  { name: "Cobertura Selecta Chocolate", weight: "300 g", cat: SORVETE, unit: "caixa", pack: 24, ref: "373", ean: "7896411800208", brand: "Selecta" },
  { name: "Cobertura Selecta Blue Ice", weight: "300 g", cat: SORVETE, unit: "caixa", pack: 24, ref: "771", ean: "7898050460156", brand: "Selecta" },
  { name: "Cobertura Selecta Chiclete", weight: "300 g", cat: SORVETE, unit: "caixa", pack: 24, ref: "772", ean: "7898050460325", brand: "Selecta" },
  // Página 19
  { name: "Pó para Sorvete Chocolate Branco", weight: "40 g", cat: SORVETE, unit: "pacote", pack: 10, ref: "405", ean: "7898095040314" },
  { name: "Pó para Sorvete Coco", weight: "40 g", cat: SORVETE, unit: "pacote", pack: 10, ref: "406", ean: "7898095040246" },
  { name: "Pó para Sorvete Creme", weight: "40 g", cat: SORVETE, unit: "pacote", pack: 10, ref: "407", ean: "7898095040277" },
  { name: "Pó para Sorvete Doce de Leite", weight: "40 g", cat: SORVETE, unit: "pacote", pack: 10, ref: "408", ean: "7898095040260" },
  { name: "Pó para Sorvete Leite Condensado", weight: "40 g", cat: SORVETE, unit: "pacote", pack: 10, ref: "409", ean: "7898095040222" },
  { name: "Pó para Sorvete Milho Verde", weight: "40 g", cat: SORVETE, unit: "pacote", pack: 10, ref: "410", ean: "7898095040307" },
  { name: "Pó para Sorvete Morango", weight: "40 g", cat: SORVETE, unit: "pacote", pack: 10, ref: "412", ean: "7898095040291" },
  { name: "Pó para Sorvete Nata", weight: "40 g", cat: SORVETE, unit: "pacote", pack: 10, ref: "411", ean: "7898095040239" },
  { name: "Pó para Sorvete Abacaxi", weight: "40 g", cat: SORVETE, unit: "pacote", pack: 10, ref: "404", ean: "7898095040253" },
  { name: "Pó para Sorvete Chocolate", weight: "40 g", cat: SORVETE, unit: "pacote", pack: 10, ref: "600", ean: "7898095043896" },
  { name: "Pó para Sorvete Blue Ice", weight: "40 g", cat: SORVETE, unit: "pacote", pack: 10, ref: "684", ean: "7898095040376" },
  { name: "Pó para Sorvete Uva", weight: "40 g", cat: SORVETE, unit: "pacote", pack: 10, ref: "10", ean: "7898095040383" },
];

function grams(weight = ""): number {
  const value = Number.parseFloat(weight.replace(",", "."));
  return Number.isNaN(value) ? 0 : value * (weight.endsWith("kg") ? 1000 : 1);
}

/** Alfabética e, no mesmo produto, do menor para o maior peso. */
function byNameAndWeight(a: Row, b: Row): number {
  return a.name.localeCompare(b.name, "pt-BR") || grams(a.weight) - grams(b.weight);
}

function toProduct(row: Row, index: number): Product {
  const slug = slugify(`${row.name} ${row.weight ?? ""}`);
  return {
    slug,
    name: row.name,
    weight: row.weight ?? null,
    categorySlug: row.cat,
    brand: row.brand ?? "Docigel",
    description: null,
    imageUrl: `/produtos/${slug}.webp`,
    saleUnit: row.unit,
    unitsPerPack: row.pack,
    packaging: row.packaging ?? null,
    minQty: 1,
    reference: row.ref ?? null,
    ean: row.ean ?? null,
    pricePolicy: "consult",
    priceCents: null,
    available: true,
    featured: row.featured ?? false,
    sortOrder: (index + 1) * 10,
  };
}

export const officialCatalog: Catalog = {
  categories: categories.map((category, index) => ({
    ...category,
    imageUrl: `/linhas/${category.slug}.webp`,
    sortOrder: (index + 1) * 10,
  })),
  products: [...rows].sort(byNameAndWeight).map(toProduct),
};
