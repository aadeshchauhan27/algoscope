import type { Problem, Step, CellState, Item } from "../types";

type In = { n: number };
type Row = NonNullable<Step["rows"]>[number];

/* ---------------- Approach 1: plain recursion ---------------- */
function recursionSteps({ n }: In): Step[] {
  const S: Step[] = [];
  const stack: number[] = [];
  const times = Array.from({ length: n + 1 }, () => 0);
  let calls = 0;
  const view = (): Item[] => stack.map((k, d) => ({ v: k, sub: d === 0 ? "first call" : `depth ${d}` }));
  const counts = (k: number, state: CellState): Row[] => [
    {
      label: "times ways(k) was solved",
      values: times.slice(1).map((c, j) => ({ v: c, sub: `k = ${j + 1}` })),
      cells: { [k - 1]: state },
    },
  ];
  const top = () => stack.length - 1;
  function rec(k: number): number {
    stack.push(k);
    calls++;
    times[k]++;
    S.push({
      line: "call",
      msg:
        stack.length === 1
          ? `Call ways(${k}): the number of ways to climb ${k} stairs.`
          : `Call ways(${k}).${times[k] > 1 ? ` This is time number ${times[k]} we solve ways(${k}) from scratch.` : ""}`,
      array: view(),
      cells: { [top()]: "active" },
      rows: counts(k, times[k] > 1 ? "compare" : "active"),
      vars: { calls },
    });
    if (k <= 2) {
      S.push({
        line: "base",
        msg: k === 1 ? "ways(1) = 1: a single 1-step." : "ways(2) = 2: two 1-steps, or one 2-step.",
        array: view(),
        cells: { [top()]: "found" },
        rows: counts(k, "found"),
        vars: { calls, return: k },
      });
      stack.pop();
      return k;
    }
    const a = rec(k - 1);
    const b = rec(k - 2);
    const r = a + b;
    S.push({
      line: "add",
      msg: `Both answers are back: ways(${k}) = ways(${k - 1}) + ways(${k - 2}) = ${a} + ${b} = ${r}.`,
      array: view(),
      cells: { [top()]: "found" },
      rows: counts(k, "found"),
      vars: { calls, return: r },
    });
    stack.pop();
    return r;
  }
  const ans = rec(n);
  S.push({
    line: "done",
    msg: `ways(${n}) = ${ans}. It took ${calls} calls, because the same small problems were solved again and again.`,
    array: [{ v: ans, sub: `ways(${n})` }],
    cells: { 0: "found" },
    rows: [{ label: "times ways(k) was solved", values: times.slice(1).map((c, j) => ({ v: c, sub: `k = ${j + 1}` })) }],
    vars: { calls },
    result: String(ans),
  });
  return S;
}

/* ---------------- Approach 2: table from the bottom up ---------------- */
function tableSteps({ n }: In): Step[] {
  const S: Step[] = [];
  const ways: (number | string)[] = Array.from({ length: n + 1 }, () => "");
  const view = (): Item[] => ways.map((v, k) => ({ v: k === 0 ? "–" : v, sub: `step ${k}` }));
  S.push({
    line: "check",
    msg: `Is n = ${n} small enough to answer at once? ${n <= 2 ? "Yes." : "No, so build the answers from the bottom up."}`,
    array: view(),
    cells: { 0: "out" },
    vars: { n },
  });
  if (n <= 2) {
    S.push({ line: "base", msg: `With ${n} ${n === 1 ? "stair there is 1 way" : "stairs there are 2 ways"}.`, array: [{ v: n, sub: `ways(${n})` }], cells: { 0: "found" }, result: String(n) });
    return S;
  }
  S.push({ line: "table", msg: `Make a table with one box per stair, from 0 to ${n}. Box k will hold the number of ways to reach stair k.`, array: view(), cells: { 0: "out" }, vars: { n } });
  ways[1] = 1;
  ways[2] = 2;
  S.push({
    line: "seed",
    msg: "Fill the two easy boxes: stair 1 has 1 way, stair 2 has 2 ways (1 + 1, or 2).",
    array: view(),
    cells: { 0: "out", 1: "found", 2: "found" },
    vars: { "ways[1]": 1, "ways[2]": 2 },
  });
  for (let i = 3; i <= n; i++) {
    const a = ways[i - 1] as number;
    const b = ways[i - 2] as number;
    ways[i] = a + b;
    const seen: Record<number, CellState> = { 0: "out" };
    for (let k = 1; k < i - 2; k++) seen[k] = "seen";
    S.push({
      line: "fill",
      msg: `The last move onto stair ${i} came from stair ${i - 1} or stair ${i - 2}. So ways[${i}] = ${a} + ${b} = ${a + b}.`,
      array: view(),
      ptr: { i },
      cells: { ...seen, [i - 1]: "compare", [i - 2]: "compare", [i]: "found" },
      vars: { i, [`ways[${i - 1}]`]: a, [`ways[${i - 2}]`]: b, [`ways[${i}]`]: a + b },
    });
  }
  S.push({
    line: "done",
    msg: `The last box is the answer: there are ${ways[n]} ways to climb ${n} stairs.`,
    array: view(),
    ptr: { i: n },
    cells: { 0: "out", [n]: "found" },
    vars: { [`ways[${n}]`]: ways[n] },
    result: String(ways[n]),
  });
  return S;
}

