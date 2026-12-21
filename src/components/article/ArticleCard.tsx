import Link from "next/link";
import { ArrowUpRight, Clock } from "lucide-react";
import type { ArticleSummary } from "@/lib/content";
import { SILOS, formatDisplayDate } from "@/lib/site";

interface ArticleCardProps {
  article: ArticleSummary;
}

export function ArticleCard({ article }: ArticleCardProps) {
  const silo = SILOS[article.silo];

  return (
    <article className="lab-card group flex flex-col overflow-hidden rounded-xl transition hover:-translate-y-0.5 hover:border-navy/40">
      <Link
        href={article.urlPath}
        className="relative block aspect-[16/9] overflow-hidden border-b border-border-subtle bg-muted"
      >
        <img
          src={article.frontmatter.featuredImage}
          alt={article.frontmatter.featuredImageAlt || article.frontmatter.title}
          width={1200}
          height={675}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
          loading="lazy"
        />
        <span className="absolute right-3 top-3 inline-flex items-baseline gap-0.5 rounded-lg bg-navy/95 px-2.5 py-1 font-mono text-xs font-bold text-white shadow-sm tabular-nums">
          {article.frontmatter.tallyScore.toFixed(1)}
          <span className="text-[9px] font-normal text-amber-300">/10</span>
        </span>
      </Link>

      <div className="flex flex-1 flex-col justify-between gap-4 p-5">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <Link
              href={silo.path}
              className="font-mono font-semibold uppercase tracking-wider text-amber-brand hover:underline"
            >
              {silo.shortLabel}
            </Link>
            <span className="inline-flex items-center gap-1 font-mono text-ink-muted">
              <Clock className="h-3 w-3" aria-hidden="true" />
              {article.readingTimeMinutes} min
            </span>
          </div>

          <h3 className="mt-2 font-display text-lg font-bold leading-snug text-ink">
            <Link
              href={article.urlPath}
              className="transition group-hover:text-navy"
            >
              {article.frontmatter.title}
            </Link>
          </h3>

          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            {article.frontmatter.description}
          </p>
        </div>

        <div className="flex items-center justify-between border-t border-border-subtle pt-3.5 text-xs">
          <span className="font-mono text-[11px] text-ink-muted">
            {formatDisplayDate(article.frontmatter.updatedAt)}
          </span>
          <Link
            href={article.urlPath}
            className="inline-flex items-center gap-1 font-semibold text-navy transition group-hover:text-amber-brand"
          >
            Read report
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
