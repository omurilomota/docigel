import type { NextConfig } from "next";

const week = 60 * 60 * 24 * 7;

const nextConfig: NextConfig = {
  experimental: {
    // fotos de celular enviadas pelo painel
    serverActions: { bodySizeLimit: "12mb" },
  },
  async headers() {
    // Por padrão o Next manda o navegador conferir cada imagem a cada visita.
    const images = ["produtos", "linhas", "fotos", "marca", "clientes"].map((folder) => ({
      source: `/${folder}/:path*`,
      headers: [
        {
          key: "Cache-Control",
          value: `public, max-age=${week}, stale-while-revalidate=${week * 4}`,
        },
      ],
    }));
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      ...images,
    ];
  },
};

export default nextConfig;
