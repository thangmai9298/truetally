import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SITE_CONFIG = {
  name: "TrueTally",
  domain: "truetally.com",
  timezone: "Asia/Ho_Chi_Minh",
  userAgent: "Mozilla/5.0 (compatible; TrueTallyEditorialRadar/1.0; +https://truetally.com)",
  forbiddenTerms: ["ochre" + "paper", "solis" + "mode"],
  silos: ["reviews", "best", "versus", "guides"],
  defaultSilo: "guides",
  googleNewsQueries: [
    "ergonomic office chair Herman Miller OR Steelcase",
    "password manager 1Password OR Bitwarden",
    "budgeting app YNAB OR Monarch Money",
  ],
  trendsGeos: ["US", "GB"],
  subreddits: ["BuyItForLife", "OfficeChairs", "personalfinance", "privacy"],
  nicheKeywords: [
    "chair",
    "ergonomic",
    "herman miller",
    "steelcase",
    "desk",
    "monitor",
    "password",
    "passwords",
    "1password",
    "bitwarden",
    "budget",
    "budgeting",
    "ynab",
    "monarch",
    "finance",
    "vpn",
    "keyboard",
    "review",
    "comparison",
    "vs",
    "worth it",
    "warranty",
    "durable",
    "tested",
    "laptop",
    "software",
    "security",
    "privacy",
    "bifl",
    "subscription",
    "aeron",
    "leap",
    "gesture",
  ],
  siloRules: [
    {
      silo: "versus",
      keywords: ["vs", "versus", "compare", "comparison", "switch", "alternative", "alternatives"],
      angle: (title) =>
        `Frame "${shortTitle(title)}" as a head-to-head spec matrix with total 3-year ownership cost, warranty fine print, and a clear winner by buyer type.`,
    },
    {
      silo: "best",
      keywords: ["best", "top", "roundup", "picks", "budget", "under"],
      angle: (title) =>
        `Turn "${shortTitle(title)}" into a tiered shortlist (Best Overall, Best Value, Long-Term Pick) scored on our 10-point lab rubric.`,
    },
    {
      silo: "reviews",
      keywords: ["review", "worth it", "teardown", "tested", "warranty", "used", "refurbished"],
      angle: (title) =>
        `Rewrite "${shortTitle(title)}" as a scored hands-on review highlighting failure points, real-world longevity, and dealbreakers.`,
    },
    {
      silo: "guides",
      keywords: ["how to", "checklist", "guide", "setup", "privacy", "security", "budgeting", "tips", "finance"],
      angle: (title) =>
        `Distill "${shortTitle(title)}" into a step-by-step buying or inspection checklist tailored to US/UK/CA/AU consumers.`,
    },
  ],
};

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = path.join(ROOT, "content", "daily-briefs");
const LATEST_JSON = path.join(OUT_DIR, "latest.json");

function makeId(prefix, seed) {
  return `${prefix}-${crypto.createHash("sha256").update(String(seed)).digest("hex").slice(0, 12)}`;
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function shortTitle(t, max = 72) {
  const clean = String(t || "").replace(/\s+/g, " ").trim();
  return clean.length > max ? clean.slice(0, max - 1).trimEnd() + "…" : clean;
}

function getDateInTz(tz, date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function getIsoInTz(tz, date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  })
    .formatToParts(date)
    .reduce((acc, p) => {
      acc[p.type] = p.value;
      return acc;
    }, {});
  const hour = parts.hour === "24" ? "00" : parts.hour;
  return `${parts.year}-${parts.month}-${parts.day}T${hour}:${parts.minute}:${parts.second}+07:00`;
}

