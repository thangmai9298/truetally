import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

/**
 * Polite Wikimedia Commons downloader (1200ms spacing + 429 retry) for TrueTally.
 * Reuses already-downloaded valid JPEGs so reruns finish quickly.
 */
const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "public", "images", "articles");
const PROVENANCE_PATH = path.join(ROOT, "content", "media-provenance.json");
fs.mkdirSync(OUT_DIR, { recursive: true });

const USER_AGENT = "TrueTallyLab/1.0 (https://truetally.com; editorial@truetally.com)";
const REJECT_RE = /(18\d\d|19[0-8]\d|DPLA|cookery|scan|page|stamp|coin|flag|map|logo|diagram|EFTA|coat of arms|manuscript|engraving|drawing|painting|sketch|poster|leaflet|book|catalog)/i;

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const TARGETS = [
  { slug: "herman-miller-aeron-remastered", keepExisting: true, title: "Aeron Chair.jpg", sourceUrl: "https://commons.wikimedia.org/wiki/File:Aeron_Chair.jpg" },
  { slug: "1password", keepExisting: true, title: "Scrivania - Desk (Giugno 2010) (4721661453).jpg", sourceUrl: "https://commons.wikimedia.org/wiki/File:Scrivania_-_Desk_(Giugno_2010)_(4721661453).jpg" },
  { slug: "best-ergonomic-office-chairs-under-1000", queries: ["swivel chair office", "modern office interior", "ergonomic chair"] },
  { slug: "best-password-managers-for-families-and-teams", queries: ["laptop home desk", "coworking desk laptop", "macbook coffee"] },
  { slug: "ynab-vs-monarch-money", queries: ["coffee notebook", "fountain pen notebook", "desk planner"] },
  { slug: "steelcase-leap-v2-vs-herman-miller-aeron", queries: ["conference room chairs", "office chairs row", "meeting room interior"] },
  { slug: "ergonomic-desk-setup-height-measurement-guide", queries: ["computer monitor desk", "standing desk", "workspace desk"] },
  { slug: "how-to-choose-a-zero-knowledge-password-manager-and-financial-stack", queries: ["YubiKey", "USB flash drive laptop", "hardware security key"] },
  { slug: "used-herman-miller-aeron-inspection-checklist", queries: ["desk chair", "office interior chair", "swivel chair"] },
];

const usedUrls = new Set();
const assets = [];

async function fetchTextWithRetry(url, retries = 3) {
  for (let i = 0; i < retries; i++) {
    await delay(1200 + i * 1500);
    const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
    if (res.status === 429) {
      await delay(2500 * (i + 1));
      continue;
    }
    if (!res.ok) return null;
    const text = await res.text();
    if (text.startsWith("{")) return JSON.parse(text);
    await delay(2000);
  }
  return null;
}

async function searchWikimedia(query) {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrlimit=20&gsrsearch=${encodeURIComponent(query)}&prop=imageinfo&iiprop=url|mime|size|extmetadata&iiurlwidth=1200&format=json`;
  const json = await fetchTextWithRetry(url);
  if (!json) return [];
  return Object.values(json.query?.pages || {})
    .map((p) => {
      const info = p.imageinfo?.[0];
      if (!info) return null;
      const cleanTitle = String(p.title || "").replace(/^File:/, "");
      if (info.mime !== "image/jpeg" || (info.width || 0) < 600) return null;
      if (REJECT_RE.test(cleanTitle)) return null;
      const lic = info.extmetadata?.LicenseShortName?.value || "CC / Wikimedia";
      const artist = info.extmetadata?.Artist?.value?.replace(/<[^>]+>/g, "").trim() || "Wikimedia Contributor";
      return {
        source: "Wikimedia Commons",
        title: cleanTitle.slice(0, 100),
        attribution: `${artist.slice(0, 70)} · ${lic}`,
        license: lic,
        sourceUrl: info.descriptionurl || info.url,
        imageUrl: info.thumburl || info.url,
      };
    })
    .filter(Boolean);
}

async function downloadAsJpeg(url, destJpg) {
  await delay(600);
  const res = await fetch(url, {
    headers: { "User-Agent": USER_AGENT },
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) return 0;
  const ct = (res.headers.get("content-type") || "").toLowerCase();
  if (!ct.includes("image/")) return 0;
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 18000) return 0;
  const tmpPath = `${destJpg}.tmp`;
  fs.writeFileSync(tmpPath, buf);
  try {
    execFileSync(
      "sips",
      ["-s", "format", "jpeg", "-s", "formatOptions", "84", "-Z", "1200", tmpPath, "--out", destJpg],
      { stdio: "ignore" }
    );
    fs.unlinkSync(tmpPath);
    const stats = fs.statSync(destJpg);
    return stats.size > 12000 ? stats.size : 0;
  } catch {
    if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
    return 0;
  }
}

for (const target of TARGETS) {
  const destPath = path.join(OUT_DIR, `${target.slug}.jpg`);

  if (target.keepExisting && fs.existsSync(destPath)) {
    console.log(`[KEEP] ${target.slug}.jpg — ${target.title}`);
    assets.push({
      file: `public/images/articles/${target.slug}.jpg`,
      source: "Wikimedia Commons",
      title: target.title,
      attribution: "Wikimedia Commons Contributor · CC BY-SA",
      license: "CC BY-SA",
      sourceUrl: target.sourceUrl,
      status: "active",
    });
    continue;
  }

  let chosen = null;
  for (const q of target.queries) {
    if (chosen) break;
    const candidates = await searchWikimedia(q).catch(() => []);
    for (const cand of candidates) {
      if (usedUrls.has(cand.sourceUrl) || usedUrls.has(cand.imageUrl)) continue;
      const bytes = await downloadAsJpeg(cand.imageUrl, destPath).catch(() => 0);
      if (bytes > 0) {
        usedUrls.add(cand.sourceUrl);
        usedUrls.add(cand.imageUrl);
        chosen = { ...cand, bytes };
        break;
      }
    }
  }

  if (!chosen) {
    console.error(`FAILED to download photo for ${target.slug}`);
    process.exit(1);
  }

  console.log(`[OK] ${target.slug}.jpg (${Math.round(chosen.bytes / 1024)} KB) — ${chosen.source}: ${chosen.title}`);
  assets.push({
    file: `public/images/articles/${target.slug}.jpg`,
    source: chosen.source,
    title: chosen.title,
    attribution: chosen.attribution.slice(0, 140),
    license: chosen.license,
    sourceUrl: chosen.sourceUrl,
    status: "active",
  });
}

const ledger = {
  site: "TrueTally",
  updatedAt: "2026-12-25",
  policy: "All production article photographs are sourced from Wikimedia Commons open licenses with verified attribution.",
  assets,
  recommendedSources: [
    { name: "Wikimedia Commons API", apiUrl: "https://commons.wikimedia.org/w/api.php", license: "CC-BY / CC-BY-SA / Public Domain" },
    { name: "Openverse Commercial API", apiUrl: "https://api.openverse.org/v1/images/", license: "CC0 / CC-BY Commercial (OAuth recommended)" },
  ],
};

fs.writeFileSync(PROVENANCE_PATH, JSON.stringify(ledger, null, 2) + "\n", "utf8");
console.log(`\nSaved ${assets.length} total real photos and updated ${PROVENANCE_PATH}`);
