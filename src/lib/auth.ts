import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const ADMIN_COOKIE = "docigel_admin";
export const SESSION_SECONDS = 60 * 60 * 12;

function secret(): string {
  return process.env.ADMIN_SECRET || process.env.ADMIN_PASSWORD || "";
}

function safeEqual(a: string, b: string): boolean {
  const hash = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(hash(a), hash(b));
}

function sign(expires: string): string {
  return createHmac("sha256", secret()).update(`docigel-admin:${expires}`).digest("hex");
}

/** Sem ADMIN_PASSWORD no servidor, o painel fica bloqueado. */
export function adminConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD);
}

export function verifyPassword(password: string): boolean {
  return adminConfigured() && safeEqual(password, process.env.ADMIN_PASSWORD ?? "");
}

/** Validade e assinatura: o prazo vale no servidor, não só no navegador. */
export function createSession(): string {
  const expires = String(Date.now() + SESSION_SECONDS * 1000);
  return `${expires}.${sign(expires)}`;
}

export async function isAdmin(): Promise<boolean> {
  if (!adminConfigured()) return false;
  const [expires, signature] = ((await cookies()).get(ADMIN_COOKIE)?.value ?? "").split(".");
  if (!expires || !signature || !(Number(expires) > Date.now())) return false;
  return safeEqual(signature, sign(expires));
}

/**
 * Chame no início de TODA página e ação do painel, antes de ler dados. Só no
 * layout não basta: o Next envia o conteúdo da página mesmo que o layout a esconda.
 */
export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect("/admin/login");
}
