import { ExternalLink } from "lucide-react";
import { AFFILIATE_REL } from "@/lib/site";

interface AffiliateButtonProps {
  href: string;
  label: string;
  merchant?: string;
  price?: string;
  variant?: "primary" | "secondary";
}

export function AffiliateButton({
  href,
  label,
  merchant,
  price,
  variant = "primary",
}: AffiliateButtonProps) {
  const styles =
    variant === "secondary"
      ? "border border-ink-black bg-pure-white text-ink-black hover:bg-ink-black hover:text-pure-white"
      : "bg-ink-black text-pure-white hover:bg-charcoal";

  return (
    <span className="not-prose my-3 inline-flex flex-col items-start gap-1">
      <a
        href={href}
        target="_blank"
        rel={AFFILIATE_REL}
        className={`inline-flex items-center gap-2 rounded-[4px] px-6 py-2.5 text-[14px] font-normal tracking-[0.009em] transition ${styles}`}
      >
        <span>{label}</span>
        {price && (
          <span className="rounded-[40px] border border-current/25 px-2 py-0.5 font-mono text-[11px] tabular-nums">
            {price}
          </span>
        )}
        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
      </a>
      <span className="text-[12px] text-smoke">
        {merchant ? `${merchant} · ` : ""}Affiliate link (FTC disclosed)
      </span>
    </span>
  );
}
