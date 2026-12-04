import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BRAND } from "../constants";

const sp = (frame: number, fps: number, delay = 0) =>
  spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 20, stiffness: 60 } });

export const MultilingualScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const phase2 = frame >= 450;

  return (
    <AbsoluteFill style={{ background: BRAND.bg }}>
      <div style={{ padding: "48px 60px", display: "flex", flexDirection: "column", gap: 24, height: "100%", overflow: "hidden" }}>

        <div style={{ opacity: sp(frame, fps, 0), transform: `translateY(${interpolate(sp(frame, fps, 0), [0, 1], [20, 0])}px)` }}>
          <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: BRAND.textDim, marginBottom: 6 }}>
            {phase2 ? "Live System — Rocchio Feedback" : "Live System — Multilingual Classification"}
          </div>
          <div style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif", fontSize: 36, fontWeight: 800, color: BRAND.text, letterSpacing: "-0.02em" }}>
            {phase2 ? "Learning from every correction" : "English · Filipino · Taglish — handled"}
          </div>
        </div>

        {/* Phase 1 — Taglish classification */}
        {!phase2 && (
          <div style={{ display: "flex", gap: 24, flex: 1 }}>
            <div style={{ flex: 1.2, borderRadius: 12, overflow: "hidden", border: `2px solid ${BRAND.teal}44`, opacity: sp(frame, fps, 20) }}>
              <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 11, fontWeight: 700, color: BRAND.teal, padding: "7px 14px", background: BRAND.bgPanel, borderBottom: `1px solid ${BRAND.border}`, letterSpacing: "0.08em", textTransform: "uppercase" }}>
                Live App — Classifier Tester · Taglish input
              </div>
              <Img src={staticFile("label-studio.png")} style={{ width: "100%", display: "block" }} />
            </div>
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 16, justifyContent: "center" }}>
              <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 15, color: BRAND.textMuted, lineHeight: 1.7, opacity: sp(frame, fps, 60) }}>
                The classifier tester lets you type any email text and see the live SBERT output — including the detected language and all category scores.
              </div>
              {[
                { lang: "English", example: '"Please submit the updated report."', result: "Work Tasks — 0.52", color: BRAND.indigo },
                { lang: "Filipino", example: '"Pakisumite ang bagong ulat bukas."', result: "Work Tasks — 0.49", color: BRAND.teal },
                { lang: "Taglish", example: '"Paki-submit yung updated report bukas."', result: "Work Tasks — 0.51 · 32ms", color: BRAND.indigoBright },
              ].map((item, i) => {
                const p = sp(frame, fps, 80 + i * 40);
                return (
                  <div key={item.lang} style={{ background: BRAND.bgCard, border: `1px solid ${item.color}33`, borderRadius: 10, padding: "10px 16px", opacity: p, transform: `translateX(${interpolate(p, [0, 1], [20, 0])}px)` }}>
                    <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 11, fontWeight: 700, color: item.color, marginBottom: 4, letterSpacing: "0.08em", textTransform: "uppercase" }}>{item.lang}</div>
                    <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 13, color: BRAND.textDim, fontStyle: "italic", marginBottom: 4 }}>{item.example}</div>
                    <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 13, fontWeight: 600, color: item.color }}>→ {item.result}</div>
                  </div>
                );
              })}
              <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 13, color: BRAND.textDim, opacity: sp(frame, fps, 240) }}>
                paraphrase-multilingual-MiniLM-L12-v2 maps all three to the same semantic region — no language-specific rules needed.
              </div>
            </div>
          </div>
        )}

        {/* Phase 2 — Rocchio feedback */}
        {phase2 && (
          <div style={{ display: "flex", gap: 24, flex: 1 }}>
            <div style={{ flex: 1.2, borderRadius: 12, overflow: "hidden", border: `2px solid ${BRAND.amber}44`, opacity: sp(frame, fps, 455) }}>
              <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 11, fontWeight: 700, color: BRAND.amber, padding: "7px 14px", background: BRAND.bgPanel, borderBottom: `1px solid ${BRAND.border}`, letterSpacing: "0.08em", textTransform: "uppercase" }}>
                Live App — Email Detail · Rocchio feedback button
              </div>
              <div style={{ position: "relative" }}>
                <Img src={staticFile("email-detail.png")} style={{ width: "100%", display: "block" }} />
                {frame > 510 && (
                  <div style={{
                    position: "absolute",
                    left: "2%",
                    top: "58%",
                    width: `${interpolate(sp(frame, fps, 510), [0, 1], [0, 70])}%`,
                    height: "14%",
                    border: `2px solid ${BRAND.amber}`,
                    borderRadius: 6,
                    background: `${BRAND.amber}18`,
                    pointerEvents: "none",
                  }} />
                )}
                {frame > 530 && (
                  <div style={{ position: "absolute", top: "53%", left: "2%", fontFamily: "system-ui, sans-serif", fontSize: 10, fontWeight: 700, color: BRAND.amber, background: BRAND.bg, padding: "2px 7px", borderRadius: 4, border: `1px solid ${BRAND.amber}44`, opacity: sp(frame, fps, 530) }}>
                    Click "Correct label" to trigger Rocchio update
                  </div>
                )}
              </div>
            </div>
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 14, justifyContent: "center", opacity: sp(frame, fps, 460) }}>
              <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 15, color: BRAND.textMuted, lineHeight: 1.7 }}>
                One click on <strong style={{ color: BRAND.amber }}>"Correct label"</strong> triggers a Rocchio centroid update — no retraining, no model reload.
              </div>
              <div style={{ background: BRAND.bgCard, border: `1px solid ${BRAND.amber}33`, borderRadius: 10, padding: "14px 18px" }}>
                {[
                  { label: "Positive update", formula: "c_correct = normalize(c + α·e)", note: "α = 0.20", color: BRAND.teal },
                  { label: "Negative update", formula: "c_wrong = normalize(c − β·e)", note: "β = 0.15", color: BRAND.rose },
                  { label: "Complexity", formula: "O(d) per correction", note: "d = 384", color: BRAND.indigoBright },
                ].map((row, i) => {
                  const p = sp(frame, fps, 500 + i * 30);
                  return (
                    <div key={row.label} style={{ marginBottom: 12, opacity: p }}>
                      <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 11, fontWeight: 700, color: row.color, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 2 }}>{row.label}</div>
                      <div style={{ fontFamily: "monospace", fontSize: 13, color: BRAND.text }}>{row.formula}</div>
                      <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 11, color: BRAND.textDim }}>{row.note}</div>
                    </div>
                  );
                })}
              </div>
              <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 13, color: BRAND.textDim, opacity: sp(frame, fps, 620) }}>
                Both updated centroids are L2-normalized — keeping them on the unit sphere for consistent cosine comparisons. The transformer is never retrained.
              </div>
            </div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
