interface ComparisonRow {
  feature: string;
  values: string[];
}

interface ComparisonTableProps {
  headers: string[];
  rows: ComparisonRow[];
  highlightCol?: number;
  caption?: string;
}

export function ComparisonTable({
  headers,
  rows,
  highlightCol,
  caption,
}: ComparisonTableProps) {
  return (
    <figure className="not-prose my-7">
      <div className="lab-card overflow-x-auto rounded-xl">
        <table className="w-full min-w-[540px] border-collapse text-left text-sm">
          <thead>
            <tr className="bg-navy text-white">
              <th className="px-4 py-3 font-display text-xs font-semibold uppercase tracking-wider">
                Specification
              </th>
              {headers.map((header, idx) => {
                const isWinner = highlightCol === idx;
                return (
                  <th
                    key={header}
                    className={`px-4 py-3 font-display text-xs font-semibold uppercase tracking-wider ${
                      isWinner ? "bg-amber-brand text-white" : ""
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      {header}
                      {isWinner && (
                        <span className="rounded bg-white/20 px-1.5 py-0.5 font-mono text-[10px] font-semibold">
                          PICK
                        </span>
                      )}
                    </span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {rows.map((row) => (
              <tr key={row.feature} className="hover:bg-canvas/70">
                <th
                  scope="row"
                  className="px-4 py-3 font-medium text-ink"
                >
                  {row.feature}
                </th>
                {row.values.map((val, colIdx) => {
                  const isWinner = highlightCol === colIdx;
                  return (
                    <td
                      key={`${row.feature}-${colIdx}`}
                      className={`px-4 py-3 tabular-nums ${
                        isWinner
                          ? "bg-amber-soft/35 font-medium text-ink"
                          : "text-ink-muted"
                      }`}
                    >
                      {val}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {caption && (
        <figcaption className="mt-2 font-mono text-[11px] text-ink-muted">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
