import { SITE_NAME } from "@/lib/site";
import { buildMetadata, buildWebPageJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";

export const metadata = buildMetadata({
  title: "Affiliate Disclosure",
  description:
    "Full FTC affiliate disclosure detailing how TrueTally marks commercial links with rel=sponsored and keeps every TallyScore independent of commissions.",
  path: "/affiliate-disclosure",
});

export default function AffiliateDisclosurePage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-14 sm:px-8">
      <JsonLd
        data={buildWebPageJsonLd({
          path: "/affiliate-disclosure",
          title: "Affiliate Disclosure",
          description:
            "Full FTC affiliate disclosure detailing how TrueTally marks commercial links with rel=sponsored and keeps every TallyScore independent of commissions.",
        })}
      />
      <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-amber-brand">
        FTC Compliance
      </p>
      <h1 className="mt-2 font-display text-4xl font-bold text-ink sm:text-5xl">
        Affiliate Disclosure
      </h1>
      <div className="tally-prose prose prose-slate mt-8">
        <p>
          {SITE_NAME} participates in affiliate marketing programs with vetted
          hardware manufacturers, authorized office-furniture dealers, and SaaS
          software vendors. When you click an affiliate link and make a
          qualifying purchase, {SITE_NAME} may earn a referral fee at no
          additional cost to you.
        </p>
        <h2>Link Transparency</h2>
        <p>
          Every outbound affiliate button and product link carries{" "}
          <code>rel=&quot;sponsored nofollow noopener&quot;</code> and is
          visibly labeled near the call to action.
        </p>
        <h2>Zero Pay-to-Win Policy</h2>
        <p>
          We frequently score non-affiliate products higher than affiliate
          partners whenever warranties, ergonomic testing, or cryptographic
          audits justify it.
        </p>
      </div>
    </div>
  );
}
