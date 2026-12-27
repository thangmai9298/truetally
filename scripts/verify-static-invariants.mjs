import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "out");
const CSS_PATH = path.join(ROOT, "src", "app", "globals.css");
const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/+$/, "");

const CONFIG = {
  minSitemapPages: 18,
  silos: ["reviews", "best", "versus", "guides"],
  pureBlog: false,
  proseClass: ".tally-prose",
  forbiddenTokens: ["ochre" + "paper", "solis" + "mode"],
  checkHardcodedHomeDate: null,
};

const LICENSE_LEAK = "Review Before Commercial Ad Scaling";
const failures = [];
const passed = [];

function fail(id, msg) {
  failures.push(`[INV-${id}] ${msg}`);
}

function pass(id, msg) {
  passed.push(`[INV-${id}] ${msg}`);
}

function stripBasePath(p) {
  let clean = p.split("#")[0].split("?")[0];
  if (BASE_PATH && clean.startsWith(BASE_PATH)) {
    clean = clean.slice(BASE_PATH.length) || "/";
  }
  return clean;
}

function resolveOutFile(urlPath) {
  const clean = stripBasePath(urlPath);
  if (!clean.startsWith("/")) return null;
  const rel = clean.replace(/^\/+/, "");
  if (!rel) {
    const idx = path.join(OUT_DIR, "index.html");
    return fs.existsSync(idx) ? idx : null;
  }
  const exact = path.join(OUT_DIR, rel);
  if (fs.existsSync(exact) && fs.statSync(exact).isFile()) return exact;
  const withIndex = path.join(OUT_DIR, rel, "index.html");
  if (fs.existsSync(withIndex) && fs.statSync(withIndex).isFile()) return withIndex;
  const withHtml = path.join(OUT_DIR, `${rel}.html`);
  if (fs.existsSync(withHtml) && fs.statSync(withHtml).isFile()) return withHtml;
  return null;
}

function extractAttr(tag, name) {
  const re = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i");
  const m = tag.match(re);
  return m ? (m[1] ?? m[2] ?? m[3] ?? "") : "";
}

function decodeEntities(str) {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/gi, "'");
}

function extractVisibleText(html) {
  return decodeEntities(
    html
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
      .replace(/<!--[\s\S]*?-->/g, " ")
      .replace(/<[^>]+>/g, " ")
  );
}

function stripHeaderFooterLinks(html, tagName) {
  const re = new RegExp(`<${tagName}\\b[^>]*>[\\s\\S]*?<\\/${tagName}>`, "gi");
  const hrefs = [];
  for (const m of html.matchAll(re)) {
    for (const am of m[0].matchAll(/<a\b[^>]*>/gi)) {
      const h = extractAttr(am[0], "href");
      if (h) hrefs.push(h);
    }
  }
  return hrefs;
}

function urlToRoute(loc) {
  try {
    const u = new URL(loc);
    return stripBasePath(u.pathname) || "/";
  } catch {
    return stripBasePath(loc) || "/";
  }
}

if (!fs.existsSync(OUT_DIR)) {
  console.error(`Static export directory missing: ${OUT_DIR}. Run STATIC_EXPORT=true npm run build first.`);
  process.exit(1);
}

// INV-1: Core export files exist and non-empty
const coreFiles = ["robots.txt", "sitemap.xml", "icon.svg", "index.html"];
let inv1Ok = true;
for (const f of coreFiles) {
  const fp = path.join(OUT_DIR, f);
  if (!fs.existsSync(fp) || fs.statSync(fp).size < 20) {
    fail(1, `Missing or tiny export file: out/${f}`);
    inv1Ok = false;
  }
}
if (inv1Ok) pass(1, `Core files present (${coreFiles.join(", ")})`);

// INV-2: Sitemap parsing & route coverage
const sitemapXml = fs.existsSync(path.join(OUT_DIR, "sitemap.xml"))
  ? fs.readFileSync(path.join(OUT_DIR, "sitemap.xml"), "utf8")
  : "";
