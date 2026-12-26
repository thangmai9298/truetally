import Link from "next/link";
import { CalendarDays, Clock } from "lucide-react";
import type { ArticleDocument, ArticleSummary } from "@/lib/content";
import {
  AFFILIATE_DISCLOSURE_SHORT,
  SILOS,
  formatDisplayDate,
  getScoreLabel,
  withBasePath,
} from "@/lib/site";
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildProductReviewJsonLd,
} from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { ProsConsBox } from "@/components/mdx/ProsConsBox";
import { formatPublicMediaCredit, getMediaCreditForPath } from "@/lib/media";
import { ArticleCard } from "./ArticleCard";

function extractTocHeadings(markdown: string): { text: string; id: string }[] {
  const headings: { text: string; id: string }[] = [];
  for (const line of markdown.split(/\r?\n/)) {
    const m = line.match(/^##\s+(.+?)\s*$/);
    if (!m) continue;
    const text = m[1].replace(/[`*_~]/g, "").trim();
    const id = text
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-");
    if (text && id) headings.push({ text, id });
  }
  return headings;
}

export function ArticleLayout({
  article,
  renderedMdx,
  related,
}: {
  article: ArticleDocument;
  renderedMdx: React.ReactNode;
  related: ArticleSummary[];
}) {
  const { frontmatter, silo, urlPath, readingTimeMinutes } = article;
  const siloDef = SILOS[silo];
  const mediaCredit = getMediaCreditForPath(frontmatter.featuredImage);
  const toc = extractTocHeadings(article.content);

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

      <article className="mx-auto max-w-[1040px] px-5 py-10 sm:px-12 sm:py-14">
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex flex-wrap items-center gap-2 text-[14px] text-smoke">
            <li>
              <Link href="/" className="hover:text-ink-black">Home</Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href={siloDef.path} className="hover:text-ink-black">{siloDef.label}</Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-ink-black" aria-current="page">{frontmatter.title}</li>
          </ol>
        </nav>

        <header className="border-b border-ash pb-8">
          <div className="flex flex-wrap items-center gap-3 text-[13px]">
            <Link
              href={siloDef.path}
              className="rounded-[40px] border border-charcoal bg-pure-white px-3.5 py-1 text-ink-black hover:bg-ink-black hover:text-pure-white"
            >
              {siloDef.shortLabel}
            </Link>
            <span className="text-smoke">{frontmatter.pillar}</span>
          </div>

          <h1 className="mt-4 font-display text-[36px] font-normal leading-[1.23] text-ink-black sm:text-[50px]">
            {frontmatter.title}
          </h1>
          <span className="butter-mark mt-4" aria-hidden="true" />

          <p className="mt-4 max-w-3xl text-[18px] font-extralight leading-[1.5] text-charcoal">
            {frontmatter.description}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px] text-smoke">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5 text-ink-black" aria-hidden="true" />
              Updated{" "}
              <time dateTime={frontmatter.updatedAt} className="text-ink-black">
                {formatDisplayDate(frontmatter.updatedAt)}
              </time>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-ink-black" aria-hidden="true" />
              {readingTimeMinutes} min read
            </span>
            <span className="rounded-[40px] border border-ash bg-pure-white px-3 py-0.5 font-mono text-[12px] text-ink-black tabular-nums">
              TallyScore {frontmatter.tallyScore.toFixed(1)}/10 · {getScoreLabel(frontmatter.tallyScore)}
            </span>
          </div>

          {frontmatter.affiliateDisclosure && (
            <p className="mt-5 rounded-[4px] border border-ash bg-pure-white px-4 py-3 text-[13px] leading-[1.5] text-charcoal">
              <strong className="font-medium text-ink-black">Disclosure:</strong>{" "}
              {AFFILIATE_DISCLOSURE_SHORT}{" "}
              <Link href="/affiliate-disclosure" className="underline underline-offset-2 text-ink-black">
                Read policy
              </Link>
              .
            </p>
          )}

          <figure className="mt-7 rounded-[4px] border border-ash bg-pure-white p-1">
            <img
              src={withBasePath(frontmatter.featuredImage)}
              alt={frontmatter.featuredImageAlt || frontmatter.title}
              width={1200}
              height={675}
              className="aspect-[16/9] w-full rounded-[4px] object-cover"
              fetchPriority="high"
            />
            {mediaCredit && (
              <figcaption className="px-2 py-1.5 text-[12px] text-smoke">
                Photo: {formatPublicMediaCredit(mediaCredit)}
              </figcaption>
            )}
          </figure>

          <ProsConsBox
            title={`Quick Verdict · TallyScore ${frontmatter.tallyScore.toFixed(1)}/10`}
            pros={frontmatter.pros}
            cons={frontmatter.cons}
            verdict={frontmatter.verdict}
          />
        </header>

        {toc.length >= 2 && (
          <nav
            aria-label="Jump to section"
            className="mt-8 rounded-[4px] border border-ash bg-pure-white px-5 py-4"
          >
            <p className="text-[12px] font-medium uppercase tracking-[0.06em] text-smoke">
              Jump to Section
            </p>
            <ol className="mt-2.5 grid gap-1.5 text-[14px] text-ink-black sm:grid-cols-2">
              {toc.map((h) => (
                <li key={h.id}>
                  <a href={`#${h.id}`} className="hover:underline underline-offset-4">
                    {h.text}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}

        <div className="tally-prose prose prose-neutral mx-auto mt-8 max-w-none">
          {renderedMdx}
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-ash pt-6">
          <span className="text-[13px] text-smoke">Topics:</span>
          {frontmatter.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-[40px] border border-ash bg-pure-white px-3 py-1 text-[12px] text-charcoal"
            >
              {tag}
            </span>
          ))}
        </div>

        <section
          aria-labelledby="faq-heading"
          className="mt-12 rounded-[4px] border border-ash bg-pure-white p-6 sm:p-8"
        >
          <span className="butter-mark mb-3" aria-hidden="true" />
          <h2 id="faq-heading" className="font-display text-[28px] font-normal text-ink-black">
            Frequently Asked Questions
          </h2>
          <div className="mt-5 divide-y divide-ash">
            {frontmatter.faq.map((item, idx) => (
              <details key={idx} open={idx === 0} className="group py-4 first:pt-0 last:pb-0">
                <summary className="cursor-pointer list-none font-display text-[19px] font-normal text-ink-black">
                  <span className="flex items-start justify-between gap-4">
                    <span>{item.question}</span>
                    <span className="font-mono text-sm text-smoke group-open:rotate-45" aria-hidden="true">+</span>
                  </span>
                </summary>
                <p className="mt-2 pr-6 text-[15px] leading-[1.5] text-charcoal">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </section>

        {related.length > 0 && (
          <section className="mt-14">
            <div className="flex items-end justify-between border-b border-ash pb-4">
              <div>
                <span className="butter-mark mb-2" aria-hidden="true" />
                <h2 className="font-display text-[26px] font-normal text-ink-black">
                  More from the catalog
                </h2>
              </div>
              <Link href={siloDef.path} className="text-[14px] text-ink-black underline underline-offset-4">
                All {siloDef.label}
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
