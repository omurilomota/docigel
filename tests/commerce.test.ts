import { describe, expect, it } from "vitest";
import {
  buildOrderMessage,
  buildWhatsAppUrl,
  formatBRL,
  formatPhone,
  formatVolumes,
  isValidEan13,
  matchesSearch,
  orderTotals,
  packLabel,
  parseItems,
  parsePriceCents,
  refreshItems,
  setItemQty,
  toPublicProduct,
  toWhatsAppNumber,
  validateBuyer,
  type OrderItem,
} from "@/lib/commerce";
import type { Product } from "@/lib/types";

function product(overrides: Partial<Product> = {}): Product {
  return {
    slug: "pacoca-caseira-200g",
    name: "Paçoca Caseira",
    weight: "200 g",
    categorySlug: "amendoim-e-crocantes",
    brand: "Docigel",
    description: null,
    imageUrl: null,
    saleUnit: "caixa",
    unitsPerPack: 100,
    packaging: null,
    minQty: 1,
    reference: "395",
    ean: "7898095040918",
    pricePolicy: "consult",
    priceCents: null,
    available: true,
    featured: false,
    sortOrder: 10,
    ...overrides,
  };
}

const buyer = {
  name: "Maria Silva",
  business: "Mercado Central",
  city: "Dracena",
  contact: "(18) 98888-7777",
};

describe("lista de pedido", () => {
  it("adiciona, soma e tira produtos sem duplicar", () => {
    let items = setItemQty([], product(), 1);
    items = setItemQty(items, product(), 4);
    expect(items).toHaveLength(1);
    expect(items[0].qty).toBe(4);
    expect(setItemQty(items, product(), 0)).toEqual([]);
  });

  it("respeita o pedido mínimo e o limite", () => {
    const minimum = product({ minQty: 5 });
    expect(setItemQty([], minimum, 1)[0].qty).toBe(5);
    expect(setItemQty([], minimum, 999999)[0].qty).toBe(9999);
  });

  it("não altera a lista original", () => {
    const items = setItemQty([], product(), 1);
    setItemQty(items, product(), 9);
    expect(items[0].qty).toBe(1);
  });

  it("descarta conteúdo corrompido do armazenamento", () => {
    const [valid] = setItemQty([], product(), 2);
    expect(parseItems([valid, null, { slug: "x" }, { ...valid, qty: -1 }, { ...valid, qty: "3" }])).toEqual([valid]);
    expect(parseItems("lixo")).toEqual([]);
  });

  it("usa os dados atuais do catálogo e separa o que saiu", () => {
    const old = setItemQty([], product(), 3);
    const updated = product({ unitsPerPack: 80, pricePolicy: "public", priceCents: 12000 });
    const { items, missing } = refreshItems(
      [...old, { slug: "sumiu", qty: 1 }, { slug: "parado", qty: 1 }],
      [updated, product({ slug: "parado", available: false })],
    );
    expect(items).toMatchObject([{ qty: 3, unitsPerPack: 80, priceCents: 12000 }]);
    expect(missing).toEqual(["sumiu", "parado"]);
  });
});

describe("preços e totais", () => {
  const items: OrderItem[] = [
    { ...product({ slug: "a", pricePolicy: "public", priceCents: 1890 }), qty: 3 },
    { ...product({ slug: "b" }), qty: 2 },
    { ...product({ slug: "c", pricePolicy: "clients" }), qty: 1 },
  ];

  it("soma só os itens com preço público", () => {
    expect(orderTotals(items)).toEqual({
      items: 3,
      volumes: 6,
      pricedCents: 5670,
      hasPriced: true,
      hasUnpriced: true,
    });
    expect(orderTotals([])).toMatchObject({ items: 0, hasPriced: false, hasUnpriced: false });
  });

  it("nunca entrega ao público um preço que não é público", () => {
    expect(toPublicProduct(product({ pricePolicy: "clients", priceCents: 5000 })).priceCents).toBeNull();
    expect(toPublicProduct(product({ pricePolicy: "consult", priceCents: 5000 })).priceCents).toBeNull();
    expect(toPublicProduct(product({ pricePolicy: "public", priceCents: 5000 })).priceCents).toBe(5000);
  });

  it("formata centavos em reais", () => {
    expect(formatBRL(1890)).toBe("R$ 18,90");
    expect(formatBRL(123456)).toBe("R$ 1.234,56");
  });

  it.each([
    ["18,90", 1890],
    ["18.90", 1890],
    ["R$ 18", 1800],
    ["1.234,56", 123456],
    ["1.234", 123400],
    ["0,5", 50],
    ["", null],
    ["abc", null],
  ])("lê o preço digitado %j", (raw, cents) => {
    expect(parsePriceCents(raw)).toBe(cents);
  });
});