/* ---------------- Approach 3: keep only the last two ---------------- */
function twoSteps({ n }: In): Step[] {
  const S: Step[] = [];
  const vals: (number | string)[] = Array.from({ length: n + 1 }, () => "");
  const view = (): Item[] => vals.map((v, k) => ({ v: k === 0 ? "–" : v, sub: `step ${k}` }));
  const faded = (keepFrom: number) => {
    const c: Record<number, CellState> = { 0: "out" };
    for (let k = 1; k < keepFrom; k++) c[k] = "out";
    return c;
  };
  S.push({ line: "check", msg: `Is n = ${n} small enough to answer at once? ${n <= 2 ? "Yes." : "No, so walk up the stairs."}`, array: view(), cells: { 0: "out" }, vars: { n } });
  if (n <= 2) {
    S.push({ line: "base", msg: `With ${n} ${n === 1 ? "stair there is 1 way" : "stairs there are 2 ways"}.`, array: [{ v: n, sub: `ways(${n})` }], cells: { 0: "found" }, result: String(n) });
    return S;
  }
  let a = 1;
  let b = 2;
  vals[1] = 1;
  vals[2] = 2;
  S.push({
    line: "seed",
    msg: "Each new answer only needs the two answers just below it. So keep just two numbers: a = ways to stair 1, b = ways to stair 2.",
    array: view(),
    ptr: { a: 1, b: 2 },
    cells: { 0: "out", 1: "active", 2: "active" },
    vars: { a, b },
  });
  for (let i = 3; i <= n; i++) {
    const c = a + b;
    vals[i] = c;
    S.push({
      line: "shift",
      msg: `Stair ${i}: a + b = ${a} + ${b} = ${c}. Slide up: a becomes ${b}, b becomes ${c}. Stair ${i - 2} is no longer needed.`,
      array: view(),
      ptr: { a: i - 1, b: i },
      cells: { ...faded(i - 1), [i - 1]: "active", [i]: "found" },
      vars: { i, a: b, b: c },
    });
    a = b;
    b = c;
  }
  S.push({
    line: "done",
    msg: `b holds the answer for stair ${n}: ${b} ways. Only two numbers were ever kept.`,
    array: view(),
    ptr: { b: n },
    cells: { ...faded(n), [n]: "found" },
    vars: { b },
    result: String(b),
  });
  return S;
}

