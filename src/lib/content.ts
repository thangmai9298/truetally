import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { SILO_LIST, type SiloSlug } from "./site";

export interface FaqItem {
  question: string;
  answer: string;
}

export interface ProductSchemaMeta {
  name: string;
  brand: string;
  sku?: string;
  price?: string;
  priceCurrency?: string;
  ratingValue?: number;
  bestRating?: number;
  availability?: string;
  url?: string;
}

export interface ArticleFrontmatter {
  title: string;
  description: string;
  publishedAt: string;
  updatedAt: string;
  category: SiloSlug;
  pillar: string;
  featuredImage: string;
  featuredImageAlt?: string;
  tags: string[];
  affiliateDisclosure: boolean;
  faq: FaqItem[];
  tallyScore: number;
  pros: string[];
  cons: string[];
  verdict: string;
  productMeta?: ProductSchemaMeta;
}

export interface ArticleSummary {
  slug: string;
  silo: SiloSlug;
  urlPath: string;
  frontmatter: ArticleFrontmatter;
  readingTimeMinutes: number;
}

export interface ArticleDocument extends ArticleSummary {
  content: string;
}

const CONTENT_ROOT = path.join(process.cwd(), "content");

function estimateReadingTime(markdown: string): number {
  const stripped = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#*_>`~\-|[\]()]/g, " ")
    .trim();
  const words = stripped ? stripped.split(/\s+/).length : 0;
  return Math.max(3, Math.ceil(words / 220));
}

function getSiloDirectory(silo: SiloSlug): string {
  return path.join(CONTENT_ROOT, silo);
}

function validateFrontmatter(
  data: Record<string, unknown>,
  silo: SiloSlug,
  slug: string
): ArticleFrontmatter {
  const requiredStrings = [
    "title",
    "description",
    "publishedAt",
    "updatedAt",
    "category",
    "pillar",
    "featuredImage",
    "verdict",
  ] as const;

  for (const field of requiredStrings) {
    if (typeof data[field] !== "string" || !data[field].trim()) {
      throw new Error(
        `Invalid frontmatter in content/${silo}/${slug}.mdx: missing string field "${field}".`
      );
    }
  }

  if (data.category !== silo) {
    throw new Error(
      `Invalid category in content/${silo}/${slug}.mdx: expected "${silo}", got "${String(data.category)}".`
    );
  }

  if (
    typeof data.tallyScore !== "number" ||
    Number.isNaN(data.tallyScore) ||
    data.tallyScore < 0 ||
    data.tallyScore > 10
  ) {
    throw new Error(
      `Invalid tallyScore in content/${silo}/${slug}.mdx: expected number 0-10.`
    );
  }

  for (const arrField of ["tags", "pros", "cons", "faq"] as const) {
    if (!Array.isArray(data[arrField]) || data[arrField].length === 0) {
      throw new Error(
        `Invalid ${arrField} in content/${silo}/${slug}.mdx: expected non-empty array.`
      );
    }
  }

  if (typeof data.affiliateDisclosure !== "boolean") {
    throw new Error(
      `Invalid affiliateDisclosure in content/${silo}/${slug}.mdx: expected boolean.`
    );
  }

  return data as unknown as ArticleFrontmatter;
}

export function getSiloSlugs(silo: SiloSlug): string[] {
  const dir = getSiloDirectory(silo);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => file.replace(/\.mdx$/, ""))
    .sort();
}

export function getArticleBySlug(
  silo: SiloSlug,
  slug: string
): ArticleDocument | null {
  const filePath = path.join(getSiloDirectory(silo), `${slug}.mdx`);
  if (!fs.existsSync(filePath)) return null;

  const raw = fs.readFileSync(filePath, "utf8");
  const { data, content } = matter(raw);
  const frontmatter = validateFrontmatter(
    data as Record<string, unknown>,
    silo,
    slug
  );

  return {
    slug,
    silo,
    urlPath: `/${silo}/${slug}`,
    frontmatter,
    readingTimeMinutes: estimateReadingTime(content),
    content,
  };
}

export function getArticlesBySilo(silo: SiloSlug): ArticleSummary[] {
  return getSiloSlugs(silo)
    .map((slug) => getArticleBySlug(silo, slug))
    .filter((doc): doc is ArticleDocument => doc !== null)
    .map(({ content: _content, ...summary }) => summary)
    .sort((a, b) =>
      b.frontmatter.updatedAt.localeCompare(a.frontmatter.updatedAt)
    );
}

export function getAllArticles(): ArticleSummary[] {
  return SILO_LIST.flatMap((silo) => getArticlesBySilo(silo.slug)).sort(
    (a, b) => b.frontmatter.updatedAt.localeCompare(a.frontmatter.updatedAt)
  );
}

export function getRelatedArticles(
  current: ArticleSummary,
  limit = 3
): ArticleSummary[] {
  const all = getAllArticles().filter(
    (item) => !(item.silo === current.silo && item.slug === current.slug)
  );

  const scored = all.map((candidate) => {
    let score = 0;
    if (candidate.frontmatter.pillar === current.frontmatter.pillar) score += 3;
    if (candidate.silo === current.silo) score += 2;
    const sharedTags = candidate.frontmatter.tags.filter((tag) =>
      current.frontmatter.tags.includes(tag)
    );
    score += sharedTags.length;
    return { candidate, score };
  });

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.candidate);
}
