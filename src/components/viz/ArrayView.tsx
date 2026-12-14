import type { CellState, Item } from "@/content/types";

const PTR_COLOR: Record<string, string> = { i: "b", lo: "b", left: "b", j: "c", hi: "c", right: "c", mid: "g" };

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
  const names = Object.keys(ptr);
  return (
    <div className="arr" style={{ "--n": n } as React.CSSProperties}>
      <div className="ptrs" aria-hidden="true">
        {names.map((name) => (
          <span
            key={name}
            className={`ptr ${PTR_COLOR[name] ?? "b"}`}
            style={{ "--p": ptr[name] } as React.CSSProperties}
          >
            {name}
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
