import type { Approach, Big } from "@/content/types";

const N = 10_000;
const OPS: Record<Big, (n: number) => number> = {
  "1": () => 1,
  logn: (n) => Math.log2(n),
  n: (n) => n,
  nlogn: (n) => n * Math.log2(n),
  n2: (n) => (n * (n - 1)) / 2,
  n3: (n) => n ** 3 / 6,
  "2n": (n) => 2 ** Math.min(n, 1000),
};

const fmt = (v: number) =>
  v >= 1e9 ? `${(v / 1e9).toFixed(1)} billion` : v >= 1e6 ? `${(v / 1e6).toFixed(0)} million` : Math.round(v).toLocaleString("en-US");

/** Rough step counts for each approach at n = 10,000, as bars on a log scale. */
export function ComplexityBars({ approaches }: { approaches: Approach<unknown>[] }) {
  const rows = approaches.map((a) => ({ a, ops: OPS[a.big](N) }));
  const max = Math.log10(Math.max(...rows.map((r) => r.ops)));
  return (
    <div className="cbars">
      {rows.map(({ a, ops }) => (
        <div className="cbar" key={a.id}>
          <div className="cb-l">
            <b>{a.name}</b>
            <span className={`v-big big-${a.big}`}>{a.time}</span>
          </div>
          <div className="cb-t">
            <div className={`cb-f f-${a.big}`} style={{ width: `${Math.max(4, (Math.log10(ops) / max) * 100)}%` }} />
          </div>
          <div className="cb-v">≈ {fmt(ops)} steps</div>
        </div>
      ))}
      <p className="mute cb-note">For an array of {N.toLocaleString("en-US")} numbers. Bars use a log scale, so each step left is about 10 times less work.</p>
    </div>
  );
}
