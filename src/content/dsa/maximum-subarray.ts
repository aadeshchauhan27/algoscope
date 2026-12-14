import type { Problem, Step, CellState } from "../types";

type Row = NonNullable<Step["rows"]>[number];

type In = { nums: number[] };

const range = (a: number, b: number, state: CellState) => {
  const c: Record<number, CellState> = {};
  for (let k = a; k <= b; k++) c[k] = state;
  return c;
};

/* ---------------- Approach 1: try every subarray ---------------- */
function bruteSteps({ nums }: In): Step[] {
  const S: Step[] = [];
  const n = nums.length;
  let best = nums[0];
  let bestL = 0;
  let bestR = 0;
  S.push({
    line: "init",
    msg: `Try every subarray: pick a start i, then grow it one number at a time. Start with best = nums[0] = ${best}.`,
    vars: { n, best },
    cells: { 0: "found" },
  });
  for (let i = 0; i < n; i++) {
    let total = 0;
    S.push({
      line: "start",
      msg: `New start i = ${i}. The running total begins at 0.`,
      ptr: { i },
      vars: { i, total, best },
      cells: { [i]: "active" },
    });
    for (let j = i; j < n; j++) {
      total += nums[j];
      const better = total > best;
      const old = best;
      if (better) {
        best = total;
        bestL = i;
        bestR = j;
      }
      S.push({
        line: better ? "best" : "add",
        msg: better
          ? `Add ${nums[j]}: subarray ${i}..${j} sums to ${total}, more than ${old}. New best = ${best}.`
          : `Add ${nums[j]}: subarray ${i}..${j} sums to ${total}. Not more than best = ${best}.`,
        ptr: i === j ? { i } : { i, j },
        vars: { i, j, total, best },
        cells: better ? range(i, j, "found") : { ...range(i, j - 1, "seen"), [j]: "compare" },
      });
    }
  }
  S.push({
    line: "done",
    msg: `All ${(n * (n + 1)) / 2} subarrays were tried. The largest sum is ${best}, from index ${bestL} to ${bestR}.`,
    vars: { best },
    cells: range(bestL, bestR, "found"),
    result: String(best),
  });
  return S;
}

/* ---------------- Approach 2: Kadane's algorithm ---------------- */
function kadaneSteps({ nums }: In): Step[] {
  const S: Step[] = [];
  const n = nums.length;
  const ending: (number | string)[] = nums.map(() => "");
  const row = (i: number, extra: Record<number, CellState> = {}): Row[] => [
    { label: "best sum ending here", values: ending.map((v) => ({ v })), cells: { ...range(0, i - 1, "seen"), [i]: "active", ...extra } },
  ];
  let cur = nums[0];
  let best = nums[0];
  let start = 0;
  let bestL = 0;
  let bestR = 0;
  ending[0] = cur;
  S.push({
    line: "init",
    msg: `The best subarray ending at index 0 is just ${cur}. So cur = ${cur}, and best so far = ${best}.`,
    ptr: { i: 0 },
    vars: { cur, best },
    cells: { 0: "active" },
    rows: row(0),
  });
  for (let i = 1; i < n; i++) {
    const x = nums[i];
    const restart = cur < 0;
    const old = cur;
    cur = restart ? x : cur + x;
    if (restart) start = i;
    ending[i] = cur;
    S.push({
      line: "cur",
      msg: restart
        ? `cur is ${old}, which is negative. Carrying it would only lower ${x}, so start a new subarray here: cur = ${x}.`
        : `cur is ${old}, not negative, so extend the subarray: cur = ${old} + ${x < 0 ? `(${x})` : x} = ${cur}.`,
      ptr: { i },
      vars: { i, x, cur, best },
      cells: { ...range(start, i - 1, "seen"), [i]: "active" },
      rows: row(i),
    });
    if (cur > best) {
      const was = best;
      best = cur;
      bestL = start;
      bestR = i;
      S.push({
        line: "best",
        msg: `${cur} is more than the best so far (${was}). New best = ${best}, from index ${start} to ${i}.`,
        ptr: { i },
        vars: { i, cur, best },
        cells: range(start, i, "found"),
        rows: row(i, { [i]: "found" }),
      });
    } else {
      S.push({
        line: "best",
        msg: `${cur} is not more than best = ${best}. Keep best.`,
        ptr: { i },
        vars: { i, cur, best },
        cells: { ...range(start, i - 1, "seen"), [i]: "compare" },
        rows: row(i),
      });
    }
  }
  S.push({
    line: "done",
    msg: `One pass is done. The largest sum is ${best}, from index ${bestL} to ${bestR}.`,
    vars: { best },
    cells: range(bestL, bestR, "found"),
    rows: [{ label: "best sum ending here", values: ending.map((v) => ({ v })), cells: { [bestR]: "found" as CellState } }],
    result: String(best),
  });
  return S;
}

