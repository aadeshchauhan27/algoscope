import type { Problem, Step, CellState } from "../types";

type In = { nums: number[]; target: number };

const cellsUpTo = (n: number, state: CellState) => {
  const c: Record<number, CellState> = {};
  for (let k = 0; k < n; k++) c[k] = state;
  return c;
};

/* ---------------- Approach 1: brute force ---------------- */
function bruteSteps({ nums, target }: In): Step[] {
  const S: Step[] = [];
  const n = nums.length;
  S.push({
    line: "start",
    msg: `Try every pair of positions (i, j) with i < j. ${n} numbers give ${(n * (n - 1)) / 2} pairs to check.`,
    vars: { n, target },
  });
  for (let i = 0; i < n - 1; i++) {
    S.push({
      line: "outer",
      msg: `Fix i = ${i}, value ${nums[i]}. Now pair it with each number to its right.`,
      vars: { i, "nums[i]": nums[i] },
      ptr: { i },
      cells: { ...cellsUpTo(i, "seen"), [i]: "active" },
    });
    for (let j = i + 1; j < n; j++) {
      const s = nums[i] + nums[j];
      const hit = s === target;
      S.push({
        line: "check",
        msg: hit
          ? `${nums[i]} + ${nums[j]} = ${s}. That is the target!`
          : `${nums[i]} + ${nums[j]} = ${s}, not ${target}. Move j to the next number.`,
        vars: { i, j, sum: s },
        ptr: { i, j },
        cells: { ...cellsUpTo(i, "seen"), [i]: "active", [j]: hit ? "found" : "compare" },
      });
      if (hit) {
        S.push({
          line: "found",
          msg: `Return the two indices: [${i}, ${j}].`,
          vars: { i, j, sum: s },
          ptr: { i, j },
          cells: { [i]: "found", [j]: "found" },
          result: `[${i}, ${j}]`,
        });
        return S;
      }
    }
  }
  S.push({ line: "none", msg: "Every pair was checked and none adds up to the target.", result: "No pair found", fail: true });
  return S;
}

/* ---------------- Approach 2: sort + two pointers ---------------- */
function sortSteps({ nums, target }: In): Step[] {
  const S: Step[] = [];
  const n = nums.length;
  const pairs = nums.map((v, i) => ({ v, i })).sort((a, b) => a.v - b.v || a.i - b.i);
  const arr = pairs.map((p) => ({ v: p.v, sub: `was ${p.i}` }));
  S.push({
    line: "sort",
    msg: "Sorting moves numbers around, so first remember each number's original index.",
    array: nums.map((v, i) => ({ v, sub: `was ${i}` })),
  });
  S.push({
    line: "sort",
    msg: `Now sort by value: ${pairs.map((p) => p.v).join(", ")}. Smallest is on the left, largest on the right.`,
    array: arr,
  });
  let lo = 0;
  let hi = n - 1;
  const out = () => {
    const c: Record<number, CellState> = {};
    for (let k = 0; k < n; k++) if (k < lo || k > hi) c[k] = "out";
    return c;
  };
  S.push({
    line: "init",
    msg: "Put lo on the smallest value and hi on the largest.",
    array: arr,
    ptr: { lo, hi },
    vars: { lo, hi },
  });
  while (lo < hi) {
    const a = pairs[lo].v;
    const b = pairs[hi].v;
    const s = a + b;
    S.push({
      line: "sum",
      msg: `Add the two ends: ${a} + ${b} = ${s}.`,
      array: arr,
      ptr: { lo, hi },
      vars: { lo, hi, sum: s, target },
      cells: { ...out(), [lo]: "compare", [hi]: "compare" },
    });
    if (s === target) {
      const res = `[${pairs[lo].i}, ${pairs[hi].i}]`;
      S.push({
        line: "found",
        msg: `${s} is the target. Their original indices are ${pairs[lo].i} and ${pairs[hi].i}, so return ${res}.`,
        array: arr,
        ptr: { lo, hi },
        vars: { lo, hi, sum: s },
        cells: { ...out(), [lo]: "found", [hi]: "found" },
        result: res,
      });
      return S;
    }
    if (s < target) {
      lo++;
      S.push({
        line: "less",
        msg: `${s} is less than ${target}: too small. Every pair using ${a} is smaller still, so drop it and move lo right.`,
        array: arr,
        ptr: { lo, hi },
        vars: { lo, hi },
        cells: out(),
      });
    } else {
      hi--;
      S.push({
        line: "more",
        msg: `${s} is more than ${target}: too big. Every pair using ${b} is bigger still, so drop it and move hi left.`,
        array: arr,
        ptr: { lo, hi },
        vars: { lo, hi },
        cells: out(),
      });
    }
  }
  S.push({ line: "none", msg: "lo and hi met without finding the target, so there is no pair.", array: arr, result: "No pair found", fail: true });
  return S;
}