describe("comprador", () => {
  it("exige os quatro campos e telefone com DDD", () => {
    expect(Object.keys(validateBuyer({ name: "", business: " ", city: "", contact: "" }))).toHaveLength(4);
    expect(validateBuyer({ ...buyer, contact: "98888-7777" })).toHaveProperty("contact");
    expect(validateBuyer(buyer)).toEqual({});
  });
});

describe("WhatsApp", () => {
  it.each([
    ["(18) 99820-7039", "5518998207039"],
    ["18 3821-3803", "551838213803"],
    ["+55 18 99820-7039", "5518998207039"],
    ["018 99820-7039", "5518998207039"],
  ])("completa o código do país em %j", (typed, expected) => {
    expect(toWhatsAppNumber(typed)).toBe(expected);
  });

  it("mostra o número no formato brasileiro", () => {
    expect(formatPhone("5518998207039")).toBe("(18) 99820-7039");
    expect(formatPhone("18 3821-3803")).toBe("(18) 3821-3803");
  });

  it("monta o link com o texto codificado", () => {
    const url = buildWhatsAppUrl("(18) 99820-7039", "Olá & até já\nlinha 2");
    expect(url.startsWith("https://wa.me/5518998207039?text=")).toBe(true);
    expect(new URL(url).searchParams.get("text")).toBe("Olá & até já\nlinha 2");
    expect(buildWhatsAppUrl("5518998207039")).toBe("https://wa.me/5518998207039");
  });

  it("gera a mensagem completa do pedido", () => {
    const message = buildOrderMessage({
      items: [
        { ...product(), qty: 2 },
        {
          ...product({
            slug: "po",
            name: "Pó para Sorvete Coco",
            weight: "40 g",
            saleUnit: "pacote",
            unitsPerPack: 10,
            reference: null,
            pricePolicy: "public",
            priceCents: 1890,
          }),
          qty: 1,
        },
      ],
      buyer,
      notes: "  Entregar de manhã ",
    });
    expect(message).toBe(
      [
        "*Solicitação de pedido Docigel*",
        "",
        "1. *2 caixas* de Paçoca Caseira 200 g",
        "   Caixa com 100 unidades, ref. 395",
        "2. *1 pacote* de Pó para Sorvete Coco 40 g",
        "   Pacote com 10 unidades, R$ 18,90",
        "",
        "Total: 2 produtos, 3 volumes",
        "Subtotal dos itens com preço: R$ 18,90",
        "",
        "*Comprador*",
        "Nome: Maria Silva",
        "Estabelecimento: Mercado Central",
        "Cidade: Dracena",
        "Contato: (18) 98888-7777",
        "",
        "*Observações*",
        "Entregar de manhã",
        "",
        "Aguardo a confirmação de preço, disponibilidade e prazo de entrega.",
      ].join("\n"),
    );
  });

  it("não trata o pedido como confirmado", () => {
    const message = buildOrderMessage({ items: [{ ...product(), qty: 1 }], buyer, notes: "" });
    expect(message).toContain("Solicitação");
    expect(message).not.toMatch(/pedido confirmado|confirmamos/i);
    expect(message).not.toContain("Observações");
  });
});

describe("textos de embalagem", () => {
  it("escreve embalagem e plural", () => {
    expect(packLabel(product())).toBe("Caixa com 100 unidades");
    expect(packLabel(product({ saleUnit: "unidade", unitsPerPack: null }))).toBe("Unidade");
    expect(formatVolumes(1, "caixa")).toBe("1 caixa");
    expect(formatVolumes(3, "display")).toBe("3 displays");
  });
});

describe("busca", () => {
  it.each(["pacoca", "PAÇOCA", "pacocas", "paçoca 200g", "caseira 200 g", "395", "ref 395", "7898095040918", "crocantes", "docigel", ""])(
    "encontra a paçoca com %j",
    (query) => {
      expect(matchesSearch(product(), query, "Amendoim e crocantes")).toBe(true);
    },
  );

  it.each(["rapadura", "paçoca 400g", "pacoca lisa"])("não encontra com %j", (query) => {
    expect(matchesSearch(product(), query, "Amendoim e crocantes")).toBe(false);
  });
});

describe("código de barras", () => {
  it("confere o dígito verificador", () => {
    expect(isValidEan13("7898095040918")).toBe(true);
    expect(isValidEan13("7898095040919")).toBe(false);
    expect(isValidEan13("123")).toBe(false);
  });
});
