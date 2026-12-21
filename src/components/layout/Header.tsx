import Link from "next/link";
import { SITE_NAME, SILO_LIST } from "@/lib/site";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-surface/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5"
          aria-label={`${SITE_NAME} home`}
        >
          <span
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy text-white shadow-xs"
            aria-hidden="true"
          >
            <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none">
              <path
                d="M4 17V9M9.5 17V6M15 17v-5M20 17V4"
                stroke="#F59E0B"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <path
                d="M3 20h18"
                stroke="white"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-xl font-bold tracking-tight text-ink">
              True<span className="text-navy">Tally</span>
            </span>
            <span className="mt-0.5 font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-amber-brand">
              Independent Lab
            </span>
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 md:flex"
        >
          {SILO_LIST.map((silo) => (
            <Link
              key={silo.slug}
              href={silo.path}
              className="rounded-md px-3 py-1.5 text-sm font-medium text-ink-muted transition hover:bg-muted hover:text-navy"
            >
              {silo.shortLabel}
            </Link>
          ))}
          <Link
            href="/about"
            className="ml-2 rounded-md border border-border-strong px-3 py-1.5 text-sm font-medium text-ink transition hover:border-navy hover:text-navy"
          >
            Methodology
          </Link>
        </nav>

        <Link
          href="/reviews"
          className="rounded-md bg-navy px-3.5 py-1.5 text-xs font-semibold text-white md:hidden"
        >
          Reviews
        </Link>
      </div>

      <nav
        aria-label="Mobile silo navigation"
        className="flex items-center gap-2 overflow-x-auto border-t border-border-subtle px-5 py-2 md:hidden"
      >
        {SILO_LIST.map((silo) => (
          <Link
            key={silo.slug}
            href={silo.path}
            className="whitespace-nowrap rounded bg-muted px-2.5 py-1 text-xs font-medium text-ink"
          >
            {silo.shortLabel}
          </Link>
        ))}
        <Link
          href="/about"
          className="whitespace-nowrap rounded bg-muted px-2.5 py-1 text-xs font-medium text-ink-muted"
        >
          Methodology
        </Link>
      </nav>
    </header>
  );
}
