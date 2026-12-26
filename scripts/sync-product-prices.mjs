import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OFFERS_PATH = path.join(ROOT, "content", "product-offers.json");
const TODAY = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Ho_Chi_Minh",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
}).format(new Date());

function extractJsonLdPrice(html) {
  const scripts = [...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  for (const m of scripts) {
    try {
      const raw = JSON.parse(m[1].trim());
      const nodes = Array.isArray(raw) ? raw : raw["@graph"] ? raw["@graph"] : [raw];
      for (const node of nodes) {
        const offers = node?.offers;
        if (!offers) continue;
        const list = Array.isArray(offers) ? offers : [offers];
        for (const off of list) {
          const val = Number(off?.lowPrice ?? off?.price);
          if (Number.isFinite(val) && val > 0) return { price: val, via: "json-ld" };
        }
      }
    } catch {
      // ignore malformed JSON-LD blocks
    }
  }
  return null;
}

function extractMetaPrice(html) {
  const meta =
    html.match(/<meta[^>]*property=["'](?:product|og):price:amount["'][^>]*content=["']([\d.,]+)["']/i) ||
    html.match(/<meta[^>]*content=["']([\d.,]+)["'][^>]*property=["'](?:product|og):price:amount["']/i);
  if (meta) {
    const val = Number(meta[1].replace(/,/g, ""));
    if (Number.isFinite(val) && val > 0) return { price: val, via: "meta-price" };
  }
  return null;
}

function extractRegexPrice(html, pattern) {
  if (!pattern) return null;
  const text = html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  const re = new RegExp(pattern, "i");
  const m = text.match(re);
  if (m && m[1]) {
    const val = Number(m[1].replace(/,/g, ""));
    if (Number.isFinite(val) && val > 0) return { price: val, via: "page-text-pattern" };
  }
  return null;
}

function formatPrice(value, offer) {
  if (offer.formatMode === "monthly-annual-12") {
    const annual = (value * 12).toFixed(2);
    return {
      numericPrice: Number(annual),
      displayPrice: `$${value.toFixed(2)}/mo ($${annual}/yr)`,
    };
  }
  if (offer.formatMode === "per-user-mo") {
    return {
      numericPrice: value,
      displayPrice: `$${value.toFixed(2)}/user/mo`,
    };
  }
  if (offer.formatMode === "annual") {
    const formatted = Number.isInteger(value) ? `$${value}/yr` : `$${value.toFixed(2)}/yr`;
    return {
      numericPrice: value,
      displayPrice: formatted,
    };
  }
  const rounded = Number.isInteger(value) ? value.toLocaleString("en-US") : value.toFixed(2);
  return {
    numericPrice: value,
    displayPrice: `${offer.pricePrefix || ""}$${rounded}`,
  };
}

async function syncOffer(offer) {
  if (offer.autoSync === false) {
    return { id: offer.id, status: "skipped-link-only" };
  }

  try {
    const res = await fetch(offer.officialUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; TrueTallyPriceVerifier/1.0; +https://truetally.com)",
        Accept: "text/html,application/xhtml+xml;q=0.9",
        "Accept-Language": "en-US,en;q=0.9",
      },
      signal: AbortSignal.timeout(10000),
    });

    if (res.status === 403 || res.status === 429) {
      offer.syncStatus = "verified-fallback";
      return { id: offer.id, status: `blocked-http-${res.status} (kept last verified price)` };
    }
    if (!res.ok) {
      offer.syncStatus = "verified-fallback";
      return { id: offer.id, status: `http-${res.status} (kept last verified price)` };
    }

    const html = (await res.text()).slice(0, 350000);
    if (/cf-challenge|verify you are human|captcha|px-captcha/i.test(html)) {
      offer.syncStatus = "verified-fallback";
      return { id: offer.id, status: "bot-wall-detected (no bypass; kept verified price)" };
    }

    const parsed =
      extractJsonLdPrice(html) ||
      extractMetaPrice(html) ||
      extractRegexPrice(html, offer.priceRegex);

    if (!parsed) {
      offer.syncStatus = "verified-fallback";
      return { id: offer.id, status: "no-structured-price (kept last verified price)" };
    }

    const min = offer.minReasonablePrice ?? 1;
    const max = offer.maxReasonablePrice ?? 50000;
    if (parsed.price < min || parsed.price > max) {
      offer.syncStatus = "verified-fallback";
      return { id: offer.id, status: `out-of-range-${parsed.price} (ignored)` };
    }

    const formatted = formatPrice(parsed.price, offer);
    offer.numericPrice = formatted.numericPrice;
    offer.displayPrice = formatted.displayPrice;
    offer.priceCheckedAt = TODAY;
    offer.priceSource = `${offer.brand} official page (${parsed.via})`;
    offer.syncStatus = "live-synced";
    return { id: offer.id, status: `live-synced ${offer.displayPrice} via ${parsed.via}` };
  } catch (err) {
    offer.syncStatus = "verified-fallback";
    return { id: offer.id, status: `error:${err.message} (kept verified price)` };
  }
}

async function main() {
  const data = JSON.parse(fs.readFileSync(OFFERS_PATH, "utf8"));
  const results = [];
  for (const offer of data.offers || []) {
    results.push(await syncOffer(offer));
  }
  data.updatedAt = TODAY;
  fs.writeFileSync(OFFERS_PATH, JSON.stringify(data, null, 2) + "\n", "utf8");
  console.log("=== TrueTally Brand Price Sync ===");
  for (const r of results) {
    console.log(`- ${r.id}: ${r.status}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
