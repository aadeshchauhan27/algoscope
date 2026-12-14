import { DSA, getDsa } from "@/content/catalog";
import { ogCard, OG_SIZE } from "@/lib/og";

export const alt = "Animated DSA lesson";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return DSA.map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const p = getDsa((await params).slug);
  if (!p) return ogCard("Algoscope", "DSA, animated");
  return ogCard(p.title, "From brute force to optimal, animated step by step.", p.approaches.map((a) => a.time));
}
