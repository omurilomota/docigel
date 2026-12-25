import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { adminConfigured, isAdmin } from "@/lib/auth";
import { login } from "../actions";
import { ActionForm } from "../forms";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Painel", robots: { index: false, follow: false } };

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin");
  return (
    <main className="mx-auto max-w-sm px-4 py-16">
      <Image src="/marca/docigel.webp" alt="Docigel" width={88} height={88} unoptimized />
      <h1 className="mt-6 text-3xl font-bold">Painel do catálogo</h1>
      {adminConfigured() ? (
        <ActionForm action={login} submitLabel="Entrar" className="mt-6">
          <label htmlFor="senha" className="label">
            Senha
          </label>
          <input
            id="senha"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="field"
          />
        </ActionForm>
      ) : (
        <p className="mt-4 text-muted">
          O painel está bloqueado porque ainda não há senha. Defina a variável{" "}
          <code className="font-semibold text-ink">ADMIN_PASSWORD</code> no servidor e reinicie o site.
        </p>
      )}
    </main>
  );
}
