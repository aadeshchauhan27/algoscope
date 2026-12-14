"use client";
import { useState } from "react";
import { LANGS, type Lang } from "@/content/types";
import { useLang } from "@/lib/useLang";
import { Code } from "./Code";

/** Code in every language. All panels are in the HTML (for search); only the chosen one shows. */
export function CodeTabs({ code, title }: { code: Record<Lang, string>; title: string }) {
  const [lang, setLang] = useLang();
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code[lang]);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard refused */
    }
  };
  return (
    <div className="codebox">
      <div className="codebar">
        <div role="tablist" aria-label={`${title} code language`} className="langs">
          {LANGS.map((l) => (
            <button key={l.id} role="tab" aria-selected={lang === l.id} className="lang" onClick={() => setLang(l.id)}>
              {l.label}
            </button>
          ))}
        </div>
        <button className="copy" onClick={copy}>
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      {LANGS.map((l) => (
        <div key={l.id} hidden={lang !== l.id}>
          <Code code={code[l.id]} lang={l.id} label={`${title} in ${l.label}`} />
        </div>
      ))}
    </div>
  );
}
