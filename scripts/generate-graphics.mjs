import fs from "node:fs";
import path from "node:path";

const OUT_DIR = path.join(process.cwd(), "public", "images", "articles");
fs.mkdirSync(OUT_DIR, { recursive: true });

const CARDS = [
  {
    slug: "herman-miller-aeron-remastered",
    silo: "IN-DEPTH REVIEW",
    title: "Herman Miller Aeron Remastered",
    score: "9.4",
    kpis: ["8Z Pellicle Mesh", "12Y 24/7 Warranty", "350 lb Capacity"],
    bars: [96, 98, 92, 86],
  },
  {
    slug: "1password",
    silo: "IN-DEPTH REVIEW",
    title: "1Password Security Ecosystem",
    score: "9.2",
    kpis: ["AES-GCM-256", "128-bit Secret Key", "SOC 2 Type II"],
    bars: [96, 94, 90, 88],
  },
  {
    slug: "best-ergonomic-office-chairs-under-1000",
    silo: "BEST-OF ROUNDUP",
    title: "Ergonomic Chairs Under $1,000",
    score: "8.9",
    kpis: ["$450–$999 Bracket", "5–12Y Warranties", "300–400 lb Rating"],
    bars: [90, 88, 91, 86],
  },
  {
    slug: "best-password-managers-for-families-and-teams",
    silo: "BEST-OF ROUNDUP",
    title: "Password Managers: Families & Teams",
    score: "9.0",
    kpis: ["Zero-Knowledge", "Shared Vaults", "Argon2id / PBKDF2"],
    bars: [94, 90, 89, 87],
  },
  {
    slug: "ynab-vs-monarch-money",
    silo: "HEAD-TO-HEAD VERSUS",
    title: "YNAB vs Monarch Money",
    score: "8.8",
    kpis: ["$99/yr vs $99.99/yr", "Plaid · MX · Finicity", "100% Ad-Free"],
    bars: [92, 84, 90, 86],
  },
  {
    slug: "steelcase-leap-v2-vs-herman-miller-aeron",
    silo: "HEAD-TO-HEAD VERSUS",
    title: "Steelcase Leap V2 vs Aeron",
    score: "9.3",
    kpis: ["Foam vs Mesh", "400 lb vs 350 lb", "12Y Warranties"],
    bars: [93, 95, 91, 90],
  },
  {
    slug: "ergonomic-desk-setup-height-measurement-guide",
    silo: "BUYING & SETUP GUIDE",
    title: "Ergonomic Desk Height: 90° Rule",
    score: "9.1",
    kpis: ["90–100° Elbows", "20–28 in Distance", "Eye-Level Top 1/3"],
    bars: [94, 90, 92, 88],
  },
  {
    slug: "how-to-choose-a-zero-knowledge-password-manager-and-financial-stack",
    silo: "BUYING & SETUP GUIDE",
    title: "Zero-Knowledge Security Tech Stack",
    score: "9.2",
    kpis: ["AES-256-GCM", "Hardware FIDO2", "TLS 1.3 In Transit"],
    bars: [96, 92, 91, 89],
  },
];

for (const card of CARDS) {
  const barWidths = card.bars.map((pct) => Math.round((pct / 100) * 320));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" width="1200" height="675" role="img" aria-label="${card.title}">
  <defs>
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1E3A5F" stroke-opacity="0.06" stroke-width="1"/>
    </pattern>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#F8F9FA"/>
      <stop offset="100%" stop-color="#E6ECF3"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="675" fill="url(#bg)"/>
  <rect width="1200" height="675" fill="url(#grid)"/>
  <rect x="0" y="0" width="1200" height="10" fill="#1E3A5F"/>
  <rect x="0" y="0" width="260" height="10" fill="#B45309"/>

  <g transform="translate(76, 86)">
    <rect x="0" y="0" width="248" height="36" rx="6" fill="#1E3A5F"/>
    <text x="16" y="24" font-family="ui-monospace, Menlo, monospace" font-size="14" font-weight="600" letter-spacing="2" fill="#FDE68A">${card.silo}</text>
    <text x="0" y="108" font-family="system-ui, -apple-system, sans-serif" font-size="48" font-weight="700" fill="#111827">${card.title.length > 32 ? card.title.slice(0, 32) : card.title}</text>
    ${
      card.title.length > 32
        ? `<text x="0" y="164" font-family="system-ui, -apple-system, sans-serif" font-size="44" font-weight="700" fill="#1E3A5F">${card.title.slice(32).trim()}</text>`
        : ""
    }
    <g transform="translate(0, ${card.title.length > 32 ? 222 : 178})">
      ${card.kpis
        .map(
          (kpi, idx) => `
        <g transform="translate(${idx * 224}, 0)">
          <rect x="0" y="0" width="208" height="54" rx="10" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5"/>
          <text x="16" y="33" font-family="ui-monospace, Menlo, monospace" font-size="15" font-weight="600" fill="#1E3A5F">${kpi}</text>
        </g>`
        )
        .join("")}
    </g>

    <g transform="translate(0, ${card.title.length > 32 ? 326 : 292})">
      <text x="0" y="0" font-family="ui-monospace, Menlo, monospace" font-size="13" font-weight="600" letter-spacing="1.5" fill="#4B5563">BENCHMARK TELEMETRY</text>
      ${barWidths
        .map(
          (w, idx) => `
        <g transform="translate(0, ${20 + idx * 32})">
          <rect x="0" y="0" width="320" height="14" rx="7" fill="#DCE3EC"/>
          <rect x="0" y="0" width="${w}" height="14" rx="7" fill="${idx === 1 ? "#B45309" : "#1E3A5F"}"/>
          <text x="336" y="12" font-family="ui-monospace, Menlo, monospace" font-size="14" font-weight="600" fill="#111827">${(card.bars[idx] / 10).toFixed(1)}</text>
        </g>`
        )
        .join("")}
    </g>
  </g>

  <g transform="translate(866, 152)">
    <rect x="0" y="0" width="258" height="350" rx="22" fill="#1E3A5F"/>
    <rect x="0" y="0" width="258" height="8" rx="4" fill="#B45309"/>
    <text x="129" y="64" text-anchor="middle" font-family="ui-monospace, Menlo, monospace" font-size="16" font-weight="600" letter-spacing="3" fill="#FCD34D">TALLYSCORE</text>
    <text x="129" y="198" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="108" font-weight="700" fill="#FFFFFF">${card.score}</text>
    <text x="129" y="238" text-anchor="middle" font-family="ui-monospace, Menlo, monospace" font-size="18" fill="#CBD5E1">OUT OF 10.0</text>
    <rect x="39" y="274" width="180" height="40" rx="20" fill="#B45309"/>
    <text x="129" y="300" text-anchor="middle" font-family="system-ui, sans-serif" font-size="15" font-weight="700" fill="#FFFFFF">LAB VERIFIED</text>
  </g>

  <text x="76" y="630" font-family="ui-monospace, Menlo, monospace" font-size="14" letter-spacing="2" fill="#4B5563">TRUETALLY.COM · INDEPENDENT TESTING LAB</text>
  <text x="1124" y="630" text-anchor="end" font-family="ui-monospace, Menlo, monospace" font-size="14" letter-spacing="2" fill="#1E3A5F">US · UK · CA · AU</text>
</svg>`;
  fs.writeFileSync(path.join(OUT_DIR, `${card.slug}.svg`), svg, "utf8");
}

console.log(`Generated ${CARDS.length} 16:9 analytical SVGs in ${OUT_DIR}`);
