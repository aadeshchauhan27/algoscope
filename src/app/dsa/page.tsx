import type { Metadata } from "next";
import Link from "next/link";
import { DSA, DSA_PLANNED } from "@/content/catalog";
import "../home.css";

export const metadata: Metadata = {
  title: "DSA problems with animated solutions",
  description:
    "Data structures and algorithms problems explained with step-by-step animations, from brute force to the optimal solution, with code in Python, Java and C.",
  alternates: { canonical: "/dsa" },
};

export default function DsaIndex() {
  return (
    <>
      <section className="blue band">
        <div className="wrap">
          <h1>DSA problems, animated</h1>
          <p className="h-sub">
            Each problem shows every approach worth knowing, from the brute force to the fastest, with the time and space
            each one costs.
          </p>
        </div>
      </section>
      <section className="band">
        <div className="wrap">
          <ul className="cards">
            {DSA.map((p) => (
              <li key={p.slug} className="card live">
                <Link href={`/dsa/${p.slug}`}>
                  <span className={`chip diff-${p.difficulty}`}>{p.difficulty}</span>
                  <h2 style={{ fontSize: 22 }}>{p.title}</h2>
                  <span className="ladder-s">{p.approaches.map((a) => a.time).join(" → ")}</span>
                  <span className="mute">{p.topics.join(", ")}</span>
                  <span className="go">Open lesson</span>
                </Link>
              </li>
            ))}
            {DSA_PLANNED.map((p) => (
              <li key={p.title} className="card soon">
                <span className="chip">Coming soon</span>
                <h2 style={{ fontSize: 22 }}>{p.title}</h2>
                <span className="ladder-s">{p.ladder}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
