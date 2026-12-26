import { ExternalLink, MessageSquareQuote } from "lucide-react";

export interface CustomerReviewItem {
  source: string;
  reviewer: string;
  sentiment: "Praise" | "Mixed" | "Trade-off";
  quote: string;
  sourceUrl: string;
  timeframe?: string;
}

interface CustomerReviewsBoxProps {
  product: string;
  consensusSummary: string;
  reviews: CustomerReviewItem[];
}

function sentimentClass(sentiment: CustomerReviewItem["sentiment"]): string {
  if (sentiment === "Praise") {
    return "border-dark-band/30 bg-dark-band/5 text-dark-band";
  }
  if (sentiment === "Trade-off") {
    return "border-charcoal/30 bg-cream-paper text-charcoal";
  }
  return "border-ash bg-pure-white text-smoke";
}

export function CustomerReviewsBox({
  product,
  consensusSummary,
  reviews,
}: CustomerReviewsBoxProps) {
  return (
    <section
      className="not-prose my-8 rounded-[4px] border border-ash bg-pure-white p-5 sm:p-6"
      aria-label={`Verified owner feedback for ${product}`}
    >
      <div className="flex items-start justify-between gap-4 border-b border-ash pb-4">
        <div>
          <span className="butter-mark mb-2.5" aria-hidden="true" />
          <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-smoke">
            <MessageSquareQuote className="h-3.5 w-3.5" aria-hidden="true" />
            Real Owner &amp; Community Feedback
          </p>
          <h3 className="mt-1 font-display text-[22px] font-normal text-ink-black">
            What Long-Term Buyers Report: {product}
          </h3>
          <p className="mt-1.5 text-[14px] leading-[1.5] text-charcoal">
            {consensusSummary}
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {reviews.map((item, idx) => (
          <article
            key={`${item.sourceUrl}-${idx}`}
            className="flex flex-col justify-between rounded-[4px] border border-ash bg-cream-paper/60 p-4"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] text-smoke">
                  {item.source}
                </span>
                <span
                  className={`rounded-[40px] border px-2 py-0.5 text-[11px] font-medium ${sentimentClass(item.sentiment)}`}
                >
                  {item.sentiment}
                </span>
              </div>
              <p className="mt-2.5 text-[14px] leading-[1.55] text-ink-black">
                &ldquo;{item.quote}&rdquo;
              </p>
            </div>

            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-ash/70 pt-2.5 text-[12px]">
              <span className="text-smoke">
                {item.reviewer}
                {item.timeframe ? ` · ${item.timeframe}` : ""}
              </span>
              <a
                href={item.sourceUrl}
                target="_blank"
                rel="nofollow noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium !text-ink-black underline underline-offset-2 hover:opacity-75"
              >
                Source thread
                <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </article>
        ))}
      </div>

      <p className="mt-3 text-[11px] text-smoke">
        Paraphrased consensus summaries linked directly to original public owner
        discussions. TrueTally never fabricates customer quotes or paid reviews.
      </p>
    </section>
  );
}
