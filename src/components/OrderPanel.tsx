"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import {
  formatBRL,
  formatVolumes,
  orderTotals,
  packLabel,
  productTitle,
  type OrderItem,
} from "@/lib/commerce";
import { removeFromOrder, setOrderQty, useOrderItems } from "@/lib/order-store";
import { Icon } from "./Icon";
import { ProductImage } from "./Photo";
import { QtyStepper } from "./QtyStepper";

const PANEL_ID = "painel-pedido";

function openOrderPanel() {
  const panel = document.getElementById(PANEL_ID);
  if (panel instanceof HTMLDialogElement && !panel.open) panel.showModal();
}

/** Botão do cabeçalho, com a contagem de produtos. */
export function OrderButton() {
  const count = useOrderItems().length;
  return (
    <button type="button" onClick={openOrderPanel} className="btn btn-brand px-3.5 sm:px-5">
      <Icon name="list" className="size-5 max-sm:hidden" />
      <span className="sm:hidden">Pedido</span>
      <span className="max-sm:hidden">Meu pedido</span>
      <span aria-live="polite" className="flex items-center">
        {count > 0 && (
          <span className="grid h-6 min-w-6 place-items-center rounded bg-navy px-1.5 text-sm font-bold text-white tabular-nums">
            {count}
            <span className="sr-only">{count === 1 ? " produto na lista" : " produtos na lista"}</span>
          </span>
        )}
      </span>
    </button>
  );
}

/** Barra fixa no rodapé do celular, visível quando há algo na lista. */
export function MobileOrderBar() {
  const items = useOrderItems();
  const pathname = usePathname();
  if (items.length === 0 || pathname === "/pedido") return null;
  return (
    <>
      <div aria-hidden="true" className="h-[4.5rem] md:hidden" />
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
        <button type="button" onClick={openOrderPanel} className="btn btn-brand w-full justify-between">
          Ver meu pedido
          <span className="font-medium">{formatVolumes(items.length, "produto")}</span>
        </button>
      </div>
    </>
  );
}

/** `wide` põe a quantidade ao lado do nome quando há largura para isso. */
export function OrderLine({ item, wide = false }: { item: OrderItem; wide?: boolean }) {
  const title = productTitle(item);
  return (
    <li
      className={`grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-4 gap-y-3 py-4 ${
        wide ? "sm:grid-cols-[4.5rem_minmax(0,1fr)_auto] sm:items-center" : ""
      }`}
    >
      <span className="relative block h-16 rounded bg-surface p-1.5">
        <ProductImage src={item.imageUrl} alt="" />
      </span>
      <div>
        <p className="leading-snug font-semibold">{title}</p>
        <p className="mt-0.5 text-sm text-muted">
          {packLabel(item)}
          {item.reference && <>, ref. {item.reference}</>}
        </p>
        {item.pricePolicy === "public" && item.priceCents != null && (
          <p className="mt-0.5 text-sm font-semibold">{formatBRL(item.priceCents * item.qty)}</p>
        )}
      </div>
      <div className={`col-start-2 flex items-center gap-4 ${wide ? "sm:col-start-3" : ""}`}>
        <QtyStepper
          label={title}
          qty={item.qty}
          min={item.minQty}
          onChange={(qty) => setOrderQty(item, qty)}
          className="w-36"
        />
        <button
          type="button"
          onClick={() => removeFromOrder(item.slug)}
          aria-label={`Remover ${title}`}
          className="min-h-11 text-sm font-medium text-muted underline underline-offset-4 hover:text-danger"
        >
          Remover
        </button>
      </div>
    </li>
  );
}

/** Painel lateral para conferir a lista sem sair do catálogo. */
export function OrderPanel() {
  const items = useOrderItems();
  const totals = orderTotals(items);
  const panel = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();
  const close = () => panel.current?.close();

  useEffect(() => {
    panel.current?.close();
  }, [pathname]);

  return (
    <dialog
      ref={panel}
      id={PANEL_ID}
      aria-labelledby="painel-pedido-titulo"
      className="order-panel"
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-line py-3 pr-3 pl-5">
          <h2 id="painel-pedido-titulo" className="text-xl font-bold">
            Meu pedido
          </h2>
          <button
            type="button"
            onClick={close}
            aria-label="Fechar"
            className="grid size-11 place-items-center rounded-md text-navy hover:bg-surface"
          >
            <Icon name="close" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="px-5 py-8">
            <p className="font-semibold">Sua lista está vazia.</p>
            <p className="mt-1 text-muted">
              Toque em Adicionar nos produtos do catálogo e eles aparecem aqui.
            </p>
            <Link href="/catalogo" onClick={close} className="btn btn-navy mt-5">
              Ver catálogo
            </Link>
          </div>
        ) : (
          <>
            <ul className="grow divide-y divide-line overflow-y-auto overscroll-contain px-5">
              {items.map((item) => (
                <OrderLine key={item.slug} item={item} />
              ))}
            </ul>
            <div className="border-t border-line px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
              <p className="flex justify-between">
                <span>{formatVolumes(totals.items, "produto")}</span>
                <span className="font-semibold">{formatVolumes(totals.volumes, "volume")}</span>
              </p>
              {totals.hasPriced && (
                <p className="mt-1 flex justify-between">
                  <span>{totals.hasUnpriced ? "Subtotal dos itens com preço" : "Total"}</span>
                  <span className="font-semibold">{formatBRL(totals.pricedCents)}</span>
                </p>
              )}
              <Link href="/pedido" onClick={close} className="btn btn-brand mt-4 w-full">
                Revisar e enviar
              </Link>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
