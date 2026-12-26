export const SITE_NAME = "TrueTally";
export const SITE_TAGLINE =
  "Data-Driven Reviews, Head-to-Head Comparisons & Buying Guides";
export const SITE_DESCRIPTION =
  "Independent testing lab publishing transparent 10-point reviews, side-by-side comparisons, and buying guides for home-office hardware, security software, and personal finance.";
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://truetally.com"
).replace(/\/+$/, "");
export const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/+$/, "");

export function withBasePath(src: string): string {
  if (!src || !BASE_PATH || !src.startsWith("/")) return src;
  if (src.startsWith(`${BASE_PATH}/`)) return src;
  return `${BASE_PATH}${src}`;
}

export const SITE_LOCALE = "en_US";
export const SITE_EMAIL = "editorial@truetally.com";

export const AFFILIATE_DISCLOSURE_SHORT =
  "TrueTally is reader-supported. When you buy through affiliate links in our reviews and buying guides, we may earn a commission at no extra cost to you. Scores are never influenced by sponsorships.";

export const AFFILIATE_REL = "sponsored nofollow noopener";

export type SiloSlug = "reviews" | "best" | "versus" | "guides";

export interface SiloDefinition {
  slug: SiloSlug;
  path: `/${SiloSlug}`;
  label: string;
  shortLabel: string;
  eyebrow: string;
  title: string;
  description: string;
}

export const SILOS: Record<SiloSlug, SiloDefinition> = {
  reviews: {
    slug: "reviews",
    path: "/reviews",
    label: "In-Depth Reviews",
    shortLabel: "Reviews",
    eyebrow: "Single-Product Benchmarks",
    title: "Independent Product & Software Reviews",
    description:
      "Long-term evaluations scored on our transparent 10-point TallyScore rubric covering build durability, ergonomics, encryption standards, and warranty value.",
  },
  best: {
    slug: "best",
    path: "/best",
    label: "Best-Of Roundups",
    shortLabel: "Best Of",
    eyebrow: "Category Winners",
    title: "Best-in-Class Buying Roundups",
    description:
      "Curated category shortlists pitting leading hardware and SaaS platforms against strict price, performance, and total-cost-of-ownership benchmarks.",
  },
  versus: {
    slug: "versus",
    path: "/versus",
    label: "Head-to-Head Versus",
    shortLabel: "Versus",
    eyebrow: "Direct Showdowns",
    title: "Side-by-Side Head-to-Head Comparisons",
    description:
      "Feature-by-feature matchups between closely priced rivals—so you can pick the exact winner for your posture, workflow, or household budget.",
  },
  guides: {
    slug: "guides",
    path: "/guides",
    label: "Buying Guides",
    shortLabel: "Guides",
    eyebrow: "Testing Methodology",
    title: "Evergreen Setup & Security Guides",
    description:
      "Evidence-backed checklists, measurement formulas, and architecture blueprints designed to help you buy once and configure correctly.",
  },
};

export const SILO_LIST: SiloDefinition[] = [
  SILOS.reviews,
  SILOS.best,
  SILOS.versus,
  SILOS.guides,
];

export function isExternalUrl(href: string): boolean {
  return /^https?:\/\//i.test(href);
}

export function getScoreLabel(score: number): string {
  if (score >= 9.0) return "Benchmark Pick";
  if (score >= 8.5) return "Top Rated";
  if (score >= 8.0) return "Recommended";
  if (score >= 7.0) return "Solid Choice";
  return "Consider Alternatives";
}

export function formatDisplayDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}
