import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

/** Share-preview card: blue band, title, subtitle and a row of complexity pills. */
export function ogCard(title: string, sub: string, pills: string[] = []) {
  const bars = [90, 150, 210, 270];
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#1240e0", color: "#fff", padding: 72, position: "relative" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 820 }}>
          <div style={{ display: "flex", fontSize: 34, fontWeight: 700, opacity: 0.9 }}>Algoscope</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 84, fontWeight: 800, lineHeight: 1.02, letterSpacing: -2 }}>{title}</div>
            <div style={{ fontSize: 34, marginTop: 22, color: "#d6e0ff", lineHeight: 1.3 }}>{sub}</div>
          </div>
          <div style={{ display: "flex", gap: 16 }}>
            {pills.map((p, k) => (
              <div
                key={p}
                style={{
                  display: "flex",
                  fontSize: 30,
                  padding: "10px 22px",
                  borderRadius: 16,
                  background: k === pills.length - 1 ? "#ffffff" : "rgba(255,255,255,0.16)",
                  color: k === pills.length - 1 ? "#0b2aa6" : "#ffffff",
                  fontWeight: 700,
                }}
              >
                {p}
              </div>
            ))}
          </div>
        </div>
        <div style={{ position: "absolute", right: 72, bottom: 72, display: "flex", alignItems: "flex-end", gap: 18 }}>
          {bars.map((h, k) => (
            <div key={k} style={{ width: 44, height: h, borderRadius: 10, background: k === 3 ? "#ff7a66" : "rgba(255,255,255,0.85)" }} />
          ))}
        </div>
      </div>
    ),
    OG_SIZE
  );
}
