import type { Problem } from "./types";
import { twoSum } from "./dsa/two-sum";
import { binarySearch } from "./dsa/binary-search";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const DSA: Problem<any>[] = [twoSum, binarySearch];

export const getDsa = (slug: string) => DSA.find((p) => p.slug === slug);

/** Problems planned for phase 1 that are not written yet (not linked, no page). */
export const DSA_PLANNED = [
  { title: "Maximum Subarray", ladder: "O(n³) → O(n²) → O(n log n) → O(n)" },
  { title: "Climbing Stairs", ladder: "O(2ⁿ) → O(n) → O(log n)" },
  { title: "Range Sum Query", ladder: "O(n) per query → O(1) per query" },
];

export const SYSTEM_DESIGN_PLANNED = [
  { title: "URL shortener", about: "IDs, redirects, caching hot links, read-heavy scaling" },
  { title: "Rate limiter", about: "Token bucket, sliding window, limits shared across servers" },
  { title: "Chat system", about: "WebSockets, message delivery, online presence" },
  { title: "News feed", about: "Fan-out on write vs read, ranking, caching timelines" },
  { title: "Notification system", about: "Queues, retries, push, email and SMS providers" },
];
