// Small syntax highlighter for Python, Java and C. Runs on server and client,
// so code is real text in the HTML (good for search) and stays in sync with the player.
import type { Lang } from "@/content/types";

export type Tok = { t: string; k?: "kw" | "str" | "com" | "num" | "fn" | "ty" };

const KW: Record<Lang, string[]> = {
  python:
    "def return for in if elif else while not and or is None True False range len enumerate sorted import from as class pass break continue lambda".split(" "),
  java:
    "public private static final class return for if else while new int long boolean void null true false import break continue".split(" "),
  c: "int unsigned long char void const static return for if else while struct typedef sizeof break continue include".split(" "),
};
const TYPES = /^(Map|HashMap|Integer|Arrays|String|List|ArrayList|Pair|Slot|size_t)$/;

const RE: Record<Lang, RegExp> = {
  python: /(#.*$)|("[^"]*"|'[^']*')|(\b\d+u?\b)|([A-Za-z_]\w*)|(\s+)|(.)/g,
  java: /(\/\/.*$|\/\*.*?\*\/)|("[^"]*"|'[^']*')|(\b\d+u?\b)|([A-Za-z_]\w*)|(\s+)|(.)/g,
  c: /(\/\/.*$|\/\*.*?\*\/)|("[^"]*"|<[a-z.]+>(?=\s*$)|'[^']*')|(\b\d+u?\b)|([A-Za-z_]\w*)|(\s+)|(.)/g,
};

export function tokenizeLine(line: string, lang: Lang): Tok[] {
  const out: Tok[] = [];
  const re = new RegExp(RE[lang].source, "g");
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) {
    const [all, com, str, num, id] = m;
    if (com) out.push({ t: all, k: "com" });
    else if (str) out.push({ t: all, k: "str" });
    else if (num) out.push({ t: all, k: "num" });
    else if (id) {
      const rest = line.slice(re.lastIndex);
      if (KW[lang].includes(id)) out.push({ t: id, k: "kw" });
      else if (TYPES.test(id)) out.push({ t: id, k: "ty" });
      else if (/^\s*\(/.test(rest)) out.push({ t: id, k: "fn" });
      else out.push({ t: id });
    } else out.push({ t: all });
  }
  return out;
}

export const tokenize = (code: string, lang: Lang) =>
  code.split("\n").map((l) => tokenizeLine(l, lang));
