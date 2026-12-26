import fs from "node:fs";
import path from "node:path";

export interface ProductOffer {
  id: string;
  brand: string;
  productName: string;
  officialUrl: string;
  affiliateUrl: string | null;
  currency: string;
  billingCycle: string;
  numericPrice: number | null;
  displayPrice: string;
  priceCheckedAt: string;
  priceSource: string;
  syncStatus: string;
}

let cachedOffers: ProductOffer[] | null = null;

function loadOffers(): ProductOffer[] {
  if (cachedOffers) return cachedOffers;
  const filePath = path.join(process.cwd(), "content", "product-offers.json");
  if (!fs.existsSync(filePath)) return [];
  const parsed = JSON.parse(fs.readFileSync(filePath, "utf8")) as {
    offers?: ProductOffer[];
  };
  cachedOffers = parsed.offers || [];
  return cachedOffers;
}

export function getOfferById(id?: string): ProductOffer | null {
  if (!id) return null;
  return loadOffers().find((o) => o.id === id) || null;
}

export function resolveOfferUrl(offer: ProductOffer): string {
  return offer.affiliateUrl || offer.officialUrl;
}
