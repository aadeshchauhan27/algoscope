import Link from "next/link";
import { DSA, DSA_PLANNED, SYSTEM_DESIGN_PLANNED } from "@/content/catalog";
import { HeroDemo } from "@/components/viz/HeroDemo";
import { absUrl, jsonLd, SITE_NAME, SITE_TAGLINE } from "@/lib/site";
import "./home.css";

const HOW = [
  { t: "Watch it run", d: "Every step moves one thing and says what happened in one plain sentence." },
  { t: "Read the code alongside", d: "The line that is running lights up, in Python, Java or C." },
  { t: "Break it with your input", d: "Type your own numbers and edge cases and watch the algorithm react." },
  { t: "Climb the ladder", d: "Each problem goes from brute force to the optimal solution, with the cost of each." },
];

export default function Home() {
  const ld = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: absUrl("/"),
    description: SITE_TAGLINE,
    inLanguage: "en",
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(ld) }} />
      <section className="blue band h-hero">
        <div className="wrap h-grid">
          <div>
            <h1>See every algorithm run, one step at a time</h1>
            <p className="h-sub">
              Learn data structures, algorithms and system design with animations you can pause, rewind and feed your own
              input. Every problem goes from the brute force to the fastest solution, with code in Python, Java and C.
            </p>
            <div className="h-cta">
              <Link className="btn white" href="/dsa/two-sum">Start with Two Sum</Link>
              <Link className="btn ghost" href="/dsa">Browse problems</Link>
            </div>
          </div>
          <HeroDemo />
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>How every lesson works</h2>
          <ol className="how">
            {HOW.map((h) => (
              <li key={h.t}>
                <h3>{h.t}</h3>
                <p className="mute">{h.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="band soft" id="dsa">
        <div className="wrap">
          <div className="h-head">
            <h2>Data structures and algorithms</h2>
            <Link href="/dsa">All DSA problems</Link>
          </div>
          <ul className="cards">
            {DSA.map((p) => (
              <li key={p.slug} className="card live">
                <Link href={`/dsa/${p.slug}`}>
                  <span className={`chip diff-${p.difficulty}`}>{p.difficulty}</span>
                  <h3>{p.title}</h3>
                  <span className="ladder-s">{p.approaches.map((a) => a.time).join(" → ")}</span>
                  <span className="go">Open lesson</span>
                </Link>
              </li>
            ))}
            {DSA_PLANNED.map((p) => (
              <li key={p.title} className="card soon">
                <span className="chip">Coming soon</span>
                <h3>{p.title}</h3>
                <span className="ladder-s">{p.ladder}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="band" id="system-design">
        <div className="wrap">
          <div className="h-head">
            <h2>System design</h2>
            <Link href="/system-design">About the track</Link>
          </div>
          <p className="mute prose">
            Watch requests flow through each design, see where the simple version breaks under load, then add load
            balancers, caches, queues and shards one at a time.
          </p>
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
