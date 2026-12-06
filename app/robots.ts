import type { MetadataRoute } from "next";

const siteUrl = "https://bookverse-actmen.vercel.app";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/books", "/coming-soon", "/help"],
      disallow: ["/cart", "/library", "/login", "/book/"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
