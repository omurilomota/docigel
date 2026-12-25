/**
 * Dados institucionais publicados pela própria Docigel.
 * Fontes: docigel.com.br (páginas Sobre e Contato) e contracapa do Catálogo 2025.
 */
export const company = {
  name: "Docigel",
  tagline: "Deixando sua vida mais doce desde 1980",
  site: "https://docigel.com.br",
  privacyUrl: "https://docigel.com.br/politica-de-privacidade/",
  /** Número da página de contato do site oficial. Troque no painel ou em WHATSAPP_NUMBER. */
  whatsapp: "5518998207039",
  email: "contato@docigel.com.br",
  address: "Rua Número 2, 559, Distrito Industrial III, Junqueirópolis/SP, CEP 17897-250",
  instagramUrl: "https://www.instagram.com/docigelprodutos/",
  facebookUrl: "https://www.facebook.com/docigelprodutos",
};

/** "Relação de regiões atendidas", página 2 do catálogo. */
export const regions = [
  "São José do Rio Preto",
  "Araçatuba",
  "Presidente Prudente",
  "Marília",
  "Assis",
  "Bauru",
];

/** Redes exibidas como clientes no site e no catálogo. `file` fica em /public/clientes. */
export const clients = [
  { name: "Supermercados Ikeda", file: "ikeda" },
  { name: "Supermercados Avenida", file: "avenida" },
  { name: "Amigão Supermercados", file: "amigao" },
  { name: "Sakashita Supermercados", file: "sakashita" },
  { name: "Maitan", file: "maitan" },
  { name: "Proença Supermercados", file: "proenca" },
  { name: "Supermercados Pessotto", file: "pessotto" },
  { name: "Sete", file: "sete" },
  { name: "Casa Aliança", file: "alianca" },
  { name: "Porecatu Supermercados", file: "porecatu-super" },
  { name: "Rede Sol Supermercados", file: "rede-sol" },
  { name: "Supermercados Nagai", file: "nagai" },
  { name: "Nova Estrela", file: "nova-estrela" },
  { name: "Gaspar", file: "gaspar" },
  { name: "São Judas Tadeu Supermercados", file: "sao-judas-tadeu" },
  { name: "Serve Todos Supermercados", file: "serve-todos" },
  { name: "Supermercados Pinheirão", file: "pinheirao" },
  { name: "Supermercados Estrela", file: "estrela" },
  { name: "Mais Você", file: "mais-voce" },
  { name: "SBR", file: "sbr" },
  { name: "Supermercados Rondon", file: "rondoni" },
  { name: "Redepas", file: "redepas" },
  { name: "Barracão Supermercados", file: "barracao" },
  { name: "Central Max", file: "central-max" },
  { name: "Cocipa", file: "cocipa" },
  { name: "Coopbanc", file: "coopbanc" },
];

/** Perguntas da página de contato do site oficial. */
export const faq = [
  {
    question: "A Docigel vende no atacado?",
    answer:
      "Sim. Atendemos lojistas, mercados e distribuidores com condições especiais para compras em volume.",
  },
  {
    question: "Existe pedido mínimo para revenda?",
    answer:
      "Sim, trabalhamos com pedidos mínimos para garantir viabilidade logística. Consulte nossa equipe para detalhes.",
  },
  {
    question: "A Docigel entrega na minha cidade?",
    answer:
      "Atendemos diversas regiões. Fale com nosso time para confirmar disponibilidade e prazos de entrega.",
  },
  {
    question: "Quais formas de pagamento são aceitas?",
    answer:
      "Trabalhamos com diferentes formas de pagamento. As condições são informadas no atendimento.",
  },
  {
    question: "Como faço para revender Docigel?",
    answer:
      "Entre em contato para conhecer as condições comerciais e começar a revender na sua região.",
  },
  {
    question: "Posso comprar direto como consumidor final?",
    answer: "Nossos produtos estão disponíveis principalmente em pontos de venda parceiros.",
  },
  {
    question: "Posso vender Docigel com exclusividade na minha região?",
    answer: "A exclusividade depende da região. Consulte nosso time para análise.",
  },
];
