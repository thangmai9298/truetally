import Link from "next/link";
import { ArrowRight, BarChart3, BookOpen, GitCompareArrows, Trophy } from "lucide-react";
import { getAllArticles } from "@/lib/content";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, SILO_LIST } from "@/lib/site";
import { buildMetadata, buildWebsiteJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { ArticleCard } from "@/components/article/ArticleCard";

export const metadata = buildMetadata({
  title: `${SITE_NAME} — ${SITE_TAGLINE}`,
  description: SITE_DESCRIPTION,
  path: "/",
});

const SILO_ICONS = {
  reviews: BarChart3,
  best: Trophy,
  versus: GitCompareArrows,
  guides: BookOpen,
};

export default function HomePage() {
  const articles = getAllArticles();
  const topScored = [...articles]
    .sort((a, b) => b.frontmatter.tallyScore - a.frontmatter.tallyScore)
    .slice(0, 4);
  const heroArticle =
    articles.find((a) => a.slug === "herman-miller-aeron-remastered") ||
    topScored[0];

  return (
    <>
      <JsonLd data={buildWebsiteJsonLd()} />

      {/* Analytical Hero */}
      <section className="lab-grid-bg border-b border-border-subtle">
        <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-16">
          <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-navy/20 bg-surface px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-navy">
                <span className="h-2 w-2 rounded-full bg-amber-brand" aria-hidden="true" />
                Independent Testing · 10-Point Rubric
              </p>

              <h1 className="mt-4 font-display text-4xl font-bold leading-[1.08] text-ink sm:text-6xl">
                Buy with evidence, not{" "}
                <span className="text-navy">sponsored hype</span>.
              </h1>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
                Transparent benchmarks for ergonomic home-office hardware,
                zero-knowledge security software, and personal finance apps—built
                for US, UK, Canadian, and Australian buyers.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/reviews"
                  className="inline-flex items-center gap-2 rounded-lg bg-navy px-5 py-3 text-sm font-semibold text-white transition hover:bg-navy-dark"
                >
                  Explore In-Depth Reviews
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/versus"
                  className="inline-flex items-center gap-2 rounded-lg border border-border-strong bg-surface px-5 py-3 text-sm font-semibold text-ink transition hover:border-navy hover:text-navy"
                >
                  Compare Head-to-Head
                </Link>
              </div>
            </div>

            {/* Featured Benchmark Card */}
            {heroArticle && (
              <Link
                href={heroArticle.urlPath}
                className="lab-card group block overflow-hidden rounded-2xl border-t-4 border-t-amber-brand transition hover:-translate-y-0.5 hover:border-navy/40"
              >
                <div className="relative aspect-[16/9] overflow-hidden bg-muted">
                  <img
                    src={heroArticle.frontmatter.featuredImage}
                    alt={
                      heroArticle.frontmatter.featuredImageAlt ||
                      heroArticle.frontmatter.title
                    }
                    width={1200}
                    height={675}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                    fetchPriority="high"
                  />
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-semibold uppercase tracking-wider text-amber-brand">
                      Featured Benchmark
                    </span>
                    <span className="rounded bg-navy px-2 py-0.5 font-mono font-bold text-white tabular-nums">
                      {heroArticle.frontmatter.tallyScore.toFixed(1)} / 10
                    </span>
                  </div>
                  <h2 className="mt-2 font-display text-xl font-bold text-ink group-hover:text-navy">
                    {heroArticle.frontmatter.title}
                  </h2>
                  <p className="mt-1.5 text-sm text-ink-muted">
                    {heroArticle.frontmatter.verdict}
                  </p>
                </div>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Top TallyScores Leaderboard Strip */}
      <section className="border-b border-border-subtle bg-surface">
        <div className="mx-auto max-w-6xl px-5 py-6 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-navy">
              Highest-Scoring Benchmarks
            </h2>
            <Link
              href="/about"
              className="text-xs font-medium text-ink-muted hover:text-navy hover:underline"
            >
              How TallyScore works →
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {topScored.map((item) => (
              <Link
                key={`${item.silo}-${item.slug}`}
                href={item.urlPath}
                className="flex items-center justify-between gap-3 rounded-lg border border-border-subtle bg-canvas px-4 py-3 transition hover:border-navy/40"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-ink">
                    {item.frontmatter.title}
                  </p>
                  <p className="font-mono text-[10px] uppercase text-ink-muted">
                    /{item.silo}
                  </p>
                </div>
                <span className="shrink-0 rounded bg-navy px-2 py-1 font-mono text-xs font-bold text-white tabular-nums">
                  {item.frontmatter.tallyScore.toFixed(1)}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4 Silo Cards */}
      <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SILO_LIST.map((silo) => {
            const Icon = SILO_ICONS[silo.slug];
            const count = articles.filter((a) => a.silo === silo.slug).length;
            return (
              <Link
                key={silo.slug}
                href={silo.path}
                className="lab-card group flex flex-col justify-between rounded-xl p-5 transition hover:-translate-y-0.5 hover:border-navy/40"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted text-navy">
                      <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-[11px] text-ink-muted">
                      {count} reports
                    </span>
                  </div>
                  <h2 className="mt-4 font-display text-lg font-bold text-ink group-hover:text-navy">
                    {silo.label}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                    {silo.description}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-navy group-hover:text-amber-brand">
                  View silo
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Complete Index */}
      <section className="mx-auto max-w-6xl px-5 pb-8 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border-subtle pb-4">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-brand">
              Full Coverage
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold text-ink">
              Latest Reviews, Showdowns &amp; Guides
            </h2>
          </div>
          <span className="font-mono text-xs text-ink-muted">
            {articles.length} verified articles
          </span>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {articles.map((article) => (
            <ArticleCard key={`${article.silo}-${article.slug}`} article={article} />
          ))}
        </div>
      </section>
    </>
  );
}
