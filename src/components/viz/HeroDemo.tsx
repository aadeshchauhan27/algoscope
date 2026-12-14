"use client";
import { useEffect, useMemo, useState } from "react";
import { twoSum } from "@/content/dsa/two-sum";
import { ArrayView } from "./ArrayView";
import { MapView } from "./MapView";
import "./viz.css";

const INPUT = { nums: [4, 9, 1, 7, 6], target: 13 };

/** Looping Two Sum (hash map) preview for the home page. Still under reduced motion. */
export function HeroDemo() {
  const ap = twoSum.approaches[2];
  const steps = useMemo(() => ap.run(INPUT), [ap]);
  const [i, setI] = useState(0);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setStill(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    if (still) return;
    const end = i >= steps.length - 1;
    const t = setTimeout(() => setI(end ? 0 : i + 1), end ? 3200 : 1500);
    return () => clearTimeout(t);
  }, [i, still, steps.length]);

  const s = steps[still ? steps.length - 1 : i];
  return (
    <div className="viz hero-demo" aria-label="Animated preview: Two Sum with a hash map">
      <div className="hd-top">
        <span>Two Sum · hash map</span>
        <span className="v-big big-n">O(n)</span>
      </div>
      <div className="v-stage">
        <p className="v-cap" aria-live="off">
          {s.msg}
        </p>
        <ArrayView values={INPUT.nums.map((v) => ({ v }))} cells={s.cells} ptr={s.ptr} />
        <div className="v-under">
          <MapView label={ap.mapLabel ?? "map"} rows={s.map ?? []} hit={s.mapHit} fresh={s.mapNew} />
        </div>
        {s.result && (
          <p className="v-res ok">
            Answer: <b>{s.result}</b>
          </p>
        )}
      </div>
    </div>
  );
}