/* ---------------- Approach 3: one-pass hash map ---------------- */
function hashSteps({ nums, target }: In): Step[] {
  const S: Step[] = [];
  const seen = new Map<number, number>();
  const snap = (): [string, string][] => [...seen].map(([k, v]) => [String(k), String(v)]);
  S.push({
    line: "init",
    msg: "Start with an empty hash map. It remembers every number we pass and the index where we saw it.",
    map: [],
  });
  for (let i = 0; i < nums.length; i++) {
    const x = nums[i];
    const need = target - x;
    const base = cellsUpTo(i, "seen");
    S.push({
      line: "need",
      msg: `Look at nums[${i}] = ${x}. To reach ${target} it needs a partner of ${target} − ${x} = ${need}.`,
      vars: { i, x, need },
      ptr: { i },
      cells: { ...base, [i]: "active" },
      map: snap(),
    });
    const j = seen.get(need);
    if (j !== undefined) {
      S.push({
        line: "check",
        msg: `Is ${need} in the map? Yes! It was seen at index ${j}.`,
        vars: { i, x, need },
        ptr: { i },
        cells: { ...base, [j]: "found", [i]: "active" },
        map: snap(),
        mapHit: String(need),
      });
      S.push({
        line: "found",
        msg: `Return [${j}, ${i}]. One pass over the array was enough.`,
        vars: { i, x, need },
        ptr: { i },
        cells: { [j]: "found", [i]: "found" },
        map: snap(),
        mapHit: String(need),
        result: `[${j}, ${i}]`,
      });
      return S;
    }
    S.push({
      line: "check",
      msg: `Is ${need} in the map? No, we have not seen it yet.`,
      vars: { i, x, need },
      ptr: { i },
      cells: { ...base, [i]: "active" },
      map: snap(),
    });
    seen.set(x, i);
    S.push({
      line: "store",
      msg: `Save ${x} → ${i} in the map, so a later number that needs ${x} can find it instantly.`,
      vars: { i, x },
      ptr: { i },
      cells: { ...base, [i]: "seen" },
      map: snap(),
      mapNew: String(x),
    });
  }
  S.push({ line: "none", msg: "We reached the end without a match, so there is no pair.", map: snap(), result: "No pair found", fail: true });
  return S;
}