export const climbingStairs: Problem<In> = {
  slug: "climbing-stairs",
  title: "Climbing Stairs",
  seoTitle: "Climbing Stairs: from O(2ⁿ) recursion to O(n) dynamic programming, step by step",
  description:
    "Learn Climbing Stairs (LeetCode 70) step by step with animations: plain recursion in O(2ⁿ), a bottom-up table in O(n), and the O(1)-space version, in Python, Java and C.",
  difficulty: "Easy",
  topics: ["Dynamic programming", "Recursion", "Math"],
  updated: "2026-12-14",
  statement: [
    "You are climbing a staircase. It takes n steps to reach the top.",
    "Each time you can climb either 1 or 2 steps. In how many distinct ways can you climb to the top?",
  ],
  examples: [
    { input: "n = 2", output: "2", explain: "1 + 1, or 2." },
    { input: "n = 3", output: "3", explain: "1 + 1 + 1, 1 + 2, or 2 + 1." },
    { input: "n = 5", output: "8" },
  ],
  constraints: ["1 ≤ n ≤ 45"],
  fields: [{ key: "n", label: "n", kind: "number", hint: "A whole number from 1 to 8" }],
  presets: [
    { label: "n = 5", input: { n: 5 } },
    { label: "n = 3", input: { n: 3 } },
    { label: "n = 6", input: { n: 6 } },
    { label: "n = 8", input: { n: 8 } },
  ],
  parse(raw) {
    const n = Number(raw.n);
    if (!Number.isInteger(n) || n < 1 || n > 8) return "Enter a whole number from 1 to 8. (The recursion tab grows very fast.)";
    return { n };
  },
  format: (i) => ({ n: String(i.n) }),
  view: (i) => Array.from({ length: i.n + 1 }, (_, k) => ({ v: k === 0 ? "–" : "", sub: `step ${k}` })),
  check: {
    args: ["n"],
    cases: [
      { input: { n: 1 }, expected: 1 },
      { input: { n: 2 }, expected: 2 },
      { input: { n: 3 }, expected: 3 },
      { input: { n: 4 }, expected: 5 },
      { input: { n: 5 }, expected: 8 },
      { input: { n: 6 }, expected: 13 },
      { input: { n: 10 }, expected: 89 },
      { input: { n: 20 }, expected: 10946 },
    ],
  },
  approaches: [
    {
      id: "recursion",
      name: "Plain recursion",
      time: "O(2ⁿ)",
      space: "O(n)",
      big: "2n",
      blurb: "Split on the last move",
      intuition: [
        "Think about the very last move onto stair n. It was either a 1-step from stair n − 1, or a 2-step from stair n − 2. Those two groups of climbs never overlap, and together they cover every climb.",
        "So ways(n) = ways(n − 1) + ways(n − 2), with ways(1) = 1 and ways(2) = 2. That rule turns straight into a recursive function.",
        "The catch: the function solves the same small problems again and again. The row under the call stack counts how many times each ways(k) is solved.",
      ],
      algorithm: [
        "If n ≤ 2, return n.",
        "Otherwise return ways(n − 1) + ways(n − 2), computing each one with a new call.",
      ],
      complexity: [
        "Time O(2ⁿ): every call makes two more, so the number of calls grows exponentially (about 1.6ⁿ, which O(2ⁿ) bounds). n = 45 needs over 2 billion calls.",
        "Space O(n): the call stack is at most n calls deep.",
      ],
      code: {
        python: `def climb_stairs(n):
    if n <= 2:
        return n
    return climb_stairs(n - 1) + climb_stairs(n - 2)`,
        java: `public int climbStairs(int n) {
    if (n <= 2) {
        return n;
    }
    return climbStairs(n - 1) + climbStairs(n - 2);
}`,
        c: `int climb_stairs(int n) {
    if (n <= 2) return n;
    return climb_stairs(n - 1) + climb_stairs(n - 2);
}`,
      },
      lines: {
        python: { call: 1, base: 3, add: 4, done: 4 },
        java: { call: 1, base: 3, add: 5, done: 5 },
        c: { call: 1, base: 2, add: 3, done: 3 },
      },
      run: recursionSteps,
    },
    {
      id: "table",
      name: "Bottom-up table",
      time: "O(n)",
      space: "O(n)",
      big: "n",
      blurb: "Solve each stair once, from the bottom",
      intuition: [
        "The recursion is right, it just repeats itself. If we solve the stairs in order, 1, 2, 3 and up, then when we reach stair i the two answers it needs are already written down.",
        "This is dynamic programming: a table where each box is built from boxes we already filled.",
      ],
      algorithm: [
        "If n ≤ 2, return n.",
        "Make a table ways of size n + 1. Set ways[1] = 1 and ways[2] = 2.",
        "For i from 3 to n: ways[i] = ways[i − 1] + ways[i − 2].",
        "Return ways[n].",
      ],
      complexity: [
        "Time O(n): one addition per stair. n = 45 needs 43 additions instead of billions of calls.",
        "Space O(n): the table has one box per stair.",
      ],
      code: {
        python: `def climb_stairs(n):
    if n <= 2:
        return n
    ways = [0] * (n + 1)
    ways[1], ways[2] = 1, 2
    for i in range(3, n + 1):
        ways[i] = ways[i - 1] + ways[i - 2]
    return ways[n]`,
        java: `public int climbStairs(int n) {
    if (n <= 2) {
        return n;
    }
    int[] ways = new int[n + 1];
    ways[1] = 1;
    ways[2] = 2;
    for (int i = 3; i <= n; i++) {
        ways[i] = ways[i - 1] + ways[i - 2];
    }
    return ways[n];
}`,
        c: `int climb_stairs(int n) {
    if (n <= 2) return n;
    int *ways = malloc((n + 1) * sizeof(int));
    ways[1] = 1;
    ways[2] = 2;
    for (int i = 3; i <= n; i++)
        ways[i] = ways[i - 1] + ways[i - 2];
    int ans = ways[n];
    free(ways);
    return ans;
}`,
      },
      lines: {
        python: { check: 2, base: 3, table: 4, seed: 5, fill: 7, done: 8 },
        java: { check: 2, base: 3, table: 5, seed: 6, fill: 9, done: 11 },
        c: { check: 2, base: 2, table: 3, seed: 4, fill: 7, done: 8 },
      },
      run: tableSteps,
    },
    {
      id: "two",
      name: "Two variables",
      time: "O(n)",
      space: "O(1)",
      big: "n",
      blurb: "Keep only the last two answers",
      intuition: [
        "Look at the table version again: each box only ever reads the two boxes just below it. Everything older is never read again.",
        "So instead of a whole table, keep two numbers, a and b, the answers for the last two stairs, and slide them up one stair at a time. These are the Fibonacci numbers.",
      ],
      algorithm: [
        "If n ≤ 2, return n.",
        "Set a = 1 and b = 2.",
        "Repeat n − 2 times: set a, b = b, a + b.",
        "Return b.",
      ],
      complexity: [
        "Time O(n): one addition per stair, the same as the table.",
        "Space O(1): only a and b, however tall the staircase.",
      ],
      code: {
        python: `def climb_stairs(n):
    if n <= 2:
        return n
    a, b = 1, 2
    for _ in range(3, n + 1):
        a, b = b, a + b
    return b`,
        java: `public int climbStairs(int n) {
    if (n <= 2) {
        return n;
    }
    int a = 1, b = 2;
    for (int i = 3; i <= n; i++) {
        int c = a + b;
        a = b;
        b = c;
    }
    return b;
}`,
        c: `int climb_stairs(int n) {
    if (n <= 2) return n;
    int a = 1, b = 2;
    for (int i = 3; i <= n; i++) {
        int c = a + b;
        a = b;
        b = c;
    }
    return b;
}`,
      },
      lines: {
        python: { check: 2, base: 3, seed: 4, shift: 6, done: 7 },
        java: { check: 2, base: 3, seed: 5, shift: 7, done: 11 },
        c: { check: 2, base: 2, seed: 3, shift: 5, done: 9 },
      },
      run: twoSteps,
    },
  ],
  better: {
    title: "Can we beat O(n)? Yes, with matrix powers",
    body: [
      "The answers are Fibonacci numbers: ways(n) = F(n + 1). The step (a, b) → (b, a + b) is a multiplication by the 2 × 2 matrix [[0, 1], [1, 1]], so ways(n) can be read from that matrix raised to a power.",
      "Raising a matrix to the power n by repeated squaring takes O(log n) multiplications. For n ≤ 45 this is not worth the extra code, but for huge n (with answers taken modulo a number) it is the standard trick.",
      "There is also a closed formula with the golden ratio (Binet's formula), but it uses floating point and loses precision for large n, so interviewers usually expect the O(n) loop.",
    ],
  },
  faq: [
    {
      q: "Why is the answer a Fibonacci number?",
      a: "Because ways(n) = ways(n − 1) + ways(n − 2), the same rule as Fibonacci. With ways(1) = 1 and ways(2) = 2, the answers are 1, 2, 3, 5, 8, 13, which is the Fibonacci sequence shifted by one.",
    },
    {
      q: "Is memoization the same as the bottom-up table?",
      a: "Both solve each ways(k) only once, so both are O(n). Memoization keeps the recursion and stores each answer the first time it is computed; the table fills the answers in order with a loop and avoids deep recursion.",
    },
    {
      q: "Why does the recursion get so slow?",
      a: "Each call makes two more calls, and the calls repeat the same work: for n = 6, ways(2) is solved 5 times and ways(1) 3 times. The number of calls grows like the Fibonacci numbers themselves, so n = 45 needs more than 2 billion calls.",
    },
    {
      q: "What if you could climb 1, 2 or 3 steps at a time?",
      a: "Split on the last move again: ways(n) = ways(n − 1) + ways(n − 2) + ways(n − 3). Keep three numbers instead of two.",
    },
  ],
};

export default climbingStairs;
