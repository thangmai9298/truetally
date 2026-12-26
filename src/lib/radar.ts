import fs from "node:fs";
import path from "node:path";

export type RadarSource = "direct-rss" | "reddit" | "google-news" | "google-trends";

export interface RadarItem {
  id: string;
  title: string;
  url: string;
  source: RadarSource;
  sourceLabel: string;
  publishedAt: string;
  hotScore: number;
  engagement: {
    metric: string;
    upvotes: number | null;
    comments: number | null;
    approxTraffic: string | null;
  };
  relevance: "niche-match" | "macro-trend";
  suggestedSilo: string;
  rewriteAngle: string;
  keywords: string[];
  imageUrl?: string | null;
  imageSourceDomain?: string | null;
  summary?: string | null;
}

export interface RadarFeedData {
  site: string;
  domain: string;
  date: string;
  scannedAt: string;
  timezone: string;
  summary: {
    total: number;
    bySource: {
      "direct-rss"?: number;
      reddit: number;
      "google-news": number;
      "google-trends": number;
    };
    nicheMatches: number;
    withImages?: number;
  };
  sources: {
    "direct-rss"?: { ok: boolean; fetched: number; errors?: string[] };
    reddit: { ok: boolean; fetched: number; mode?: string; errors?: string[] };
    "google-news": { ok: boolean; fetched: number; errors?: string[] };
    "google-trends": { ok: boolean; fetched: number; errors?: string[] };
  };
  items: RadarItem[];
}

const BRIEFS_DIR = path.join(process.cwd(), "content", "daily-briefs");
const LATEST_PATH = path.join(BRIEFS_DIR, "latest.json");

export function getLatestRadarFeed(): RadarFeedData | null {
  try {
    if (!fs.existsSync(LATEST_PATH)) return null;
    const raw = fs.readFileSync(LATEST_PATH, "utf8");
    const parsed = JSON.parse(raw) as RadarFeedData;
    if (!Array.isArray(parsed.items)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function getRadarArchiveDates(): string[] {
  try {
    if (!fs.existsSync(BRIEFS_DIR)) return [];
    return fs
      .readdirSync(BRIEFS_DIR)
      .filter((f) => /^\d{4}-\d{2}-\d{2}\.md$/.test(f))
      .map((f) => f.replace(/\.md$/, ""))
      .sort((a, b) => (a < b ? 1 : -1));
  } catch {
    return [];
  }
}
