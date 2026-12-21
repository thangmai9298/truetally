import Link from "next/link";
import { CalendarDays, ChevronRight, Clock, ShieldCheck } from "lucide-react";
import type { ArticleDocument, ArticleSummary } from "@/lib/content";
import {
  AFFILIATE_DISCLOSURE_SHORT,
  SILOS,
  formatDisplayDate,
  getScoreLabel,
} from "@/lib/site";
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildProductReviewJsonLd,
} from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { ProsConsBox } from "@/components/mdx/ProsConsBox";
import { ArticleCard } from "./ArticleCard";

interface ArticleLayoutProps {
  article: ArticleDocument;
  renderedMdx: React.ReactNode;
  related: ArticleSummary[];
}

export function ArticleLayout({
  article,
  renderedMdx,
  related,
}: ArticleLayoutProps) {
  const { frontmatter, silo, urlPath, readingTimeMinutes } = article;
  const siloDef = SILOS[silo];

  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: siloDef.label, path: siloDef.path },
    { name: frontmatter.title, path: urlPath },
  ];

  const schemaInput = {
    urlPath,
    title: frontmatter.title,
    description: frontmatter.description,
    publishedAt: frontmatter.publishedAt,
    updatedAt: frontmatter.updatedAt,
    pillar: frontmatter.pillar,
    featuredImage: frontmatter.featuredImage,
    tags: frontmatter.tags,
    faq: frontmatter.faq,
    tallyScore: frontmatter.tallyScore,
    verdict: frontmatter.verdict,
    productMeta: frontmatter.productMeta,
  };

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <JsonLd data={buildArticleJsonLd(schemaInput)} />
      <JsonLd data={buildFaqJsonLd(frontmatter.faq)} />
      <JsonLd data={buildProductReviewJsonLd(schemaInput)} />

      <article className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-12">
        <nav aria-label="Breadcrumb" className="mb-5">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs text-ink-muted">
            <li>
              <Link href="/" className="hover:text-navy">
                Home
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-3.5 w-3.5" />
            </li>
            <li>
              <Link href={siloDef.path} className="hover:text-navy">
                {siloDef.label}
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-3.5 w-3.5" />
            </li>
            <li className="font-medium text-ink" aria-current="page">
              {frontmatter.title}
            </li>
          </ol>
        </nav>

        <header className="border-b border-border-subtle pb-8">
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <Link
              href={siloDef.path}
              className="rounded bg-navy px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-white"
            >
              {siloDef.shortLabel}
            </Link>
            <span className="font-medium text-ink-muted">
              {frontmatter.pillar}
            </span>
          </div>

          <h1 className="mt-4 font-display text-3xl font-bold leading-tight text-ink sm:text-5xl">
            {frontmatter.title}
          </h1>

          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-ink-muted">
            {frontmatter.description}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ink-muted">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5 text-navy" aria-hidden="true" />
              Updated{" "}
              <time dateTime={frontmatter.updatedAt} className="font-medium text-ink">
                {formatDisplayDate(frontmatter.updatedAt)}
              </time>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-navy" aria-hidden="true" />
              {readingTimeMinutes} min read
            </span>
            <span className="font-mono text-[11px] font-semibold text-amber-brand tabular-nums">
              TallyScore: {frontmatter.tallyScore.toFixed(1)}/10 ·{" "}
              {getScoreLabel(frontmatter.tallyScore)}
            </span>
          </div>

          {frontmatter.affiliateDisclosure && (
            <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-border-subtle bg-muted/70 px-4 py-3 text-xs leading-relaxed text-ink-muted">
              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-navy"
                aria-hidden="true"
              />
              <p>
                <strong className="text-ink">Editorial Disclosure:</strong>{" "}
                {AFFILIATE_DISCLOSURE_SHORT}{" "}
                <Link
                  href="/affiliate-disclosure"
                  className="font-semibold text-navy underline underline-offset-2"
                >
                  Read policy
                </Link>
                .
              </p>
            </div>
          )}

          {/* 16:9 Lab Hero Graphic */}
          <figure className="lab-card mt-7 overflow-hidden rounded-xl">
            <img
              src={frontmatter.featuredImage}
              alt={frontmatter.featuredImageAlt || frontmatter.title}
              width={1200}
              height={675}
              className="aspect-[16/9] w-full object-cover"
              fetchPriority="high"
            />
          </figure>

          {/* Above-the-fold quick verdict & Pros/Cons */}
          <ProsConsBox
            title={`Quick Verdict · TallyScore ${frontmatter.tallyScore.toFixed(1)}/10`}
            pros={frontmatter.pros}
            cons={frontmatter.cons}
            verdict={frontmatter.verdict}
          />
        </header>

        <div className="tally-prose prose prose-slate mx-auto mt-10 max-w-none">
          {renderedMdx}
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-border-subtle pt-6">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Topics:
          </span>
          {frontmatter.tags.map((tag) => (
            <span
              key={tag}
              className="rounded border border-border-subtle bg-surface px-2.5 py-0.5 font-mono text-xs text-ink-muted"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Structured FAQ matching FAQPage JSON-LD */}
        <section
          aria-labelledby="faq-heading"
          className="lab-card mt-12 rounded-xl p-6 sm:p-8"
        >
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-brand">
            Verified Q&amp;A
          </p>
          <h2
            id="faq-heading"
            className="mt-1 font-display text-2xl font-bold text-ink sm:text-3xl"
          >
            Frequently Asked Questions
          </h2>
          <div className="mt-6 divide-y divide-border-subtle">
            {frontmatter.faq.map((item, idx) => (
              <details
                key={idx}
                open={idx === 0}
                className="group py-4 first:pt-0 last:pb-0"
              >
                <summary className="cursor-pointer list-none font-display text-base font-semibold text-ink transition hover:text-navy sm:text-lg">
                  <span className="flex items-start justify-between gap-4">
                    <span>{item.question}</span>
                    <span
                      className="mt-0.5 font-mono text-sm text-amber-brand transition group-open:rotate-45"
                      aria-hidden="true"
                    >
                      +
                    </span>
                  </span>
                </summary>
                <p className="mt-2.5 pr-6 text-sm leading-relaxed text-ink-muted">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* Related reports strictly inside TrueTally */}
        {related.length > 0 && (
          <section className="mt-14">
            <div className="flex items-end justify-between gap-4 border-b border-border-subtle pb-4">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-brand">
                  Related Benchmarks
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-ink">
                  More from TrueTally Lab
                </h2>
              </div>
              <Link
                href={siloDef.path}
                className="text-xs font-semibold text-navy hover:text-amber-brand hover:underline"
              >
                All {siloDef.label} →
              </Link>
            </div>
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {related.map((item) => (
                <ArticleCard key={`${item.silo}-${item.slug}`} article={item} />
              ))}
            </div>
          </section>
        )}
      </article>
    </>
  );
}
