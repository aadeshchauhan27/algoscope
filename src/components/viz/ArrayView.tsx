import type { CellState, Item } from "@/content/types";

const PTR_COLOR: Record<string, string> = { i: "b", lo: "b", left: "b", j: "c", hi: "c", right: "c", mid: "g", a: "b", b: "c" };

/** Boxes for an array, with named pointers that slide between cells. */
export function ArrayView({
  values,
  cells = {},
  ptr = {},
}: {
  values: Item[];
  cells?: Record<number, CellState>;
  ptr?: Record<string, number>;
}) {
  const n = values.length;
  // Pointers on the same cell share one label ("lo mid"), so they never overlap.
  const groups = new Map<number, string[]>();
  for (const [name, pos] of Object.entries(ptr)) if (pos >= 0 && pos < n) groups.set(pos, [...(groups.get(pos) ?? []), name]);
  return (
    <div className="arr" style={{ "--n": n } as React.CSSProperties}>
      <div className="ptrs" aria-hidden="true">
        {[...groups].map(([pos, names]) => (
          <span
            key={names[0]}
            className={`ptr ${PTR_COLOR[names.includes("mid") ? "mid" : names[0]] ?? "b"}`}
            style={{ "--p": pos } as React.CSSProperties}
          >
            {names.join(" ")}
          </span>
        ))}
      </div>
      <ol className="cells">
        {values.map((c, k) => (
          <li key={k} className={`cell ${cells[k] ?? ""}`}>
            <span className="val">{c.v}</span>
            <span className="idx">{c.sub ?? k}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