const sitemapLocs = [...sitemapXml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((m) => m[1].trim());
const sitemapRoutes = [...new Set(sitemapLocs.map(urlToRoute))];
let inv2Ok = true;
if (sitemapRoutes.length < CONFIG.minSitemapPages) {
  fail(2, `Expected >= ${CONFIG.minSitemapPages} sitemap routes, found ${sitemapRoutes.length}`);
  inv2Ok = false;
}
const pageFiles = [];
for (const route of sitemapRoutes) {
  const fp = resolveOutFile(route);
  if (!fp) {
    fail(2, `Sitemap route missing exported HTML: ${route}`);
    inv2Ok = false;
  } else {
    pageFiles.push({ route, file: fp });
  }
}
if (inv2Ok) pass(2, `Sitemap coverage verified (${pageFiles.length} routes exported)`);

let inv3Ok = true;
let inv4Ok = true;
let inv5Ok = true;
let inv6Ok = true;
let inv7Ok = true;
let inv8Ok = true;
let inv9Ok = true;
let inv10Ok = true;

const homeLinks = new Set();
const articleRoutes = [];
const internalLinksChecked = new Set();
const imagesChecked = new Set();

for (const { route, file } of pageFiles) {
  const html = fs.readFileSync(file, "utf8");
  const isHome = route === "/";
  const segs = route.split("/").filter(Boolean);
  if (segs.length === 2 && CONFIG.silos.includes(segs[0])) {
    articleRoutes.push(route.replace(/\/+$/, "") + "/");
  }

  // INV-3: Single non-empty H1 + title + meta description + canonical + og:image
  const h1Matches = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
  const h1Text = h1Matches[0] ? extractVisibleText(h1Matches[0][1]).trim() : "";
  if (h1Matches.length !== 1 || !h1Text) {
    fail(3, `${route}: expected exactly 1 non-empty <h1>, found ${h1Matches.length}`);
    inv3Ok = false;
  }
  const titleMatch = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  if (!titleMatch || !decodeEntities(titleMatch[1]).trim()) {
    fail(3, `${route}: missing or empty <title>`);
    inv3Ok = false;
  }
  let metaDesc = "";
  let ogImage = "";
  let hasCanonical = false;
  for (const mm of html.matchAll(/<meta\b[^>]*>/gi)) {
    const nm = extractAttr(mm[0], "name").toLowerCase();
    const pr = extractAttr(mm[0], "property").toLowerCase();
    const ct = extractAttr(mm[0], "content");
    if (nm === "description") metaDesc = ct;
    if (pr === "og:image") ogImage = ct;
  }
  for (const lm of html.matchAll(/<link\b[^>]*>/gi)) {
    if (extractAttr(lm[0], "rel").toLowerCase() === "canonical" && extractAttr(lm[0], "href")) {
      hasCanonical = true;
    }
  }
  if (!metaDesc || metaDesc.trim().length < 50) {
    fail(3, `${route}: short/missing meta description (${metaDesc.trim().length} chars)`);
    inv3Ok = false;
  }
  if (!hasCanonical) {
    fail(3, `${route}: missing canonical link`);
    inv3Ok = false;
  }
  if (!ogImage) {
    fail(3, `${route}: missing og:image`);
    inv3Ok = false;
  } else {
    const ogPath = ogImage.startsWith("http") ? new URL(ogImage).pathname : ogImage;
    const ogFile = resolveOutFile(ogPath);
    if (!ogFile || fs.statSync(ogFile).size < 5000) {
      fail(3, `${route}: og:image missing or <5KB (${ogImage})`);
      inv3Ok = false;
    }
  }

  // INV-4 & INV-5: Internal links & images
  for (const am of html.matchAll(/<a\b[^>]*>/gi)) {
    const rawHref = decodeEntities(extractAttr(am[0], "href")).trim();
    if (!rawHref || rawHref.startsWith("#") || rawHref.startsWith("mailto:") || rawHref.startsWith("tel:")) continue;
    if (rawHref.startsWith("http://") || rawHref.startsWith("https://")) continue;
    const clean = rawHref.split("#")[0].split("?")[0];
    if (!clean) continue;
    if (isHome) {
      homeLinks.add(stripBasePath(clean).replace(/\/+$/, "") + "/");
    }
    if (!internalLinksChecked.has(clean)) {
      internalLinksChecked.add(clean);
      if (!resolveOutFile(clean)) {
        fail(5, `${route}: broken internal link "${rawHref}"`);
        inv5Ok = false;
      }
    }
  }

  for (const im of html.matchAll(/<img\b[^>]*>/gi)) {
    const src = decodeEntities(extractAttr(im[0], "src")).trim();
    if (!src || src.startsWith("data:")) continue;
    if (src.startsWith("http://") || src.startsWith("https://")) continue;
    if (BASE_PATH && (src.startsWith("/images/") || src.startsWith("/pins/"))) {
      fail(5, `${route}: unprefixed image src "${src}" (missing ${BASE_PATH})`);
      inv5Ok = false;
    }
    const imgFile = resolveOutFile(src);
    if (!imgFile) {
      fail(5, `${route}: broken local image "${src}"`);
      inv5Ok = false;
    } else if (!imagesChecked.has(imgFile)) {
      imagesChecked.add(imgFile);
      const ext = path.extname(imgFile).toLowerCase();
      const size = fs.statSync(imgFile).size;
      if (ext === ".svg" && (src.includes("/images/") || src.includes("/pins/"))) {
        fail(5, `${route}: SVG placeholder used in content image "${src}"`);
        inv5Ok = false;
      }
      if ([".jpg", ".jpeg", ".png", ".webp"].includes(ext) && size < 5000) {
        fail(5, `${route}: raster image <5KB (${size}B) "${src}"`);
        inv5Ok = false;
      }
    }
  }

  // INV-6: Zero /radar links in public header/footer
  const navLinks = [...stripHeaderFooterLinks(html, "header"), ...stripHeaderFooterLinks(html, "footer")];
  for (const nl of navLinks) {
    if (nl.includes("/radar")) {
      fail(6, `${route}: public header/footer leaks /radar link ("${nl}")`);
      inv6Ok = false;
    }
  }

  // INV-7: JSON-LD valid
  const ldBlocks = [...html.matchAll(/<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  if (ldBlocks.length === 0) {
    fail(7, `${route}: missing JSON-LD block`);
    inv7Ok = false;
  }
  for (const m of ldBlocks) {
    try {
      JSON.parse(m[1].trim());
    } catch (e) {
      fail(7, `${route}: invalid JSON-LD (${e.message})`);
      inv7Ok = false;
    }
  }

  // INV-8: Internal license warning leak check
  const visible = extractVisibleText(html);
  if (visible.toLowerCase().includes(LICENSE_LEAK.toLowerCase())) {
    fail(8, `${route}: internal license warning leaked into public HTML`);
    inv8Ok = false;
  }

  // INV-9: Figcaption stray asterisks
  for (const fm of html.matchAll(/<figcaption\b[^>]*>([\s\S]*?)<\/figcaption>/gi)) {
    const capText = extractVisibleText(fm[1]).trim();
    if (capText.includes("*")) {
      fail(9, `${route}: stray markdown asterisk in <figcaption>: "${capText.slice(0, 80)}"`);
      inv9Ok = false;
    }
  }

  // INV-10: Cross-site isolation
  const lowerHtml = html.toLowerCase();
  for (const tok of CONFIG.forbiddenTokens) {
    if (lowerHtml.includes(tok)) {
      fail(10, `${route}: cross-site token leaked ("${tok}")`);
      inv10Ok = false;
    }
  }
}

// INV-4 finalize
const unlinked = articleRoutes.filter((ar) => !homeLinks.has(ar));
if (unlinked.length > 0) {
  fail(4, `Articles missing from homepage: ${unlinked.join(", ")}`);
  inv4Ok = false;
}

// INV-6 finalize
const radarFile = path.join(OUT_DIR, "radar", "index.html");
if (!fs.existsSync(radarFile)) {
  fail(6, "Missing out/radar/index.html");
  inv6Ok = false;
} else if (!fs.readFileSync(radarFile, "utf8").toLowerCase().includes("noindex")) {
  fail(6, "out/radar/index.html is missing noindex directive");
  inv6Ok = false;
}

// INV-9 finalize: CSS inline-code backtick guard & prose table width lock
if (!fs.existsSync(CSS_PATH)) {
  fail(9, `Missing CSS file: ${CSS_PATH}`);
  inv9Ok = false;
} else {
  const css = fs.readFileSync(CSS_PATH, "utf8");
  const hasCodeBefore = new RegExp(`${CONFIG.proseClass.replace(".", "\\.")}\\s+code::before`).test(css);
  const hasCodeAfter = new RegExp(`${CONFIG.proseClass.replace(".", "\\.")}\\s+code::after`).test(css);
  if (!hasCodeBefore || !hasCodeAfter || !/content\s*:\s*none/.test(css)) {
    fail(9, `${CSS_PATH}: missing code::before/code::after { content: none; } guard`);
    inv9Ok = false;
  }
  const mediaTableRe = new RegExp(`@media\\s*\\(min-width:\\s*640px\\)\\s*\\{[\\s\\S]*?${CONFIG.proseClass.replace(".", "\\.")}\\s+table\\s*\\{([\\s\\S]*?)\\}`, "i");
  const mt = css.match(mediaTableRe);
  if (!mt || !/table-layout\s*:\s*fixed/.test(mt[1]) || !/width\s*:\s*100%/.test(mt[1])) {
    fail(9, `${CSS_PATH}: missing desktop table-layout: fixed; width: 100%; inside @media (min-width: 640px)`);
    inv9Ok = false;
  }
  const thRe = new RegExp(`${CONFIG.proseClass.replace(".", "\\.")}\\s+thead\\s+th\\s*\\{([\\s\\S]*?)\\}`, "i");
  const th = css.match(thRe);
  if (!th || /white-space\s*:\s*nowrap/.test(th[1])) {
    fail(9, `${CSS_PATH}: ${CONFIG.proseClass} thead th must NOT use white-space: nowrap`);
    inv9Ok = false;
  }
}

if (inv3Ok) pass(3, `Single H1 + title/meta/canonical/og:image on ${pageFiles.length}/${pageFiles.length} pages`);
if (inv4Ok) pass(4, `${articleRoutes.length}/${articleRoutes.length} silo articles linked from homepage`);
if (inv5Ok) pass(5, `${internalLinksChecked.size} internal links & ${imagesChecked.size} images verified (>= 5KB raster)`);
if (inv6Ok) pass(6, `/radar/ exported with noindex and zero public nav leaks`);
if (inv7Ok) pass(7, `Valid JSON-LD on ${pageFiles.length}/${pageFiles.length} pages`);
if (inv8Ok) pass(8, `Zero internal license warning leaks`);
if (inv9Ok) pass(9, `Zero figcaption asterisks, inline backtick guard & prose table CSS lock verified`);
if (inv10Ok) pass(10, `Zero cross-site leaks across ${pageFiles.length} pages`);

console.log(`=== STATIC EXPORT INVARIANTS (${path.basename(ROOT)}) ===`);
for (const line of passed) console.log(`  PASS ${line}`);
if (failures.length > 0) {
  for (const line of failures) console.error(`  FAIL ${line}`);
  console.error(`Result: FAILED (${failures.length} violation(s), ${passed.length}/10 invariants passed)`);
  process.exit(1);
}
console.log(`Result: PASSED (10/10 invariants, ${pageFiles.length} pages, ${internalLinksChecked.size} links, ${imagesChecked.size} images)`);
