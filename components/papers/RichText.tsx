import { richBlocks } from "@/lib/papers/rich-text";
import { Figure } from "./Figure";

/**
 * Question or answer text with its tables and diagrams (lib/papers/rich-text.ts). `className`
 * styles the paragraphs; `lead` goes in front of the first one, like "(A)".
 */
export function RichText({ text, className = "", lead }: { text: string; className?: string; lead?: React.ReactNode }) {
  const blocks = richBlocks(text);
  return (
    <div className="flex min-w-0 flex-col gap-2">
      {lead && blocks[0]?.type !== "text" && <p className={className}>{lead}</p>}
      {blocks.map((b, i) =>
        b.type === "text" ? (
          <p key={i} className={`leading-relaxed whitespace-pre-line ${className}`}>
            {i === 0 && lead ? <>{lead} </> : null}
            {b.text}
          </p>
        ) : b.type === "figure" ? (
          <Figure key={i} id={b.id} />
        ) : (
          <div key={i} className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-sm font-normal">
              <thead className="bg-slate-50 text-slate-700">
                <tr>
                  {b.rows[0].map((c, n) => (
                    <th key={n} scope="col" className="px-3 py-2 align-top font-semibold">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {b.rows.slice(1).map((r, n) => (
                  <tr key={n} className="border-t border-slate-200 text-slate-800">
                    {r.map((c, k) => (
                      <td key={k} className="px-3 py-2 align-top">
                        {c}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ),
      )}
    </div>
  );
}
