"use client";

import { useState, type Ref } from "react";
import { Icon } from "./Icon";

interface QtyStepperProps {
  label: string;
  qty: number;
  min: number;
  onChange: (qty: number) => void;
  plusRef?: Ref<HTMLButtonElement>;
  className?: string;
}

/** Quantidade com botões e digitação direta. Abaixo do mínimo, sai da lista. */
export function QtyStepper({ label, qty, min, onChange, plusRef, className = "" }: QtyStepperProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const atMinimum = qty <= min;
  const button =
    "grid w-11 shrink-0 place-items-center text-navy transition-colors hover:bg-surface";

  function commit() {
    if (draft === null) return;
    const typed = Number.parseInt(draft, 10);
    if (Number.isFinite(typed)) onChange(typed);
    setDraft(null);
  }

  return (
    <div
      role="group"
      aria-label={`Quantidade de ${label}`}
      className={`flex h-11 items-stretch overflow-hidden rounded-md border border-navy bg-white ${className}`}
    >
      <button
        type="button"
        aria-label={atMinimum ? `Tirar ${label} da lista` : `Diminuir ${label}`}
        onClick={() => onChange(atMinimum ? 0 : qty - 1)}
        className={button}
      >
        <Icon name={atMinimum ? "trash" : "minus"} />
      </button>
      <input
        inputMode="numeric"
        autoComplete="off"
        aria-label={`Quantidade de ${label}`}
        value={draft ?? String(qty)}
        onChange={(event) => setDraft(event.target.value.replace(/\D/g, "").slice(0, 4))}
        onFocus={(event) => event.target.select()}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            commit();
          }
        }}
        className="w-full min-w-0 bg-transparent text-center text-base font-semibold tabular-nums"
      />
      <button
        ref={plusRef}
        type="button"
        aria-label={`Aumentar ${label}`}
        onClick={() => onChange(qty + 1)}
        className={button}
      >
        <Icon name="plus" />
      </button>
    </div>
  );
}
