"use client";

import { useSyncExternalStore } from "react";
import { parseItems, setItemQty, type Buyer, type ListedProduct, type OrderItem } from "./commerce";
import { createPersistentStore } from "./persistent-store";

/* Lista de pedido. Cada card assina só a própria quantidade, então adicionar um
   item não redesenha o catálogo inteiro. */

const list = createPersistentStore<OrderItem[]>("docigel-lista-v2", [], parseItems);

export function useOrderItems(): OrderItem[] {
  return useSyncExternalStore(list.subscribe, list.get, list.getServer);
}

export function useItemQty(slug: string): number {
  return useSyncExternalStore(
    list.subscribe,
    () => list.get().find((item) => item.slug === slug)?.qty ?? 0,
    () => 0,
  );
}

export function setOrderQty(product: ListedProduct, qty: number) {
  list.set(setItemQty(list.get(), product, qty));
}

export function removeFromOrder(slug: string) {
  list.set(list.get().filter((item) => item.slug !== slug));
}

export function clearOrder() {
  list.set([]);
}

/* Dados do comprador, guardados no aparelho para o próximo pedido. */

export interface BuyerDraft extends Buyer {
  notes: string;
}

const emptyDraft: BuyerDraft = { name: "", business: "", city: "", contact: "", notes: "" };

const draft = createPersistentStore<BuyerDraft>("docigel-comprador-v2", emptyDraft, (raw) => {
  const saved = (raw ?? {}) as Partial<Record<keyof BuyerDraft, unknown>>;
  const text = (value: unknown) => (typeof value === "string" ? value : "");
  return {
    name: text(saved.name),
    business: text(saved.business),
    city: text(saved.city),
    contact: text(saved.contact),
    notes: text(saved.notes),
  };
});

export function useBuyerDraft(): BuyerDraft {
  return useSyncExternalStore(draft.subscribe, draft.get, draft.getServer);
}

export function updateBuyerDraft(patch: Partial<BuyerDraft>) {
  draft.set({ ...draft.get(), ...patch });
}

const subscribeNever = () => () => {};

/** Falso no HTML do servidor, verdadeiro assim que o navegador assume a página. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );
}
