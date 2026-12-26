import { ExternalLink } from "lucide-react";
import { AFFILIATE_REL } from "@/lib/site";
import { getOfferById, resolveOfferUrl } from "@/lib/offers";

interface AffiliateButtonProps {
  offerId?: string;
  href?: string;
  label: string;
  merchant?: string;
  price?: string;
  variant?: "primary" | "secondary";
}

export function AffiliateButton({
  offerId,
  href,
  label,
  merchant,
  price,
  variant = "primary",
}: AffiliateButtonProps) {
  const offer = getOfferById(offerId);
  const resolvedHref = offer ? resolveOfferUrl(offer) : href || "#";
  const resolvedMerchant = merchant || offer?.brand;
  const resolvedPrice = price || offer?.displayPrice;
  const isAffiliate = Boolean(offer?.affiliateUrl);
  const checkedAt = offer?.priceCheckedAt;

  const styles =
    variant === "secondary"
      ? "border border-ink-black bg-pure-white !text-ink-black hover:bg-ink-black hover:!text-pure-white"
      : "bg-ink-black !text-pure-white hover:bg-charcoal hover:!text-pure-white";

  return (
    <span className="not-prose my-3 inline-flex flex-col items-start gap-1">
      <a
        href={resolvedHref}
        target="_blank"
        rel={AFFILIATE_REL}
        className={`inline-flex items-center gap-2 rounded-[4px] px-6 py-2.5 text-[14px] font-medium tracking-[0.009em] !no-underline transition ${styles}`}
      >
        <span>{label}</span>
        {resolvedPrice && (
          <span className="rounded-[40px] border border-current/25 px-2 py-0.5 font-mono text-[11px] tabular-nums">
            {resolvedPrice}
          </span>
        )}
        <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      </a>
      <span className="text-[12px] text-smoke">
        {resolvedMerchant ? `${resolvedMerchant} · ` : ""}
        {isAffiliate ? "Partner link (FTC disclosed)" : "Official brand link"}
        {checkedAt ? ` · Price verified ${checkedAt}` : ""}
      </span>
    </span>
  );
}
