import Image from "next/image";
import Link from "next/link";
import { company } from "@/data/empresa";
import type { Settings } from "@/lib/catalog";
import { buildWhatsAppUrl, formatPhone } from "@/lib/commerce";

export function Footer({ settings }: { settings: Settings }) {
  const link = "underline-offset-4 hover:underline";
  return (
    <footer className="on-navy bg-navy text-white/85">
      <div className="wrap grid grid-cols-2 gap-x-10 gap-y-8 py-10 lg:grid-cols-[auto_1.4fr_1fr_1fr]">
        <Image
          src="/marca/docigel.webp"
          alt="Docigel"
          width={92}
          height={92}
          unoptimized
          className="max-sm:col-span-2"
        />

        <div className="max-sm:col-span-2">
          <p className="font-semibold text-white">Atendimento comercial</p>
          <ul className="mt-2 space-y-1.5 text-[15px]">
            <li>
              WhatsApp{" "}
              <a href={buildWhatsAppUrl(settings.whatsapp)} target="_blank" rel="noreferrer" className={link}>
                {formatPhone(settings.whatsapp)}
              </a>
            </li>
            <li>
              <a href={`mailto:${settings.email}`} className={link}>
                {settings.email}
              </a>
            </li>
            <li className="max-w-xs">{settings.address}</li>
            {settings.hours && <li>{settings.hours}</li>}
          </ul>
        </div>

        <nav aria-label="Rodapé">
          <p className="font-semibold text-white">Navegação</p>
          <ul className="mt-2 space-y-1.5 text-[15px]">
            <li><Link href="/catalogo" className={link}>Catálogo</Link></li>
            <li><Link href="/pedido" className={link}>Meu pedido</Link></li>
            <li><Link href="/sobre" className={link}>Empresa</Link></li>
            <li><Link href="/contato" className={link}>Contato</Link></li>
          </ul>
        </nav>

        <div>
          <p className="font-semibold text-white">Redes sociais</p>
          <ul className="mt-2 space-y-1.5 text-[15px]">
            <li><a href={settings.instagramUrl} target="_blank" rel="noreferrer" className={link}>Instagram</a></li>
            <li><a href={settings.facebookUrl} target="_blank" rel="noreferrer" className={link}>Facebook</a></li>
          </ul>
        </div>
      </div>
      <div className="wrap text-sm">
        <div className="flex flex-wrap justify-between gap-x-6 gap-y-2 border-t border-white/15 py-5">
          <p>{company.tagline}</p>
          <a href={company.privacyUrl} target="_blank" rel="noreferrer" className={link}>
            Política de privacidade
          </a>
        </div>
      </div>
    </footer>
  );
}
