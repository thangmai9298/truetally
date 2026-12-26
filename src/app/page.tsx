import Link from "next/link";
import { getAllArticles } from "@/lib/content";
import {
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TAGLINE,
  SILOS,
  SILO_LIST,
  formatDisplayDate,
  withBasePath,
} from "@/lib/site";
import { buildMetadata, buildWebsiteJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { CatalogFilterGrid } from "@/components/home/CatalogFilterGrid";

export const metadata = buildMetadata({
  title: `${SITE_NAME} — ${SITE_TAGLINE}`,
  description: SITE_DESCRIPTION,
  path: "/",
});

export default function HomePage() {
  const articles = getAllArticles();
  const heroArticle =
    articles.find((a) => a.slug === "herman-miller-aeron-remastered") ||
    articles[0];

  const catalogItems = articles.map((article) => ({
    slug: article.slug,
    silo: article.silo,
    siloLabel: SILOS[article.silo].label,
    urlPath: article.urlPath,
    title: article.frontmatter.title,
    description: article.frontmatter.description,
    featuredImage: article.frontmatter.featuredImage,
    featuredImageAlt:
      article.frontmatter.featuredImageAlt || article.frontmatter.title,
    tallyScore: article.frontmatter.tallyScore,
    updatedAt: article.frontmatter.updatedAt,
    updatedAtLabel: formatDisplayDate(article.frontmatter.updatedAt),
  }));

  return (
    <>
      <JsonLd data={buildWebsiteJsonLd()} />

      {/* 1. Full-Bleed Flat Hero — Bottom-left Source Serif 4 + 3px #f1f29f Butter Underline */}
      <section className="relative w-full overflow-hidden bg-dark-band text-pure-white">
        {heroArticle && (
          <img
            src={withBasePath(heroArticle.frontmatter.featuredImage)}
            alt=""
            aria-hidden="true"
            width={1200}
            height={675}
            className="absolute inset-0 h-full w-full object-cover opacity-20"
          />
        )}
        <div className="relative mx-auto flex min-h-[420px] max-w-[1280px] flex-col justify-end px-5 py-14 sm:px-12 sm:py-16">
          <div className="max-w-2xl">
            <h1 className="font-display text-[38px] font-normal leading-[1.23] text-pure-white sm:text-[52px]">
              Independent reviews, scored without hype
            </h1>
            <span className="butter-mark mt-4" aria-hidden="true" />
            <p className="mt-5 text-[18px] font-extralight leading-[1.44] tracking-[0.005em] text-pure-white/92">
              Transparent 10-point benchmarks covering ergonomic home-office
              hardware, zero-knowledge security software, and personal finance
              tools for US, UK, CA &amp; AU buyers.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href={heroArticle ? heroArticle.urlPath : "/reviews"}
                className="rounded-[4px] border border-pure-white px-6 py-3 text-[15px] font-normal tracking-[0.009em] text-pure-white transition hover:bg-pure-white hover:text-ink-black"
              >
                Read Featured Benchmark
              </Link>
              <Link
                href="/versus"
                className="rounded-[4px] px-4 py-3 text-[15px] font-normal text-pure-white underline underline-offset-4 hover:text-butter-highlight"
              >
                Compare head-to-head
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Category Filter Pills + 4-Column Catalog Grid */}
      <section className="mx-auto max-w-[1280px] px-5 py-14 sm:px-12 sm:py-16">
        <div className="mb-7">
          <span className="butter-mark mb-3" aria-hidden="true" />
          <h2 className="font-display text-[28px] font-normal leading-[1.3] text-ink-black sm:text-[32px]">
            Browse tested benchmarks
          </h2>
          <p className="mt-1.5 text-[16px] font-extralight text-charcoal">
            Filter the catalog by evaluation format—every score follows our public rubric.
          </p>
        </div>

        <CatalogFilterGrid items={catalogItems} />
      </section>

      {/* 3. Inverted Full-Width Dark Desaturated Green Band */}
      <section className="w-full bg-dark-band text-pure-white">
        <div className="mx-auto flex max-w-[1280px] flex-col justify-between gap-6 px-5 py-12 sm:px-12 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <h2 className="font-display text-[30px] font-normal leading-[1.27] text-pure-white sm:text-[38px]">
              Buy once with verifiable specs, warranties, and cryptographic audits.
            </h2>
            <p className="mt-3 text-[16px] font-extralight text-pure-white/85">
              Brands cannot pay to raise a TallyScore, preview verdicts, or remove documented drawbacks.
            </p>
          </div>
          <Link
            href="/about"
            className="shrink-0 text-[16px] font-normal text-pure-white underline decoration-butter-highlight decoration-[2px] underline-offset-8 hover:text-butter-highlight"
          >
            Read our 10-point rubric
          </Link>
        </div>
      </section>

      {/* 4. Four Editorial Silos Directory */}
      <section className="mx-auto max-w-[1280px] px-5 py-14 sm:px-12 sm:py-16">
        <div className="mb-8">
          <span className="butter-mark mb-3" aria-hidden="true" />
          <h2 className="font-display text-[28px] font-normal leading-[1.3] text-ink-black sm:text-[30px]">
            Editorial catalog sections
          </h2>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {SILO_LIST.map((silo) => {
            const count = articles.filter((a) => a.silo === silo.slug).length;
            return (
              <Link
                key={silo.slug}
                href={silo.path}
                className="group flex flex-col justify-between rounded-[4px] border border-ash bg-pure-white p-5 transition hover:border-ink-black"
              >
                <div>
                  <span className="inline-block rounded-[40px] border border-ash px-2.5 py-0.5 text-[12px] text-smoke">
                    {count} reports
                  </span>
                  <h3 className="mt-4 font-display text-[22px] font-normal text-ink-black group-hover:underline group-hover:underline-offset-4">
                    {silo.label}
                  </h3>
                  <p className="mt-2 text-[14px] leading-[1.5] text-charcoal">
                    {silo.description}
                  </p>
                </div>
                <span className="mt-5 text-[14px] font-normal text-ink-black underline underline-offset-4">
                  Explore section
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </>
  );
}
