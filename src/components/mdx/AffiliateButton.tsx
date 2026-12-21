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
      ? "bg-amber-brand text-white hover:bg-[#92400e]"
      : "bg-navy text-white hover:bg-navy-dark";

  return (
    <span className="not-prose my-3 inline-flex flex-col items-start gap-1">
      <a
        href={href}
        target="_blank"
        rel={AFFILIATE_REL}
        className={`inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold shadow-xs transition ${styles}`}
      >
        <span>{label}</span>
        {price && (
          <span className="rounded bg-white/18 px-1.5 py-0.5 font-mono text-xs tabular-nums">
            {price}
          </span>
        )}
        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
      </a>
      <span className="text-[11px] text-ink-muted">
        {merchant ? `${merchant} · ` : ""}Affiliate link (FTC disclosed)
      </span>
    </span>
  );
}
