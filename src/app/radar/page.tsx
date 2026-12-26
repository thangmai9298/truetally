import type { Metadata } from "next";
import { getLatestRadarFeed, getRadarArchiveDates } from "@/lib/radar";
import { RadarFeed } from "@/components/radar/RadarFeed";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: `Daily Radar | ${SITE_NAME}`,
  description:
    "Internal daily editorial radar tracking trending ergonomic office gear, privacy software, and personal finance discussions from Google News, Google Trends, and Reddit.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function RadarPage() {
  const feed = getLatestRadarFeed();
  const archiveDates = getRadarArchiveDates();

  return (
    <main className="mx-auto max-w-[1280px] px-5 py-12 sm:px-12">
      <section className="lab-card p-6 sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="rounded-[40px] bg-butter-highlight px-3 py-1 text-[11px] font-medium uppercase tracking-[0.06em] text-ink-black">
            Internal Editorial Radar · noindex
          </span>
          {feed && (
            <span className="font-mono text-[12px] text-smoke tabular-nums">
              Last scan: {feed.scannedAt}
            </span>
          )}
        </div>

        <h1 className="mt-5 font-display text-[36px] leading-[1.2] text-ink-black sm:text-[42px]">
          Daily Radar
        </h1>
        <span className="butter-mark mt-2.5" aria-hidden="true" />
        <p className="mt-4 max-w-2xl text-[15px] leading-[1.6] text-charcoal">
          Curated daily leads from free public sources (Google News RSS, Google Trends RSS, and
          Reddit top/hot threads) covering home-office hardware, security tools, and personal
          finance. Pick high-signal discussions to turn into independent benchmark reports.
        </p>

        {feed && (
          <div className="mt-8 grid gap-4 border-t border-ash pt-6 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <p className="text-[12px] uppercase tracking-[0.05em] text-smoke">Total Leads</p>
              <p className="mt-1 font-display text-[30px] text-ink-black tabular-nums">{feed.summary.total}</p>
            </div>
            <div>
              <p className="text-[12px] uppercase tracking-[0.05em] text-smoke">Direct Press</p>
              <p className="mt-1 font-display text-[30px] text-ink-black tabular-nums">{feed.summary.bySource["direct-rss"] ?? 0}</p>
            </div>
            <div>
              <p className="text-[12px] uppercase tracking-[0.05em] text-smoke">With Images</p>
              <p className="mt-1 font-display text-[30px] text-ink-black tabular-nums">{feed.summary.withImages ?? 0}</p>
            </div>
            <div>
              <p className="text-[12px] uppercase tracking-[0.05em] text-smoke">Reddit Viral</p>
              <p className="mt-1 font-display text-[30px] text-ink-black tabular-nums">{feed.summary.bySource.reddit}</p>
            </div>
            <div>
              <p className="text-[12px] uppercase tracking-[0.05em] text-smoke">News + Trends</p>
              <p className="mt-1 font-display text-[30px] text-ink-black tabular-nums">{feed.summary.bySource["google-news"] + feed.summary.bySource["google-trends"]}</p>
            </div>
          </div>
        )}

        {archiveDates.length > 0 && (
          <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-ash pt-5">
            <span className="text-[12px] uppercase tracking-[0.05em] text-smoke">Saved Briefs:</span>
            {archiveDates.slice(0, 7).map((d) => (
              <span
                key={d}
                className="rounded-[40px] border border-ash bg-cream-paper px-3 py-0.5 font-mono text-[11px] text-charcoal"
              >
                {d}.md
              </span>
            ))}
          </div>
        )}
      </section>

      <section className="mt-8">
        {feed ? (
          <RadarFeed items={feed.items} />
        ) : (
          <div className="lab-card p-10 text-center">
            <p className="font-display text-[22px] text-ink-black">
              No daily radar brief found yet.
            </p>
            <p className="mt-2 font-mono text-[12px] text-smoke">
              Run <code className="bg-cream-paper px-1.5 py-0.5">npm run radar:scan</code> to generate{" "}
              <code className="bg-cream-paper px-1.5 py-0.5">content/daily-briefs/latest.json</code>.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
