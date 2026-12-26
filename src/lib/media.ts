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

export function formatPublicMediaCredit(record: MediaAssetRecord): string {
  const cleanAttr = (record.attribution || record.source || "")
    .replace(/\s*\(https?:\/\/[^)]+\)/gi, "")
    .trim();
  const isInternalReviewFlag =
    /review before commercial ad scaling|editorial reference/i.test(record.license || "");

  if (isInternalReviewFlag) {
    return `Reference image via ${record.source || cleanAttr}`;
  }

  const titlePrefix = record.title ? `"${record.title}" — ` : "";
  const licenseSuffix = record.license ? ` (${record.license})` : "";
  return `${titlePrefix}${cleanAttr}${licenseSuffix}`;
}
