import type { Metadata } from "next";
import { SYSTEM_DESIGN_PLANNED } from "@/content/catalog";
import "../home.css";

export const metadata: Metadata = {
  title: "System design, animated",
  description:
    "Learn system design by watching requests flow through each architecture: load balancers, caches, queues, sharding and replication, explained step by step.",
  alternates: { canonical: "/system-design" },
};

const STAGES = [
  "Requirements and scale estimate",
  "The simplest design that works",
  "Where it breaks under load",
  "Each fix and its trade-offs",
];

export default function SystemDesignIndex() {
  return (
    <>
      <section className="blue band">
        <div className="wrap">
          <h1>System design, animated</h1>
          <p className="h-sub">
            Each design starts as one server and grows. You watch traffic hit the bottleneck, then add load balancers,
            caches, queues and shards one at a time and see what each one fixes.
          </p>
        </div>
      </section>
      <section className="band">
        <div className="wrap">
          <h2>What each design walks through</h2>
          <ol className="how">
            {STAGES.map((s) => (
              <li key={s}>
                <h3>{s}</h3>
              </li>
            ))}
          </ol>
          <h2 style={{ marginTop: 56 }}>The first five designs</h2>
          <ul className="cards">
            {SYSTEM_DESIGN_PLANNED.map((p) => (
              <li key={p.title} className="card soon">
                <span className="chip">Coming soon</span>
                <h3>{p.title}</h3>
                <span className="mute">{p.about}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
