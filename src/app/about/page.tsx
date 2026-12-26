import Link from "next/link";
import { SITE_EMAIL, SITE_NAME } from "@/lib/site";
import { buildMetadata, buildWebPageJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";

export const metadata = buildMetadata({
  title: "Scoring Methodology & About",
  description:
    "How TrueTally evaluates ergonomic office chairs, zero-knowledge password managers, and personal finance apps using our transparent 10-point TallyScore rubric.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-14 sm:px-8">
      <JsonLd
        data={buildWebPageJsonLd({
          path: "/about",
          title: `About ${SITE_NAME} & TallyScore`,
          description:
            "How TrueTally evaluates ergonomic office chairs, zero-knowledge password managers, and personal finance apps using our transparent 10-point TallyScore rubric.",
          type: "AboutPage",
        })}
      />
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
        <h2 id="scoring-rubric">How the 10-Point TallyScore Works</h2>
        <p>
          Every review calculates a reproducible weighted score rather than a
          subjective gut impression:
        </p>
        <pre>
          <code>
            TallyScore = (Core Performance × 0.35) + (Build / UX × 0.25) + (Longevity / Recovery × 0.20) + (3-Year Value × 0.20)
          </code>
        </pre>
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
        <h3>TallyScore Verdict Tiers</h3>
        <table>
          <thead>
            <tr>
              <th>Score Range</th>
              <th>Verdict Tier</th>
              <th>What It Means for Buyers</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>9.0 – 10.0</strong></td>
              <td>Benchmark Pick</td>
              <td>Category leader with proven long-term durability or security audits.</td>
            </tr>
            <tr>
              <td><strong>8.0 – 8.9</strong></td>
              <td>Strong Contender</td>
              <td>Excellent fit for specific workflows or budgets with minor trade-offs.</td>
            </tr>
            <tr>
              <td><strong>7.0 – 7.9</strong></td>
              <td>Solid / Situational</td>
              <td>Worth considering on sale or for narrow use cases.</td>
            </tr>
            <tr>
              <td><strong>6.0 – 6.9</strong></td>
              <td>Below Average</td>
              <td>Noticeable compromises in durability, ergonomics, or pricing value.</td>
            </tr>
            <tr>
              <td><strong>&lt; 6.0</strong></td>
              <td>Not Recommended</td>
              <td>Fails key longevity, safety, or total-ownership value thresholds.</td>
            </tr>
          </tbody>
        </table>
        <h2>Real Owner Consensus Verification</h2>
        <p>
          Manufacturer spec sheets rarely mention stiff front seat rims, fabric
          heat retention, or renewal-price fatigue. Each flagship review pairs
          official specifications and live brand pricing with attributed
          feedback from public long-term owner discussions (such as dedicated
          buyer communities) so both praise and real-world trade-offs stay
          visible above the fold.
        </p>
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
