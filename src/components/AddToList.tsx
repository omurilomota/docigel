"use client";

import { useCallback, useRef } from "react";
import { productTitle } from "@/lib/commerce";
import { setOrderQty, useItemQty } from "@/lib/order-store";
import type { Product } from "@/lib/types";
import { QtyStepper } from "./QtyStepper";

interface AddToListProps {
  product: Product;
  /** Texto do botão antes de adicionar. */
  children?: string;
}

export function AddToList({ product, children = "Adicionar" }: AddToListProps) {
  const qty = useItemQty(product.slug);
  const title = productTitle(product);

  // O botão dá lugar ao seletor (e vice-versa): leva o foco do teclado junto.
  const moveFocus = useRef(false);
  const focusOnSwap = useCallback((node: HTMLButtonElement | null) => {
    if (!node || !moveFocus.current) return;
    moveFocus.current = false;
    node.focus({ preventScroll: true });
  }, []);

  function change(next: number) {
    moveFocus.current = qty === 0 || next === 0;
    setOrderQty(product, next);
  }

  if (!product.available) {
    return (
      <p className="flex min-h-11 items-center justify-center rounded-md bg-surface px-3 text-sm font-medium text-muted">
        Indisponível
      </p>
    );
  }

  if (qty === 0) {
    return (
      <button
        ref={focusOnSwap}
        type="button"
        onClick={() => change(product.minQty)}
        aria-label={`${children} ${title}`}
        className="btn btn-navy w-full px-3"
      >
        {children}
      </button>
    );
  }

  return (
    <QtyStepper label={title} qty={qty} min={product.minQty} onChange={change} plusRef={focusOnSwap} />
  );
}
