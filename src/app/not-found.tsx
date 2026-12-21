import Link from "next/link";
import { SILO_LIST } from "@/lib/site";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-24 text-center sm:px-8">
      <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-amber-brand">
        HTTP 404
      </p>
      <h1 className="mt-3 font-display text-4xl font-bold text-ink">
        Report not found in the lab archive
      </h1>
      <p className="mt-3 text-sm text-ink-muted">
        Explore one of our four independent coverage silos below.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-2.5">
        <Link
          href="/"
          className="rounded-lg bg-navy px-5 py-2 text-xs font-semibold text-white"
        >
          Back to Home
        </Link>
        {SILO_LIST.map((silo) => (
          <Link
            key={silo.slug}
            href={silo.path}
            className="rounded-lg border border-border-strong bg-surface px-4 py-2 text-xs font-medium text-ink hover:border-navy"
          >
            {silo.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
