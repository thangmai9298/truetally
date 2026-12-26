import { SITE_EMAIL, SITE_NAME } from "@/lib/site";
import { buildMetadata, buildWebPageJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";

export const metadata = buildMetadata({
  title: "Privacy Policy",
  description:
    "Privacy policy for TrueTally covering static-first editorial publishing, outbound affiliate link notices, and minimal contact data handling.",
  path: "/privacy-policy",
});

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-14 sm:px-8">
      <JsonLd
        data={buildWebPageJsonLd({
          path: "/privacy-policy",
          title: "Privacy Policy",
          description:
            "Privacy policy for TrueTally covering static-first editorial publishing, outbound affiliate link notices, and minimal contact data handling.",
        })}
      />
      <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-amber-brand">
        Trust &amp; Legal
      </p>
      <h1 className="mt-2 font-display text-4xl font-bold text-ink sm:text-5xl">
        Privacy Policy
      </h1>
      <div className="tally-prose prose prose-slate mt-8">
        <p>
          {SITE_NAME} operates as a static-first editorial publication. We do
          not run user accounts, sell personal information, or process direct
          payments on this domain.
        </p>
        <h2>Third-Party Links</h2>
        <p>
          Outbound links to software vendors or hardware retailers are governed
          by those merchants&apos; privacy policies.
        </p>
        <h2>Contact</h2>
        <p>
          Questions regarding privacy may be sent to{" "}
          <a href={`mailto:${SITE_EMAIL}`}>{SITE_EMAIL}</a>.
        </p>
      </div>
    </div>
  );
}
