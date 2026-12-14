import type { Problem, Step, CellState } from "../types";

type In = { nums: number[] };

const range = (a: number, b: number, s: CellState, base: Record<number, CellState> = {}) => {
  for (let k = a; k <= b; k++) base[k] = s;
  return base;
};
const slice = (nums: number[], a: number, b: number) => `[${nums.slice(a, b + 1).join(", ")}]`;

function cubicSteps({ nums }: In): Step[] {
  let best = nums[0];
  const S: Step[] = [{ line: "start", msg: `Start with best = ${best}, the first number. Then add up every possible subarray.`, vars: { best } }];
  for (let i = 0; i < nums.length; i++)
    for (let j = i; j < nums.length; j++) {
      const sum = nums.slice(i, j + 1).reduce((a, b) => a + b, 0);
      const win = sum > best;
      if (win) best = sum;
      S.push({
        line: win ? "best" : "sum",
        msg: `${slice(nums, i, j)} adds up to ${sum}.${win ? " That is a new best." : ""}`,
        ptr: { i, j },
        cells: range(i, j, win ? "found" : "compare"),
        vars: { sum, best },
      });
    }
  S.push({ line: "done", msg: `Every subarray was checked. The largest sum is ${best}.`, result: String(best), vars: { best } });
  return S;
}

function quadSteps({ nums }: In): Step[] {
  let best = nums[0];
  const S: Step[] = [{ line: "start", msg: `Start with best = ${best}. For each start, keep a running sum instead of adding again.`, vars: { best } }];
  for (let i = 0; i < nums.length; i++) {
    let cur = 0;
    S.push({ line: "outer", msg: `Start at index ${i}. Reset the running sum to 0.`, ptr: { i }, cells: { [i]: "active" }, vars: { cur, best } });
    for (let j = i; j < nums.length; j++) {
      cur += nums[j];
      const win = cur > best;
      if (win) best = cur;
      S.push({
        line: win ? "best" : "add",
        msg: `Add ${nums[j]}: the running sum is ${cur}.${win ? " That is a new best." : ""}`,
        ptr: { i, j },
        cells: range(i, j, win ? "found" : "compare"),
        vars: { cur, best },
      });
    }
  }
  S.push({ line: "done", msg: `The largest sum is ${best}.`, result: String(best), vars: { best } });
  return S;
}

function divideSteps({ nums }: In): Step[] {
  const n = nums.length;
  const S: Step[] = [];
  const focus = (lo: number, hi: number) => {
    const c: Record<number, CellState> = {};
    for (let k = 0; k < n; k++) if (k < lo || k > hi) c[k] = "out";
    return c;
  };
  const solve = (lo: number, hi: number): number => {
    if (lo === hi) {
      S.push({ line: "base", msg: `One number left: the best here is ${nums[lo]}.`, ptr: { lo }, cells: { ...focus(lo, hi), [lo]: "active" }, vars: { best: nums[lo] } });
      return nums[lo];
    }
    const mid = (lo + hi) >> 1;
    S.push({ line: "split", msg: `Split ${slice(nums, lo, hi)} into a left half and a right half.`, ptr: { lo, mid, hi }, cells: focus(lo, hi) });
    const a = solve(lo, mid);
    const b = solve(mid + 1, hi);
    let s = 0, left = nums[mid], li = mid;
    for (let i = mid; i >= lo; i--) { s += nums[i]; if (s > left) { left = s; li = i; } }
    S.push({ line: "left", msg: `Crossing the middle: the best piece ending at the middle is ${left}.`, ptr: { mid }, cells: range(li, mid, "compare", focus(lo, hi)), vars: { left } });
    s = 0;
    let right = nums[mid + 1], ri = mid + 1;
    for (let j = mid + 1; j <= hi; j++) { s += nums[j]; if (s > right) { right = s; ri = j; } }
    S.push({ line: "right", msg: `The best piece starting just after the middle is ${right}.`, ptr: { mid }, cells: range(li, ri, "compare", focus(lo, hi)), vars: { left, right } });
    const best = Math.max(a, b, left + right);
    S.push({ line: "pick", msg: `Best of left ${a}, right ${b} and crossing ${left + right} is ${best}.`, cells: focus(lo, hi), vars: { a, b, cross: left + right, best } });
    return best;
  };
  const best = solve(0, n - 1);
  S.push({ line: "done", msg: `The largest sum in the whole array is ${best}.`, result: String(best) });
  return S;
}

