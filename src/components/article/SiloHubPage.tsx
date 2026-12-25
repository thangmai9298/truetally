import Link from "next/link";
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
      <div className="mx-auto max-w-[1280px] px-5 py-12 sm:px-12 sm:py-16">
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex items-center gap-2 text-[14px] text-smoke">
            <li>
              <Link href="/" className="hover:text-ink-black">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-ink-black" aria-current="page">
              {def.label}
            </li>
          </ol>
        </nav>

        <header className="max-w-3xl border-b border-ash pb-8">
          <span className="butter-mark mb-3" aria-hidden="true" />
          <p className="text-[14px] text-smoke">{def.eyebrow}</p>
          <h1 className="mt-2 font-display text-[36px] font-normal leading-[1.23] text-ink-black sm:text-[48px]">
            {def.title}
          </h1>
          <p className="mt-4 text-[16px] font-extralight leading-[1.5] text-charcoal">
            {def.description}
          </p>
        </header>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <ArticleCard key={`${article.silo}-${article.slug}`} article={article} />
          ))}
        </div>
      </div>
    </>
  );
}
