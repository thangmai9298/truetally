import type { Metadata } from "next";
import type { FaqItem, ProductSchemaMeta } from "./content";
import { SITE_DESCRIPTION, SITE_LOCALE, SITE_NAME, SITE_URL } from "./site";

export interface ArticleSchemaInput {
  urlPath: string;
  title: string;
  description: string;
  publishedAt: string;
  updatedAt: string;
  pillar: string;
  featuredImage: string;
  tags: string[];
  faq: FaqItem[];
  tallyScore: number;
  verdict: string;
  productMeta?: ProductSchemaMeta;
}

export function absoluteUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized === "/" ? "" : normalized}`;
}

export function buildMetadata(input: {
  title: string;
  description: string;
  path: string;
  image?: string;
  imageAlt?: string;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  tags?: string[];
}): Metadata {
  const canonical = absoluteUrl(input.path);
  const ogImage = absoluteUrl(
    input.image || "/images/articles/herman-miller-aeron-remastered.jpg"
  );

  return {
    title: input.title,
    description: input.description,
    alternates: {
      canonical,
    },
    robots: {
      index: true,
      follow: true,
    },
    openGraph: {
      title: input.title,
      description: input.description,
      url: canonical,
      siteName: SITE_NAME,
      locale: SITE_LOCALE,
      type: input.type || "website",
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 675,
          alt: input.imageAlt || input.title,
        },
      ],
      ...(input.type === "article"
        ? {
            publishedTime: input.publishedTime,
            modifiedTime: input.modifiedTime,
            tags: input.tags,
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: input.title,
      description: input.description,
      images: [ogImage],
    },
  };
}

export function buildWebsiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: SITE_URL,
        description: SITE_DESCRIPTION,
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        description: SITE_DESCRIPTION,
        inLanguage: "en-US",
        publisher: {
          "@id": `${SITE_URL}/#organization`,
        },
      },
    ],
  };
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; path: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function buildArticleJsonLd(article: ArticleSchemaInput) {
  const pageUrl = absoluteUrl(article.urlPath);
  const imageUrl = absoluteUrl(article.featuredImage);

  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.description,
    image: [imageUrl],
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    articleSection: article.pillar,
    keywords: article.tags.join(", "),
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": pageUrl,
    },
    author: {
      "@type": "Organization",
      name: `${SITE_NAME} Testing Lab`,
      url: `${SITE_URL}/about`,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
  };
}

export function buildFaqJsonLd(faq: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((entry) => ({
      "@type": "Question",
      name: entry.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: entry.answer,
      },
    })),
  };
}

export function buildWebPageJsonLd(input: {
  path: string;
  title: string;
  description: string;
  type?: "WebPage" | "AboutPage";
}) {
  const url = absoluteUrl(input.path);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": input.type ?? "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: input.title,
        description: input.description,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        inLanguage: "en-US",
      },
      buildBreadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: input.title, path: input.path },
      ]),
    ],
  };
}

export function buildProductReviewJsonLd(article: ArticleSchemaInput) {
  const meta = article.productMeta;
  if (!meta) return null;

  const pageUrl = absoluteUrl(article.urlPath);

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: meta.name,
    description: article.description,
    image: [absoluteUrl(article.featuredImage)],
    brand: {
      "@type": "Brand",
      name: meta.brand,
    },
    ...(meta.sku ? { sku: meta.sku } : {}),
    review: {
      "@type": "Review",
      author: {
        "@type": "Organization",
        name: `${SITE_NAME} Testing Lab`,
      },
      datePublished: article.publishedAt,
      reviewBody: article.verdict,
      reviewRating: {
        "@type": "Rating",
        ratingValue: meta.ratingValue ?? article.tallyScore,
        bestRating: meta.bestRating ?? 10,
        worstRating: 0,
      },
    },
    ...(meta.price
      ? {
          offers: {
            "@type": "Offer",
            price: meta.price,
            priceCurrency: meta.priceCurrency ?? "USD",
            availability:
              meta.availability ?? "https://schema.org/InStock",
            url: meta.url ?? pageUrl,
          },
        }
      : {}),
  };
}
