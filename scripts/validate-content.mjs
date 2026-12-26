import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const ROOT = process.cwd();
const CONTENT_DIR = path.join(ROOT, "content");
const PUBLIC_DIR = path.join(ROOT, "public");
const SILOS = ["reviews", "best", "versus", "guides"];
const FORBIDDEN_CROSS_LINKS = ["ochrepaper", "solismode"];

const errors = [];
let totalArticles = 0;

for (const silo of SILOS) {
  const dir = path.join(CONTENT_DIR, silo);
  if (!fs.existsSync(dir)) {
    errors.push(`Missing silo directory: content/${silo}`);
    continue;
  }
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".mdx"));
  if (files.length < 2) {
    errors.push(`Silo "${silo}" must have >= 2 MDX articles, found ${files.length}.`);
  }

  for (const file of files) {
    totalArticles += 1;
    const raw = fs.readFileSync(path.join(dir, file), "utf8");
    const { data, content } = matter(raw);
    const label = `content/${silo}/${file}`;

    for (const key of ["title", "description", "publishedAt", "updatedAt", "category", "pillar", "featuredImage", "verdict"]) {
      if (typeof data[key] !== "string" || !data[key].trim()) {
        errors.push(`${label}: missing string "${key}".`);
      }
    }

    if (typeof data.description === "string") {
      const len = data.description.length;
      if (len < 140 || len > 160) {
        errors.push(`${label}: description must be 140-160 chars (got ${len}).`);
      }
    }

    if (data.category !== silo) {
      errors.push(`${label}: category "${data.category}" does not match "${silo}".`);
    }

    if (typeof data.tallyScore !== "number" || data.tallyScore < 0 || data.tallyScore > 10) {
      errors.push(`${label}: tallyScore must be a number between 0 and 10.`);
    }

    for (const arrKey of ["tags", "pros", "cons", "faq"]) {
      if (!Array.isArray(data[arrKey]) || data[arrKey].length === 0) {
        errors.push(`${label}: "${arrKey}" must be a non-empty array.`);
      }
    }

    if (typeof data.affiliateDisclosure !== "boolean") {
      errors.push(`${label}: affiliateDisclosure must be boolean.`);
    }

    if (typeof data.featuredImage === "string") {
      const cleanRel = data.featuredImage.replace(/^\//, "");
      const imgPath = path.join(PUBLIC_DIR, cleanRel);
      const ext = path.extname(cleanRel).toLowerCase();
      if (![".jpg", ".jpeg", ".png", ".webp"].includes(ext)) {
        errors.push(`${label}: featuredImage must be a real raster image (.jpg/.jpeg/.png/.webp), got "${ext || "none"}".`);
      } else if (!fs.existsSync(imgPath)) {
        errors.push(`${label}: featuredImage missing on disk at ${imgPath}.`);
      } else if (fs.statSync(imgPath).size < 5120) {
        errors.push(`${label}: featuredImage too small (< 5 KB) at ${imgPath}.`);
      }
    }

    const lower = raw.toLowerCase();
    for (const forbidden of FORBIDDEN_CROSS_LINKS) {
      if (lower.includes(forbidden)) {
        errors.push(`${label}: forbidden cross-site reference "${forbidden}" found!`);
      }
    }

    if (content.trim().length < 700) {
      errors.push(`${label}: article body too short (${content.trim().length} chars).`);
    }
  }
}

function scanDir(dirPath) {
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const p = path.join(dirPath, entry.name);
    if (entry.isDirectory()) scanDir(p);
    else if (/\.(ts|tsx|js|mjs|css)$/.test(entry.name)) {
      const txt = fs.readFileSync(p, "utf8").toLowerCase();
      for (const forbidden of FORBIDDEN_CROSS_LINKS) {
        if (txt.includes(forbidden)) {
          errors.push(`${path.relative(ROOT, p)}: forbidden cross-site reference "${forbidden}" found!`);
        }
      }
    }
  }
}
scanDir(path.join(ROOT, "src"));

if (errors.length > 0) {
  console.error("TrueTally validation FAILED:\n" + errors.map((e) => `  - ${e}`).join("\n"));
  process.exit(1);
}

console.log(`TrueTally validation PASSED: ${totalArticles}/${SILOS.length * 2} articles valid across ${SILOS.length} silos, zero cross-site links.`);
