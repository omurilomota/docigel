import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ClientLogos } from "@/components/ClientLogos";
import { Photo } from "@/components/Photo";
import { regions } from "@/data/empresa";

export const metadata: Metadata = {
  title: "A empresa",
  description:
    "A história da Docigel, distribuidora de doces de Junqueirópolis/SP que atende o varejo do interior paulista desde 1980.",
  alternates: { canonical: "/sobre" },
};

export default function AboutPage() {
  return (
    <div className="pb-16">
      <div className="wrap grid gap-8 pt-6 sm:pt-9 md:grid-cols-2 md:gap-12">
        <div>
          <h1 className="text-[1.75rem] font-bold sm:text-4xl">A empresa</h1>
          <div className="mt-5 max-w-xl space-y-4 text-[17px]">
            <p>
              Na década de 70, Ocimar Pereira Lopes começou a trabalhar como doceiro na Alta Paulista,
              vendendo para bares, restaurantes e armazéns. Percebeu que faltava variedade e qualidade
              nesse mercado e, em 1980, fundou a Docimar Alimentos.
            </p>
            <p>
              Em 1990, com mais produtos no mix e a entrada na linha para sorvete, surgiu a Docigel
              Alimentos.
            </p>
            <p>
              Hoje a distribuidora fica em Junqueirópolis e atende mais de 390 clientes em mais de 90
              cidades, de mercearias a redes de supermercados. O portfólio passa de 100 itens, cerca de 20
              deles para sorvete.
            </p>
          </div>
          <Link href="/catalogo" prefetch className="btn btn-navy mt-7">
            Ver catálogo
          </Link>
        </div>
        <Photo
          name="fachada"
          alt="Fachada da Docigel Distribuidora de Alimentos, com vista aérea do galpão em destaque"
          sizes="(min-width: 1240px) 580px, (min-width: 768px) 48vw, 100vw"
          priority
          className="h-auto w-full self-start rounded-lg"
        />
      </div>

      <section className="mt-14 border-t border-line" aria-labelledby="regioes">
        <div className="wrap grid items-center gap-8 pt-12 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-12">
          <div>
            <h2 id="regioes" className="text-2xl font-bold sm:text-3xl">
              Regiões atendidas
            </h2>
            <ul className="mt-5 divide-y divide-line border-y border-line text-[17px]">
              {regions.map((region) => (
                <li key={region} className="py-2.5">
                  {region}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-muted">
              Sua cidade não está em uma dessas regiões?{" "}
              <Link href="/contato" className="link">
                Fale com a equipe
              </Link>
            </p>
          </div>
          <Image
            src="/fotos/regioes.webp"
            alt="Mapa do estado de São Paulo com o oeste paulista, área atendida, em amarelo"
            width={1000}
            height={591}
            unoptimized
            className="h-auto w-full"
          />
        </div>
      </section>

      <section className="wrap mt-14" aria-labelledby="clientes">
        <h2 id="clientes" className="text-2xl font-bold sm:text-3xl">
          Redes que vendem Docigel
        </h2>
        <ClientLogos className="mt-5 lg:grid-cols-6" />
      </section>
    </div>
  );
}
