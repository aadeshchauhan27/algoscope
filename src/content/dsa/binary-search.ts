import type { Problem, Step, CellState } from "../types";

type In = { nums: number[]; target: number };

/* ---------------- Approach 1: linear scan ---------------- */
function linearSteps({ nums, target }: In): Step[] {
  const S: Step[] = [];
  const n = nums.length;
  S.push({
    line: "start",
    msg: `Look at the numbers one by one from the left until we meet ${target}. There are ${n} numbers to check at most.`,
    vars: { n, target },
  });
  for (let i = 0; i < n; i++) {
    const seen: Record<number, CellState> = {};
    for (let k = 0; k < i; k++) seen[k] = "seen";
    const hit = nums[i] === target;
    S.push({
      line: "check",
      msg: hit ? `nums[${i}] = ${nums[i]}. That is the target!` : `nums[${i}] = ${nums[i]}, not ${target}. Move to the next number.`,
      vars: { i, "nums[i]": nums[i], target },
      ptr: { i },
      cells: { ...seen, [i]: hit ? "found" : "compare" },
    });
    if (hit) {
      S.push({
        line: "found",
        msg: `Return index ${i}. It took ${i + 1} ${i === 0 ? "check" : "checks"}.`,
        vars: { i },
        ptr: { i },
        cells: { [i]: "found" },
        result: String(i),
      });
      return S;
    }
  }
  S.push({
    line: "none",
    msg: `We checked all ${n} numbers and none is ${target}, so return −1.`,
    cells: Object.fromEntries(nums.map((_, k) => [k, "seen" as CellState])),
    result: "-1",
    fail: true,
  });
  return S;
}

/* ---------------- Approach 2: binary search ---------------- */
function binarySteps({ nums, target }: In): Step[] {
  const S: Step[] = [];
  const n = nums.length;
  let lo = 0;
  let hi = n - 1;
  const out = (extra: Record<number, CellState> = {}) => {
    const c: Record<number, CellState> = {};
    for (let k = 0; k < n; k++) if (k < lo || k > hi) c[k] = "out";
    return { ...c, ...extra };
  };
  S.push({
    line: "init",
    msg: `The array is sorted. Put lo on the first index and hi on the last. If ${target} is here, it is somewhere between them.`,
    ptr: { lo, hi },
    vars: { lo, hi, target },
  });
  let round = 0;
  while (lo <= hi) {
    round++;
    const mid = Math.floor((lo + hi) / 2);
    S.push({
      line: "mid",
      msg: `Round ${round}: ${hi - lo + 1} ${hi === lo ? "number is" : "numbers are"} left. The middle is mid = (${lo} + ${hi}) / 2 = ${mid}${(lo + hi) % 2 ? ", rounded down" : ""}.`,
      ptr: { lo, hi, mid },
      vars: { lo, hi, mid },
      cells: out({ [mid]: "active" }),
    });
    const x = nums[mid];
    if (x === target) {
      S.push({
        line: "check",
        msg: `nums[${mid}] = ${x}. Is it ${target}? Yes!`,
        ptr: { lo, hi, mid },
        vars: { lo, hi, mid, "nums[mid]": x },
        cells: out({ [mid]: "found" }),
      });
      S.push({
        line: "found",
        msg: `Return index ${mid}. Binary search needed only ${round} ${round === 1 ? "round" : "rounds"}.`,
        ptr: { mid },
        vars: { mid },
        cells: { [mid]: "found" },
        result: String(mid),
      });
      return S;
    }
    S.push({
      line: "check",
      msg: `nums[${mid}] = ${x}. Is it ${target}? No, it is ${x < target ? "smaller" : "bigger"}.`,
      ptr: { lo, hi, mid },
      vars: { lo, hi, mid, "nums[mid]": x },
      cells: out({ [mid]: "compare" }),
    });
    if (x < target) {
      lo = mid + 1;
      S.push({
        line: "right",
        msg: `${x} < ${target}, and everything to its left is even smaller. Throw away the left half: lo = mid + 1 = ${lo}.`,
        ptr: lo <= hi ? { lo, hi } : { hi },
        vars: { lo, hi },
        cells: out(),
      });
    } else {
      hi = mid - 1;
      S.push({
        line: "left",
        msg: `${x} > ${target}, and everything to its right is even bigger. Throw away the right half: hi = mid − 1 = ${hi}.`,
        ptr: lo <= hi ? { lo, hi } : { lo },
        vars: { lo, hi },
        cells: out(),
      });
    }
  }
  S.push({
    line: "none",
    msg: `lo (${lo}) has passed hi (${hi}), so no numbers are left to search. ${target} is not in the array: return −1.`,
    vars: { lo, hi },
    cells: out(),
    result: "-1",
    fail: true,
  });
  return S;
}

