import type { Lang } from "@/content/types";
import { tokenize } from "@/lib/highlight";

/** Highlighted code with line numbers. Works on server and client. */
export function Code({ code, lang, hl, label }: { code: string; lang: Lang; hl?: number; label?: string }) {
  const lines = tokenize(code, lang);
  return (
    <pre className="code" aria-label={label}>
      <code>
        {lines.map((toks, n) => (
          <span key={n} className={n + 1 === hl ? "ln on" : "ln"} data-hl={n + 1 === hl ? "" : undefined}>
            <span className="no" aria-hidden="true">
              {n + 1}
            </span>
            <span className="tx">
              {toks.length ? toks.map((t, k) => (t.k ? <span key={k} className={`t-${t.k}`}>{t.t}</span> : t.t)) : " "}
            </span>
            {"\n"}
          </span>
        ))}
      </code>
    </pre>
  );
}
