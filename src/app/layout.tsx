import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  display: "swap",
});

const description =
  "Catálogo da Docigel, distribuidora de doces em Junqueirópolis/SP: paçoca, pé de moleque, rapadura, suspiro, cocada e linha para sorvete. Monte a lista e peça pelo WhatsApp.";

export const metadata: Metadata = {
  metadataBase: process.env.SITE_URL ? new URL(process.env.SITE_URL) : undefined,
  title: {
    default: "Docigel | Catálogo de doces para revenda, Junqueirópolis/SP",
    template: "%s | Docigel",
  },
  description,
  applicationName: "Docigel",
  openGraph: { siteName: "Docigel", type: "website", locale: "pt_BR", description },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#252654" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={archivo.variable}>
      <body>{children}</body>
    </html>
  );
}
