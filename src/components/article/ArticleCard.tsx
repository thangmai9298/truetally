import Link from "next/link";
import type { ArticleSummary } from "@/lib/content";
import { SILOS, formatDisplayDate, withBasePath } from "@/lib/site";

export function ArticleCard({ article }: { article: ArticleSummary }) {
  const silo = SILOS[article.silo];

  return (
    <article className="group flex flex-col">
      <Link
        href={article.urlPath}
        className="block rounded-[4px] border border-ash bg-pure-white p-1 transition hover:border-charcoal"
      >
        <img
          src={withBasePath(article.frontmatter.featuredImage)}
          alt={article.frontmatter.featuredImageAlt || article.frontmatter.title}
          width={1200}
          height={675}
          className="aspect-[4/3] w-full rounded-[4px] object-cover"
          loading="lazy"
        />
      </Link>

      <div className="mt-3 flex items-center justify-between gap-2 text-[13px] text-smoke">
        <Link href={silo.path} className="hover:text-ink-black hover:underline">
          {silo.shortLabel}
        </Link>
        <span className="rounded-[40px] border border-ash bg-pure-white px-2.5 py-0.5 font-mono text-[11px] text-ink-black tabular-nums">
          {article.frontmatter.tallyScore.toFixed(1)}/10
        </span>
      </div>

      <h3 className="mt-1.5 font-display text-[21px] font-normal leading-[1.3] text-ink-black">
        <Link href={article.urlPath} className="hover:underline hover:underline-offset-4">
          {article.frontmatter.title}
        </Link>
      </h3>

      <p className="mt-1.5 line-clamp-2 text-[14px] leading-[1.5] text-charcoal">
        {article.frontmatter.description}
      </p>

      <p className="mt-2 text-[13px] text-smoke">
        {formatDisplayDate(article.frontmatter.updatedAt)}
      </p>
    </article>
  );
}
