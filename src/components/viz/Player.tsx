"use client";
import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { Problem } from "@/content/types";
import { Visualizer } from "./Visualizer";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const load = (get: () => Promise<{ default: Problem<any> }>) =>
  dynamic(() =>
    get().then((m) => {
      const Loaded: ComponentType = () => <Visualizer problem={m.default} />;
      return Loaded;
    })
  );

// Add one line per problem.
const PLAYERS: Record<string, ComponentType> = {
  "two-sum": load(() => import("@/content/dsa/two-sum")),
  "binary-search": load(() => import("@/content/dsa/binary-search")),
  "maximum-subarray": load(() => import("@/content/dsa/maximum-subarray")),
  "climbing-stairs": load(() => import("@/content/dsa/climbing-stairs")),
};

export function Player({ slug }: { slug: string }) {
  const P = PLAYERS[slug];
  return P ? <P /> : null;
}
