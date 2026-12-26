import Link from "next/link";
import { getScoreLabel } from "@/lib/site";
import { AffiliateButton } from "./AffiliateButton";

interface MetricItem {
  label: string;
  score: number;
  weight?: number;
}

interface TallyScoreCardProps {
  product: string;
  score: number;
  award?: string;
  verdict: string;
  metrics?: MetricItem[];
  offerId?: string;
  ctaUrl?: string;
  ctaLabel?: string;
  merchant?: string;
  price?: string;
}

export function TallyScoreCard({
  product,
  score,
  award,
  verdict,
  metrics = [],
  offerId,
  ctaUrl,
  ctaLabel,
  merchant,
  price,
}: TallyScoreCardProps) {
  const badge = award || getScoreLabel(score);

  return (
    <aside
      className="not-prose my-7 rounded-[4px] border border-ash bg-pure-white p-5 sm:p-6"
      aria-label={`TallyScore for ${product}`}
    >
      <div className="grid gap-6 sm:grid-cols-[164px_1fr]">
        <div className="flex flex-col items-center justify-center rounded-[4px] bg-dark-band px-4 py-6 text-center text-pure-white">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-butter-highlight">
            TallyScore
          </span>
          <p className="mt-1 font-display text-[48px] font-normal leading-none tabular-nums">
            {score.toFixed(1)}
          </p>
          <span className="mt-1 font-mono text-[11px] text-pure-white/75">
            out of 10.0
          </span>
          <span className="butter-mark mx-auto mt-3" aria-hidden="true" />
          <span className="mt-2.5 text-[12px] text-pure-white/90">{badge}</span>
        </div>

        <div className="flex flex-col justify-between gap-4">
          <div>
            <h3 className="font-display text-[24px] font-normal text-ink-black">
              {product}
            </h3>
            <p className="mt-2 text-[15px] leading-[1.5] text-charcoal">
              {verdict}
            </p>

            {metrics.length > 0 && (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {metrics.map((metric) => {
                  const pct = Math.max(0, Math.min(100, metric.score * 10));
                  return (
                    <div key={metric.label}>
                      <div className="flex items-center justify-between gap-2 text-[13px]">
                        <span className="text-ink-black">
                          {metric.label}
                          {metric.weight ? (
                            <span className="ml-1.5 font-mono text-[11px] text-smoke">
                              ({metric.weight}%)
                            </span>
                          ) : null}
                        </span>
                        <span className="font-mono text-ink-black tabular-nums">
                          {metric.score.toFixed(1)}
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 bg-cream-paper">
                        <div className="h-full bg-ink-black" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <p className="mt-4 text-[12px] text-smoke">
              Weighted 10-point rubric ·{" "}
              <Link
                href="/about#scoring-rubric"
                className="!text-ink-black underline underline-offset-2 hover:opacity-75"
              >
                How TallyScore works →
              </Link>
            </p>
          </div>

          {(offerId || ctaUrl) && ctaLabel && (
            <div className="border-t border-ash pt-2">
              <AffiliateButton
                offerId={offerId}
                href={ctaUrl}
                label={ctaLabel}
                merchant={merchant}
                price={price}
                variant="primary"
              />
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
