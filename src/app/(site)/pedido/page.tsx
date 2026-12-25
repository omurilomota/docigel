import type { Metadata } from "next";
import { OrderReview } from "@/components/OrderReview";
import { getCatalog, getSettings } from "@/lib/catalog";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Meu pedido",
  description: "Revise a lista e envie a solicitação de pedido para a Docigel pelo WhatsApp.",
  robots: { index: false },
};

export default async function OrderPage() {
  const [{ products }, settings] = await Promise.all([getCatalog(), getSettings()]);
  return (
    <div className="wrap pt-6 pb-16 sm:pt-9">
      <h1 className="mb-6 text-[1.75rem] font-bold sm:text-4xl">Meu pedido</h1>
      <OrderReview products={products} whatsapp={settings.whatsapp} />
    </div>
  );
}
