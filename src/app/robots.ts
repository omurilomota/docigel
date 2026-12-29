import type { MetadataRoute } from "next";

const base = (process.env.SITE_URL || "https://docigel-commercial-catalog-developm.vercel.app").replace(/\/$/, "");

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api/", "/pedido"],
    },
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
