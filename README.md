# Docigel: catálogo e pedidos

Catálogo digital da Docigel, distribuidora de doces em Junqueirópolis/SP. O cliente encontra o
produto, monta a lista e envia a solicitação de pedido pelo WhatsApp, sem cadastro.

Next.js 16, React 19, TypeScript, Tailwind CSS 4, PostgreSQL no Neon com Drizzle ORM e Vitest.

## Rodar

```bash
npm install
cp .env.example .env      # preencha a conexão, a senha do painel e o SITE_URL
npx drizzle-kit push      # cria ou atualiza as tabelas
npm run build && npm run start
```

Na primeira visita o servidor importa o catálogo oficial para o banco, uma única vez. Depois disso
o painel é quem manda: reiniciar não desfaz edições. Se o banco cair, o site continua no ar com o
catálogo de `src/data/catalogo.ts`.

## Configurar

| Variável | Para quê |
| --- | --- |
| `DATABASE_URL` | Conexão com o PostgreSQL. No Neon, é a URL **pooled** (com `-pooler`). Obrigatória. |
| `DATABASE_URL_UNPOOLED` | Conexão direta do Neon, usada pelo `drizzle-kit push`. Opcional. |
| `ADMIN_PASSWORD` | Senha do painel. Sem ela, `/admin` fica bloqueado. |
| `ADMIN_SECRET` | Opcional. Chave que assina a sessão do painel. Sem ela, usa a senha. |
| `WHATSAPP_NUMBER` | Opcional. Número que recebe os pedidos. O valor salvo no painel tem prioridade. |
| `SITE_URL` | Endereço público, como `https://catalogo.docigel.com.br`. Usado nas URLs absolutas (compartilhamento, sitemap e canonical). |

### Banco no Neon

O projeto está ligado a um projeto Neon (arquivo `.neon`, ignorado pelo git) e o `neon.ts` descreve
a política das branches. O fluxo é:

```bash
neon deploy               # aplica o neon.ts e puxa as variáveis do Neon para .env
npx drizzle-kit push      # aplica o schema (usa DATABASE_URL_UNPOOLED)
```

O `drizzle.config.ts` lê as variáveis do `.env`; não há URL de banco fixa no repositório. Em
runtime o app usa `pg` + Drizzle com a URL pooled e `attachDatabasePool` da Vercel para liberar
conexões ociosas em funções serverless.

## Painel (`/admin`)

- **Pedidos**: cópia de cada solicitação, com situação. A confirmação acontece no WhatsApp.
- **Produtos**: cadastro, foto (enviada do celular ou do computador), preço, disponibilidade e destaque.
  O link "cadastros a conferir" lista referência ou código de barras faltando, repetido ou inválido.
- **Linhas** e **Configurações**: categorias, WhatsApp, e-mail, endereço, horário e redes sociais.

Cada produto tem uma política de preço: mostrar para todos, sob consulta ou só para clientes. Nas
duas últimas o valor fica guardado no painel e nunca é enviado ao navegador do público.

Ao criar uma página nova no painel, chame `requireAdmin()` no início dela. Proteger só o layout não
impede que o conteúdo seja enviado.

Para trocar a senha do painel, atualize `ADMIN_PASSWORD` na Vercel e faça um novo deploy. A senha
antiga deixa de valer na hora.

## Origem dos dados

- Produtos, pesos, embalagens, referências e códigos de barras: [Catálogo Docigel 2025](https://docigel.com.br/wp-content/uploads/2026/04/Catalogo-Docigel-2025-web.pdf).
  O PDF não traz preços, então todos entram como "sob consulta".
- Fotos dos produtos: recortadas desse PDF, com exceção de seis que têm versão maior no site oficial.
  Para mais nitidez, envie os arquivos originais pelo painel.
- História, regiões, redes atendidas, contato e perguntas frequentes: [docigel.com.br](https://docigel.com.br) e o mesmo PDF.

O nome correto é **Docigel**, como no logotipo, nas embalagens e no site. "Docegel" aparece no
cadastro do CNPJ 35.728.448/0001-00, no mesmo endereço impresso no catálogo.

### Pontos a confirmar com a empresa

- **WhatsApp**: a página de contato do site publica (18) 99820-7039, usado aqui. O botão flutuante do
  mesmo site aponta para (18) 93505-3776.
- **Referências repetidas no PDF**: 395 (Paçoca Caseira 200 g e 400 g) e 723 (Doce de Leite Pingado, com
  e sem coco). O banco já foi corrigido pelo painel (399 e 724), mas vale confirmar os códigos reais.
- **Códigos de barras**: 17 têm dígito verificador inválido no PDF. O banco foi corrigido pelo
  dígito verificador (e ganhou códigos próprios para os casos ambíguos); confirme com as embalagens
  se possível. O `src/data/catalogo.ts` mantém os dados originais do PDF como reserva/auditoria.

## Testes

```bash
npm test        # Vitest: catálogo oficial e regras de comércio (48 testes)
npm run lint
npm run typecheck
```

Cobrem lista, quantidades, totais, preço oculto, validação do comprador, mensagem e número do
WhatsApp, busca sem acento e a integridade do catálogo (97 produtos, todos com foto).

## Onde mexer

- `src/data`: catálogo oficial e dados da empresa
- `src/lib/commerce.ts`: regras da lista, preços, busca e mensagem
- `src/lib/catalog.ts`: leitura do banco com cache, atualizado na hora pelo painel
- `src/app/(site)`: páginas públicas
- `src/app/admin`: painel
- `neon.ts` e `drizzle.config.ts`: infraestrutura do Neon e configuração das migrações

## Deploy

Publicado no Vercel em [docigel-commercial-catalog-developm.vercel.app](https://docigel-commercial-catalog-developm.vercel.app).

- Framework: Next.js (detectado automaticamente pelo Vercel).
- Variáveis configuradas em produção: `DATABASE_URL` (Neon pooled), `ADMIN_PASSWORD`, `ADMIN_SECRET`,
  `WHATSAPP_NUMBER` e `SITE_URL`.
- O banco de produção é o projeto Neon `lively-firefly-93488999`, branch `production`. Rode
  `npx drizzle-kit push` apontando para ele sempre que o schema mudar.
- Sem um PostgreSQL conectado o site usa o catálogo local como reserva; pedidos e o painel `/admin`
  só persistem com banco ativo.
- Todas as imagens de `public/` (produtos, linhas, clientes, marca e institucionais) foram restauradas
  a partir do catálogo oficial 2025 e do site docigel.com.br.
