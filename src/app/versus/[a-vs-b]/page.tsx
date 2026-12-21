import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getArticleBySlug, getRelatedArticles, getSiloSlugs } from "@/lib/content";
import { renderMdxContent } from "@/lib/mdx";
import { buildMetadata } from "@/lib/seo";
import { ArticleLayout } from "@/components/article/ArticleLayout";

export const dynamicParams = false;

export function generateStaticParams() {
  return getSiloSlugs("versus").map((slug) => ({ "a-vs-b": slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ "a-vs-b": string }>;
}): Promise<Metadata> {
  const resolved = await params;
  const article = getArticleBySlug("versus", resolved["a-vs-b"]);
  if (!article) return {};
  return buildMetadata({
    title: article.frontmatter.title,
    description: article.frontmatter.description,
    path: article.urlPath,
    image: article.frontmatter.featuredImage,
    imageAlt: article.frontmatter.featuredImageAlt || article.frontmatter.title,
    type: "article",
    publishedTime: article.frontmatter.publishedAt,
    modifiedTime: article.frontmatter.updatedAt,
    tags: article.frontmatter.tags,
  });
}

export default async function VersusArticlePage({
  params,
}: {
  params: Promise<{ "a-vs-b": string }>;
}) {
  const resolved = await params;
  const article = getArticleBySlug("versus", resolved["a-vs-b"]);
  if (!article) notFound();
  return (
    <ArticleLayout
      article={article}
      renderedMdx={await renderMdxContent(article.content)}
      related={getRelatedArticles(article, 3)}
    />
  );
}
