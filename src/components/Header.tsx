import Image from "next/image";
import Link from "next/link";
import { NavLink } from "./NavLink";
import { OrderButton } from "./OrderPanel";

export function Header() {
  return (
    <header className="on-navy z-30 bg-navy text-white md:sticky md:top-0">
      <div className="wrap flex h-[4.25rem] items-center gap-3 sm:gap-6">
        <Link href="/" prefetch={false} className="shrink-0 rounded-full">
          <Image
            src="/marca/docigel.webp"
            alt="Docigel, página inicial"
            width={56}
            height={56}
            unoptimized
            loading="eager"
          />
        </Link>
        <nav aria-label="Principal" className="flex items-center text-[15px] font-medium sm:gap-2">
          <NavLink href="/catalogo" prefetch>
            Catálogo
          </NavLink>
          <NavLink href="/sobre" className="max-sm:hidden">
            Empresa
          </NavLink>
          <NavLink href="/contato" className="max-[379px]:hidden">
            Contato
          </NavLink>
        </nav>
        <div className="ml-auto">
          <OrderButton />
        </div>
      </div>
    </header>
  );
}