export const binarySearch: Problem<In> = {
  slug: "binary-search",
  title: "Binary Search",
  seoTitle: "Binary Search: linear scan vs O(log n) binary search, step by step",
  description:
    "Learn Binary Search step by step with animations: the O(n) linear scan and the optimal O(log n) binary search with lo, hi and mid pointers, in Python, Java and C.",
  difficulty: "Easy",
  topics: ["Array", "Binary search", "Two pointers"],
  updated: "2026-12-14",
  statement: [
    "Given an array of integers nums sorted in ascending order, and an integer target, return the index of target in nums. If target is not in nums, return −1.",
    "All numbers in nums are different. Your algorithm should run in O(log n) time.",
  ],
  examples: [
    { input: "nums = [-1, 0, 3, 5, 9, 12], target = 9", output: "4", explain: "9 is at index 4." },
    { input: "nums = [-1, 0, 3, 5, 9, 12], target = 2", output: "-1", explain: "2 is not in nums, so return −1." },
  ],
  constraints: [
    "1 ≤ nums.length ≤ 10⁴",
    "−10⁴ < nums[i], target < 10⁴",
    "All the integers in nums are unique.",
    "nums is sorted in ascending order.",
  ],
  fields: [
    { key: "nums", label: "nums", kind: "numbers", hint: "1 to 12 different whole numbers, sorted from small to large" },
    { key: "target", label: "target", kind: "number" },
  ],
  presets: [
    { label: "Example 1", input: { nums: [-1, 0, 3, 5, 9, 12], target: 9 } },
    { label: "Not found", input: { nums: [-1, 0, 3, 5, 9, 12], target: 2 } },
    { label: "Ten numbers", input: { nums: [2, 5, 8, 12, 16, 23, 38, 56, 72, 91], target: 23 } },
    { label: "First number", input: { nums: [1, 3, 5, 7, 9, 11, 13], target: 1 } },
    { label: "Last number", input: { nums: [4, 8, 15, 16, 23, 42], target: 42 } },
  ],
  parse(raw) {
    const nums = (raw.nums ?? "").split(/[\s,]+/).filter(Boolean).map(Number);
    if (nums.length < 1 || nums.length > 12) return "Enter between 1 and 12 numbers.";
    if (nums.some((v) => !Number.isInteger(v) || Math.abs(v) > 999)) return "Use whole numbers between −999 and 999.";
    for (let k = 1; k < nums.length; k++)
      if (nums[k] <= nums[k - 1]) return "Binary search needs the numbers sorted from small to large, with no repeats.";
    const target = Number(raw.target);
    if (!Number.isInteger(target) || Math.abs(target) > 999) return "Target must be a whole number between −999 and 999.";
    return { nums, target };
  },
  format: (i) => ({ nums: i.nums.join(", "), target: String(i.target) }),
  view: (i) => i.nums.map((v) => ({ v })),
  check: {
    args: ["nums", "target"],
    cases: [
      { input: { nums: [-1, 0, 3, 5, 9, 12], target: 9 }, expected: 4 },
      { input: { nums: [-1, 0, 3, 5, 9, 12], target: 2 }, expected: -1 },
      { input: { nums: [2, 5, 8, 12, 16, 23, 38, 56, 72, 91], target: 23 }, expected: 5 },
      { input: { nums: [1, 3, 5, 7, 9, 11, 13], target: 1 }, expected: 0 },
      { input: { nums: [4, 8, 15, 16, 23, 42], target: 42 }, expected: 5 },
      { input: { nums: [5], target: 5 }, expected: 0 },
      { input: { nums: [5], target: -5 }, expected: -1 },
      { input: { nums: [1, 3], target: 4 }, expected: -1 },
    ],
  },
  approaches: [
    {
      id: "linear",
      name: "Linear scan",
      time: "O(n)",
      space: "O(1)",
      big: "n",
      blurb: "Check every number in order",
      intuition: [
        "The simplest idea: start at the left and compare each number with the target until you find it or run out of numbers.",
        "It always works, even on an unsorted array, but it ignores the one thing the problem gives us for free: the numbers are sorted.",
      ],
      algorithm: [
        "For each index i from 0 to n − 1, if nums[i] equals target, return i.",
        "If the loop ends without a match, return −1.",
      ],
      complexity: [
        "Time O(n): if the target is the last number, or missing, we compare against all n numbers. For 10,000 numbers that is 10,000 checks.",
        "Space O(1): only the loop counter.",
      ],
      code: {
        python: `def search(nums, target):
    for i in range(len(nums)):
        if nums[i] == target:
            return i
    return -1`,
        java: `public int search(int[] nums, int target) {
    for (int i = 0; i < nums.length; i++) {
        if (nums[i] == target) {
            return i;
        }
    }
    return -1;
}`,
        c: `int search(const int *nums, int n, int target) {
    for (int i = 0; i < n; i++) {
        if (nums[i] == target) return i;
    }
    return -1;
}`,
      },
      lines: {
        python: { start: 2, check: 3, found: 4, none: 5 },
        java: { start: 2, check: 3, found: 4, none: 7 },
        c: { start: 2, check: 3, found: 3, none: 5 },
      },
      run: linearSteps,
    },
    {
      id: "binary",
      name: "Binary search",
      time: "O(log n)",
      space: "O(1)",
      big: "logn",
      blurb: "Halve the search range every step",
      intuition: [
        "Because the array is sorted, one comparison tells us much more than \"yes\" or \"no\". If the middle number is smaller than the target, every number to its left is smaller too, so the whole left half can be thrown away at once. If it is bigger, the whole right half goes.",
        "Two pointers, lo and hi, mark the part of the array that could still hold the target. Each round looks at the middle of that part and cuts it in half.",
        "Halving is very fast: 10,000 numbers become 5,000, then 2,500, then 1,250, and after about 14 rounds only one number is left.",
      ],
      algorithm: [
        "Set lo = 0 and hi = n − 1.",
        "While lo ≤ hi: set mid to the middle index between lo and hi.",
        "If nums[mid] equals target, return mid. If it is smaller, the target can only be to the right, so set lo = mid + 1. Otherwise set hi = mid − 1.",
        "If lo passes hi, the range is empty: return −1.",
      ],
      complexity: [
        "Time O(log n): every round halves the range, so at most about log₂ n + 1 rounds run. For 10,000 numbers that is 14 rounds instead of 10,000 checks.",
        "Space O(1): only lo, hi and mid, however large the array.",
      ],
      code: {
        python: `def search(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1`,
        java: `public int search(int[] nums, int target) {
    int lo = 0, hi = nums.length - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] == target) {
            return mid;
        }
        if (nums[mid] < target) {
            lo = mid + 1;
        } else {
            hi = mid - 1;
        }
    }
    return -1;
}`,
        c: `int search(const int *nums, int n, int target) {
    int lo = 0, hi = n - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}`,
      },
      lines: {
        python: { init: 2, mid: 4, check: 5, found: 6, right: 8, left: 10, none: 11 },
        java: { init: 2, mid: 4, check: 5, found: 6, right: 9, left: 11, none: 14 },
        c: { init: 2, mid: 4, check: 5, found: 5, right: 6, left: 7, none: 9 },
      },
      run: binarySteps,
    },
  ],
  video: {
    src: "/videos/binary-search.mp4",
    poster: "/videos/binary-search-poster.jpg",
    duration: "PT3M21S",
    seconds: 201,
    uploaded: "2026-12-14",
    transcript: [
      "Hello! Today we will solve Binary Search, one of the most useful ideas in programming. We will take it slowly, one small step at a time.",
      "Here is a list of ten numbers. Look closely. They are sorted, from the smallest to the largest. Each number has a position, called its index. The first index is zero, not one. We are also given a target, twenty three. Our job is to return the index of twenty three. If it is not in the list, we return minus one. How would a computer find it?",
      "The first way is a linear scan. We check each number, from left to right. Two is not twenty three. Five, no. Eight, no. Twelve, no. Sixteen, no. Twenty three. Yes, we found it! We return index five. That took six checks. But if the target were at the very end, or not there at all, we would check every single number. For ten thousand numbers, that is ten thousand checks. We call this O of n.",
      "Now the smart way. It is called binary search. Think of guessing a number between one and one hundred. You would not start at one. You would guess fifty, and learn which half to keep. Because our list is sorted, every check can throw away half of it.",
      "We put lo on the first index, and hi on the last. If the target is here, it must be somewhere between them. The middle is index four. Its value is sixteen. Is it twenty three? No, it is smaller. And every number to its left is even smaller. So we throw away the whole left half, and move lo to index five. Five numbers are left. The middle is index seven, with fifty six. Fifty six is bigger than twenty three. So we throw away the right half, and move hi to index six. Two numbers are left. The middle is index five. The value is twenty three. We found it! Binary search needed only three checks, where the linear scan needed six.",
      "What if the target is not there? Let us look for sixty. Sixteen is too small, so lo moves to five. Fifty six is too small, so lo moves to eight. Seventy two is too big, so hi moves to seven. Now lo has passed hi. Nothing is left to search, so we return minus one.",
      "Why is this so fast? Every check cuts the list in half. Ten thousand numbers become five thousand, then two thousand five hundred, then one thousand two hundred and fifty. After about fourteen rounds, only one number is left. Let us compare, for ten thousand numbers. A linear scan needs up to ten thousand checks. Binary search needs only fourteen. We call this O of log n.",
      "In code, it is just a small loop. In Java and C, write the middle as lo, plus hi minus lo, divided by two. It gives the same index, but the sum can never overflow.",
      "To remember binary search: the list must be sorted. Look at the middle, and throw away half. Now try it yourself, with your own numbers, in Python, Java, or C, on Algoscope. Happy learning!",
    ],
  },
  better: {
    title: "Can we beat O(log n)? Why binary search is the best you can do",
    body: [
      "Not by comparing numbers. Each comparison has only a few outcomes, so it can at best split the remaining possibilities into a few groups. To single out one position among n you need about log₂ n such splits, so any comparison-based search of a sorted array takes Ω(log n) time. Binary search reaches that bound.",
      "An O(1) lookup is possible only if you build something first: put every number in a hash map from value to index. Building it costs O(n) time and O(n) memory, which only pays off when you search the same array many, many times.",
      "Interpolation search can average O(log log n) when the numbers are spread out evenly, but it falls back to O(n) on uneven data, so binary search remains the safe default.",
    ],
  },
  faq: [
    {
      q: "Why write mid = lo + (hi − lo) / 2 instead of (lo + hi) / 2?",
      a: "In Java and C, lo + hi can overflow when both are close to the largest int, which gives a negative mid. lo + (hi − lo) / 2 computes the same index without overflowing. Python integers never overflow, so (lo + hi) // 2 is fine there.",
    },
    {
      q: "Why is the loop condition lo <= hi and not lo < hi?",
      a: "lo and hi are both inclusive: the target could still be at lo when lo equals hi. With lo < hi the loop would stop before checking that last number and could wrongly return −1, for example for nums = [5] and target 5.",
    },
    {
      q: "Does binary search work on an unsorted array?",
      a: "No. Throwing away half of the array is only safe because every number on that side is known to be too small or too big. On unsorted data, use a linear scan, or sort first in O(n log n) if you will search many times.",
    },
    {
      q: "What if the array has duplicates?",
      a: "This version returns some index of the target, not necessarily the first. To find the first or last copy, keep searching after a match: on a hit, record mid and continue to the left (or right) until lo passes hi.",
    },
  ],
};

export default binarySearch;
