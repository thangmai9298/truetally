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
      <div className="overflow-x-auto rounded-[4px] border border-ash bg-pure-white">
        <table className="w-full min-w-[540px] border-collapse text-left text-[14px]">
          <thead>
            <tr className="border-b border-ash bg-cream-paper">
              <th className="px-4 py-3 font-medium text-ink-black">
                Specification
              </th>
              {headers.map((header, idx) => {
                const isWinner = highlightCol === idx;
                return (
                  <th
                    key={header}
                    className={`px-4 py-3 font-medium ${
                      isWinner ? "bg-dark-band text-pure-white" : "text-ink-black"
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      {header}
                      {isWinner && (
                        <span className="rounded-[40px] border border-butter-highlight px-2 py-0.5 font-mono text-[10px] text-butter-highlight">
                          PICK
                        </span>
                      )}
                    </span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-ash">
            {rows.map((row) => (
              <tr key={row.feature}>
                <th scope="row" className="px-4 py-3 font-medium text-ink-black">
                  {row.feature}
                </th>
                {row.values.map((val, colIdx) => {
                  const isWinner = highlightCol === colIdx;
                  return (
                    <td
                      key={`${row.feature}-${colIdx}`}
                      className={`px-4 py-3 tabular-nums ${
                        isWinner ? "bg-cream-paper font-medium text-ink-black" : "text-charcoal"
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
        <figcaption className="mt-2 text-[13px] text-smoke">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
