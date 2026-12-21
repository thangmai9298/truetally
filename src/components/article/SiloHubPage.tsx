import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { getArticlesBySilo } from "@/lib/content";
import { SILOS, type SiloSlug } from "@/lib/site";
import { buildBreadcrumbJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { ArticleCard } from "@/components/article/ArticleCard";

export function SiloHubPage({ silo }: { silo: SiloSlug }) {
  const def = SILOS[silo];
  const articles = getArticlesBySilo(silo);
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: def.label, path: def.path },
  ];

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-14">
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex items-center gap-1.5 text-xs text-ink-muted">
            <li>
              <Link href="/" className="hover:text-navy">
                Home
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-3.5 w-3.5" />
            </li>
            <li className="font-medium text-ink" aria-current="page">
              {def.label}
            </li>
          </ol>
        </nav>

        <header className="max-w-3xl border-b border-border-subtle pb-8">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-amber-brand">
            {def.eyebrow}
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold text-ink sm:text-5xl">
            {def.title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-ink-muted">
            {def.description}
          </p>
        </header>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <ArticleCard key={`${article.silo}-${article.slug}`} article={article} />
          ))}
        </div>
      </div>
    </>
  );
}
