import Link from "next/link";
import { SITE_EMAIL, SITE_NAME } from "@/lib/site";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Scoring Methodology & About",
  description:
    "How TrueTally evaluates ergonomic office chairs, zero-knowledge password managers, and personal finance apps using our transparent 10-point TallyScore rubric.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-14 sm:px-8">
      <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-amber-brand">
        Testing Standards
      </p>
      <h1 className="mt-2 font-display text-4xl font-bold text-ink sm:text-5xl">
        About {SITE_NAME} &amp; TallyScore
      </h1>
      <div className="tally-prose prose prose-slate mt-8">
        <p>
          <strong>{SITE_NAME}</strong> is an independent consumer testing
          publication built for buyers in the United States, United Kingdom,
          Canada, and Australia. We strip away vague adjectives and score
          products on verifiable specs, warranty longevity, and cryptographic
          security audits.
        </p>
        <h2>How the 10-Point TallyScore Works</h2>
        <table>
          <thead>
            <tr>
              <th>Weight</th>
              <th>Hardware Criterion</th>
              <th>Software &amp; Security Criterion</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>35%</strong></td>
              <td>Ergonomic support &amp; adjustment range</td>
              <td>Zero-knowledge cryptography &amp; audit record</td>
            </tr>
            <tr>
              <td><strong>25%</strong></td>
              <td>Build materials &amp; daily comfort</td>
              <td>Cross-platform reliability &amp; UX speed</td>
            </tr>
            <tr>
              <td><strong>20%</strong></td>
              <td>Warranty duration &amp; repairability</td>
              <td>Account recovery, sharing &amp; compliance</td>
            </tr>
            <tr>
              <td><strong>20%</strong></td>
              <td>Total cost of ownership &amp; resale value</td>
              <td>Pricing transparency &amp; ad-free model</td>
            </tr>
          </tbody>
        </table>
        <h2>Editorial Independence</h2>
        <p>
          Brands cannot pay to raise a TallyScore, preview verdicts before
          publication, or remove documented drawbacks. See our{" "}
          <Link href="/affiliate-disclosure">affiliate disclosure</Link> for how
          reader-supported links fund testing. Contact:{" "}
          <a href={`mailto:${SITE_EMAIL}`}>{SITE_EMAIL}</a>.
        </p>
      </div>
    </div>
  );
}
