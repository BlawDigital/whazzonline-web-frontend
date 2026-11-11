interface Clause {
  id?: string;
  text: string;
  items: string[];
}

function parseClauses(raw?: string): Clause[] {
  if (!raw) return [];
  return raw
    .split(/\n\s*\n/) // one clause per blank-line-separated chunk
    .map((chunk) =>
      chunk
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
    )
    .filter((lines) => lines.length > 0)
    .map(([first, ...rest]) => {
      const match = first.match(/^(\d+\.\d+)\s+(.*)$/); // "1.1 text..."
      return match
        ? { id: match[1], text: match[2], items: rest }
        : { text: first, items: rest }; // un-numbered text, e.g. "Missing targets..."
    });
}

export default function ClauseList({ text }: { text?: string }) {
  const clauses = parseClauses(text);

  return (
    <div className="flex w-full flex-col gap-4 text-base leading-6 text-[#545454]">
      {clauses.map((clause, i) => (
        <div
          key={clause.id ?? i}
          id={clause.id ? `clause-${clause.id}` : undefined}
          className="flex items-start gap-3"
        >
          <span className="w-9 shrink-0 font-medium text-[#1C1C1C]">{clause.id}</span>
          <div className="flex flex-1 flex-col gap-2">
            <p>{clause.text}</p>
            {clause.items.length > 0 && (
              <ul className="flex list-disc flex-col gap-1 pl-5">
                {clause.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}