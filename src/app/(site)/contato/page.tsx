import type { Metadata } from "next";
import { WhatsAppIcon } from "@/components/Icon";
import { faq } from "@/data/empresa";
import { getSettings } from "@/lib/catalog";
import { buildWhatsAppUrl, formatPhone } from "@/lib/commerce";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Contato",
  description: "WhatsApp, e-mail e endereço da Docigel em Junqueirópolis/SP, e dúvidas sobre revenda.",
  alternates: { canonical: "/contato" },
};

export default async function ContactPage() {
  const settings = await getSettings();
  const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Docigel, ${settings.address}`)}`;
  return (
    <div className="wrap grid gap-12 pt-6 pb-16 sm:pt-9 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-16">
      <div>
        <h1 className="text-[1.75rem] font-bold sm:text-4xl">Contato</h1>
        <a
          href={buildWhatsAppUrl(settings.whatsapp)}
          target="_blank"
          rel="noreferrer"
          className="btn btn-zap mt-6 min-h-13 text-lg"
        >
          <WhatsAppIcon />
          {formatPhone(settings.whatsapp)}
        </a>
        <dl className="mt-8 divide-y divide-line border-y border-line">
          <div className="py-3">
            <dt className="text-sm text-muted">E-mail</dt>
            <dd>
              <a href={`mailto:${settings.email}`} className="link">
                {settings.email}
              </a>
            </dd>
          </div>
          <div className="py-3">
            <dt className="text-sm text-muted">Endereço</dt>
            <dd>
              {settings.address}
              <br />
              <a href={map} target="_blank" rel="noreferrer" className="link">
                Abrir no mapa
              </a>
            </dd>
          </div>
          {settings.hours && (
            <div className="py-3">
              <dt className="text-sm text-muted">Horário</dt>
              <dd>{settings.hours}</dd>
            </div>
          )}
          <div className="py-3">
            <dt className="text-sm text-muted">Redes sociais</dt>
            <dd className="flex gap-5">
              <a href={settings.instagramUrl} target="_blank" rel="noreferrer" className="link">
                Instagram
              </a>
              <a href={settings.facebookUrl} target="_blank" rel="noreferrer" className="link">
                Facebook
              </a>
            </dd>
          </div>
        </dl>
      </div>

      <section aria-labelledby="duvidas">
        <h2 id="duvidas" className="text-2xl font-bold sm:text-3xl lg:mt-1.5">
          Dúvidas sobre revenda
        </h2>
        <dl className="mt-5 divide-y divide-line border-y border-line">
          {faq.map(({ question, answer }) => (
            <div key={question} className="py-4">
              <dt className="font-semibold">{question}</dt>
              <dd className="mt-1 max-w-2xl text-muted">{answer}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
