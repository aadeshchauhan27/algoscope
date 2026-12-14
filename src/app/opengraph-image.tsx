import { ogCard, OG_SIZE } from "@/lib/og";

export const alt = "Algoscope: DSA and system design, animated step by step";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogCard("See every algorithm run", "DSA and system design, animated one step at a time.", ["Python", "Java", "C"]);
}
