import type { Problem } from "./types";
import { twoSum } from "./dsa/two-sum";
import { binarySearch } from "./dsa/binary-search";
import { maximumSubarray } from "./dsa/maximum-subarray";
import { climbingStairs } from "./dsa/climbing-stairs";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const DSA: Problem<any>[] = [twoSum, binarySearch, maximumSubarray, climbingStairs];

export const getDsa = (slug: string) => DSA.find((p) => p.slug === slug);

/** Problems planned for phase 1 that are not written yet (not linked, no page). */
export const DSA_PLANNED = [
  { title: "Range Sum Query", ladder: "O(n) per query → O(1) per query" },
];

export const SYSTEM_DESIGN_PLANNED = [
  { title: "URL shortener", about: "IDs, redirects, caching hot links, read-heavy scaling" },
  { title: "Rate limiter", about: "Token bucket, sliding window, limits shared across servers" },
  { title: "Chat system", about: "WebSockets, message delivery, online presence" },
  { title: "News feed", about: "Fan-out on write vs read, ranking, caching timelines" },
  { title: "Notification system", about: "Queues, retries, push, email and SMS providers" },
];