function kadaneSteps({ nums }: In): Step[] {
  let cur = nums[0], best = nums[0], start = 0;
  const S: Step[] = [{ line: "start", msg: `Start the running sum and the best at the first number, ${cur}.`, ptr: { i: 0 }, cells: { 0: "active" }, vars: { cur, best } }];
  for (let i = 1; i < nums.length; i++) {
    const x = nums[i], before = cur;
    const fresh = x > before + x;
    cur = fresh ? x : before + x;
    if (fresh) start = i;
    S.push({
      line: fresh ? "restart" : "extend",
      msg: fresh
        ? `The sum so far is ${before}, which only drags ${x} down. Start again at ${x}.`
        : `Keep going: ${before} plus ${x} is ${cur}.`,
      ptr: { i },
      cells: range(start, i, "compare"),
      vars: { cur, best },
    });
    if (cur > best) {
      best = cur;
      S.push({ line: "best", msg: `${cur} is the best sum so far.`, ptr: { i }, cells: range(start, i, "found"), vars: { cur, best } });
    }
  }
  S.push({ line: "done", msg: `One pass is enough. The largest sum is ${best}.`, result: String(best), vars: { best } });
  return S;
}

export const maximumSubarray: Problem<In> = {
  slug: "maximum-subarray",
  title: "Maximum Subarray",
  seoTitle: "Maximum Subarray: brute force to Kadane's algorithm",
  description:
    "Maximum Subarray explained step by step with animations: O(n³) and O(n²) brute force, O(n log n) divide and conquer and O(n) Kadane's algorithm in Python, Java and C.",
  difficulty: "Medium",
  topics: ["Array", "Dynamic programming", "Divide and conquer"],
  updated: "2026-12-14",
  statement: [
    "Given an array of integers nums, find the contiguous subarray with the largest sum and return that sum.",
    "A subarray is a run of neighbouring elements and must contain at least one number.",
  ],
  examples: [
    { input: "nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]", output: "6", explain: "The subarray [4, -1, 2, 1] adds up to 6." },
    { input: "nums = [1]", output: "1" },
    { input: "nums = [5, 4, -1, 7, 8]", output: "23", explain: "The whole array is best." },
  ],
  constraints: ["1 ≤ nums.length ≤ 10⁵", "−10⁴ ≤ nums[i] ≤ 10⁴"],
  fields: [{ key: "nums", label: "nums", kind: "numbers", hint: "1 to 8 whole numbers between −99 and 99" }],
  presets: [
    { label: "Example", input: { nums: [2, -4, 3, -1, 4] } },
    { label: "All negative", input: { nums: [-3, -1, -4] } },
    { label: "All positive", input: { nums: [1, 2, 3, 4] } },
    { label: "Longer", input: { nums: [-2, 1, -3, 4, -1, 2, 1, -5] } },
  ],
  parse(raw) {
    const nums = (raw.nums ?? "").split(/[\s,]+/).filter(Boolean).map(Number);
    if (!nums.length || nums.length > 8) return "Enter between 1 and 8 numbers.";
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
      { input: { nums: [-3, -1, -4] }, expected: -1 },
      { input: { nums: [2, -4, 3, -1, 4] }, expected: 6 },
    ],
  },
  approaches: [
    {
      id: "cubic",
      name: "Brute force",
      time: "O(n³)",
      space: "O(1)",
      big: "n3",
      blurb: "Add up every subarray",
      intuition: ["A subarray is fixed by where it starts and where it ends. Try every start and end, add the numbers between them, and keep the largest total."],
      algorithm: ["Pick a start index i.", "Pick an end index j at or after i.", "Add nums[i] to nums[j] and update the best."],
      complexity: ["Time O(n³): about n² / 2 subarrays, and adding each one takes up to n steps.", "Space O(1)."],
      code: {
        python: `def max_subarray(nums):
    best = nums[0]
    for i in range(len(nums)):
        for j in range(i, len(nums)):
            total = sum(nums[i:j + 1])
            if total > best:
                best = total
    return best`,
        java: `public int maxSubArray(int[] nums) {
    int best = nums[0];
    for (int i = 0; i < nums.length; i++) {
        for (int j = i; j < nums.length; j++) {
            int total = 0;
            for (int k = i; k <= j; k++) total += nums[k];
            if (total > best) best = total;
        }
    }
    return best;
}`,
        c: `int max_subarray(const int *nums, int n) {
    int best = nums[0];
    for (int i = 0; i < n; i++) {
        for (int j = i; j < n; j++) {
            int total = 0;
            for (int k = i; k <= j; k++) total += nums[k];
            if (total > best) best = total;
        }
    }
    return best;
}`,
      },
      lines: {
        python: { start: 2, sum: 5, best: 7, done: 8 },
        java: { start: 2, sum: 6, best: 7, done: 10 },
        c: { start: 2, sum: 6, best: 7, done: 10 },
      },
      run: cubicSteps,
    },
    {
      id: "quad",
      name: "Running sum",
      time: "O(n²)",
      space: "O(1)",
      big: "n2",
      blurb: "Reuse the previous sum",
      intuition: ["The sum from i to j is the sum from i to j − 1 plus one more number. There is no need to add everything again."],
      algorithm: ["For each start i, set cur to 0.", "Move j to the right, adding nums[j] to cur.", "Update the best after each addition."],
      complexity: ["Time O(n²): every start and end pair is visited once, with one addition each.", "Space O(1)."],
      code: {
        python: `def max_subarray(nums):
    best = nums[0]
    for i in range(len(nums)):
        cur = 0
        for j in range(i, len(nums)):
            cur += nums[j]
            if cur > best:
                best = cur
    return best`,
        java: `public int maxSubArray(int[] nums) {
    int best = nums[0];
    for (int i = 0; i < nums.length; i++) {
        int cur = 0;
        for (int j = i; j < nums.length; j++) {
            cur += nums[j];
            if (cur > best) best = cur;
        }
    }
    return best;
}`,
        c: `int max_subarray(const int *nums, int n) {
    int best = nums[0];
    for (int i = 0; i < n; i++) {
        int cur = 0;
        for (int j = i; j < n; j++) {
            cur += nums[j];
            if (cur > best) best = cur;
        }
    }
    return best;
}`,
      },
      lines: {
        python: { start: 2, outer: 4, add: 6, best: 8, done: 9 },
        java: { start: 2, outer: 4, add: 6, best: 7, done: 10 },
        c: { start: 2, outer: 4, add: 6, best: 7, done: 10 },
      },
      run: quadSteps,
    },
    {
      id: "divide",
      name: "Divide and conquer",
      time: "O(n log n)",
      space: "O(log n)",
      big: "nlogn",
      blurb: "Solve each half, then the middle",
      intuition: [
        "Cut the array in two. The best subarray lies fully in the left half, fully in the right half, or crosses the middle.",
        "The halves are the same problem on a smaller array. A crossing subarray is the best piece ending at the middle joined to the best piece starting after it.",
      ],
      algorithm: ["If one element remains, return it.", "Solve the left and right halves.", "Scan outward from the middle for the best crossing sum.", "Return the largest of the three."],
      complexity: ["Time O(n log n): the array halves about log n times, and each level scans n numbers.", "Space O(log n) for the recursion."],
      code: {
        python: `def max_subarray(nums):
    def solve(lo, hi):
        if lo == hi:
            return nums[lo]
        mid = (lo + hi) // 2
        s, left = 0, nums[mid]
        for i in range(mid, lo - 1, -1):
            s += nums[i]
            left = max(left, s)
        s, right = 0, nums[mid + 1]
        for j in range(mid + 1, hi + 1):
            s += nums[j]
            right = max(right, s)
        return max(solve(lo, mid), solve(mid + 1, hi), left + right)

    return solve(0, len(nums) - 1)`,
        java: `public int maxSubArray(int[] nums) {
    return solve(nums, 0, nums.length - 1);
}

int solve(int[] a, int lo, int hi) {
    if (lo == hi) return a[lo];
    int mid = (lo + hi) / 2;
    int s = 0, left = a[mid], right = a[mid + 1];
    for (int i = mid; i >= lo; i--) left = Math.max(left, s += a[i]);
    s = 0;
    for (int j = mid + 1; j <= hi; j++) right = Math.max(right, s += a[j]);
    int sides = Math.max(solve(a, lo, mid), solve(a, mid + 1, hi));
    return Math.max(sides, left + right);
}`,
        c: `static int max(int a, int b) { return a > b ? a : b; }

static int solve(const int *a, int lo, int hi) {
    if (lo == hi) return a[lo];
    int mid = (lo + hi) / 2;
    int s = 0, left = a[mid], right = a[mid + 1];
    for (int i = mid; i >= lo; i--) left = max(left, s += a[i]);
    s = 0;
    for (int j = mid + 1; j <= hi; j++) right = max(right, s += a[j]);
    int sides = max(solve(a, lo, mid), solve(a, mid + 1, hi));
    return max(sides, left + right);
}

int max_subarray(const int *nums, int n) {
    return solve(nums, 0, n - 1);
}`,
      },
      lines: {
        python: { base: 4, split: 5, left: 9, right: 13, pick: 14, done: 16 },
        java: { base: 6, split: 7, left: 9, right: 11, pick: 13, done: 2 },
        c: { base: 4, split: 5, left: 7, right: 9, pick: 11, done: 15 },
      },
      run: divideSteps,
    },
    {
      id: "kadane",
      name: "Kadane's algorithm",
      time: "O(n)",
      space: "O(1)",
      big: "n",
      blurb: "Extend or start again",
      intuition: [
        "Walk the array once and ask, at each number: is it better to extend the current subarray, or to start a new one here?",
        "If the sum so far is negative, carrying it only makes things worse, so drop it.",
      ],
      algorithm: ["Set cur and best to the first number.", "For each next number x: cur = max(x, cur + x).", "Update best with cur."],
      complexity: ["Time O(n): one pass over the array.", "Space O(1): two variables."],
      code: {
        python: `def max_subarray(nums):
    cur = best = nums[0]
    for x in nums[1:]:
        if x > cur + x:
            cur = x
        else:
            cur += x
        if cur > best:
            best = cur
    return best`,
        java: `public int maxSubArray(int[] nums) {
    int cur = nums[0], best = nums[0];
    for (int i = 1; i < nums.length; i++) {
        int x = nums[i];
        if (x > cur + x) cur = x;
        else cur += x;
        if (cur > best) best = cur;
    }
    return best;
}`,
        c: `int max_subarray(const int *nums, int n) {
    int cur = nums[0], best = nums[0];
    for (int i = 1; i < n; i++) {
        int x = nums[i];
        if (x > cur + x) cur = x;
        else cur += x;
        if (cur > best) best = cur;
    }
    return best;
}`,
      },
      lines: {
        python: { start: 2, restart: 5, extend: 7, best: 9, done: 10 },
        java: { start: 2, restart: 5, extend: 6, best: 7, done: 9 },
        c: { start: 2, restart: 5, extend: 6, best: 7, done: 9 },
      },
      run: kadaneSteps,
    },
  ],
  video: {
    src: "/videos/maximum-subarray.mp4",
    poster: "/videos/maximum-subarray-poster.jpg",
    duration: "PT4M43S",
    seconds: 283,
    uploaded: "2026-12-14",
    transcript: ["Hello! Today we will solve Maximum Subarray. We will go from the simplest idea to the fastest one, one small step at a time.", "Here is a list of numbers. Some are positive, and some are negative. A subarray is a group of numbers that sit next to each other. We want the group with the largest total. In this list, the answer is three, minus one, four. Together they make six. Now let us see how a computer can find it.", "The first way is brute force. Choose where the group starts, choose where it ends, and add up everything in between. We begin with groups that start at the first number. Each time the total beats our best so far, we remember it. Then we move the start to the right, and try every ending again. The group three, minus one, four gives six, our new best. We finish the last few groups. The largest total is six. It works, but we add the same numbers again and again. That is O of n cubed.", "The second way fixes that waste. When the group grows by one number, we simply add that number to the old total. Start at the first number. Add two, then minus four, then three, then minus one, then four. Every total comes from the one before it. For each new start, we set the running sum back to zero and grow the group again. Starting at three, we reach six. The last starts change nothing. The answer is six. This takes O of n squared steps, which is much better.", "The third way cuts the list in two. The best group is in the left half, in the right half, or it crosses the middle. We keep cutting until only one number is left. A single number is its own best. Then we check the piece that crosses the middle, and keep the largest of the three. On this side, three is better than anything that crosses, so the left half answers three. The right half is minus one and four. Its best is four. Finally we look across the big middle. Three on the left joins three on the right, making six. That beats three and four. It takes n log n steps.", "The fourth way is the best. It is called Kadane's algorithm, and it walks through the list only once. We keep two numbers: the sum of the current group, and the best sum seen. Both start at two. Adding minus four gives minus two. Now comes three. A negative sum would only drag it down. So we drop the old group, and start fresh at three. Minus one brings the sum to two. It is still positive, so we keep it. Then four brings it to six, the best so far. We are done, in a single pass.", "Now compare them for ten thousand numbers. Brute force needs over one hundred billion steps. The running sum needs fifty million. Divide and conquer needs about one hundred thirty thousand. Kadane needs just ten thousand.", "Remember one idea. If the sum behind you is negative, leave it behind, and start again. Try it with your own numbers, in Python, Java, or C, on Algoscope. Happy learning!"],
  },
  better: {
    title: "Can we do better than O(n)?",
    body: ["No. Any number you do not read could be large enough to change the answer, so every element must be looked at once. Kadane's algorithm does that with constant memory, which makes it optimal."],
  },
  faq: [
    { q: "What if every number is negative?", a: "The answer is the largest single number. That is why cur and best start at nums[0] and not at 0." },
    { q: "Is Kadane's algorithm dynamic programming?", a: "Yes. cur is the best sum of a subarray ending at the current index, and it depends only on the previous value." },
    { q: "How do I return the subarray itself?", a: "Remember the index where you last started again, and save it with the current index whenever best improves." },
  ],
};

export default maximumSubarray;
