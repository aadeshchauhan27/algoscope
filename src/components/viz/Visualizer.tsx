"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { LANGS, type Problem } from "@/content/types";
import { useLang } from "@/lib/useLang";
import { track } from "@/lib/analytics";
import { Code } from "../Code";
import { ArrayView } from "./ArrayView";
import { MapView } from "./MapView";
import "./viz.css";

const SPEEDS = [
  { label: "0.5×", ms: 1900 },
  { label: "1×", ms: 1100 },
  { label: "2×", ms: 550 },
];

const Ico = ({ d }: { d: string }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
    <path d={d} fill="currentColor" />
  </svg>
);
const I = {
  first: "M6 5h2v14H6zM20 5v14L9 12z",
  prev: "M18 5v14L7 12zM5 5h2v14H5z",
  play: "M7 4v16l13-8z",
  pause: "M6 4h4v16H6zm8 0h4v16h-4z",
  next: "M6 5v14l11-7zM17 5h2v14h-2z",
  last: "M4 5v14l11-7zM16 5h2v14h-2z",
  replay: "M12 5V1L7 6l5 5V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z",
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function Visualizer({ problem: p }: { problem: Problem<any> }) {
  const [ai, setAi] = useState(p.approaches.length - 1);
  const [input, setInput] = useState(p.presets[0].input);
  const [raw, setRaw] = useState(() => p.format(p.presets[0].input));
  const [err, setErr] = useState("");
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [lang, setLang] = useLang();
  const rootRef = useRef<HTMLElement>(null);
  const codeRef = useRef<HTMLDivElement>(null);
  const visible = useRef(false);

  const ap = p.approaches[ai];
  const steps = useMemo(() => ap.run(input), [ap, input]);
  const last = steps.length - 1;
  const step = steps[Math.min(idx, last)];
  const atEnd = idx >= last;
  const values = step.array ?? p.view(input);

  const isPlaying = playing && !atEnd;

  // autoplay
  useEffect(() => {
    if (!isPlaying) return;
    const t = setTimeout(() => setIdx((i) => i + 1), SPEEDS[speed].ms);
    return () => clearTimeout(t);
  }, [isPlaying, idx, speed]);

  // keep the highlighted code line in view, inside the code panel only
  useEffect(() => {
    const box = codeRef.current;
    const el = box?.querySelector<HTMLElement>("[data-hl]");
    if (!box || !el) return;
    const top = el.offsetTop;
    if (top < box.scrollTop + 8 || top > box.scrollTop + box.clientHeight - 40)
      box.scrollTo({ top: Math.max(0, top - box.clientHeight / 3), behavior: "smooth" });
  }, [idx, ai, lang]);

  // is the player on screen? (keyboard shortcuts only work then)
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => (visible.current = e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // keyboard: arrows step, space plays
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (!visible.current || e.altKey || e.ctrlKey || e.metaKey) return;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable) return;
      if (e.key === "ArrowRight") { setPlaying(false); setIdx((i) => Math.min(i + 1, last)); e.preventDefault(); }
      else if (e.key === "ArrowLeft") { setPlaying(false); setIdx((i) => Math.max(i - 1, 0)); e.preventDefault(); }
      else if (e.key === " " && (t === document.body || el.contains(t)) && t.tagName !== "BUTTON") { togglePlay(); e.preventDefault(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function togglePlay() {
    if (isPlaying) return setPlaying(false);
    if (atEnd) setIdx(0);
    setPlaying(true);
    track("viz_play", { problem: p.slug, approach: ap.id });
  }
  const go = (i: number) => { setPlaying(false); setIdx(Math.max(0, Math.min(i, last))); };
  const pickApproach = (k: number) => {
    setAi(k); setIdx(0); setPlaying(false);
    track("approach_select", { problem: p.slug, approach: p.approaches[k].id });
  };
  const load = (inp: typeof input, how: string) => {
    setInput(inp); setRaw(p.format(inp)); setErr(""); setIdx(0); setPlaying(false);
    track("input_change", { problem: p.slug, how });
  };
  const apply = (e: React.FormEvent) => {
    e.preventDefault();
    const r = p.parse(raw);
    if (typeof r === "string") return setErr(r);
    load(r, "custom");
  };

  return (
    <section className="viz" ref={rootRef} aria-label={`${p.title} animation`}>
      <div className="v-tabs" role="tablist" aria-label="Approach">
        {p.approaches.map((a, k) => (
          <button key={a.id} role="tab" aria-selected={k === ai} className="v-tab" onClick={() => pickApproach(k)}>
            <span className="v-tn">{a.name}</span>
            <span className={`v-big big-${a.big}`}>{a.time}</span>
          </button>
        ))}
      </div>

      <div className="v-body">
        <div className="v-stage">
          <p className="v-cap" aria-live="polite">
            <span className="v-n">
              Step {idx + 1} of {steps.length}
            </span>
            {step.msg}
          </p>

          <ArrayView values={values} cells={step.cells} ptr={step.ptr} />

          {step.rows?.map((r) => (
            <div key={r.label} className="v-row">
              <span className="v-rowl">{r.label}</span>
              <ArrayView values={r.values} cells={r.cells} ptr={r.ptr} />
            </div>
          ))}

          <div className="v-under">
            {step.map && <MapView label={ap.mapLabel ?? "map"} rows={step.map} hit={step.mapHit} fresh={step.mapNew} />}
            {step.vars && (
              <dl className="v-vars" aria-label="Variables">
                {Object.entries(step.vars).map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
          {step.result && (
            <p className={`v-res ${step.fail ? "no" : "ok"}`}>
              Answer: <b>{step.result}</b>
            </p>
          )}
        </div>

        <div className="v-code">
          <div className="codebar">
            <div role="tablist" aria-label="Code language" className="langs">
              {LANGS.map((l) => (
                <button key={l.id} role="tab" aria-selected={lang === l.id} className="lang" onClick={() => setLang(l.id)}>
                  {l.label}
                </button>
              ))}
            </div>
            <span className="v-cx">
              {ap.time} time · {ap.space} space
            </span>
          </div>
          <div className="v-scroll" ref={codeRef}>
            <Code code={ap.code[lang]} lang={lang} hl={ap.lines[lang][step.line]} label={`${ap.name} in ${lang}`} />
          </div>
        </div>
      </div>

      <div className="v-ctrl">
        <div className="v-btns">
          <button className="btn icon" onClick={() => go(0)} disabled={idx === 0} aria-label="First step"><Ico d={I.first} /></button>
          <button className="btn icon" onClick={() => go(idx - 1)} disabled={idx === 0} aria-label="Previous step"><Ico d={I.prev} /></button>
          <button className="btn pri v-play" onClick={togglePlay} aria-label={isPlaying ? "Pause" : atEnd ? "Replay" : "Play"}>
            <Ico d={isPlaying ? I.pause : atEnd ? I.replay : I.play} />
            {isPlaying ? "Pause" : atEnd ? "Replay" : "Play"}
          </button>
          <button className="btn icon" onClick={() => go(idx + 1)} disabled={atEnd} aria-label="Next step"><Ico d={I.next} /></button>
          <button className="btn icon" onClick={() => go(last)} disabled={atEnd} aria-label="Last step"><Ico d={I.last} /></button>
        </div>
        <input
          className="v-scrub"
          type="range"
          min={0}
          max={last}
          value={Math.min(idx, last)}
          onChange={(e) => go(+e.target.value)}
          aria-label="Jump to step"
          style={{ "--pct": `${last ? (idx / last) * 100 : 100}%` } as React.CSSProperties}
        />
        <div className="v-speed" role="group" aria-label="Speed">
          {SPEEDS.map((s, k) => (
            <button key={s.label} className={k === speed ? "on" : ""} aria-pressed={k === speed} onClick={() => setSpeed(k)}>
              {s.label}
            </button>
          ))}
        </div>
      </div>
      <p className="v-keys mute">
        Keys: <kbd>←</kbd> <kbd>→</kbd> step, <kbd>Space</kbd> play or pause
      </p>

      <form className="v-input" onSubmit={apply}>
        <div className="v-presets">
          <span className="mute">Try:</span>
          {p.presets.map((pr) => (
            <button
              type="button"
              key={pr.label}
              className={`chip ${JSON.stringify(pr.input) === JSON.stringify(input) ? "on" : ""}`}
              onClick={() => load(pr.input, pr.label)}
            >
              {pr.label}
            </button>
          ))}
        </div>
        <div className="v-fields">
          {p.fields.map((f) => (
            <label key={f.key} className={f.kind === "numbers" ? "wide" : ""}>
              <span>{f.label}</span>
              <input
                id={`in-${f.key}`}
                type="text"
                inputMode={f.kind === "number" ? "numeric" : "text"}
                value={raw[f.key] ?? ""}
                onChange={(e) => setRaw({ ...raw, [f.key]: e.target.value })}
                aria-describedby={f.hint ? `hint-${f.key}` : undefined}
              />
              {f.hint && <small id={`hint-${f.key}`} className="mute">{f.hint}</small>}
            </label>
          ))}
          <button className="btn pri" type="submit">Run my input</button>
        </div>
        {err && <p className="v-err" role="alert">{err}</p>}
      </form>
    </section>
  );
}
