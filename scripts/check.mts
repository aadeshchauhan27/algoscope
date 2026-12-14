// Checks every lesson. Run: npm run check            (all problems)
//                         npm run check -- two-sum   (one problem)
//                         npm run steps -- two-sum   (also print numbered animation steps, for video scripts)
import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const DIR = join(import.meta.dirname, "..", "src", "content", "dsa");
const print = process.argv.includes("--print");
const only = process.argv.slice(2).find((a) => !a.startsWith("--"));
const slugs = only ? [only] : readdirSync(DIR).filter((f) => f.endsWith(".ts") && !f.startsWith("_")).map((f) => f.slice(0, -3));
const tmp = mkdtempSync(join(tmpdir(), "algo-check-"));
let failed = 0;
const fail = (m: string) => { failed++; console.log("  FAIL " + m); };

const norm = (v: unknown, unordered?: boolean) => JSON.stringify(unordered && Array.isArray(v) ? [...v].sort() : v);
const parseResult = (s: string) => { try { return JSON.parse(s); } catch { return s; } };
const javaLit = (v: unknown): string =>
  Array.isArray(v)
    ? Array.isArray(v[0])
      ? `new int[][]{${v.map((r) => `{${(r as number[]).join(",")}}`).join(",")}}`
      : typeof v[0] === "string" ? `new String[]{${v.map((x) => JSON.stringify(x)).join(",")}}` : `new int[]{${v.join(",")}}`
    : JSON.stringify(v);

function has(cmd: string) { try { execFileSync(cmd, ["--version"], { stdio: "ignore" }); return true; } catch { return false; } }
const py = has("python");
const java = has("javac");

for (const slug of slugs) {
  console.log(slug);
  const p = (await import(pathToFileURL(join(DIR, slug + ".ts")).href)).default;
  if (!p) { fail("file has no default export"); continue; }
  if (p.slug !== slug && !slug.startsWith("_")) fail(`slug "${p.slug}" does not match the file name`);

  for (const a of p.approaches) {
    // every step must point at a real code line in all three languages
    const inputs = [...p.presets.map((x: any) => x.input), ...p.check.cases.map((c: any) => c.input)];
    for (const input of inputs) {
      const steps = a.run(input);
      if (!steps.length || !steps.at(-1).result) fail(`${a.id}: no final result for ${JSON.stringify(input)}`);
      for (const s of steps)
        for (const lang of ["python", "java", "c"]) {
          const n = a.lines[lang][s.line];
          if (!n || n > a.code[lang].split("\n").length) fail(`${a.id}/${lang}: step line "${s.line}" is not mapped`);
        }
    }
    // the animation's answer must match the expected answer
    for (const c of p.check.cases) {
      const got = parseResult(a.run(c.input).at(-1).result);
      if (norm(got, p.check.unordered) !== norm(c.expected, p.check.unordered))
        fail(`${a.id} animation: ${JSON.stringify(c.input)} gave ${JSON.stringify(got)}, expected ${JSON.stringify(c.expected)}`);
    }
    // the real Python and Java code must give the same answers
    const args = p.check.cases.map((c: any) => p.check.args.map((k: string) => c.input[k]));
    const run = (label: string, fn: () => string) => {
      try {
        const out = fn().trim().split(/\r?\n/).map(parseResult);
        out.forEach((got, i) => {
          if (norm(got, p.check.unordered) !== norm(p.check.cases[i].expected, p.check.unordered))
            fail(`${a.id} ${label} code: case ${i + 1} gave ${JSON.stringify(got)}`);
        });
      } catch (e: any) { fail(`${a.id} ${label} code did not run: ${String(e.stderr || e.message).slice(0, 400)}`); }
    };
    if (py) run("python", () => {
      const fn = a.code.python.match(/def (\w+)\(/)![1];
      const f = join(tmp, "s.py");
      writeFileSync(f, `${a.code.python}\n\nimport json\nfor args in json.loads(${JSON.stringify(JSON.stringify(args))}):\n    print(json.dumps(${fn}(*args)))\n`);
      return execFileSync("python", [f], { encoding: "utf-8" });
    });
    if (java) run("java", () => {
      const fn = a.code.java.match(/public [\w<>\[\], ]+? (\w+)\(/)![1];
      const calls = args.map((as: unknown[]) => `System.out.println(j(new Main().${fn}(${as.map(javaLit).join(", ")})));`).join("\n");
      writeFileSync(join(tmp, "Main.java"), `import java.util.*;\npublic class Main {\n${a.code.java}\nstatic String j(Object o){ if(o instanceof int[] x) return Arrays.toString(x); if(o instanceof String s) return "\\"" + s + "\\""; return String.valueOf(o); }\npublic static void main(String[] z){\n${calls}\n}\n}\n`);
      execFileSync("javac", ["-d", tmp, join(tmp, "Main.java")], { stdio: "pipe" });
      return execFileSync("java", ["-cp", tmp, "Main"], { encoding: "utf-8" });
    });
    if (print) a.run(p.presets[0].input).forEach((s: any, i: number) => console.log(`  ${a.id} [${i}] ${s.msg}`));
  }
}
console.log(failed ? `${failed} problem(s) found` : `All checks passed${java && py ? "" : " (Python or Java missing: code not run)"}. C is not compiled: no C compiler here.`);
process.exit(failed ? 1 : 0);
