export type Lang = "python" | "java" | "c";
export const LANGS: { id: Lang; label: string }[] = [
  { id: "python", label: "Python" },
  { id: "java", label: "Java" },
  { id: "c", label: "C" },
];

/** How a cell in the array view is drawn on one step. */
export type CellState = "active" | "compare" | "found" | "seen" | "out";

export type Item = { v: number | string; sub?: string };

/** A case the checker runs against every approach and, for Python and Java, the real code. */
export interface TestCase<I> {
  input: I;
  expected: unknown;
}

export interface Step {
  /** Semantic code line (mapped to a line number per language). */
  line: string;
  /** One plain sentence: what happens on this step. */
  msg: string;
  vars?: Record<string, string | number>;
  /** Array to draw on this step; defaults to the input array. */
  array?: Item[];
  /** Extra labelled rows under the main array (prefix sums, DP table, result array). */
  rows?: { label: string; values: Item[]; cells?: Record<number, CellState>; ptr?: Record<string, number> }[];
  /** True when the result banner reports a failure. */
  fail?: boolean;
  cells?: Record<number, CellState>;
  /** Pointer name -> position in the drawn array. */
  ptr?: Record<string, number>;
  /** Hash map contents after this step, as [key, value]. */
  map?: [string, string][];
  mapHit?: string;
  mapNew?: string;
  /** Final answer, shown as a banner. */
  result?: string;
}

export type Big = "1" | "logn" | "n" | "nlogn" | "n2" | "n3" | "2n";

export interface Approach<I> {
  id: string;
  name: string;
  time: string;
  space: string;
  big: Big;
  /** One line for the tab. */
  blurb: string;
  intuition: string[];
  algorithm: string[];
  complexity: string[];
  code: Record<Lang, string>;
  lines: Record<Lang, Record<string, number>>;
  run: (input: I) => Step[];
  mapLabel?: string;
}

export interface Field {
  key: string;
  label: string;
  kind: "numbers" | "number";
  hint?: string;
}

export interface Problem<I = Record<string, unknown>> {
  slug: string;
  title: string;
  /** <title> and H1 helper, written for search. */
  seoTitle: string;
  description: string;
  difficulty: "Easy" | "Medium" | "Hard";
  topics: string[];
  updated: string;
  statement: string[];
  examples: { input: string; output: string; explain?: string }[];
  constraints: string[];
  fields: Field[];
  presets: { label: string; input: I }[];
  /** Turns the editor's text into an input, or returns an error sentence. */
  parse: (raw: Record<string, string>) => I | string;
  format: (input: I) => Record<string, string>;
  /** The main array drawn for an input. */
  view: (input: I) => Item[];
  check: {
    /** Input keys, in the order the functions take them. */
    args: (keyof I & string)[];
    /** Set when the answer's order does not matter. */
    unordered?: boolean;
    cases: TestCase<I>[];
  };
  approaches: Approach<I>[];
  better: { title: string; body: string[] };
  /** Narrated explainer video in /public/videos. duration is ISO 8601, e.g. PT1M22S. */
  video?: { src: string; poster: string; duration: string; seconds: number; uploaded: string; transcript: string[] };
  faq: { q: string; a: string }[];
}
