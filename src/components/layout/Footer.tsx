import Link from "next/link";
import {
  AFFILIATE_DISCLOSURE_SHORT,
  SITE_DESCRIPTION,
  SITE_NAME,
  SILO_LIST,
} from "@/lib/site";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-ash bg-cream-paper text-ink-black">
      <div className="mx-auto max-w-[1280px] px-5 py-14 sm:px-12">
        <div className="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <p className="font-sans text-[19px] font-normal uppercase tracking-[0.26em] text-ink-black">
              {SITE_NAME}
            </p>
            <span className="butter-mark mt-2.5" aria-hidden="true" />
            <p className="mt-4 max-w-md text-[14px] leading-[1.5] text-charcoal">
              {SITE_DESCRIPTION}
            </p>
            <p className="mt-4 max-w-lg rounded-[4px] border border-ash bg-pure-white p-4 text-[13px] leading-[1.5] text-charcoal">
              <strong className="font-medium text-ink-black">FTC Disclosure:</strong>{" "}
              {AFFILIATE_DISCLOSURE_SHORT}
            </p>
          </div>

          <div>
            <h2 className="font-sans text-[14px] font-medium text-ink-black">
              Coverage
            </h2>
            <ul className="mt-4 space-y-2.5 text-[14px]">
              {SILO_LIST.map((silo) => (
                <li key={silo.slug}>
                  <Link
                    href={silo.path}
                    className="text-charcoal hover:text-ink-black hover:underline"
                  >
                    {silo.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-sans text-[14px] font-medium text-ink-black">
              Standards
            </h2>
            <ul className="mt-4 space-y-2.5 text-[14px]">
              <li>
                <Link href="/radar" className="text-charcoal hover:text-ink-black hover:underline">
                  Daily Radar
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-charcoal hover:text-ink-black hover:underline">
                  Scoring Methodology
                </Link>
              </li>
              <li>
                <Link href="/affiliate-disclosure" className="text-charcoal hover:text-ink-black hover:underline">
                  Affiliate Disclosure
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="text-charcoal hover:text-ink-black hover:underline">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-ash pt-6 text-[13px] text-smoke">
          <p>© {new Date().getFullYear()} {SITE_NAME}. Independent product &amp; software testing.</p>
          <p>US · UK · CA · AU Editorial Catalog</p>
        </div>
      </div>
    </footer>
  );
}
