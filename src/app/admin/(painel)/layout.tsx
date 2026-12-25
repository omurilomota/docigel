import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { requireAdmin } from "@/lib/auth";
import { logout } from "../actions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Painel", robots: { index: false, follow: false } };

const links = [
  { href: "/admin", label: "Pedidos" },
  { href: "/admin/produtos", label: "Produtos" },
  { href: "/admin/categorias", label: "Linhas" },
  { href: "/admin/configuracoes", label: "Configurações" },
  { href: "/", label: "Ver site" },
];

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await requireAdmin();
  return (
    <>
      <header className="on-navy bg-navy text-white">
        <div className="wrap flex flex-wrap items-center gap-x-4 py-2">
          <Image src="/marca/docigel.webp" alt="Docigel" width={48} height={48} unoptimized />
          <nav aria-label="Painel" className="flex grow flex-wrap items-center text-[15px] font-medium">
            {links.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                prefetch={false}
                className="flex min-h-11 items-center px-3 text-white/85 hover:text-white"
              >
                {label}
              </Link>
            ))}
          </nav>
          <form action={logout}>
            <button type="submit" className="min-h-11 px-3 text-white/85 hover:text-white">
              Sair
            </button>
          </form>
        </div>
      </header>
      <main className="wrap py-8">{children}</main>
    </>
  );
}
