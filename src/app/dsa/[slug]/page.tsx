import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DSA, DSA_PLANNED, getDsa } from "@/content/catalog";
import { Player } from "@/components/viz/Player";
import { CodeTabs } from "@/components/CodeTabs";
import { ComplexityBars } from "@/components/ComplexityBars";
import { absUrl, jsonLd, SITE_NAME } from "@/lib/site";
import "../lesson.css";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return DSA.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getDsa((await params).slug);
  if (!p) return {};
  const url = `/dsa/${p.slug}`;
  return {
    title: p.seoTitle,
    description: p.description,
    keywords: [p.title, `${p.title} solution`, `${p.title} python`, `${p.title} java`, `${p.title} c`, ...p.topics, "time complexity", "DSA"],
    alternates: { canonical: url },
    openGraph: { type: "article", title: p.seoTitle, description: p.description, url },
    twitter: { card: "summary_large_image", title: p.seoTitle, description: p.description },
  };
}

export default async function DsaProblemPage({ params }: Props) {
  const p = getDsa((await params).slug);
  if (!p) notFound();
  const url = absUrl(`/dsa/${p.slug}`);

  const ld = [
    {
      "@context": "https://schema.org",
      "@type": "LearningResource",
      name: p.seoTitle,
      headline: p.seoTitle,
      description: p.description,
      url,
      inLanguage: "en",
      learningResourceType: ["Interactive tutorial", "Worked example"],
      educationalLevel: p.difficulty === "Easy" ? "Beginner" : p.difficulty === "Medium" ? "Intermediate" : "Advanced",
      teaches: p.approaches.map((a) => `${a.name} (${a.time} time, ${a.space} space)`),
      keywords: p.topics.join(", "),
      dateModified: p.updated,
      isAccessibleForFree: true,
      provider: { "@type": "Organization", name: SITE_NAME, url: absUrl("/") },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: SITE_NAME, item: absUrl("/") },
        { "@type": "ListItem", position: 2, name: "DSA problems", item: absUrl("/dsa") },
        { "@type": "ListItem", position: 3, name: p.title, item: url },
      ],
    },
  ];
  if (p.video)
    ld.push({
      "@context": "https://schema.org",
      "@type": "VideoObject",
      name: `${p.title} explained step by step`,
      description: p.description,
      thumbnailUrl: [absUrl(p.video.poster)],
      contentUrl: absUrl(p.video.src),
      uploadDate: p.video.uploaded,
      duration: p.video.duration,
      inLanguage: "en",
      transcript: p.video.transcript.join(" "),
    } as never);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(ld) }} />

      <div className="blue l-hero">
        <div className="wrap">
          <nav aria-label="Breadcrumb" className="crumbs">
            <Link href="/">Home</Link> <span aria-hidden="true">/</span> <Link href="/dsa">DSA problems</Link>{" "}
            <span aria-hidden="true">/</span> <span aria-current="page">{p.title}</span>
          </nav>
          <h1>{p.title}</h1>
          <p className="l-sub">
            {p.approaches.length} ways to solve it, from {p.approaches[0].time} to {p.approaches[p.approaches.length - 1].time}, animated one step at a time
            in Python, Java and C.
          </p>
          <ul className="chips l-chips">
            <li className={`chip diff-${p.difficulty}`}>{p.difficulty}</li>
            {p.topics.map((t) => (
              <li className="chip" key={t}>{t}</li>
            ))}
          </ul>
          <ol className="ladder" aria-label="Approaches from slowest to fastest">
            {p.approaches.map((a) => (
              <li key={a.id}>
                <a href={`#${a.id}`}>
                  <span className="ld-t">{a.time}</span>
                  <span className="ld-n">{a.name}</span>
                </a>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="wrap l-viz">
        <Player slug={p.slug} />
      </div>

      {p.video && (
        <section id="video" className="wrap l-video">
          <div className="lv-text">
            <h2>Watch the {Math.round(p.video.seconds / 60)}-minute explainer</h2>
            <p className="mute">
              Narrated slowly in plain English: {p.approaches.length === 1 ? "the solution" : `all ${["", "", "two", "three", "four", "five"][p.approaches.length] ?? p.approaches.length} solutions`}, one small step at a time, with the code highlighting as
              it runs.
            </p>
            <details className="transcript">
              <summary>Read the transcript</summary>
              {p.video.transcript.map((t, k) => (
                <p key={k}>{t}</p>
              ))}
            </details>
          </div>
          <video
            className="lv-player"
            src={p.video.src}
            poster={p.video.poster}
            controls
            preload="none"
            playsInline
            width={1920}
            height={1080}
            aria-label={`${p.title} explainer video`}
          />
        </section>
      )}

      <nav className="wrap toc" aria-label="On this page">
        {p.video && <a href="#video">Video</a>}
        <a href="#problem">Problem</a>
        {p.approaches.map((a) => (
          <a key={a.id} href={`#${a.id}`}>{a.name}</a>
        ))}
        <a href="#compare">Compare</a>
        <a href="#better">Can we do better?</a>
        <a href="#faq">FAQ</a>
      </nav>

      <article className="wrap l-body">
        <section id="problem" className="l-sec">
          <h2>The problem</h2>
          <div className="prose">
            {p.statement.map((s, k) => (
              <p key={k}>{s}</p>
            ))}
          </div>
          <div className="examples">
            {p.examples.map((e, k) => (
              <div className="ex" key={k}>
                <h3>Example {k + 1}</h3>
                <p><span className="mute">Input:</span> <code>{e.input}</code></p>
                <p><span className="mute">Output:</span> <code>{e.output}</code></p>
                {e.explain && <p className="mute">{e.explain}</p>}
              </div>
            ))}
          </div>
          <h3 className="l-h3">Constraints</h3>
          <ul className="cons">
            {p.constraints.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </section>

        {p.approaches.map((a, k) => (
          <section id={a.id} className="l-sec appr" key={a.id}>
            <p className="ap-k">Approach {k + 1}</p>
            <h2>
              {a.name}: <span className={`big-${a.big}`}>{a.time}</span> time, {a.space} space
            </h2>
            <div className="ap-grid">
              <div className="prose">
                <h3 className="l-h3">Intuition</h3>
                {a.intuition.map((s, i) => (
                  <p key={i}>{s}</p>
                ))}
                <h3 className="l-h3">Algorithm</h3>
                <ol>
                  {a.algorithm.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ol>
                <h3 className="l-h3">Complexity</h3>
                {a.complexity.map((s, i) => (
                  <p key={i}>{s}</p>
                ))}
              </div>
              <div>
                <CodeTabs code={a.code} title={a.name} />
              </div>
            </div>
          </section>
        ))}

        <section id="compare" className="l-sec">
          <h2>How much work each approach does</h2>
          <ComplexityBars approaches={p.approaches} />
        </section>

        <section id="better" className="l-sec prose">
          <h2>{p.better.title}</h2>
          {p.better.body.map((s, k) => (
            <p key={k}>{s}</p>
          ))}
        </section>

        <section id="faq" className="l-sec">
          <h2>Frequently asked questions</h2>
          <div className="faq">
            {p.faq.map((f) => (
              <div key={f.q}>
                <h3>{f.q}</h3>
                <p>{f.a}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="l-sec next">
          <h2>Coming next</h2>
          <ul className="planned">
            {DSA_PLANNED.map((d) => (
              <li key={d.title}>
                <b>{d.title}</b>
                <span className="mute">{d.ladder}</span>
              </li>
            ))}
          </ul>
        </section>
      </article>
    </>
  );
}
