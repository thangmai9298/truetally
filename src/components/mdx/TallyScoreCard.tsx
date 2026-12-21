import { Award } from "lucide-react";
import { getScoreLabel } from "@/lib/site";
import { AffiliateButton } from "./AffiliateButton";

interface MetricItem {
  label: string;
  score: number;
}

interface TallyScoreCardProps {
  product: string;
  score: number;
  award?: string;
  verdict: string;
  metrics?: MetricItem[];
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
  ctaUrl,
  ctaLabel,
  merchant,
  price,
}: TallyScoreCardProps) {
  const badge = award || getScoreLabel(score);

  return (
    <aside
      className="lab-card not-prose my-7 overflow-hidden rounded-xl border-t-4 border-t-navy"
      aria-label={`TallyScore for ${product}`}
    >
      <div className="grid gap-6 p-5 sm:grid-cols-[170px_1fr] sm:p-6">
        <div className="flex flex-col items-center justify-center rounded-xl bg-navy px-4 py-6 text-center text-white">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-amber-300">
            TallyScore
          </span>
          <p className="mt-1 font-display text-5xl font-bold leading-none tabular-nums">
            {score.toFixed(1)}
          </p>
          <span className="mt-1 font-mono text-xs text-slate-300">
            out of 10.0
          </span>
          <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-amber-brand px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
            <Award className="h-3 w-3" aria-hidden="true" />
            {badge}
          </span>
        </div>

        <div className="flex flex-col justify-between gap-4">
          <div>
            <h3 className="font-display text-xl font-bold text-ink">
              {product}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              {verdict}
            </p>

            {metrics.length > 0 && (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {metrics.map((metric) => {
                  const pct = Math.max(0, Math.min(100, metric.score * 10));
                  return (
                    <div key={metric.label}>
                      <div className="flex items-center justify-between text-xs font-medium">
                        <span className="text-ink">{metric.label}</span>
                        <span className="font-mono font-semibold text-navy tabular-nums">
                          {metric.score.toFixed(1)}
                        </span>
                      </div>
                      <div className="mt-1 h-2 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-navy"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {ctaUrl && ctaLabel && (
            <div className="border-t border-border-subtle pt-2">
              <AffiliateButton
                href={ctaUrl}
                label={ctaLabel}
                merchant={merchant}
                price={price}
                variant="secondary"
              />
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
