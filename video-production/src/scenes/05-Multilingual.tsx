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

// 2100 frames — phase1: 0–1049 (multilingual), phase2: 1050–2099 (rocchio)
const PHASE2_START = 1050;

const spf = (frame: number, fps: number, delay = 0, cfg = { damping: 20, stiffness: 60 }) =>
  spring({ frame: Math.max(0, frame - delay), fps, config: cfg });

// Typewriter — uses scene-local frame internally
const Typewriter: React.FC<{
  text: string; startFrame: number; charsPerFrame?: number; color?: string; size?: number;
}> = ({ text, startFrame, charsPerFrame = 0.55, color = BRAND.text, size = 13 }) => {
  const frame = useCurrentFrame();
  const localFrame = Math.max(0, frame - startFrame);
  const chars = Math.min(text.length, Math.floor(localFrame * charsPerFrame));
  const display = text.slice(0, chars);
  const cursorOn = chars < text.length;
  return (
    <span style={{ fontFamily: "monospace", color, fontSize: size, lineHeight: 1.4 }}>
      {display}
      {cursorOn && (
        <span style={{ opacity: Math.floor(localFrame / 8) % 2 === 0 ? 1 : 0, color }}>|</span>
      )}
    </span>
  );
};

// Ken Burns + scan line
const KenBurnsImg: React.FC<{
  src: string; startFrame: number; endFrame: number;
  fromScale?: number; toScale?: number; txTo?: number; tyTo?: number;
  color?: string; label?: string;
}> = ({ src, startFrame, endFrame, fromScale = 1.0, toScale = 1.1, txTo = -20, tyTo = -10, color = BRAND.teal, label }) => {
  const frame = useCurrentFrame();
  const prog = interpolate(frame, [startFrame, endFrame], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const scale = interpolate(prog, [0, 1], [fromScale, toScale]);
  const tx = interpolate(prog, [0, 1], [0, txTo]);
  const ty = interpolate(prog, [0, 1], [0, tyTo]);

  const localF = frame - startFrame;
  const scanProg = Math.min(1, Math.max(0, localF / 60));
  const scanY = interpolate(scanProg, [0, 1], [0, 102]);
  const scanOp = interpolate(scanProg, [0, 0.04, 0.85, 1.0], [0, 1, 1, 0]);

  const glow = 0.5 + 0.5 * Math.sin(localF * 0.07);
  const shadowPx = Math.round(14 + 20 * glow);
  const borderHex = Math.round(40 + 40 * glow).toString(16).padStart(2, "0");

  return (
    <div
      style={{
        position: "relative", width: "100%", height: "100%",
        borderRadius: 12, overflow: "hidden",
        border: `2px solid ${color}${borderHex}`,
        boxShadow: `0 0 ${shadowPx}px ${color}33`,
      }}
    >
      {label && (
        <div
          style={{
            position: "absolute", zIndex: 3, top: 0, left: 0, right: 0,
            background: `${BRAND.bgPanel}f0`, padding: "7px 14px",
            fontFamily: "system-ui, sans-serif", fontSize: 11, fontWeight: 700,
            color, letterSpacing: "0.08em", textTransform: "uppercase",
            borderBottom: `1px solid ${BRAND.border}`,
          }}
        >
          {label}
        </div>
      )}
      <Img
        src={staticFile(src)}
        style={{
          position: "absolute", left: 0, top: 0,
          width: "100%", height: "100%",
          objectFit: "cover", objectPosition: "top center",
          display: "block",
          transform: `scale(${scale}) translate(${tx}px, ${ty}px)`,
          transformOrigin: "center top",
        }}
      />
      <div
        style={{
          position: "absolute", left: 0, right: 0, top: `${scanY}%`, height: 3, zIndex: 2,
          background: `linear-gradient(90deg, transparent, ${color}cc 30%, #fff8 50%, ${color}cc 70%, transparent)`,
          opacity: scanOp, pointerEvents: "none",
        }}
      />
    </div>
  );
};

export const MultilingualScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const phase2 = frame >= PHASE2_START;

  const headerP = spf(frame, fps, 0);

  return (
    <AbsoluteFill style={{ background: BRAND.bg }}>
      <div
        style={{
          padding: "44px 60px 36px",
          display: "flex", flexDirection: "column", gap: 22,
          height: "100%", overflow: "hidden",
        }}
      >
        {/* Header */}
        <div
          style={{
            opacity: headerP,
            transform: `translateY(${interpolate(headerP, [0, 1], [20, 0])}px)`,
          }}
        >
          <div
            style={{
              fontFamily: "system-ui, sans-serif", fontSize: 11, fontWeight: 700,
              letterSpacing: "0.12em", textTransform: "uppercase", color: BRAND.textDim, marginBottom: 6,
            }}
          >
            {phase2 ? "Live System — Rocchio Feedback" : "Live System — Multilingual Classification"}
          </div>
          <div
            style={{
              fontFamily: "'Space Grotesk', system-ui, sans-serif",
              fontSize: 34, fontWeight: 800, color: BRAND.text, letterSpacing: "-0.02em",
            }}
          >
            {phase2 ? "Learning from every correction" : "English · Filipino · Taglish — handled"}
          </div>
        </div>

        {/* Phase 1 — Multilingual classification */}
        {!phase2 && (
          <div style={{ display: "flex", gap: 28, flex: 1 }}>
            <div style={{ flex: 1.3, opacity: spf(frame, fps, 20) }}>
              <KenBurnsImg
                src="screenshots/ss-label-studio.jpg"
                startFrame={0}
                endFrame={PHASE2_START - 1}
                fromScale={1.0} toScale={1.1}
                txTo={-15} tyTo={-8}
                color={BRAND.teal}
                label="Live App — Classifier Tester · Taglish input"
              />
            </div>
            <div
              style={{
                flex: 1, display: "flex", flexDirection: "column", gap: 16, justifyContent: "center",
              }}
            >
              <div
                style={{
                  fontFamily: "system-ui, sans-serif", fontSize: 15, color: BRAND.textMuted, lineHeight: 1.75,
                  opacity: spf(frame, fps, 60),
                  transform: `translateY(${interpolate(spf(frame, fps, 60), [0, 1], [10, 0])}px)`,
                }}
              >
                The classifier tester lets you type any email text and see live SBERT output — including the
                detected language and all category scores.
              </div>
              {[
                {
                  lang: "English",
                  example: '"Please submit the updated report."',
                  result: "work_tasks",
                  score: "0.52",
                  color: BRAND.indigo,
                  delay: 100,
                },
                {
                  lang: "Filipino",
                  example: '"Pakisumite ang bagong ulat bukas."',
                  result: "work_tasks",
                  score: "0.49",
                  color: BRAND.teal,
                  delay: 240,
                },
                {
                  lang: "Taglish",
                  example: '"Paki-submit yung updated report bukas."',
                  result: "work_tasks  · 32 ms",
                  score: "0.51",
                  color: BRAND.indigoBright,
                  delay: 400,
                },
              ].map((item) => {
                const p = spf(frame, fps, item.delay);
                return (
                  <div
                    key={item.lang}
                    style={{
                      background: BRAND.bgCard, border: `1px solid ${item.color}33`,
                      borderRadius: 10, padding: "10px 16px",
                      opacity: p, transform: `translateX(${interpolate(p, [0, 1], [22, 0])}px)`,
                    }}
                  >
                    <div
                      style={{
                        fontFamily: "system-ui, sans-serif", fontSize: 11, fontWeight: 700,
                        color: item.color, marginBottom: 4, letterSpacing: "0.08em", textTransform: "uppercase",
                      }}
                    >
                      {item.lang}
                    </div>
                    <div style={{ marginBottom: 3 }}>
                      <Typewriter text={item.example} startFrame={item.delay + 10} color={BRAND.textDim} size={13} />
                    </div>
                    <div
                      style={{
                        fontFamily: "system-ui, sans-serif", fontSize: 13, fontWeight: 600, color: item.color,
                        opacity: spf(frame, fps, item.delay + 50),
                      }}
                    >
                      → {item.result}  ({item.score})
                    </div>
                  </div>
                );
              })}
              <div
                style={{
                  fontFamily: "system-ui, sans-serif", fontSize: 13, color: BRAND.textDim,
                  opacity: spf(frame, fps, 620),
                }}
              >
                paraphrase-multilingual-MiniLM-L12-v2 maps all three to the same semantic region —
                no language-specific rules needed.
              </div>
            </div>
          </div>
        )}

        {/* Phase 2 — Rocchio feedback */}
        {phase2 && (
          <div style={{ display: "flex", gap: 28, flex: 1 }}>
            <div style={{ flex: 1.3, opacity: spf(frame, fps, PHASE2_START + 10) }}>
              <div style={{ position: "relative", width: "100%", height: "100%" }}>
                <KenBurnsImg
                  src="screenshots/ss-email-detail.jpg"
                  startFrame={PHASE2_START}
                  endFrame={2099}
                  fromScale={1.05} toScale={1.0}
                  txTo={12} tyTo={8}
                  color={BRAND.amber}
                  label="Live App — Email Detail · Rocchio feedback"
                />
                {/* Animated spotlight on "Correct label" button */}
                {frame > PHASE2_START + 60 && (
                  <div
                    style={{
                      position: "absolute",
                      left: "2%",
                      top: "56%",
                      width: `${interpolate(
                        spf(frame, fps, PHASE2_START + 60),
                        [0, 1], [0, 70],
                      )}%`,
                      height: "14%",
                      border: `2px solid ${BRAND.amber}`,
                      borderRadius: 6,
                      background: `${BRAND.amber}18`,
                      pointerEvents: "none",
                      boxShadow: `0 0 ${12 + 8 * (0.5 + 0.5 * Math.sin(frame * 0.1))}px ${BRAND.amber}55`,
                      zIndex: 4,
                    }}
                  />
                )}
                {frame > PHASE2_START + 90 && (
                  <div
                    style={{
                      position: "absolute", top: "50%", left: "2%", zIndex: 5,
                      fontFamily: "system-ui, sans-serif", fontSize: 11, fontWeight: 700,
                      color: BRAND.amber, background: BRAND.bg, padding: "2px 7px",
                      borderRadius: 4, border: `1px solid ${BRAND.amber}44`,
                      opacity: spf(frame, fps, PHASE2_START + 90),
                    }}
                  >
                    Click "Correct label" → triggers Rocchio centroid update
                  </div>
                )}
              </div>
            </div>
            <div
              style={{
                flex: 1, display: "flex", flexDirection: "column", gap: 16, justifyContent: "center",
                opacity: spf(frame, fps, PHASE2_START + 40),
                transform: `translateX(${interpolate(spf(frame, fps, PHASE2_START + 40), [0, 1], [20, 0])}px)`,
              }}
            >
              <div
                style={{
                  fontFamily: "system-ui, sans-serif", fontSize: 15, color: BRAND.textMuted, lineHeight: 1.75,
                }}
              >
                One click on{" "}
                <strong style={{ color: BRAND.amber }}>"Correct label"</strong>
                {" "}triggers a Rocchio centroid update — no retraining, no model reload.
              </div>
              <div
                style={{
                  background: BRAND.bgCard, border: `1px solid ${BRAND.amber}33`,
                  borderRadius: 10, padding: "14px 18px",
                }}
              >
                {[
                  { label: "Positive update", formula: "c_correct   = normalize(c + α·e)", note: "α = 0.20", color: BRAND.teal, delay: PHASE2_START + 80 },
                  { label: "Negative update", formula: "c_incorrect = normalize(c − β·e)", note: "β = 0.15", color: BRAND.rose, delay: PHASE2_START + 110 },
                  { label: "Complexity",      formula: "O(d) per correction",              note: "d = 384",  color: BRAND.indigoBright, delay: PHASE2_START + 140 },
                ].map((row) => (
                  <div key={row.label} style={{ marginBottom: 14, opacity: spf(frame, fps, row.delay) }}>
                    <div
                      style={{
                        fontFamily: "system-ui, sans-serif", fontSize: 11, fontWeight: 700,
                        color: row.color, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 2,
                      }}
                    >
                      {row.label}
                    </div>
                    <div style={{ fontFamily: "monospace", fontSize: 13, color: BRAND.text }}>{row.formula}</div>
                    <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 11, color: BRAND.textDim }}>{row.note}</div>
                  </div>
                ))}
              </div>
              <div
                style={{
                  fontFamily: "system-ui, sans-serif", fontSize: 13, color: BRAND.textDim,
                  opacity: spf(frame, fps, PHASE2_START + 300),
                }}
              >
                Both updated centroids are L2-normalised — keeping them on the unit sphere for consistent
                cosine comparisons. The transformer is never retrained.
              </div>
            </div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
