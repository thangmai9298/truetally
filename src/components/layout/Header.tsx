"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { SITE_NAME, SILO_LIST } from "@/lib/site";

export interface CatalogSearchEntry {
  title: string;
  urlPath: string;
  siloLabel: string;
  score: number;
}

export function Header({ entries = [] }: { entries?: CatalogSearchEntry[] }) {
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries.slice(0, 5);
    return entries
      .filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.siloLabel.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [entries, query]);

  return (
    <header className="w-full border-b border-ash bg-cream-paper">
      {/* 1. Slim Announcement Strip */}
      <div className="mx-auto max-w-[1280px] px-5 pt-2.5 text-center sm:px-12">
        <p className="text-[13px] tracking-[0.009em] text-ink-black sm:text-[14px]">
          Independent 10-point lab benchmarks across home-office hardware, security &amp; finance.{" "}
          <Link href="/about" className="underline underline-offset-2 hover:text-charcoal">
            Scoring methodology
          </Link>
        </p>
      </div>

      {/* 2. Primary Header Row: Wordmark + 40px Search Pill + Ghost Links + Matte-Black 4px CTA */}
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-12">
        <Link
          href="/"
          className="font-sans text-[19px] font-normal uppercase tracking-[0.26em] text-ink-black"
          aria-label={`${SITE_NAME} home`}
        >
          {SITE_NAME}
        </Link>

        {/* Pill Search Bar — 40px radius, 1px #dadada, the only rounded control in the header */}
        <div className="relative order-3 w-full md:order-2 md:max-w-md md:flex-1">
          <div className="flex items-center gap-2.5 rounded-[40px] border border-ash bg-pure-white px-4 py-2">
            <Search className="h-4 w-4 shrink-0 text-charcoal" strokeWidth={1.6} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setTimeout(() => setFocused(false), 160)}
              placeholder="Search chairs, password managers, budgeting apps"
              aria-label="Search TrueTally reviews"
              className="w-full bg-transparent text-[15px] tracking-[0.009em] text-ink-black placeholder:text-smoke focus:outline-none"
            />
          </div>

          {focused && (
            <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 rounded-[4px] border border-ash bg-pure-white">
              {matches.length === 0 ? (
                <p className="px-4 py-3 text-[14px] text-smoke">
                  No reports found for &ldquo;{query}&rdquo;.
                </p>
              ) : (
                <ul className="divide-y divide-ash">
                  {matches.map((entry) => (
                    <li key={entry.urlPath}>
                      <Link
                        href={entry.urlPath}
                        className="flex items-center justify-between gap-3 px-4 py-2.5 text-[14px] text-ink-black hover:bg-cream-paper"
                      >
                        <span className="truncate">{entry.title}</span>
                        <span className="shrink-0 rounded-[40px] border border-ash px-2 py-0.5 font-mono text-[11px] text-charcoal tabular-nums">
                          {entry.score.toFixed(1)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <div className="order-2 flex items-center gap-5 md:order-3">
          <Link
            href="/about"
            className="hidden text-[14px] tracking-[0.009em] text-ink-black hover:text-smoke sm:inline"
          >
            Methodology
          </Link>
          <Link
            href="/affiliate-disclosure"
            className="hidden text-[14px] tracking-[0.009em] text-ink-black hover:text-smoke lg:inline"
          >
            Disclosure
          </Link>
          <Link
            href="/reviews"
            className="rounded-[4px] bg-ink-black px-5 py-2 text-[14px] font-normal tracking-[0.009em] text-pure-white transition hover:bg-charcoal"
          >
            All Reviews
          </Link>
        </div>
      </div>

      {/* 3. Centered Category Text Nav Bar */}
      <nav
        aria-label="Category navigation"
        className="mx-auto flex max-w-[1280px] items-center justify-start gap-5 overflow-x-auto px-5 pb-3.5 sm:justify-center sm:px-12"
      >
        <Link
          href="/"
          className="whitespace-nowrap text-[14px] font-normal tracking-[0.009em] text-ink-black hover:underline hover:underline-offset-4"
        >
          Featured
        </Link>
        {SILO_LIST.map((silo) => (
          <Link
            key={silo.slug}
            href={silo.path}
            className="whitespace-nowrap text-[14px] font-normal tracking-[0.009em] text-ink-black hover:underline hover:underline-offset-4"
          >
            {silo.label}
          </Link>
        ))}
        <Link
          href="/about"
          className="whitespace-nowrap text-[14px] font-normal tracking-[0.009em] text-ink-black hover:underline hover:underline-offset-4"
        >
          Standards
        </Link>
        <Link
          href="/radar"
          className="whitespace-nowrap text-[14px] font-normal tracking-[0.009em] text-ink-black hover:underline hover:underline-offset-4"
        >
          Daily Radar
        </Link>
      </nav>
    </header>
  );
}
