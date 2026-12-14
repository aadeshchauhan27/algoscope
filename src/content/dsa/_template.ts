// Copy to <slug>.ts, fill in, then: add it to ../catalog.ts and ../../components/viz/Player.tsx,
// and run `npm run check -- <slug>`. Full example with three approaches: two-sum.ts.
import type { Problem, Step } from "../types";

type In = { nums: number[] };

// One action per step. `line` is a key into `lines` below; `msg` is one plain sentence.
function scanSteps({ nums }: In): Step[] {
  let best = nums[0];
  const S: Step[] = [{ line: "init", msg: `Start with the first number, ${best}, as the best so far.`, cells: { 0: "active" }, vars: { best } }];
  for (let i = 1; i < nums.length; i++) {
    const bigger = nums[i] > best;
    if (bigger) best = nums[i];
    S.push({
      line: bigger ? "take" : "skip",
      msg: bigger ? `${nums[i]} is bigger, so it becomes the best.` : `${nums[i]} is not bigger than ${best}. Keep ${best}.`,
      ptr: { i },
      cells: { [i]: bigger ? "found" : "compare" },
      vars: { i, best },
    });
  }
  S.push({ line: "done", msg: `We saw every number. The maximum is ${best}.`, result: String(best) });
  return S;
}

const example: Problem<In> = {
  slug: "_template",
  title: "Find the Maximum",
  seoTitle: "Find the maximum in an array: step by step",
  description: "One or two sentences with the problem name, the approaches and their complexity, in Python, Java and C.",
  difficulty: "Easy",
  topics: ["Array"],
  updated: "2026-12-14",
  statement: ["What is given and what must be returned."],
  examples: [{ input: "nums = [3, 9, 2]", output: "9" }],
  constraints: ["1 ≤ nums.length ≤ 10⁴"],
  fields: [{ key: "nums", label: "nums", kind: "numbers", hint: "1 to 10 whole numbers" }],
  presets: [{ label: "Example", input: { nums: [3, 9, 2] } }],
  parse(raw) {
    const nums = (raw.nums ?? "").split(/[\s,]+/).filter(Boolean).map(Number);
    if (!nums.length || nums.length > 10 || nums.some((v) => !Number.isInteger(v))) return "Enter 1 to 10 whole numbers.";
    return { nums };
  },
  format: (i) => ({ nums: i.nums.join(", ") }),
  view: (i) => i.nums.map((v) => ({ v })),
  check: { args: ["nums"], cases: [{ input: { nums: [3, 9, 2] }, expected: 9 }, { input: { nums: [-5] }, expected: -5 }] },
  approaches: [
    {
      id: "scan",
      name: "One pass",
      time: "O(n)",
      space: "O(1)",
      big: "n",
      blurb: "Remember the best so far",
      intuition: ["Why this idea works, in plain words."],
      algorithm: ["The steps, one per item."],
      complexity: ["Why the time is O(n) and the space O(1)."],
      code: {
        python: `def find_max(nums):
    best = nums[0]
    for x in nums[1:]:
        if x > best:
            best = x
    return best`,
        java: `public int findMax(int[] nums) {
    int best = nums[0];
    for (int i = 1; i < nums.length; i++) {
        if (nums[i] > best) best = nums[i];
    }
    return best;
}`,
        c: `int find_max(const int *nums, int n) {
    int best = nums[0];
    for (int i = 1; i < n; i++) {
        if (nums[i] > best) best = nums[i];
    }
    return best;
}`,
      },
      lines: {
        python: { init: 2, take: 5, skip: 4, done: 6 },
        java: { init: 2, take: 4, skip: 4, done: 6 },
        c: { init: 2, take: 4, skip: 4, done: 6 },
      },
      run: scanSteps,
    },
  ],
  better: { title: "Can we do better than O(n)?", body: ["An honest answer: why this is optimal, or what would beat it."] },
  faq: [{ q: "A question people search for?", a: "A direct answer." }],
};

export default example;
