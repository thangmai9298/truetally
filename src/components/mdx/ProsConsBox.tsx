import { CheckCircle2, MinusCircle } from "lucide-react";

interface ProsConsBoxProps {
  title?: string;
  pros: string[];
  cons: string[];
  verdict?: string;
}

export function ProsConsBox({
  title = "Lab Verdict: Pros & Cons",
  pros,
  cons,
  verdict,
}: ProsConsBoxProps) {
  return (
    <section
      className="lab-card not-prose my-7 overflow-hidden rounded-xl"
      aria-label={title}
    >
      <div className="border-b border-border-subtle bg-muted px-5 py-3">
        <h3 className="font-display text-sm font-bold uppercase tracking-wider text-navy">
          {title}
        </h3>
      </div>

      <div className="grid gap-0 divide-y divide-border-subtle md:grid-cols-2 md:divide-x md:divide-y-0">
        <div className="p-5">
          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-emerald-700">
            What We Liked
          </p>
          <ul className="space-y-2.5 text-sm leading-relaxed text-ink">
            {pros.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="p-5">
          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-amber-brand">
            Trade-Offs to Watch
          </p>
          <ul className="space-y-2.5 text-sm leading-relaxed text-ink">
            {cons.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <MinusCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-amber-brand"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {verdict && (
        <div className="border-t border-border-subtle bg-canvas px-5 py-3.5 text-sm text-ink-muted">
          <strong className="font-display font-semibold text-navy">
            Bottom Line:{" "}
          </strong>
          {verdict}
        </div>
      )}
    </section>
  );
}
