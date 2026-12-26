import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const IMAGES_DIR = path.join(ROOT, "public", "images", "articles");
const CONTENT_DIR = path.join(ROOT, "content");
const PROVENANCE_PATH = path.join(CONTENT_DIR, "media-provenance.json");
const USER_AGENT = "TrueTallyEditorialMedia/1.0 (https://truetally.com; editorial@truetally.com)";

const TARGETS = [
  {
    silo: "best",
    slug: "best-ergonomic-office-chairs-under-1000",
    queries: ["ergonomic office chair", "modern office chair", "desk chair studio"],
  },
  {
    silo: "best",
    slug: "best-password-managers-for-families-and-teams",
    queries: ["laptop computer keyboard desk", "padlock keyboard security", "yubikey security key"],
  },
  {
    silo: "guides",
    slug: "ergonomic-desk-setup-height-measurement-guide",
    queries: ["standing desk monitor setup", "home office desk monitor", "workstation dual monitor"],
  },
  {
    silo: "guides",
    slug: "how-to-choose-a-zero-knowledge-password-manager-and-financial-stack",
    queries: ["smartphone laptop desk", "modern office laptop workspace", "computer privacy screen"],
  },
  {
    silo: "guides",
    slug: "used-herman-miller-aeron-inspection-checklist",
    queries: ["Herman Miller Aeron", "mesh office chair back", "office chair armrest"],
  },
  {
    silo: "versus",
    slug: "steelcase-leap-v2-vs-herman-miller-aeron",
    queries: ["Steelcase Leap chair", "Steelcase office chair", "modern conference room chairs"],
  },
  {
    silo: "versus",
    slug: "ynab-vs-monarch-money",
    queries: ["notebook calculator desk finance", "budget spreadsheet laptop", "accounting desk notebook"],
  },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function detectExt(buf) {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return ".jpg";
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return ".png";
  if (buf.slice(0, 4).toString("ascii") === "RIFF" && buf.slice(8, 12).toString("ascii") === "WEBP") return ".webp";
  return null;
}

async function searchWikimedia(query) {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(
    query + " filetype:bitmap"
  )}&gsrlimit=12&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1200&format=json`;
  const res = await fetch(url, {
    headers: { "User-Agent": USER_AGENT },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  const pages = Object.values(json?.query?.pages || {});
  const results = [];
  for (const p of pages) {
    const info = p?.imageinfo?.[0];
    if (!info) continue;
    const mime = (info.mime || "").toLowerCase();
    if (!["image/jpeg", "image/webp", "image/png"].includes(mime)) continue;
    if ((info.width || 0) < 600 || (info.height || 0) < 400) continue;
    const ratio = info.width / info.height;
    if (ratio < 0.65 || ratio > 2.4) continue;
    const titleLower = (p.title || "").toLowerCase();
    if (/logo|icon|map|diagram|coat of arms|flag|poster|seal|stamp|chart|screenshot/i.test(titleLower)) continue;
    results.push({
      title: p.title,
      url: info.thumburl || info.url,
      pageUrl: info.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(p.title)}`,
      artist: (info.extmetadata?.Artist?.value || "Wikimedia Commons Contributor").replace(/<[^>]+>/g, "").trim().slice(0, 100),
      license: (info.extmetadata?.LicenseShortName?.value || "CC BY-SA").replace(/<[^>]+>/g, "").trim(),
      width: info.width,
      height: info.height,
    });
  }
  return results;
}

async function downloadImage(url) {
  const res = await fetch(url, {
    headers: { "User-Agent": USER_AGENT, Accept: "image/jpeg,image/webp,image/png,*/*;q=0.8" },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 15000) throw new Error(`Too small (${buf.length} bytes)`);
  const ext = detectExt(buf);
  if (!ext) throw new Error("Bad magic bytes");
  return { buf, ext };
}

async function main() {
  const prov = JSON.parse(fs.readFileSync(PROVENANCE_PATH, "utf8"));
  const usedUrls = new Set(prov.assets.map((a) => a.sourceUrl));
  const usedTitles = new Set(prov.assets.map((a) => a.title));
  const summary = [];

  for (const t of TARGETS) {
    let saved = null;
    for (const q of t.queries) {
      try {
        await sleep(700);
        const candidates = await searchWikimedia(q);
        for (const c of candidates) {
          if (usedUrls.has(c.pageUrl) || usedTitles.has(c.title)) continue;
          try {
            await sleep(500);
            const { buf, ext } = await downloadImage(c.url);
            const outFile = `${t.slug}${ext}`;
            const outPath = path.join(IMAGES_DIR, outFile);
            fs.writeFileSync(outPath, buf);
            usedUrls.add(c.pageUrl);
            usedTitles.add(c.title);

            // Remove old .svg if present
            const oldSvg = path.join(IMAGES_DIR, `${t.slug}.svg`);
            if (fs.existsSync(oldSvg)) fs.unlinkSync(oldSvg);

            // Update MDX frontmatter
            const mdxPath = path.join(CONTENT_DIR, t.silo, `${t.slug}.mdx`);
            const raw = fs.readFileSync(mdxPath, "utf8");
            const updated = raw.replace(
              /^featuredImage:\s*".*"$/m,
              `featuredImage: "/images/articles/${outFile}"`
            );
            fs.writeFileSync(mdxPath, updated, "utf8");

            // Update provenance
            const relFile = `public/images/articles/${outFile}`;
            prov.assets = prov.assets.filter(
              (a) => a.file !== `public/images/articles/${t.slug}.svg` && a.file !== relFile
            );
            prov.assets.push({
              file: relFile,
              source: "Wikimedia Commons",
              title: c.title.replace(/^File:/, ""),
              attribution: c.artist || "Wikimedia Commons Contributor",
              license: c.license,
              sourceUrl: c.pageUrl,
              status: "active",
            });
            saved = { slug: t.slug, file: outFile, bytes: buf.length, title: c.title, query: q };
            break;
          } catch {}
        }
        if (saved) break;
      } catch (err) {
        console.warn(`  query failed [${t.slug}] "${q}": ${err.message}`);
      }
    }
    summary.push(saved || { slug: t.slug, error: "no photo found" });
    console.log(saved ? `[OK] ${saved.slug} -> ${saved.file} (${saved.bytes} B) :: ${saved.title}` : `[FAIL] ${t.slug}`);
  }

  prov.updatedAt = "2026-12-26";
  fs.writeFileSync(PROVENANCE_PATH, JSON.stringify(prov, null, 2) + "\n", "utf8");
  const failed = summary.filter((s) => s.error);
  console.log(`\nTrueTally hydration done: ${summary.length - failed.length}/${TARGETS.length} real photos saved.`);
  if (failed.length) process.exitCode = 1;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
