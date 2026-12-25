import type { ReactNode } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { MobileOrderBar, OrderPanel } from "@/components/OrderPanel";
import { getSettings } from "@/lib/catalog";

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const settings = await getSettings();
  return (
    <>
      <a
        href="#conteudo"
        className="absolute left-4 z-40 -translate-y-full rounded-b-md bg-brand px-4 py-2 font-semibold text-navy focus:translate-y-0"
      >
        Ir para o conteúdo
      </a>
      <Header />
      <main id="conteudo" className="min-h-[60vh]">
        {children}
      </main>
      <Footer settings={settings} />
      <MobileOrderBar />
      <OrderPanel />
    </>
  );
}
