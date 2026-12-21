import Link from "next/link";
import {
  AFFILIATE_DISCLOSURE_SHORT,
  SITE_DESCRIPTION,
  SITE_NAME,
  SILO_LIST,
} from "@/lib/site";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-border-subtle bg-navy-dark text-slate-200">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
        <div className="grid gap-10 md:grid-cols-[1.6fr_1fr_1fr]">
          <div>
            <p className="font-display text-2xl font-bold text-white">
              {SITE_NAME}
            </p>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300">
              {SITE_DESCRIPTION}
            </p>
            <p className="mt-4 max-w-lg rounded-lg border border-white/12 bg-white/5 p-3.5 text-xs leading-relaxed text-slate-300">
              <strong className="text-white">FTC Disclosure:</strong>{" "}
              {AFFILIATE_DISCLOSURE_SHORT}
            </p>
          </div>

          <div>
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-300">
              Coverage Silos
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {SILO_LIST.map((silo) => (
                <li key={silo.slug}>
                  <Link
                    href={silo.path}
                    className="text-slate-300 transition hover:text-white hover:underline"
                  >
                    {silo.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-300">
              Standards &amp; Trust
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/about"
                  className="text-slate-300 transition hover:text-white hover:underline"
                >
                  Scoring Methodology
                </Link>
              </li>
              <li>
                <Link
                  href="/affiliate-disclosure"
                  className="text-slate-300 transition hover:text-white hover:underline"
                >
                  Affiliate Disclosure
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy-policy"
                  className="text-slate-300 transition hover:text-white hover:underline"
                >
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} {SITE_NAME}. Independent product &amp; software testing.</p>
          <p className="font-mono text-[11px]">
            US · UK · CA · AU Buying Edition
          </p>
        </div>
      </div>
    </footer>
  );
}
