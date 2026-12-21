import type { MetadataRoute } from "next";
import { getAllArticles } from "@/lib/content";
import { SITE_URL, SILO_LIST } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const articles = getAllArticles();
  const latestModified = articles[0]
    ? new Date(articles[0].frontmatter.updatedAt)
    : new Date("2026-12-21");

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: latestModified, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/about`, lastModified: latestModified, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/affiliate-disclosure`, lastModified: latestModified, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/privacy-policy`, lastModified: latestModified, changeFrequency: "yearly", priority: 0.3 },
  ];

  const siloRoutes: MetadataRoute.Sitemap = SILO_LIST.map((silo) => {
    const mod = articles.find((a) => a.silo === silo.slug);
    return {
      url: `${SITE_URL}${silo.path}`,
      lastModified: mod ? new Date(mod.frontmatter.updatedAt) : latestModified,
      changeFrequency: "weekly",
      priority: 0.85,
    };
  });

  const articleRoutes: MetadataRoute.Sitemap = articles.map((article) => ({
    url: `${SITE_URL}${article.urlPath}`,
    lastModified: new Date(article.frontmatter.updatedAt),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...siloRoutes, ...articleRoutes];
}
