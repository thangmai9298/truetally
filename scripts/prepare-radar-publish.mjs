import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SITE_CONFIG = {
  name: "TrueTally",
  domain: "truetally.com",
  timezone: "Asia/Ho_Chi_Minh",
  userAgent: "Mozilla/5.0 (compatible; TrueTallyEditorialRadar/1.0; +https://truetally.com)",
  silos: ["reviews", "best", "versus", "guides"],
  fallbackImage: "/images/articles/used-herman-miller-aeron-inspection-checklist.svg",
};

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CONTENT_DIR = path.join(ROOT, "content");
const BRIEFS_DIR = path.join(CONTENT_DIR, "daily-briefs");
const LATEST_JSON = path.join(BRIEFS_DIR, "latest.json");
const PUBLISHED_LOG = path.join(BRIEFS_DIR, "published-log.json");
const PROVENANCE_PATH = path.join(CONTENT_DIR, "media-provenance.json");
const RADAR_IMG_DIR = path.join(ROOT, "public", "images", "radar");

function getDateInTz(tz, date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function slugify(title) {
  return String(title || "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 62)
    .replace(/-+$/g, "") || `report-${Date.now()}`;
}

function readJson(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch {
    return fallback;
  }
}

function writeJson(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + "\n", "utf8");
}

function detectImageExtension(buf) {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return ".jpg";
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return ".png";
  if (buf.slice(0, 4).toString("ascii") === "RIFF" && buf.slice(8, 12).toString("ascii") === "WEBP") return ".webp";
  if (buf.slice(0, 4).toString("ascii") === "GIF8") return ".gif";
  return null;
}

async function downloadAndValidateImage(imageUrl, slug) {
  if (!imageUrl || !/^https?:\/\//i.test(imageUrl)) return null;
  const res = await fetch(imageUrl, {
    headers: {
      "User-Agent": SITE_CONFIG.userAgent,
      Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
    },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const ctype = (res.headers.get("content-type") || "").toLowerCase();
  if (!ctype.startsWith("image/")) throw new Error(`Non-image content-type: ${ctype}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 5120) throw new Error(`Image too small (${buf.length} bytes)`);
  const ext = detectImageExtension(buf);
  if (!ext) throw new Error("Unrecognized image magic bytes");

  fs.mkdirSync(RADAR_IMG_DIR, { recursive: true });
  const filename = `${slug}${ext}`;
  const outPath = path.join(RADAR_IMG_DIR, filename);
  fs.writeFileSync(outPath, buf);
  return {
    publicPath: `/images/radar/${filename}`,
    relFile: `public/images/radar/${filename}`,
    bytes: buf.length,
    ext,
  };
}

function getUniqueSlug(baseSlug, silo) {
  const dir = path.join(CONTENT_DIR, silo);
  let slug = baseSlug;
  let n = 2;
  while (fs.existsSync(path.join(dir, `${slug}.mdx`))) {
    slug = `${baseSlug.slice(0, 58)}-${n}`;
    n += 1;
  }
  return slug;
}

function getSameSiteLinks() {
  const links = [];
  for (const silo of SITE_CONFIG.silos) {
    const dir = path.join(CONTENT_DIR, silo);
    if (!fs.existsSync(dir)) continue;
    for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".mdx"))) {
      const slug = file.replace(/\.mdx$/, "");
      const raw = fs.readFileSync(path.join(dir, file), "utf8");
      const titleM = raw.match(/^title:\s*"?([^"\n]+)"?/m);
      links.push({
        path: `/${silo}/${slug}`,
        silo,
        title: titleM ? titleM[1].trim() : slug,
      });
    }
  }
  return links.slice(0, 12);
}

function updateProvenance({ relFile, title, sourceLabel, sourceArticleUrl, sourceImageUrl, today }) {
  const prov = readJson(PROVENANCE_PATH, {
    site: SITE_CONFIG.name,
    updatedAt: today,
    policy: "Track provenance for every real photograph and original lab visual.",
    assets: [],
  });
  if (!Array.isArray(prov.assets)) prov.assets = [];
  const existingIdx = prov.assets.findIndex((a) => a.file === relFile);
  const record = {
    file: relFile,
    source: sourceLabel,
    title,
    attribution: `Editorial reference image via ${sourceLabel} (${sourceArticleUrl})`,
    license: "Third-Party Editorial Reference — Review Before Commercial Ad Scaling",
    licenseStatus: "editorial-reference-review",
    sourceUrl: sourceArticleUrl,
    sourceArticleUrl,
    sourceImageUrl,
    sourcePublisher: sourceLabel,
    downloadedAt: today,
    status: "active",
  };
  if (existingIdx >= 0) prov.assets[existingIdx] = record;
  else prov.assets.push(record);
  prov.updatedAt = today;
  writeJson(PROVENANCE_PATH, prov);
}

function parseArg(flag) {
  const idx = process.argv.indexOf(flag);
  return idx >= 0 && process.argv[idx + 1] ? process.argv[idx + 1] : null;
}

function handleMarkPublished() {
  const idx = process.argv.indexOf("--mark-published");
  const id = process.argv[idx + 1];
  const slug = process.argv[idx + 2];
  const silo = process.argv[idx + 3];
  if (!id || !slug || !silo) {
    console.error("Usage: node scripts/prepare-radar-publish.mjs --mark-published <id> <slug> <silo>");
    process.exit(1);
  }
  const latest = readJson(LATEST_JSON, { items: [] });
  const item = (latest.items || []).find((i) => i.id === id);
  const log = readJson(PUBLISHED_LOG, { published: [] });
  if (!Array.isArray(log.published)) log.published = [];
  if (!log.published.some((p) => p.id === id)) {
    log.published.push({
      id,
      slug,
      silo,
      url: item?.url || null,
      title: item?.title || slug,
      publishedAt: new Date().toISOString(),
    });
  }
  writeJson(PUBLISHED_LOG, log);
  console.log(JSON.stringify({ ok: true, marked: id, slug, silo, totalPublished: log.published.length }));
}

async function main() {
  if (process.argv.includes("--mark-published")) {
    handleMarkPublished();
    return;
  }

  const forcedId = parseArg("--id");
  const forcedSilo = parseArg("--silo");
  const today = getDateInTz(SITE_CONFIG.timezone);

  const feed = readJson(LATEST_JSON, null);
  if (!feed || !Array.isArray(feed.items) || feed.items.length === 0) {
    console.error(`[${SITE_CONFIG.name}] prepare-radar-publish FAILED: run scan-daily-radar.mjs first.`);
    process.exit(1);
  }

  const log = readJson(PUBLISHED_LOG, { published: [] });
  const publishedIds = new Set((log.published || []).map((p) => p.id));
  const publishedUrls = new Set((log.published || []).map((p) => p.url).filter(Boolean));

  let candidates = feed.items.filter((i) => !publishedIds.has(i.id) && !publishedUrls.has(i.url));
  if (forcedId) {
    const exact = feed.items.find((i) => i.id === forcedId);
    if (!exact) {
      console.error(`[${SITE_CONFIG.name}] Lead id "${forcedId}" not found in latest.json.`);
      process.exit(1);
    }
    candidates = [exact];
  } else {
    candidates.sort((a, b) => {
      const tier = (x) => {
        if (x.relevance === "niche-match" && x.imageUrl && x.source === "direct-rss") return 4;
        if (x.relevance === "niche-match" && x.imageUrl) return 3;
        if (x.imageUrl) return 2;
        if (x.relevance === "niche-match") return 1;
        return 0;
      };
      if (tier(a) !== tier(b)) return tier(b) - tier(a);
      return (b.hotScore || 0) - (a.hotScore || 0);
    });
  }

  if (candidates.length === 0) {
    console.log(JSON.stringify({ ok: false, reason: "all-leads-already-published" }));
    return;
  }

  let selected = null;
  let downloaded = null;
  let chosenSlug = null;
  let chosenSilo = null;
  const downloadErrors = [];

  for (const cand of candidates.slice(0, 6)) {
    const silo = forcedSilo && SITE_CONFIG.silos.includes(forcedSilo) ? forcedSilo : cand.suggestedSilo;
    const slug = getUniqueSlug(slugify(cand.title), silo);
    if (cand.imageUrl) {
      try {
        downloaded = await downloadAndValidateImage(cand.imageUrl, slug);
        selected = cand;
        chosenSlug = slug;
        chosenSilo = silo;
        break;
      } catch (err) {
        downloadErrors.push(`${cand.sourceLabel}: ${err.message}`);
      }
    }
  }

  if (!selected) {
    selected = candidates[0];
    chosenSilo = forcedSilo && SITE_CONFIG.silos.includes(forcedSilo) ? forcedSilo : selected.suggestedSilo;
    chosenSlug = getUniqueSlug(slugify(selected.title), chosenSilo);
  }

  let featuredImage = SITE_CONFIG.fallbackImage;
  let imageOrigin = "local-fallback";
  if (downloaded) {
    featuredImage = downloaded.publicPath;
    imageOrigin = "downloaded-source";
    updateProvenance({
      relFile: downloaded.relFile,
      title: selected.title,
      sourceLabel: selected.sourceLabel,
      sourceArticleUrl: selected.url,
      sourceImageUrl: selected.imageUrl,
      today,
    });
  }

  const packet = {
    ok: true,
    site: SITE_CONFIG.name,
    date: today,
    id: selected.id,
    title: selected.title,
    url: selected.url,
    source: selected.source,
    sourceLabel: selected.sourceLabel,
    publishedAt: selected.publishedAt,
    hotScore: selected.hotScore,
    summary: selected.summary || null,
    rewriteAngle: selected.rewriteAngle,
    keywords: selected.keywords,
    suggestedSilo: chosenSilo,
    slug: chosenSlug,
    targetMdxPath: path.join(CONTENT_DIR, chosenSilo, `${chosenSlug}.mdx`),
    featuredImage,
    featuredImageAlt: `${selected.title} — reference image via ${selected.sourceLabel}`.slice(0, 140),
    imageOrigin,
    imageBytes: downloaded?.bytes || null,
    sourceImageUrl: selected.imageUrl || null,
    downloadErrors,
    sameSiteInternalLinks: getSameSiteLinks(),
  };

  console.log(JSON.stringify(packet, null, 2));
}

main().catch((err) => {
  console.error(`[${SITE_CONFIG.name}] prepare-radar-publish error:`, err);
  process.exit(1);
});
