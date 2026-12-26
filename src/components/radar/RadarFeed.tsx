"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import type { RadarItem, RadarSource } from "@/lib/radar";
import { withBasePath } from "@/lib/site";

const SOURCE_TABS: { key: "all" | RadarSource; label: string }[] = [
  { key: "all", label: "All Sources" },
  { key: "direct-rss", label: "Direct Press" },
  { key: "reddit", label: "Reddit Viral" },
  { key: "google-news", label: "Google News" },
  { key: "google-trends", label: "Google Trends" },
];

const SILO_FILTERS = [
  { key: "all", label: "All Silos" },
  { key: "reviews", label: "Reviews" },
  { key: "best", label: "Best Of" },
  { key: "versus", label: "Versus" },
  { key: "guides", label: "Guides" },
];

function formatShortDate(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(d);
}

function buildCopyPrompt(item: RadarItem) {
  return [
    `# TrueTally Rewrite Brief`,
    `- **Source Headline:** ${item.title}`,
    `- **Source:** ${item.sourceLabel} (${item.engagement.metric})`,
    `- **Reference URL:** ${item.url}`,
    `- **Target Silo:** /${item.suggestedSilo}`,
    `- **Rewrite Angle:** ${item.rewriteAngle}`,
    `- **Target Keywords:** ${item.keywords.join(", ")}`,
    `- **Requirements:** Original US/UK/CA/AU evaluation, 140-160 char description, 10-point tallyScore, pros/cons/verdict, >=3 FAQs, rel="sponsored nofollow noopener" on affiliate CTAs, zero copied prose.`,
  ].join("\n");
}

export function RadarFeed({ items }: { items: RadarItem[] }) {
  const [sourceFilter, setSourceFilter] = useState<"all" | RadarSource>("all");
  const [siloFilter, setSiloFilter] = useState("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (sourceFilter !== "all" && item.source !== sourceFilter) return false;
      if (siloFilter !== "all" && item.suggestedSilo !== siloFilter) return false;
      return true;
    });
  }, [items, sourceFilter, siloFilter]);

  async function handleCopy(item: RadarItem) {
    try {
      await navigator.clipboard.writeText(buildCopyPrompt(item));
      setCopiedId(item.id);
      setTimeout(() => setCopiedId((prev) => (prev === item.id ? null : prev)), 1800);
    } catch {
      setCopiedId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Binary radius filter bar: 40px pills on 4px catalog surface */}
      <div className="lab-card flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter by source">
          {SOURCE_TABS.map((tab) => {
            const active = sourceFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSourceFilter(tab.key)}
                className={`cursor-pointer rounded-[40px] px-4 py-1.5 text-[13px] transition ${
                  active
                    ? "bg-ink-black text-pure-white"
                    : "border border-ash bg-cream-paper text-charcoal hover:border-ink-black hover:text-ink-black"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-2" aria-label="Filter by silo">
          {SILO_FILTERS.map((s) => {
            const active = siloFilter === s.key;
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => setSiloFilter(s.key)}
                className={`cursor-pointer rounded-[40px] px-3 py-1 text-[12px] transition ${
                  active
                    ? "border border-ink-black bg-butter-highlight text-ink-black"
                    : "border border-ash bg-pure-white text-smoke hover:border-ink-black hover:text-ink-black"
                }`}
              >
                {s.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-smoke">
        <span className="tabular-nums">Showing {filtered.length} of {items.length} curated leads</span>
        <span>Ranked by engagement &amp; recency</span>
      </div>

      {filtered.length === 0 ? (
        <div className="lab-card p-10 text-center">
          <p className="font-display text-[22px] text-ink-black">
            No leads match those filters.
          </p>
          <p className="mt-2 text-[14px] text-smoke">
            Switch source or silo filters to inspect all collected items.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map((item) => (
            <article key={item.id} className="lab-card flex flex-col p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ash pb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-[40px] border border-ash bg-cream-paper px-2.5 py-0.5 font-mono text-[11px] text-charcoal">
                    {item.sourceLabel}
                  </span>
                  <span
                    className={`rounded-[40px] px-2.5 py-0.5 text-[11px] ${
                      item.relevance === "niche-match"
                        ? "bg-butter-highlight text-ink-black"
                        : "border border-ash text-smoke"
                    }`}
                  >
                    {item.relevance === "niche-match" ? "Niche Match" : "Macro Trend"}
                  </span>
                </div>
                <span className="font-mono text-[13px] font-medium text-ink-black tabular-nums">
                  {item.hotScore}/100
                </span>
              </div>

              {item.imageUrl && (
                <a
                  href={item.url}
                  target="_blank"
                  rel="nofollow noopener noreferrer"
                  className="mt-4 block overflow-hidden rounded-[4px] border border-ash bg-cream-paper"
                >
                  <img
                    src={withBasePath(item.imageUrl)}
                    alt={item.title}
                    loading="lazy"
                    className="aspect-[16/9] w-full object-cover transition duration-300 hover:opacity-90"
                  />
                </a>
              )}

              <h2 className="mt-4 font-display text-[21px] leading-[1.3] text-ink-black">
                <a
                  href={item.url}
                  target="_blank"
                  rel="nofollow noopener noreferrer"
                  className="hover:underline hover:underline-offset-4"
                >
                  {item.title}
                </a>
              </h2>

              <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[12px] text-smoke tabular-nums">
                <span>{item.engagement.metric}</span>
                <span>·</span>
                <span>{formatShortDate(item.publishedAt)}</span>
                <span>·</span>
                <Link
                  href={`/${item.suggestedSilo}`}
                  className="text-ink-black underline underline-offset-2"
                >
                  /{item.suggestedSilo}
                </Link>
              </div>

              <p className="mt-4 rounded-[4px] border-l-[3px] border-butter-highlight bg-cream-paper px-3.5 py-2.5 text-[14px] leading-[1.5] text-charcoal">
                <strong className="font-medium text-ink-black">Rewrite Angle: </strong>
                {item.rewriteAngle}
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {item.keywords.map((kw) => (
                  <span
                    key={kw}
                    className="rounded-[40px] border border-ash bg-pure-white px-2.5 py-0.5 font-mono text-[11px] text-smoke"
                  >
                    {kw}
                  </span>
                ))}
              </div>

              <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
                <a
                  href={item.url}
                  target="_blank"
                  rel="nofollow noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[13px] text-ink-black underline underline-offset-4 hover:text-charcoal"
                >
                  Original Source
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={() => handleCopy(item)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-[4px] bg-ink-black px-4 py-2 text-[13px] text-pure-white transition hover:bg-charcoal"
                >
                  {copiedId === item.id ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      Copied Brief
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      Copy Brief
                    </>
                  )}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
