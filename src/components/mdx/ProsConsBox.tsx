import { Check, Minus } from "lucide-react";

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
      className="not-prose my-7 rounded-[4px] border border-ash bg-pure-white"
      aria-label={title}
    >
      <div className="border-b border-ash bg-cream-paper px-5 py-3">
        <h3 className="font-display text-[18px] font-normal text-ink-black">
          {title}
        </h3>
      </div>

      <div className="grid gap-0 divide-y divide-ash md:grid-cols-2 md:divide-x md:divide-y-0">
        <div className="p-5">
          <p className="mb-3 text-[12px] font-medium uppercase tracking-[0.08em] text-ink-black">
            Strengths
          </p>
          <ul className="space-y-2.5 text-[15px] leading-[1.5] text-charcoal">
            {pros.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <Check className="mt-1 h-4 w-4 shrink-0 text-ink-black" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="p-5">
          <p className="mb-3 text-[12px] font-medium uppercase tracking-[0.08em] text-smoke">
            Trade-offs
          </p>
          <ul className="space-y-2.5 text-[15px] leading-[1.5] text-charcoal">
            {cons.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <Minus className="mt-1 h-4 w-4 shrink-0 text-smoke" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {verdict && (
        <div className="border-t border-ash bg-cream-paper px-5 py-3.5 text-[14px] text-charcoal">
          <span className="font-medium text-ink-black">Verdict: </span>
          {verdict}
        </div>
      )}
    </section>
  );
}