export const twoSum: Problem<In> = {
  slug: "two-sum",
  title: "Two Sum",
  seoTitle: "Two Sum: brute force, two pointers and hash map solutions",
  description:
    "Learn Two Sum step by step with animations: the O(n²) brute force, the O(n log n) sort and two pointers approach, and the optimal O(n) hash map solution, in Python, Java and C.",
  difficulty: "Easy",
  topics: ["Array", "Hash map", "Two pointers", "Sorting"],
  updated: "2026-12-14",
  statement: [
    "Given an array of integers nums and an integer target, return the indices of the two numbers that add up to target.",
    "Each input has exactly one solution, and you may not use the same element twice. You can return the answer in any order.",
  ],
  examples: [
    { input: "nums = [2, 7, 11, 15], target = 9", output: "[0, 1]", explain: "nums[0] + nums[1] = 2 + 7 = 9." },
    { input: "nums = [3, 2, 4], target = 6", output: "[1, 2]", explain: "2 + 4 = 6. Using 3 twice is not allowed." },
    { input: "nums = [3, 3], target = 6", output: "[0, 1]" },
  ],
  constraints: [
    "2 ≤ nums.length ≤ 10⁴",
    "−10⁹ ≤ nums[i] ≤ 10⁹",
    "−10⁹ ≤ target ≤ 10⁹",
    "Exactly one valid answer exists.",
  ],
  fields: [
    { key: "nums", label: "nums", kind: "numbers", hint: "2 to 10 whole numbers, separated by commas" },
    { key: "target", label: "target", kind: "number" },
  ],
  presets: [
    { label: "Example 1", input: { nums: [2, 7, 11, 15], target: 9 } },
    { label: "Example 2", input: { nums: [3, 2, 4], target: 6 } },
    { label: "Duplicates", input: { nums: [3, 3], target: 6 } },
    { label: "Negatives", input: { nums: [-3, 4, 3, 90], target: 0 } },
    { label: "Worst case", input: { nums: [1, 2, 3, 4, 5, 6, 7, 8], target: 15 } },
  ],
  parse(raw) {
    const parts = (raw.nums ?? "").split(/[\s,]+/).filter(Boolean);
    const nums = parts.map(Number);
    if (nums.length < 2 || nums.length > 10) return "Enter between 2 and 10 numbers.";
    if (nums.some((v) => !Number.isInteger(v) || Math.abs(v) > 999))
      return "Use whole numbers between −999 and 999.";
    const target = Number(raw.target);
    if (!Number.isInteger(target) || Math.abs(target) > 1999) return "Target must be a whole number between −1999 and 1999.";
    return { nums, target };
  },
  format: (i) => ({ nums: i.nums.join(", "), target: String(i.target) }),
  view: (i) => i.nums.map((v) => ({ v })),
  check: {
    args: ["nums", "target"],
    unordered: true,
    cases: [
      { input: { nums: [2, 7, 11, 15], target: 9 }, expected: [0, 1] },
      { input: { nums: [3, 2, 4], target: 6 }, expected: [1, 2] },
      { input: { nums: [3, 3], target: 6 }, expected: [0, 1] },
      { input: { nums: [-3, 4, 3, 90], target: 0 }, expected: [0, 2] },
      { input: { nums: [1, 2, 3, 4, 5, 6, 7, 8], target: 15 }, expected: [6, 7] },
    ],
  },
  approaches: [
    {
      id: "brute",
      name: "Brute force",
      time: "O(n²)",
      space: "O(1)",
      big: "n2",
      blurb: "Check every pair",
      intuition: [
        "The most direct idea: try every possible pair of numbers and see whether it adds up to the target.",
        "Pick a first number with index i, then try every number after it with index j. Starting j at i + 1 means we never use the same element twice and never check a pair twice.",
      ],
      algorithm: [
        "For each index i from 0 to n − 1:",
        "For each index j from i + 1 to n − 1, if nums[i] + nums[j] equals target, return [i, j].",
        "If no pair matches, return an empty result.",
      ],
      complexity: [
        "Time O(n²): the first number has n − 1 partners, the next has n − 2, and so on. That adds up to n(n − 1)/2 checks. For 10,000 numbers that is about 50 million.",
        "Space O(1): only the two loop counters, however large the array.",
      ],
      code: {
        python: `def two_sum(nums, target):
    n = len(nums)
    for i in range(n):
        for j in range(i + 1, n):
            if nums[i] + nums[j] == target:
                return [i, j]
    return []`,
        java: `public int[] twoSum(int[] nums, int target) {
    int n = nums.length;
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            if (nums[i] + nums[j] == target) {
                return new int[] { i, j };
            }
        }
    }
    return new int[0];
}`,
        c: `// Returns 1 and writes the indices to out[0], out[1] if a pair exists.
int two_sum(const int *nums, int n, int target, int out[2]) {
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            if (nums[i] + nums[j] == target) {
                out[0] = i;
                out[1] = j;
                return 1;
            }
        }
    }
    return 0;
}`,
      },
      lines: {
        python: { start: 2, outer: 3, check: 5, found: 6, none: 7 },
        java: { start: 2, outer: 3, check: 5, found: 6, none: 10 },
        c: { start: 2, outer: 3, check: 5, found: 6, none: 12 },
      },
      run: bruteSteps,
    },
    {
      id: "sort",
      name: "Sort + two pointers",
      time: "O(n log n)",
      space: "O(n)",
      big: "nlogn",
      blurb: "Sort, then squeeze from both ends",
      intuition: [
        "If the numbers were sorted, we could start with the smallest and largest and adjust. When the sum is too small, the only way to grow it is to replace the small number with the next bigger one. When it is too big, replace the large number with the next smaller one.",
        "Each move rules out one number for good, so after at most n − 1 moves we either find the pair or know there is none.",
        "The catch: the answer needs the original indices, and sorting moves numbers. So we sort (value, index) pairs and read the index from the pair.",
      ],
      algorithm: [
        "Build pairs of (value, original index) and sort them by value.",
        "Set lo = 0 and hi = n − 1.",
        "While lo < hi: add the two values. If the sum equals target, return both original indices. If it is smaller, move lo right. If it is larger, move hi left.",
      ],
      complexity: [
        "Time O(n log n): sorting costs O(n log n) and the two-pointer scan is only O(n), so sorting dominates.",
        "Space O(n): the list of (value, index) pairs. If the input is already sorted (the Two Sum II variant), you can skip that list and get O(n) time with O(1) space.",
      ],
      code: {
        python: `def two_sum(nums, target):
    pairs = sorted((v, i) for i, v in enumerate(nums))
    lo, hi = 0, len(pairs) - 1
    while lo < hi:
        s = pairs[lo][0] + pairs[hi][0]
        if s == target:
            return [pairs[lo][1], pairs[hi][1]]
        if s < target:
            lo += 1
        else:
            hi -= 1
    return []`,
        java: `public int[] twoSum(int[] nums, int target) {
    int n = nums.length;
    Integer[] idx = new Integer[n];
    for (int k = 0; k < n; k++) idx[k] = k;
    Arrays.sort(idx, (a, b) -> Integer.compare(nums[a], nums[b]));
    int lo = 0, hi = n - 1;
    while (lo < hi) {
        int s = nums[idx[lo]] + nums[idx[hi]];
        if (s == target) {
            return new int[] { idx[lo], idx[hi] };
        }
        if (s < target) {
            lo++;
        } else {
            hi--;
        }
    }
    return new int[0];
}`,
        c: `#include <stdlib.h>

typedef struct { int val, idx; } Pair;

static int cmp(const void *a, const void *b) {
    const Pair *x = a, *y = b;
    return (x->val > y->val) - (x->val < y->val);
}

int two_sum(const int *nums, int n, int target, int out[2]) {
    Pair *p = malloc(n * sizeof(Pair));
    for (int k = 0; k < n; k++) p[k] = (Pair){ nums[k], k };
    qsort(p, n, sizeof(Pair), cmp);
    int lo = 0, hi = n - 1, found = 0;
    while (lo < hi) {
        int s = p[lo].val + p[hi].val;
        if (s == target) {
            out[0] = p[lo].idx;
            out[1] = p[hi].idx;
            found = 1;
            break;
        }
        if (s < target) lo++;
        else hi--;
    }
    free(p);
    return found;
}`,
      },
      lines: {
        python: { sort: 2, init: 3, sum: 5, found: 7, less: 9, more: 11, none: 12 },
        java: { sort: 5, init: 6, sum: 8, found: 10, less: 13, more: 15, none: 18 },
        c: { sort: 13, init: 14, sum: 16, found: 18, less: 23, more: 24, none: 27 },
      },
      run: sortSteps,
    },
    {
      id: "hash",
      name: "Hash map",
      time: "O(n)",
      space: "O(n)",
      big: "n",
      blurb: "Remember what you have seen",
      mapLabel: "seen (value → index)",
      intuition: [
        "For each number x we already know exactly which partner it needs: target − x. The brute force wastes time searching for that partner with a second loop.",
        "A hash map answers \"have I seen this value, and where?\" in O(1) on average. So walk the array once, and for every number first look up its partner, then store the number itself.",
        "Looking up before storing matters: it stops a number from pairing with itself, as in nums = [3, 2, 4] with target 6.",
      ],
      algorithm: [
        "Create an empty map from value to index.",
        "For each index i with value x: compute need = target − x.",
        "If need is in the map, return [map[need], i]. Otherwise store x → i and continue.",
      ],
      complexity: [
        "Time O(n): one pass over the array, and each lookup and insert takes O(1) on average.",
        "Space O(n): in the worst case the map holds every number before the answer is found. This is the classic trade: extra memory buys a much faster search.",
      ],
      code: {
        python: `def two_sum(nums, target):
    seen = {}  # value -> index
    for i, x in enumerate(nums):
        need = target - x
        if need in seen:
            return [seen[need], i]
        seen[x] = i
    return []`,
        java: `public int[] twoSum(int[] nums, int target) {
    Map<Integer, Integer> seen = new HashMap<>(); // value -> index
    for (int i = 0; i < nums.length; i++) {
        int need = target - nums[i];
        if (seen.containsKey(need)) {
            return new int[] { seen.get(need), i };
        }
        seen.put(nums[i], i);
    }
    return new int[0];
}`,
        c: `#include <stdlib.h>

// Open-addressing hash table: value -> index
typedef struct { int key, val, used; } Slot;

static unsigned slot_of(int key, unsigned cap) {
    return ((unsigned)key * 2654435761u) & (cap - 1);
}

int two_sum(const int *nums, int n, int target, int out[2]) {
    unsigned cap = 1;
    while (cap < 2u * n) cap <<= 1;
    Slot *seen = calloc(cap, sizeof(Slot));
    int found = 0;
    for (int i = 0; i < n; i++) {
        int need = target - nums[i];
        unsigned h = slot_of(need, cap);
        while (seen[h].used && seen[h].key != need) h = (h + 1) & (cap - 1);
        if (seen[h].used) {
            out[0] = seen[h].val;
            out[1] = i;
            found = 1;
            break;
        }
        h = slot_of(nums[i], cap);
        while (seen[h].used && seen[h].key != nums[i]) h = (h + 1) & (cap - 1);
        if (!seen[h].used) seen[h] = (Slot){ nums[i], i, 1 };
    }
    free(seen);
    return found;
}`,
      },
      lines: {
        python: { init: 2, need: 4, check: 5, found: 6, store: 7, none: 8 },
        java: { init: 2, need: 4, check: 5, found: 6, store: 8, none: 10 },
        c: { init: 13, need: 16, check: 19, found: 20, store: 27, none: 30 },
      },
      run: hashSteps,
    },
  ],
  video: {
    src: "/videos/two-sum.mp4",
    poster: "/videos/two-sum-poster.jpg",
    duration: "PT4M19S",
    seconds: 259,
    uploaded: "2026-12-14",
    transcript: [
      "Hello! Today we will solve Two Sum, one of the most common interview problems. We will take it slowly, one small step at a time.",
      "Here is a list of five numbers. Each number has a position, called its index. The first index is zero, not one. We are also given a target, which is ten. Our job is to find two different numbers that add up to ten, and return their positions. Here, six and four work. But how would a computer find them?",
      "The first way is called brute force. It simply means: try every possible pair, until one works. We use two markers, i and j. The marker i holds the first number. We start at index zero, with the value three. The marker j tries every number to the right. Three plus eight is eleven. Three plus one is four. Three plus six is nine. Three plus four is seven. None of these is ten. So we move i to eight, and try again. Eight with one, with six, and with four. Still no match. Next, i moves to one. One plus six is seven. One plus four is five. Keep going. Now i is at six. Six plus four is exactly ten! We found it, and we return the positions, three and four. For five numbers, that was only ten pairs. But with ten thousand numbers, there are about fifty million pairs. We call this O of n squared.",
      "The second way is smarter. First we sort the numbers from smallest to largest. Then we look from both ends. Sorting moves numbers around, so we first write down where each one came from. Now lo points at the smallest number, and hi at the largest. One plus eight is nine. That is too small. To get a bigger sum, we move lo to the right. Three plus eight is eleven. That is too big. To get a smaller sum, we move hi to the left. Three plus six is nine, too small again. Move lo. Four plus six is ten. We found it! We look up their original positions, four and three. Sorting takes about n log n steps, and the search after it takes only n. That is much faster than trying every pair. But we can do even better.",
      "The third way is the best one. It uses a hash map. Think of it as a notebook that can find any entry almost instantly. Here is the key idea. Every number already knows its partner. If the target is ten, and you hold a six, the only partner is four. We start with an empty notebook. We look at three. Its partner is seven. Seven is not in the notebook, so we write down three, with its index. Next is eight. Its partner is two. Two is not there. So we store eight, and move on. One needs nine. Not found, so we store one. Six needs four. We have not seen four yet, so we store six. Now we reach four. Its partner is six. And six is already in our notebook, at index three! So the answer is three and four.",
      "Let us compare the three ways, for ten thousand numbers. Brute force needs about fifty million steps. Sorting needs about one hundred and thirty thousand. The hash map needs only ten thousand. The hash map is the fastest, because it looks at each number only once. The price is a little extra memory, to hold the notebook.",
      "To remember Two Sum: try every pair, then sort and squeeze, then remember and look up. In an interview, explain them in that order. Now try it yourself, with your own numbers, in Python, Java, or C, on Algoscope. Happy learning!"
],
  },
  better: {
    title: "Can we beat O(n)? Why there is no O(log n) or O(1) solution",
    body: [
      "No. In the worst case every number has to be looked at at least once: the one number you skip could be half of the only valid pair. Reading n numbers already takes n steps, so any correct algorithm on an unsorted array is at least O(n) time. The hash map solution is optimal.",
      "O(log n) tricks such as binary search need sorted input. Even then, Two Sum still needs O(n) in the worst case because the pair can be anywhere; binary searching a partner for each number gives O(n log n), and two pointers on sorted input gives O(n) time with O(1) space.",
      "So the real choice is a trade-off: the hash map is fastest, and two pointers on already-sorted data saves memory.",
    ],
  },
  faq: [
    {
      q: "Why check the map before storing the current number?",
      a: "If you stored first, a number could find itself. With nums = [3, 2, 4] and target 6, storing 3 and then looking up 6 − 3 = 3 would wrongly return [0, 0].",
    },
    {
      q: "What about duplicates like [3, 3] with target 6?",
      a: "At index 0 the map is empty, so 3 → 0 is stored. At index 1 we look up 3, find index 0 and return [0, 1]. Duplicates work because the lookup happens before the store.",
    },
    {
      q: "Which approach should I give in an interview?",
      a: "Say the brute force first to show you understand the problem, then explain why it is slow and move to the hash map. Mention the two-pointer method if the interviewer asks to save memory or says the array is sorted.",
    },
    {
      q: "Is the hash map really O(1) per lookup?",
      a: "On average, yes. With many hash collisions a lookup can degrade, but standard library maps and a good hash keep the expected cost constant, so the whole solution is O(n) expected time.",
    },
  ],
};

export default twoSum;
