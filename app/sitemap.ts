import type { MetadataRoute } from "next";

const siteUrl = "https://bookverse-actmen.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ["/", "/books", "/partners", "/coming-soon", "/help"];

  return routes.map((route) => ({
    url: `${siteUrl}${route}`,
    changeFrequency: route === "/" ? "weekly" : "monthly",
    priority: route === "/" ? 1 : route === "/books" ? 0.9 : route === "/partners" ? 0.8 : 0.6,
  }));
}
