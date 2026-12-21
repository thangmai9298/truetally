import fs from "node:fs";
import path from "node:path";

/**
 * Validates TrueTally media provenance (--dry-run default) or queries Wikimedia Commons API
 * for openly licensed hardware/ergonomic images.
 */
const ROOT = process.cwd();
const PROVENANCE_PATH = path.join(ROOT, "content", "media-provenance.json");
const args = process.argv.slice(2);
const isDryRun = args.includes("--dry-run") || args.length === 0;

if (isDryRun) {
  const ledger = JSON.parse(fs.readFileSync(PROVENANCE_PATH, "utf8"));
  for (const asset of ledger.assets || []) {
    const full = path.join(ROOT, asset.file);
    if (!fs.existsSync(full)) {
      console.error(`Missing asset in provenance ledger: ${asset.file}`);
      process.exit(1);
    }
  }
  console.log(
    `TrueTally media provenance dry-run PASSED: ${(ledger.assets || []).length} tracked assets verified, ${(ledger.recommendedSources || []).length} open sources configured.`
  );
  process.exit(0);
}

const queryIdx = args.indexOf("--query");
const query = queryIdx !== -1 && args[queryIdx + 1] ? args[queryIdx + 1] : "ergonomic office chair";
const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrlimit=5&gsrsearch=${encodeURIComponent(query)}&prop=imageinfo&iiprop=url|extmetadata&format=json`;
const res = await fetch(url);
const json = await res.json();
const pages = Object.values(json.query?.pages || {});
console.log(
  JSON.stringify(
    pages.map((p) => {
      const info = p.imageinfo?.[0] || {};
      return {
        source: "Wikimedia Commons",
        title: p.title,
        imageUrl: info.url,
        license: info.extmetadata?.LicenseShortName?.value || "Check file page",
      };
    }),
    null,
    2
  )
);
