"use client";

import { useState } from "react";
import Link from "next/link";
import { SILO_LIST, withBasePath } from "@/lib/site";

export interface CatalogItem {
  slug: string;
  silo: string;
  siloLabel: string;
  urlPath: string;
  title: string;
  description: string;
  featuredImage: string;
  featuredImageAlt: string;
  tallyScore: number;
  updatedAt: string;
  updatedAtLabel: string;
}

export function CatalogFilterGrid({ items }: { items: CatalogItem[] }) {
  const [selectedSilo, setSelectedSilo] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"recent" | "score">("recent");

  const filtered =
    selectedSilo === "all"
      ? items
      : items.filter((item) => item.silo === selectedSilo);

  const visible = [...filtered].sort((a, b) => {
    const timeDiff = Date.parse(b.updatedAt) - Date.parse(a.updatedAt);
    const scoreDiff = b.tallyScore - a.tallyScore;
    if (sortBy === "score") {
      return scoreDiff !== 0 ? scoreDiff : timeDiff;
    }
    return timeDiff !== 0 ? timeDiff : scoreDiff;
  });

  const pills = [
    { slug: "all", label: "All Benchmarks" },
    ...SILO_LIST.map((s) => ({ slug: s.slug, label: s.label })),
  ];

  const sortOptions: { value: "recent" | "score"; label: string }[] = [
    { value: "recent", label: "Recently Updated" },
    { value: "score", label: "Highest TallyScore" },
  ];

  return (
    <div>
      {/* 40px-radius Category Nav Pills + Sort Toggle */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Filter catalog by silo"
          className="flex items-center gap-3 overflow-x-auto pb-2 lg:pb-0"
        >
          {pills.map((pill) => {
            const active = selectedSilo === pill.slug;
            return (
              <button
                key={pill.slug}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedSilo(pill.slug)}
                className={`whitespace-nowrap rounded-[40px] border px-6 py-3 text-[14px] font-normal tracking-[0.009em] transition ${
                  active
                    ? "border-ink-black bg-ink-black text-pure-white"
                    : "border-charcoal bg-pure-white text-ink-black hover:border-ink-black"
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>

        <div
          role="group"
          aria-label="Sort catalog"
          className="flex shrink-0 flex-wrap items-center gap-2"
        >
          {sortOptions.map((option) => {
            const active = sortBy === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => setSortBy(option.value)}
                className={`whitespace-nowrap rounded-[40px] border px-4 py-2 text-[13px] transition ${
                  active
                    ? "border-ink-black bg-ink-black text-pure-white"
                    : "border-ash bg-pure-white text-charcoal hover:border-ink-black hover:text-ink-black"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4-column Catalog Card Grid — 4px radius, 4px padding, 1px #dadada, ZERO shadow */}
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {visible.map((item) => (
          <article key={item.urlPath} className="group flex flex-col">
            <Link
              href={item.urlPath}
              className="block rounded-[4px] border border-ash bg-pure-white p-1 transition hover:border-charcoal"
            >
              <img
                src={withBasePath(item.featuredImage)}
                alt={item.featuredImageAlt}
                width={1200}
                height={675}
                className="aspect-[4/3] w-full rounded-[4px] object-cover"
                loading="lazy"
              />
            </Link>

            <div className="mt-3 flex items-center justify-between gap-2 text-[13px] text-smoke">
              <span>{item.siloLabel}</span>
              <span className="rounded-[40px] border border-ash bg-pure-white px-2.5 py-0.5 font-mono text-[11px] text-ink-black tabular-nums">
                {item.tallyScore.toFixed(1)}/10
              </span>
            </div>

            <h3 className="mt-1.5 font-display text-[20px] font-normal leading-[1.3] text-ink-black">
              <Link
                href={item.urlPath}
                className="hover:underline hover:underline-offset-4"
              >
                {item.title}
              </Link>
            </h3>
            <p className="mt-1.5 line-clamp-2 text-[14px] leading-[1.5] text-charcoal">
              {item.description}
            </p>
            <p className="mt-2 text-[13px] text-smoke">{item.updatedAtLabel}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