export const maximumSubarray: Problem<In> = {
  slug: "maximum-subarray",
  title: "Maximum Subarray",
  seoTitle: "Maximum Subarray: from O(n²) to Kadane's O(n) algorithm, step by step",
  description:
    "Learn Maximum Subarray (LeetCode 53) step by step with animations: try every subarray in O(n²), then Kadane's algorithm in O(n) time and O(1) space, in Python, Java and C.",
  difficulty: "Medium",
  topics: ["Array", "Dynamic programming", "Kadane's algorithm"],
  updated: "2026-12-14",
  statement: [
    "Given an integer array nums, find the subarray with the largest sum, and return its sum.",
    "A subarray is a non-empty run of numbers that sit next to each other in the array.",
  ],
  examples: [
    { input: "nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]", output: "6", explain: "The subarray [4, -1, 2, 1] has the largest sum, 6." },
    { input: "nums = [1]", output: "1", explain: "The only subarray is [1]." },
    { input: "nums = [5, 4, -1, 7, 8]", output: "23", explain: "The whole array sums to 23." },
  ],
  constraints: ["1 ≤ nums.length ≤ 10⁵", "−10⁴ ≤ nums[i] ≤ 10⁴"],
  fields: [{ key: "nums", label: "nums", kind: "numbers", hint: "1 to 10 whole numbers, negatives allowed" }],
  presets: [
    { label: "Example 1", input: { nums: [-2, 1, -3, 4, -1, 2, 1, -5, 4] } },
    { label: "All positive", input: { nums: [5, 4, -1, 7, 8] } },
    { label: "All negative", input: { nums: [-3, -1, -2] } },
    { label: "Restart twice", input: { nums: [2, -3, 4, -6, 3, 3] } },
  ],
  parse(raw) {
    const nums = (raw.nums ?? "").split(/[\s,]+/).filter(Boolean).map(Number);
    if (nums.length < 1 || nums.length > 10) return "Enter between 1 and 10 numbers.";
    if (nums.some((v) => !Number.isInteger(v) || Math.abs(v) > 99)) return "Use whole numbers between −99 and 99.";
    return { nums };
  },
  format: (i) => ({ nums: i.nums.join(", ") }),
  view: (i) => i.nums.map((v) => ({ v })),
  check: {
    args: ["nums"],
    cases: [
      { input: { nums: [-2, 1, -3, 4, -1, 2, 1, -5, 4] }, expected: 6 },
      { input: { nums: [1] }, expected: 1 },
      { input: { nums: [5, 4, -1, 7, 8] }, expected: 23 },
      { input: { nums: [-3, -1, -2] }, expected: -1 },
      { input: { nums: [2, -3, 4, -6, 3, 3] }, expected: 6 },
      { input: { nums: [-1] }, expected: -1 },
      { input: { nums: [0, -2, 0] }, expected: 0 },
      { input: { nums: [8, -19, 5, -4, 20] }, expected: 21 },
    ],
  },
  approaches: [
    {
      id: "brute",
      name: "Try every subarray",
      time: "O(n²)",
      space: "O(1)",
      big: "n2",
      blurb: "Every start, grown one number at a time",
      intuition: [
        "A subarray is fixed by where it starts and where it ends. So the direct idea is to try every start i and every end j, and keep the largest sum we see.",
        "Adding up each subarray from scratch would cost O(n³). We can do better without any new idea: for a fixed start, grow the end one step at a time and add just the new number to a running total.",
      ],
      algorithm: [
        "Set best = nums[0].",
        "For each start i: set total = 0. For each end j from i to n − 1: add nums[j] to total, and set best = max(best, total).",
        "Return best.",
      ],
      complexity: [
        "Time O(n²): there are n(n + 1) / 2 subarrays, and each costs one addition. For 100,000 numbers that is about 5 billion additions.",
        "Space O(1): only i, j, total and best.",
      ],
      code: {
        python: `def max_sub_array(nums):
    best = nums[0]
    for i in range(len(nums)):
        total = 0
        for j in range(i, len(nums)):
            total += nums[j]
            best = max(best, total)
    return best`,
        java: `public int maxSubArray(int[] nums) {
    int best = nums[0];
    for (int i = 0; i < nums.length; i++) {
        int total = 0;
        for (int j = i; j < nums.length; j++) {
            total += nums[j];
            best = Math.max(best, total);
        }
    }
    return best;
}`,
        c: `int max_sub_array(const int *nums, int n) {
    int best = nums[0];
    for (int i = 0; i < n; i++) {
        int total = 0;
        for (int j = i; j < n; j++) {
            total += nums[j];
            if (total > best) best = total;
        }
    }
    return best;
}`,
      },
      lines: {
        python: { init: 2, start: 4, add: 6, best: 7, done: 8 },
        java: { init: 2, start: 4, add: 6, best: 7, done: 10 },
        c: { init: 2, start: 4, add: 6, best: 7, done: 10 },
      },
      run: bruteSteps,
    },
    {
      id: "kadane",
      name: "Kadane's algorithm",
      time: "O(n)",
      space: "O(1)",
      big: "n",
      blurb: "Extend the run, or start fresh",
      intuition: [
        "Ask a smaller question at each index i: what is the best sum of a subarray that ends exactly at i? Call it cur.",
        "That subarray either is nums[i] alone, or it is the best subarray ending at i − 1 with nums[i] added. So cur = max(nums[i], cur + nums[i]). In words: if the sum carried so far is negative, it can only hurt, so drop it and start fresh at nums[i].",
        "The answer is the largest cur seen at any index, so one pass from left to right is enough.",
      ],
      algorithm: [
        "Set cur = best = nums[0].",
        "For each next number x: set cur = max(x, cur + x), then best = max(best, cur).",
        "Return best.",
      ],
      complexity: [
        "Time O(n): one pass, with two comparisons per number. For 100,000 numbers that is 100,000 steps instead of 5 billion.",
        "Space O(1): only cur and best. The row of \"best sum ending here\" values in the animation is drawn to explain the idea; the code never stores it.",
      ],
      code: {
        python: `def max_sub_array(nums):
    cur = best = nums[0]
    for x in nums[1:]:
        cur = max(x, cur + x)
        best = max(best, cur)
    return best`,
        java: `public int maxSubArray(int[] nums) {
    int cur = nums[0], best = nums[0];
    for (int i = 1; i < nums.length; i++) {
        cur = Math.max(nums[i], cur + nums[i]);
        best = Math.max(best, cur);
    }
    return best;
}`,
        c: `int max_sub_array(const int *nums, int n) {
    int cur = nums[0], best = nums[0];
    for (int i = 1; i < n; i++) {
        int ext = cur + nums[i];
        cur = ext > nums[i] ? ext : nums[i];
        if (cur > best) best = cur;
    }
    return best;
}`,
      },
      lines: {
        python: { init: 2, cur: 4, best: 5, done: 6 },
        java: { init: 2, cur: 4, best: 5, done: 7 },
        c: { init: 2, cur: 5, best: 6, done: 8 },
      },
      run: kadaneSteps,
    },
  ],
  better: {
    title: "Can we beat O(n)? Why Kadane's algorithm is the best you can do",
    body: [
      "No. Any correct algorithm must look at every number at least once: if it skipped one, that number could be huge and change the answer. So Ω(n) time is required, and Kadane's algorithm already runs in O(n) with O(1) extra space.",
      "There is also a divide and conquer solution in O(n log n): split the array in half, solve each half, and find the best subarray that crosses the middle. It is a nice exercise, but it is slower and longer than Kadane's.",
      "Kadane's idea, \"the best answer ending here, built from the best answer ending one step earlier\", is dynamic programming with only one value kept. The same pattern solves Maximum Product Subarray and Best Time to Buy and Sell Stock.",
    ],
  },
  faq: [
    {
      q: "Why start with best = nums[0] and not best = 0?",
      a: "Because the subarray cannot be empty. If every number is negative, like [-3, -1, -2], the answer is -1, not 0. Starting at 0 would wrongly return 0.",
    },
    {
      q: "Why is it safe to throw away the running sum when it is negative?",
      a: "Any subarray that continues from a negative prefix would be larger without that prefix. So the best subarray ending at i never starts with a negative-sum part, and starting fresh at nums[i] loses nothing.",
    },
    {
      q: "How do I return the subarray itself, not just the sum?",
      a: "Keep a start index. When you restart (cur becomes nums[i]), set start = i. When best improves, save start and i as the best range. The animation marks that range in green.",
    },
    {
      q: "Is Kadane's algorithm dynamic programming or greedy?",
      a: "Both views work. As dynamic programming, cur is the answer to the subproblem \"best sum ending at i\". As greedy, you make the locally best choice at each index: extend or restart.",
    },
  ],
};

export default maximumSubarray;
