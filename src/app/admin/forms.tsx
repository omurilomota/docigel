"use client";

import { startTransition, useActionState, type ReactNode } from "react";
import type { FormState } from "./actions";

interface ActionFormProps {
  action: (previous: FormState, form: FormData) => Promise<FormState>;
  submitLabel: string;
  className?: string;
  children: ReactNode;
}

/** Formulário do painel: mostra erro sem apagar o que já foi digitado. */
export function ActionForm({ action, submitLabel, className, children }: ActionFormProps) {
  const [state, run, pending] = useActionState(action, {});
  return (
    <form
      className={className}
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => run(data));
      }}
    >
      {children}
      {state.error && (
        <p role="alert" className="mt-4 rounded-md border border-danger/40 bg-[#fdf3f2] px-4 py-3 font-medium">
          {state.error}
        </p>
      )}
      <div className="mt-5 flex items-center gap-4">
        <button type="submit" disabled={pending} className="btn btn-navy">
          {pending ? "Salvando..." : submitLabel}
        </button>
        {state.saved && !pending && (
          <p role="status" className="font-medium text-zap">
            Salvo.
          </p>
        )}
      </div>
    </form>
  );
}

/** Botão de envio que pede confirmação antes. */
export function ConfirmButton({ message, children }: { message: string; children: ReactNode }) {
  return (
    <button
      type="submit"
      onClick={(event) => {
        if (!window.confirm(message)) event.preventDefault();
      }}
      className="min-h-9 text-sm font-medium text-danger underline underline-offset-4"
    >
      {children}
    </button>
  );
}
