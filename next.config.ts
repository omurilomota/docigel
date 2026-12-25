import type { NextConfig } from "next";

const week = 60 * 60 * 24 * 7;

const nextConfig: NextConfig = {
  experimental: {
    // fotos de celular enviadas pelo painel
    serverActions: { bodySizeLimit: "12mb" },
  },
  async headers() {
    // Por padrão o Next manda o navegador conferir cada imagem a cada visita.
    return ["produtos", "linhas", "fotos", "marca", "clientes"].map((folder) => ({
      source: `/${folder}/:path*`,
      headers: [
        {
          key: "Cache-Control",
          value: `public, max-age=${week}, stale-while-revalidate=${week * 4}`,
        },
      ],
    }));
  },
};

export default nextConfig;