function decodeEntities(str) {
  return String(str || "")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&amp;/g, "&")
    .replace(/&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractTag(block, tagName) {
  const escaped = escapeRegex(tagName);
  const re = new RegExp(`<${escaped}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${escaped}>`, "i");
  const m = block.match(re);
  return m ? decodeEntities(m[1]) : "";
}

function parseXmlBlocks(xml, tagName) {
  const re = new RegExp(`<${tagName}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tagName}>`, "gi");
  return [...xml.matchAll(re)].map((m) => m[1]);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function normalizeUrl(raw) {
  try {
    const u = new URL(raw);
    u.hash = "";
    ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"].forEach((p) =>
      u.searchParams.delete(p)
    );
    return u.toString();
  } catch {
    return String(raw || "").trim();
  }
}

function titleFingerprint(title) {
  return String(title || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .slice(0, 48);
}

function containsForbidden(text) {
  const lower = String(text || "").toLowerCase();
  return SITE_CONFIG.forbiddenTerms.find((term) => lower.includes(term)) || null;
}

function sanitizeText(text) {
  let out = String(text || "");
  for (const term of SITE_CONFIG.forbiddenTerms) {
    out = out.replace(new RegExp(term, "gi"), "");
  }
  return out.replace(/\s+/g, " ").trim();
}

function matchesWord(text, kw) {
  const re = new RegExp(`\\b${escapeRegex(kw)}\\b`, "i");
  return re.test(String(text || ""));
}

function findNicheMatches(text) {
  return SITE_CONFIG.nicheKeywords.filter((kw) => matchesWord(text, kw));
}

function routeToSilo(title, relevance) {
  if (relevance === "macro-trend") {
    return {
      silo: SITE_CONFIG.defaultSilo,
      angle: `Macro search pulse: track "${shortTitle(title)}" only if tying into consumer pricing, privacy risk, or hardware demand.`,
    };
  }
  for (const rule of SITE_CONFIG.siloRules) {
    if (rule.keywords.some((kw) => matchesWord(title, kw))) {
      return { silo: rule.silo, angle: rule.angle(title) };
    }
  }
  return {
    silo: SITE_CONFIG.defaultSilo,
    angle: `Turn "${shortTitle(title)}" into an objective benchmark brief with clear pros, cons, and verified pricing context.`,
  };
}

function buildKeywords(title, matches, extra = []) {
  const stop = new Set([
    "the", "and", "for", "with", "that", "this", "from", "your", "have", "what",
    "when", "where", "which", "about", "into", "over", "after", "before", "best",
    "how", "why", "are", "was", "were", "will", "just", "more", "some", "like",
    "than", "then", "also", "been", "very", "here", "there", "they", "them", "its",
    "out", "you", "our", "all", "new", "now", "top", "can", "get", "one", "two",
    "reddit",
  ]);
  const words = String(title || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !stop.has(w));
  const combined = [...new Set([...matches, ...extra, ...words])].filter(
    (k) => !containsForbidden(k)
  );
  return combined.slice(0, 5);
}

function parseTrafficNumber(raw) {
  const m = String(raw || "").replace(/,/g, "").match(/(\d+(?:\.\d+)?)\s*([KMB])?/i);
  if (!m) return 0;
  let num = parseFloat(m[1]);
  const unit = (m[2] || "").toUpperCase();
  if (unit === "K") num *= 1_000;
  if (unit === "M") num *= 1_000_000;
  if (unit === "B") num *= 1_000_000_000;
  return num;
}

function recencyBonus(isoDate) {
  const ms = Date.now() - new Date(isoDate).getTime();
  if (Number.isNaN(ms) || ms < 0) return 10;
  const hours = ms / 3_600_000;
  if (hours <= 24) return 15;
  if (hours <= 72) return 12;
  if (hours <= 168) return 9;
  if (hours <= 336) return 6;
  if (hours <= 720) return 3;
  return 0;
}

async function fetchText(url, extraHeaders = {}) {
  const res = await fetch(url, {
    headers: {
      "User-Agent": SITE_CONFIG.userAgent,
      Accept: "application/json, application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8",
      "Accept-Language": "en-US,en;q=0.9",
      ...extraHeaders,
    },
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} ${res.statusText} for ${url}`);
  }
  return res.text();
}

async function fetchGoogleNewsQuery(query, extraFilter = "when:30d") {
  const q = extraFilter ? `${query} ${extraFilter}` : query;
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=en-US&gl=US&ceid=US:en`;
  const xml = await fetchText(url);
  return parseXmlBlocks(xml, "item");
}

async function scanGoogleNews() {
  const collected = [];
  const errors = [];
  for (const query of SITE_CONFIG.googleNewsQueries) {
    try {
      let blocks = await fetchGoogleNewsQuery(query, "when:30d");
      if (blocks.length < 3) {
        blocks = await fetchGoogleNewsQuery(query, "when:90d");
      }
      for (const block of blocks.slice(0, 8)) {
        const rawTitle = extractTag(block, "title");
        const link = extractTag(block, "link");
        const pubDateRaw = extractTag(block, "pubDate");
        const publisher = extractTag(block, "source") || "Publisher";
        if (!rawTitle || !link) continue;

        const cleanTitle = sanitizeText(rawTitle.replace(/\s+-\s+[^-]+$/, "").trim() || rawTitle);
        const publishedAt = pubDateRaw && !Number.isNaN(Date.parse(pubDateRaw))
          ? new Date(pubDateRaw).toISOString()
          : new Date().toISOString();
        const matches = findNicheMatches(cleanTitle);
        const nicheBonus = matches.length > 0 ? 12 : 0;
        const hotScore = Math.min(96, 62 + recencyBonus(publishedAt) + nicheBonus);
        const relevance = matches.length > 0 ? "niche-match" : "macro-trend";
        const routed = routeToSilo(cleanTitle, relevance);

        collected.push({
          id: makeId("gnews", link),
          title: cleanTitle,
          url: normalizeUrl(link),
          source: "google-news",
          sourceLabel: `Google News · ${sanitizeText(publisher)}`,
          publishedAt,
          hotScore,
          engagement: {
            metric: `Google News · ${sanitizeText(publisher)}`,
            upvotes: null,
            comments: null,
            approxTraffic: null,
          },
          relevance,
          suggestedSilo: routed.silo,
          rewriteAngle: routed.angle,
          keywords: buildKeywords(cleanTitle, matches, ["benchmark"]),
        });
      }
    } catch (err) {
      errors.push(`${query}: ${err.message}`);
    }
  }
  return { items: collected, ok: collected.length > 0, fetched: collected.length, errors };
}

async function scanGoogleTrends() {
  const collected = [];
  const errors = [];
  for (const geo of SITE_CONFIG.trendsGeos) {
    const url = `https://trends.google.com/trending/rss?geo=${encodeURIComponent(geo)}`;
    try {
      const xml = await fetchText(url);
      const blocks = parseXmlBlocks(xml, "item");
      for (const block of blocks) {
        const trendTitle = sanitizeText(extractTag(block, "title"));
        const traffic = extractTag(block, "ht:approx_traffic") || "Rising";
        const pubDateRaw = extractTag(block, "pubDate");
        const newsTitle = sanitizeText(extractTag(block, "ht:news_item_title"));
        const newsUrl = extractTag(block, "ht:news_item_url") || extractTag(block, "link");
        if (!trendTitle || !newsUrl) continue;

        const publishedAt = pubDateRaw && !Number.isNaN(Date.parse(pubDateRaw))
          ? new Date(pubDateRaw).toISOString()
          : new Date().toISOString();
        const combinedText = `${trendTitle} ${newsTitle}`;
        const matches = findNicheMatches(combinedText);
        const relevance = matches.length > 0 ? "niche-match" : "macro-trend";
        const trafficVal = parseTrafficNumber(traffic);
        const trafficBonus =
          trafficVal >= 500_000 ? 14 : trafficVal >= 100_000 ? 10 : trafficVal >= 20_000 ? 7 : 4;
        const nicheBonus = relevance === "niche-match" ? 16 : 0;
        const hotScore = Math.min(98, 60 + trafficBonus + nicheBonus);
        const routed = routeToSilo(combinedText, relevance);
        const displayTitle = newsTitle ? `${trendTitle} — ${newsTitle}` : trendTitle;

        collected.push({
          id: makeId(`gtrends-${geo.toLowerCase()}`, `${trendTitle}|${newsUrl}`),
          title: sanitizeText(displayTitle),
          url: normalizeUrl(newsUrl),
          source: "google-trends",
          sourceLabel: `Google Trends (${geo})`,
          publishedAt,
          hotScore,
          engagement: {
            metric: `${traffic} searches (${geo})`,
            upvotes: null,
            comments: null,
            approxTraffic: traffic,
          },
          relevance,
          suggestedSilo: routed.silo,
          rewriteAngle: routed.angle,
          keywords: buildKeywords(combinedText, matches, [geo.toLowerCase(), "trend"]),
        });
      }
    } catch (err) {
      errors.push(`${geo}: ${err.message}`);
    }
  }
  return { items: collected, ok: collected.length > 0, fetched: collected.length, errors };
}

async function fetchSubredditJson(sub, timeframe) {
  const url = `https://www.reddit.com/r/${encodeURIComponent(sub)}/top.json?t=${timeframe}&limit=10&raw_json=1`;
  const text = await fetchText(url);
  const json = JSON.parse(text);
  const children = json?.data?.children || [];
  return children
    .map((c) => c?.data)
    .filter((p) => p && !p.stickied && !p.over_18 && p.title)
    .map((p) => {
      const score = Number(p.score || 0);
      const comments = Number(p.num_comments || 0);
      const publishedAt = p.created_utc
        ? new Date(p.created_utc * 1000).toISOString()
        : new Date().toISOString();
      const permalink = p.permalink
        ? `https://www.reddit.com${p.permalink}`
        : `https://www.reddit.com/r/${sub}`;
      const cleanTitle = sanitizeText(p.title);
      const matches = findNicheMatches(cleanTitle);
      const hotScore = Math.min(
        100,
        Math.round(35 + Math.log10(1 + Math.max(0, score) + Math.max(0, comments) * 2) * 20 + recencyBonus(publishedAt))
      );
      const routed = routeToSilo(cleanTitle, "niche-match");
      return {
        id: makeId("reddit", permalink),
        title: cleanTitle,
        url: normalizeUrl(permalink),
        source: "reddit",
        sourceLabel: `r/${sub}`,
        publishedAt,
        hotScore,
        engagement: {
          metric: `▲ ${score.toLocaleString("en-US")} · ${comments.toLocaleString("en-US")} comments`,
          upvotes: score,
          comments,
          approxTraffic: null,
        },
        relevance: "niche-match",
        suggestedSilo: routed.silo,
        rewriteAngle: routed.angle,
        keywords: buildKeywords(cleanTitle, matches, [sub.toLowerCase()]),
      };
    });
}

async function fetchSubredditViaGoogleNews(sub) {
  const query = `site:reddit.com/r/${sub}`;
  let blocks = await fetchGoogleNewsQuery(query, "when:14d");
  if (blocks.length < 2) {
    blocks = await fetchGoogleNewsQuery(query, "when:60d");
  }
  return blocks
    .slice(0, 6)
    .map((block) => {
      const rawTitle = extractTag(block, "title");
      const link = extractTag(block, "link");
      const pubDateRaw = extractTag(block, "pubDate");
      if (!rawTitle || !link) return null;

      const cleanTitle = sanitizeText(
        rawTitle.replace(/\s+-\s+Reddit$/i, "").replace(/\s+:\s+r\/[^\s]+$/i, "").trim()
      );
      if (!cleanTitle) return null;

      const publishedAt = pubDateRaw && !Number.isNaN(Date.parse(pubDateRaw))
        ? new Date(pubDateRaw).toISOString()
        : new Date().toISOString();
      const matches = findNicheMatches(cleanTitle);
      const hotScore = Math.min(92, 66 + recencyBonus(publishedAt) + (matches.length > 0 ? 10 : 0));
      const routed = routeToSilo(cleanTitle, "niche-match");

      return {
        id: makeId("reddit-idx", link),
        title: cleanTitle,
        url: normalizeUrl(link),
        source: "reddit",
        sourceLabel: `r/${sub}`,
        publishedAt,
        hotScore,
        engagement: {
          metric: `Trending thread · r/${sub}`,
          upvotes: null,
          comments: null,
          approxTraffic: null,
        },
        relevance: "niche-match",
        suggestedSilo: routed.silo,
        rewriteAngle: routed.angle,
        keywords: buildKeywords(cleanTitle, matches, [sub.toLowerCase()]),
      };
    })
    .filter(Boolean);
}

async function scanReddit() {
  const collected = [];
  const errors = [];
  const modes = new Set();

  for (let i = 0; i < SITE_CONFIG.subreddits.length; i += 1) {
    const sub = SITE_CONFIG.subreddits[i];
    if (i > 0) await sleep(350);

    try {
      const posts = await fetchSubredditJson(sub, "day");
      const strong = posts.filter((p) => (p.engagement.upvotes ?? 0) >= 10);
      if (strong.length > 0) {
        collected.push(...posts);
        modes.add("json");
        continue;
      }
      throw new Error("Insufficient daily posts");
    } catch (jsonErr) {
      try {
        const indexedPosts = await fetchSubredditViaGoogleNews(sub);
        if (indexedPosts.length > 0) {
          collected.push(...indexedPosts);
          modes.add("google-index");
        } else {
          errors.push(`r/${sub}: direct(${jsonErr.message}) / index(0 results)`);
        }
      } catch (idxErr) {
        errors.push(`r/${sub}: direct(${jsonErr.message}) / index(${idxErr.message})`);
      }
    }
  }

  return {
    items: collected,
    ok: collected.length > 0,
    fetched: collected.length,
    mode: modes.size > 0 ? [...modes].join("+") : "failed",
    errors,
  };
}

function dedupeItems(items) {
  const seenUrls = new Set();
  const seenTitles = new Set();
  const out = [];
  for (const item of items) {
    const u = normalizeUrl(item.url);
    const t = titleFingerprint(item.title);
    if (!item.title || !u || seenUrls.has(u) || (t.length >= 12 && seenTitles.has(t))) continue;
    if (containsForbidden(`${item.title} ${item.url} ${item.rewriteAngle}`)) continue;
    seenUrls.add(u);
    if (t.length >= 12) seenTitles.add(t);
    out.push(item);
  }
  return out;
}

function selectBalanced(items) {
  const reddit = dedupeItems(items.filter((i) => i.source === "reddit")).sort((a, b) => b.hotScore - a.hotScore);
  const gnews = dedupeItems(items.filter((i) => i.source === "google-news")).sort((a, b) => {
    if (a.relevance !== b.relevance) return a.relevance === "niche-match" ? -1 : 1;
    return b.hotScore - a.hotScore;
  });
  const gtrendsAll = dedupeItems(items.filter((i) => i.source === "google-trends"));
  const gtrendsNiche = gtrendsAll.filter((i) => i.relevance === "niche-match").sort((a, b) => b.hotScore - a.hotScore);
  const gtrendsMacro = gtrendsAll.filter((i) => i.relevance === "macro-trend").sort((a, b) => b.hotScore - a.hotScore);

  const gtrendsPicked = [...gtrendsNiche.slice(0, 4), ...gtrendsMacro.slice(0, Math.max(0, 2 - gtrendsNiche.length))];

  const picked = [
    ...reddit.slice(0, 10),
    ...gnews.slice(0, 6),
    ...gtrendsPicked,
  ];

  return dedupeItems(picked).sort((a, b) => b.hotScore - a.hotScore).slice(0, 20);
}

function buildMarkdownBrief(feed) {
  const lines = [
    `# ${feed.site} Daily Radar — ${feed.date}`,
    "",
    `- **Scanned At:** ${feed.scannedAt} (${feed.timezone})`,
    `- **Total Curated Leads:** ${feed.summary.total} (Reddit: ${feed.summary.bySource.reddit}, Google News: ${feed.summary.bySource["google-news"]}, Google Trends: ${feed.summary.bySource["google-trends"]})`,
    `- **Direct Niche Matches:** ${feed.summary.nicheMatches}`,
    `- **Reddit Feed Mode:** ${feed.sources.reddit.mode || "n/a"}`,
    `- **Compliance:** Headlines, metrics, links & rewrite angles only — zero full-article scraping, zero cross-site links.`,
    "",
    "## Top Leads Table",
    "",
    "| Score | Source | Headline | Engagement | Target Silo | Relevance |",
    "| --- | --- | --- | --- | --- | --- |",
  ];

  for (const item of feed.items) {
    const safeTitle = item.title.replace(/\|/g, "/");
    lines.push(
      `| ${item.hotScore}/100 | ${item.sourceLabel} | [${safeTitle}](${item.url}) | ${item.engagement.metric} | \`/${item.suggestedSilo}\` | ${item.relevance} |`
    );
  }

  const groups = [
    { key: "reddit", heading: "Reddit Community Discussions" },
    { key: "google-news", heading: "Google News Industry Headlines" },
    { key: "google-trends", heading: "Google Trends Rising Queries" },
  ];

  for (const g of groups) {
    const subset = feed.items.filter((i) => i.source === g.key);
    if (subset.length === 0) continue;
    lines.push("", `## ${g.heading}`, "");
    subset.forEach((item, idx) => {
      lines.push(
        `### ${idx + 1}. ${item.title}`,
        `- **Score:** ${item.hotScore}/100 · **Source:** ${item.sourceLabel} · **Metric:** ${item.engagement.metric}`,
        `- **Published:** ${item.publishedAt} · **Suggested Silo:** \`/${item.suggestedSilo}\` · **Relevance:** ${item.relevance}`,
        `- **Source Link:** ${item.url}`,
        `- **Rewrite Angle:** ${item.rewriteAngle}`,
        `- **Keywords:** ${item.keywords.map((k) => `\`${k}\``).join(", ")}`,
        ""
      );
    });
  }

  return lines.join("\n").trim() + "\n";
}

function runDryRun() {
  const errors = [];
  if (!fs.existsSync(LATEST_JSON)) {
    console.error(`[${SITE_CONFIG.name}] radar:check FAILED: missing ${LATEST_JSON}`);
    process.exit(1);
  }
  const rawJson = fs.readFileSync(LATEST_JSON, "utf8");
  let data;
  try {
    data = JSON.parse(rawJson);
  } catch (err) {
    console.error(`[${SITE_CONFIG.name}] radar:check FAILED: invalid JSON (${err.message})`);
    process.exit(1);
  }

  if (!Array.isArray(data.items) || data.items.length < 1) {
    errors.push("items must be a non-empty array");
  }

  const seenIds = new Set();
  const requiredFields = [
    "id",
    "title",
    "url",
    "source",
    "sourceLabel",
    "publishedAt",
    "hotScore",
    "suggestedSilo",
    "rewriteAngle",
    "keywords",
  ];
  for (const [idx, item] of (data.items || []).entries()) {
    for (const field of requiredFields) {
      if (item[field] === undefined || item[field] === null || item[field] === "") {
        errors.push(`items[${idx}] missing "${field}"`);
      }
    }
    if (seenIds.has(item.id)) {
      errors.push(`items[${idx}] duplicate id "${item.id}"`);
    }
    seenIds.add(item.id);
    if (!SITE_CONFIG.silos.includes(item.suggestedSilo)) {
      errors.push(`items[${idx}] invalid suggestedSilo "${item.suggestedSilo}"`);
    }
    if (!Array.isArray(item.keywords) || item.keywords.length === 0) {
      errors.push(`items[${idx}] keywords must be non-empty array`);
    }
  }

  const forbiddenInJson = containsForbidden(rawJson);
  if (forbiddenInJson) {
    errors.push(`latest.json contains forbidden cross-site term "${forbiddenInJson}"`);
  }

  if (data.date) {
    const mdPath = path.join(OUT_DIR, `${data.date}.md`);
    if (!fs.existsSync(mdPath)) {
      errors.push(`missing dated markdown brief: ${mdPath}`);
    } else {
      const mdRaw = fs.readFileSync(mdPath, "utf8");
      const forbiddenInMd = containsForbidden(mdRaw);
      if (forbiddenInMd) {
        errors.push(`${data.date}.md contains forbidden cross-site term "${forbiddenInMd}"`);
      }
    }
  }

  if (errors.length > 0) {
    console.error(`[${SITE_CONFIG.name}] radar:check FAILED:\n` + errors.map((e) => `  - ${e}`).join("\n"));
    process.exit(1);
  }
  console.log(
    `[${SITE_CONFIG.name}] radar:check PASSED: ${data.items.length} leads (${data.date}), zero cross-site links.`
  );
}

async function main() {
  if (process.argv.includes("--dry-run")) {
    runDryRun();
    return;
  }

  const today = getDateInTz(SITE_CONFIG.timezone);
  const scannedAt = getIsoInTz(SITE_CONFIG.timezone);

  console.log(`[${SITE_CONFIG.name}] Scanning daily radar sources (${today})...`);
  const [gnews, gtrends, reddit] = await Promise.all([
    scanGoogleNews(),
    scanGoogleTrends(),
    scanReddit(),
  ]);

  const allItems = [...reddit.items, ...gnews.items, ...gtrends.items];
  const selected = selectBalanced(allItems);

  if (selected.length === 0) {
    console.error(`[${SITE_CONFIG.name}] radar:scan FAILED: 0 items collected from all 3 sources.`);
    console.error({ gnews: gnews.errors, gtrends: gtrends.errors, reddit: reddit.errors });
    process.exit(1);
  }

  const feed = {
    site: SITE_CONFIG.name,
    domain: SITE_CONFIG.domain,
    date: today,
    scannedAt,
    timezone: SITE_CONFIG.timezone,
    summary: {
      total: selected.length,
      bySource: {
        reddit: selected.filter((i) => i.source === "reddit").length,
        "google-news": selected.filter((i) => i.source === "google-news").length,
        "google-trends": selected.filter((i) => i.source === "google-trends").length,
      },
      nicheMatches: selected.filter((i) => i.relevance === "niche-match").length,
    },
    sources: {
      reddit: { ok: reddit.ok, fetched: reddit.fetched, mode: reddit.mode, errors: reddit.errors },
      "google-news": { ok: gnews.ok, fetched: gnews.fetched, errors: gnews.errors },
      "google-trends": { ok: gtrends.ok, fetched: gtrends.fetched, errors: gtrends.errors },
    },
    items: selected,
  };

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const mdPath = path.join(OUT_DIR, `${today}.md`);
  fs.writeFileSync(LATEST_JSON, JSON.stringify(feed, null, 2) + "\n", "utf8");
  fs.writeFileSync(mdPath, buildMarkdownBrief(feed), "utf8");

  console.log(
    `[${SITE_CONFIG.name}] Saved ${selected.length} leads -> ${LATEST_JSON} & ${mdPath}`
  );
  console.log(
    `  Reddit: ${feed.summary.bySource.reddit} (${reddit.mode}) | Google News: ${feed.summary.bySource["google-news"]} | Google Trends: ${feed.summary.bySource["google-trends"]}`
  );
}

main().catch((err) => {
  console.error(`[${SITE_CONFIG.name}] radar:scan error:`, err);
  process.exit(1);
});
