import fs from "node:fs";
import path from "node:path";

export interface MediaAssetRecord {
  file: string;
  source: string;
  title?: string;
  attribution: string;
  license: string;
  sourceUrl?: string;
}

export function getMediaCreditForPath(publicPath: string): MediaAssetRecord | null {
  const ledgerPath = path.join(process.cwd(), "content", "media-provenance.json");
  if (!fs.existsSync(ledgerPath)) return null;
  const ledger = JSON.parse(fs.readFileSync(ledgerPath, "utf8")) as {
    assets?: MediaAssetRecord[];
  };
  const target = `public${publicPath.startsWith("/") ? publicPath : `/${publicPath}`}`;
  return (ledger.assets || []).find((a) => a.file === target) || null;
}
