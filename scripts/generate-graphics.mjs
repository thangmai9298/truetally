import fs from "node:fs";
import path from "node:path";

const OUT_DIR = path.join(process.cwd(), "public", "images", "articles");
fs.mkdirSync(OUT_DIR, { recursive: true });

/* Warm cream editorial catalog SVGs matching the Faire ES direction (flat, zero gradients) */
const CARDS = [
  { slug: "herman-miller-aeron-remastered", silo: "REVIEW", title: "Herman Miller Aeron", sub: "Remastered Edition", score: "9.4", kpis: ["8Z Pellicle Mesh", "12Y Warranty"] },
  { slug: "1password", silo: "REVIEW", title: "1Password Vault", sub: "Zero-Knowledge Security", score: "9.2", kpis: ["AES-GCM-256", "128-bit Key"] },
  { slug: "best-ergonomic-office-chairs-under-1000", silo: "BEST OF", title: "Ergonomic Chairs", sub: "Under $1,000 USD", score: "8.9", kpis: ["5–12Y Warranties", "300–400 lb"] },
  { slug: "best-password-managers-for-families-and-teams", silo: "BEST OF", title: "Password Managers", sub: "Families & Teams", score: "9.0", kpis: ["Shared Vaults", "Argon2id"] },
  { slug: "ynab-vs-monarch-money", silo: "VERSUS", title: "YNAB vs Monarch", sub: "Budgeting Showdown", score: "8.8", kpis: ["$99 vs $99.99", "Ad-Free"] },
  { slug: "steelcase-leap-v2-vs-herman-miller-aeron", silo: "VERSUS", title: "Leap V2 vs Aeron", sub: "Flagship Seating", score: "9.3", kpis: ["Foam vs Mesh", "12Y Warranty"] },
  { slug: "ergonomic-desk-setup-height-measurement-guide", silo: "GUIDE", title: "Desk Height Guide", sub: "The 90-Degree Rule", score: "9.1", kpis: ["90–100° Elbows", "20–28 in"] },
  { slug: "how-to-choose-a-zero-knowledge-password-manager-and-financial-stack", silo: "GUIDE", title: "Security Tech Stack", sub: "Zero-Knowledge Setup", score: "9.2", kpis: ["FIDO2 Keys", "TLS 1.3"] },
  { slug: "used-herman-miller-aeron-inspection-checklist", silo: "GUIDE", title: "Used Aeron Checklist", sub: "10-Point BIFL Audit", score: "9.4", kpis: ["Dots A/B/C", "Gas Cylinder"] },
];

for (const card of CARDS) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" width="1200" height="675" role="img" aria-label="${card.title}">
  <rect width="1200" height="675" fill="#FBF8F6"/>
  <rect x="36" y="36" width="1128" height="603" fill="#FFFFFF" stroke="#DADADA" stroke-width="2"/>
  <rect x="780" y="36" width="384" height="603" fill="#1E2D26"/>

  <text x="86" y="130" font-family="ui-monospace, Menlo, monospace" font-size="16" letter-spacing="3" fill="#6C6A6A">${card.silo} · TRUETALLY</text>
  <text x="86" y="250" font-family="Georgia, serif" font-size="60" fill="#000000">${card.title}</text>
  <text x="86" y="316" font-family="Helvetica Neue, Arial, sans-serif" font-size="30" font-weight="300" fill="#333333">${card.sub}</text>
  <rect x="86" y="352" width="64" height="4" fill="#F1F29F"/>

  <g transform="translate(86, 424)">
    ${card.kpis
      .map(
        (kpi, idx) => `
      <rect x="${idx * 252}" y="0" width="232" height="58" rx="29" fill="#FBF8F6" stroke="#333333" stroke-width="1.5"/>
      <text x="${idx * 252 + 116}" y="36" text-anchor="middle" font-family="ui-monospace, Menlo, monospace" font-size="18" fill="#000000">${kpi}</text>`
      )
      .join("")}
  </g>

  <text x="972" y="248" text-anchor="middle" font-family="ui-monospace, Menlo, monospace" font-size="18" letter-spacing="4" fill="#F1F29F">TALLYSCORE</text>
  <text x="972" y="388" text-anchor="middle" font-family="Georgia, serif" font-size="126" fill="#FFFFFF">${card.score}</text>
  <rect x="932" y="422" width="80" height="4" fill="#F1F29F"/>
  <text x="972" y="468" text-anchor="middle" font-family="ui-monospace, Menlo, monospace" font-size="18" letter-spacing="2" fill="#DADADA">OUT OF 10.0</text>
</svg>`;
  fs.writeFileSync(path.join(OUT_DIR, `${card.slug}.svg`), svg, "utf8");
}

console.log(`Generated ${CARDS.length} flat Faire-style 16:9 SVGs in ${OUT_DIR}`);
