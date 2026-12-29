"use client";

import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import { company } from "@/data/empresa";
import {
  buildOrderMessage,
  buildWhatsAppUrl,
  formatBRL,
  formatVolumes,
  orderTotals,
  refreshItems,
  validateBuyer,
  type Buyer,
} from "@/lib/commerce";
import {
  clearOrder,
  removeFromOrder,
  updateBuyerDraft,
  useBuyerDraft,
  useHydrated,
  useOrderItems,
} from "@/lib/order-store";
import type { Product } from "@/lib/types";
import { WhatsAppIcon } from "./Icon";
import { OrderLine } from "./OrderPanel";

const fields: {
  name: keyof Buyer;
  label: string;
  autoComplete: string;
  type?: "tel";
  hint?: string;
}[] = [
  { name: "name", label: "Seu nome", autoComplete: "name" },
  { name: "business", label: "Estabelecimento", autoComplete: "organization" },
  { name: "city", label: "Cidade", autoComplete: "address-level2" },
  { name: "contact", label: "Telefone ou WhatsApp", autoComplete: "tel", type: "tel", hint: "com DDD" },
];

export function OrderReview({ products, whatsapp }: { products: Product[]; whatsapp: string }) {
  const hydrated = useHydrated();
  const stored = useOrderItems();
  const draft = useBuyerDraft();
  const [showErrors, setShowErrors] = useState(false);
  const [sentMessage, setSentMessage] = useState<string | null>(null);
  const [copyFailed, setCopyFailed] = useState(false);
  const [copied, setCopied] = useState(false);

  // Preço, embalagem e disponibilidade vêm sempre do catálogo atual.
  const { items, missing } = useMemo(() => refreshItems(stored, products), [stored, products]);
  const totals = orderTotals(items);
  const errors = validateBuyer(draft);
  const message = buildOrderMessage({ items, buyer: draft, notes: draft.notes });
  const url = buildWhatsAppUrl(whatsapp, message);

  if (!hydrated) {
    return <p className="py-10 text-muted">Carregando a sua lista...</p>;
  }

  if (stored.length === 0) {
    return (
      <div className="max-w-lg py-8">
        <p className="text-lg font-semibold">Sua lista está vazia.</p>
        <p className="mt-1 text-muted">
          Escolha os produtos no catálogo. A lista fica guardada neste aparelho até você enviar.
        </p>
        <Link href="/catalogo" className="btn btn-navy mt-5">
          Ver catálogo
        </Link>
      </div>
    );
  }

  function register() {
    // Cópia para o painel da Docigel. Não pode atrasar a abertura do WhatsApp:
    // o iPhone bloqueia janelas abertas depois de uma espera.
    void fetch("/api/orders", {
      method: "POST",
      keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        buyer: draft,
        notes: draft.notes,
        items: items.map(({ slug, qty }) => ({ slug, qty })),
      }),
    })
      .then((response) => {
        if (!response.ok) setCopyFailed(true);
      })
      .catch(() => setCopyFailed(true));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const invalid = fields.find((field) => errors[field.name]);
    if (invalid) {
      setShowErrors(true);
      event.currentTarget.querySelector<HTMLInputElement>(`[name="${invalid.name}"]`)?.focus();
      return;
    }
    if (items.length === 0) return;
    if (message !== sentMessage) register();
    const opened = window.open(url, "_blank");
    if (opened) opened.opener = null;
    else window.location.href = url;
    setSentMessage(message);
  }

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="grid gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_24rem]">
      <section aria-labelledby="produtos">
        <div className="flex items-baseline justify-between border-b border-line pb-3">
          <h2 id="produtos" className="text-xl font-bold">
            {formatVolumes(items.length, "produto")}
          </h2>
          <button
            type="button"
            onClick={() => {
              if (window.confirm("Tirar todos os produtos da lista?")) clearOrder();
            }}
            className="text-sm font-medium text-muted underline underline-offset-4 hover:text-danger"
          >
            Esvaziar lista
          </button>
        </div>

        {missing.length > 0 && (
          <div role="alert" className="mt-4 rounded-md border border-danger/40 bg-[#fdf3f2] p-4">
            <p className="font-semibold">
              {missing.length === 1
                ? "Um produto da lista saiu do catálogo e não vai no pedido:"
                : "Alguns produtos da lista saíram do catálogo e não vão no pedido:"}
            </p>
            <ul className="mt-2 space-y-1">
              {missing.map((slug) => (
                <li key={slug} className="flex flex-wrap items-center gap-x-3">
                  {stored.find((item) => item.slug === slug)?.name}
                  <button
                    type="button"
                    onClick={() => removeFromOrder(slug)}
                    className="text-sm font-medium text-danger underline underline-offset-4"
                  >
                    Remover
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <ul className="divide-y divide-line">
          {items.map((item) => (
            <OrderLine key={item.slug} item={item} wide />
          ))}
        </ul>

        <div className="border-t border-line pt-4">
          <Link href="/catalogo" className="link">
            Adicionar mais produtos
          </Link>
        </div>
      </section>

      <form
        noValidate
        onSubmit={handleSubmit}
        aria-labelledby="comprador"
        className="self-start lg:sticky lg:top-24"
      >
        <h2 id="comprador" className="border-b border-line pb-3 text-xl font-bold">
          Quem está pedindo
        </h2>

        <div className="mt-4 space-y-4">
          {fields.map(({ name, label, hint, type = "text", autoComplete }) => {
            const error = showErrors ? errors[name] : undefined;
            return (
              <div key={name}>
                <label htmlFor={`comprador-${name}`} className="label">
                  {label}
                  {hint && <span className="font-normal text-muted"> ({hint})</span>}
                </label>
                <input
                  id={`comprador-${name}`}
                  name={name}
                  type={type}
                  autoComplete={autoComplete}
                  maxLength={120}
                  required
                  value={draft[name]}
                  onChange={(event) => updateBuyerDraft({ [name]: event.target.value })}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? `erro-${name}` : undefined}
                  className="field"
                />
                {error && (
                  <p id={`erro-${name}`} className="mt-1 text-sm font-medium text-danger">
                    {error}
                  </p>
                )}
              </div>
            );
          })}
          <div>
            <label htmlFor="comprador-notes" className="label">
              Observações <span className="font-normal text-muted">(opcional)</span>
            </label>
            <textarea
              id="comprador-notes"
              rows={3}
              maxLength={800}
              value={draft.notes}
              onChange={(event) => updateBuyerDraft({ notes: event.target.value })}
              className="field"
            />
          </div>
        </div>

        <div className="mt-6 border-t border-line pt-4">
          <dl className="space-y-1">
            <div className="flex justify-between gap-4">
              <dt>Caixas, fardos e pacotes</dt>
              <dd className="font-semibold tabular-nums">{totals.volumes}</dd>
            </div>
            {totals.hasPriced && (
              <div className="flex justify-between gap-4">
                <dt>{totals.hasUnpriced ? "Subtotal dos itens com preço" : "Total"}</dt>
                <dd className="font-semibold tabular-nums">{formatBRL(totals.pricedCents)}</dd>
              </div>
            )}
          </dl>
          {totals.hasUnpriced && (
            <p className="mt-1 text-sm text-muted">
              {totals.hasPriced ? "Os demais preços são informados" : "Os preços são informados"} pela
              equipe comercial na resposta.
            </p>
          )}
        </div>

        <button type="submit" disabled={items.length === 0} className="btn btn-zap mt-5 min-h-13 w-full text-lg">
          <WhatsAppIcon />
          Enviar pelo WhatsApp
        </button>

        {sentMessage ? (
          <div role="status" className="mt-4 rounded-md border border-zap/40 bg-[#eef7f1] p-4">
            <p className="font-semibold">Falta só tocar em enviar na conversa do WhatsApp.</p>
            <p className="mt-1 text-sm">
              O pedido passa a valer depois que a equipe da Docigel confirmar preço, disponibilidade e
              prazo.
            </p>
            {copyFailed && (
              <p className="mt-2 text-sm font-medium text-[#8a4b00]">
                Não foi possível guardar a cópia no painel agora; o pedido pelo WhatsApp continua valendo.
              </p>
            )}
            <button
              type="button"
              onClick={() => {
                clearOrder();
                updateBuyerDraft({ notes: "" });
              }}
              className="mt-3 text-sm font-semibold text-navy underline underline-offset-4"
            >
              Já enviei, limpar a lista
            </button>
          </div>
        ) : (
          <p className="mt-3 text-sm text-muted">
            O envio é uma solicitação. O pedido só vale depois da confirmação da Docigel.
          </p>
        )}

        <details className="mt-5 border-t border-line pt-4">
          <summary className="font-semibold text-navy">Ver a mensagem</summary>
          <pre className="mt-3 max-h-80 overflow-auto rounded-md bg-surface p-4 font-sans text-sm whitespace-pre-wrap">
            {message}
          </pre>
          <button type="button" onClick={copyMessage} className="btn btn-line mt-3 w-full">
            {copied ? "Mensagem copiada" : "Copiar mensagem"}
          </button>
        </details>

        <p className="mt-4 text-sm text-muted">
          Uma cópia da solicitação fica registrada com a Docigel para o atendimento.{" "}
          <a href={company.privacyUrl} target="_blank" rel="noreferrer" className="underline underline-offset-4">
            Política de privacidade
          </a>
        </p>
      </form>
    </div>
  );
}
