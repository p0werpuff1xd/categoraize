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

// 2700 frames — 4 phases × 675 frames each
const P1 = 0;
const P2 = 675;
const P3 = 1350;
const P4 = 2025;

const spf = (frame: number, fps: number, delay = 0, cfg = { damping: 20, stiffness: 60 }) =>
  spring({ frame: Math.max(0, frame - delay), fps, config: cfg });

// Self-contained animated counter
const Counter: React.FC<{
  from: number; to: number; startFrame: number; decimals?: number; color?: string;
}> = ({ from, to, startFrame, decimals = 2, color = BRAND.text }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: Math.max(0, frame - startFrame), fps, config: { damping: 25, stiffness: 55 } });
  const value = from + (to - from) * p;
  return <span style={{ color, fontWeight: 700, fontFamily: "monospace" }}>{value.toFixed(decimals)}</span>;
};

// Ken Burns wrapper — uses scene-local frame
const KenBurnsImg: React.FC<{
  src: string; startFrame: number; endFrame: number;
  fromScale?: number; toScale?: number; txTo?: number; tyTo?: number;
  color?: string; label?: string;
}> = ({ src, startFrame, endFrame, fromScale = 1.0, toScale = 1.1, txTo = -20, tyTo = -10, color = BRAND.indigo, label }) => {
  const frame = useCurrentFrame();
  const prog = interpolate(frame, [startFrame, endFrame], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const scale = interpolate(prog, [0, 1], [fromScale, toScale]);
  const tx = interpolate(prog, [0, 1], [0, txTo]);
  const ty = interpolate(prog, [0, 1], [0, tyTo]);

  // Scan line in first 60 frames
  const localF = frame - startFrame;
  const scanProg = Math.min(1, Math.max(0, localF / 60));
  const scanY = interpolate(scanProg, [0, 1], [0, 102]);
  const scanOp = interpolate(scanProg, [0, 0.04, 0.85, 1.0], [0, 1, 1, 0]);

  // Glow pulse
  const glow = 0.5 + 0.5 * Math.sin(localF * 0.08);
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
      <div style={{ position: "absolute", left: 0, right: 0, top: `${scanY}%`, height: 3, zIndex: 2,
        background: `linear-gradient(90deg, transparent, ${color}cc 30%, #fff8 50%, ${color}cc 70%, transparent)`,
        opacity: scanOp, pointerEvents: "none" }} />
    </div>
  );
};

// Animated horizontal sim bar
const SimBar: React.FC<{
  label: string; score: number; color: string; delay: number; active?: boolean; maxScore?: number;
}> = ({ label, score, color, delay, active, maxScore = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spf(frame, fps, delay);
  const fillPct = interpolate(p, [0, 1], [0, (score / maxScore) * 100]);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
      <div
        style={{
          width: 130, fontFamily: "system-ui, sans-serif", fontSize: 13,
          color: active ? BRAND.text : BRAND.textMuted,
          fontWeight: active ? 700 : 400, textAlign: "right", flexShrink: 0,
        }}
      >
        {label}
      </div>
      <div style={{ flex: 1, background: BRAND.bgPanel, borderRadius: 4, height: 12, overflow: "hidden" }}>
        <div
          style={{
            width: `${fillPct}%`, height: "100%",
            background: active ? color : `${color}66`, borderRadius: 4,
          }}
        />
      </div>
      <div
        style={{
          width: 44, fontFamily: "monospace", fontSize: 13,
          color: active ? color : BRAND.textDim, fontWeight: active ? 700 : 400,
        }}
      >
        <Counter from={0} to={score} startFrame={delay} decimals={2} color={active ? color : BRAND.textDim} />
      </div>
    </div>
  );
};

// BIO sequence chip
const BioChip: React.FC<{ token: string; tag: string; delay: number }> = ({ token, tag, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spf(frame, fps, delay, { damping: 18, stiffness: 80 });
  const tagColor = tag.includes("DATE") ? BRAND.amber : tag.includes("TASK") ? BRAND.teal : BRAND.textDim;
  return (
    <div
      style={{
        display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 3,
        marginRight: 8, marginBottom: 8,
        opacity: p,
        transform: `scale(${interpolate(p, [0, 1], [0.6, 1])}) translateY(${interpolate(p, [0, 1], [8, 0])}px)`,
      }}
    >
      <div
        style={{
          background: `${tagColor}22`, border: `1px solid ${tagColor}55`,
          borderRadius: 5, padding: "4px 10px",
          fontFamily: "monospace", fontSize: 13, color: BRAND.text,
        }}
      >
        {token}
      </div>
      <div style={{ fontFamily: "monospace", fontSize: 9, color: tagColor, fontWeight: 700 }}>{tag}</div>
    </div>
  );
};

export const NLPPipeline: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const phase2 = frame >= P2;
  const phase3 = frame >= P3;
  const phase4 = frame >= P4;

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
            NLP Pipeline — Live System Application
          </div>
          <div
            style={{
              fontFamily: "'Space Grotesk', system-ui, sans-serif",
              fontSize: 34, fontWeight: 800, color: BRAND.text, letterSpacing: "-0.02em",
            }}
          >
            {!phase2 && "How an email becomes a priority score"}
            {phase2 && !phase3 && "Algorithm 1 — SBERT Category Classifier"}
            {phase3 && !phase4 && "Algorithm 2 — Bi-LSTM-CRF Entity Tagger"}
            {phase4 && "Algorithm 3 — Rocchio Adaptive Memory"}
          </div>
        </div>

        {/* Phase 1 — Email arrives, show inbox with algo badges */}
        {!phase2 && (
          <div style={{ display: "flex", gap: 28, flex: 1 }}>
            <div style={{ flex: 1.1, opacity: spf(frame, fps, P1 + 20) }}>
              <KenBurnsImg
                src="screenshots/ss-priority-inbox.jpg"
                startFrame={P1}
                endFrame={P2 - 1}
                fromScale={1.0} toScale={1.1}
                txTo={-18} tyTo={-10}
                color={BRAND.indigo}
                label="Live App — Priority Inbox"
              />
            </div>
            <div
              style={{
                flex: 1, display: "flex", flexDirection: "column", gap: 20,
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  fontFamily: "system-ui, sans-serif", fontSize: 20, fontWeight: 700, color: BRAND.text,
                  opacity: spf(frame, fps, P1 + 30),
                  transform: `translateY(${interpolate(spf(frame, fps, P1 + 30), [0, 1], [14, 0])}px)`,
                }}
              >
                Step 1: Email arrives
              </div>
              <div
                style={{
                  fontFamily: "system-ui, sans-serif", fontSize: 15, color: BRAND.textMuted, lineHeight: 1.75,
                  opacity: spf(frame, fps, P1 + 50),
                  transform: `translateY(${interpolate(spf(frame, fps, P1 + 50), [0, 1], [10, 0])}px)`,
                }}
              >
                A new email lands in the inbox. The NLP pipeline runs{" "}
                <strong style={{ color: BRAND.indigoBright }}>automatically</strong> — classifying category,
                detecting task/deadline spans, and looking up sender role.
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {[
                  { label: "① SBERT Classifier",    color: BRAND.indigo,      delay: P1 + 80 },
                  { label: "② Bi-LSTM-CRF Tagger",  color: BRAND.amber,       delay: P1 + 110 },
                  { label: "③ Rocchio Memory",       color: BRAND.teal,        delay: P1 + 140 },
                ].map(({ label, color, delay }) => {
                  const p = spf(frame, fps, delay);
                  return (
                    <div
                      key={label}
                      style={{
                        background: `${color}18`, border: `1px solid ${color}44`,
                        borderRadius: 8, padding: "10px 18px",
                        fontFamily: "system-ui, sans-serif", fontSize: 14, fontWeight: 600, color,
                        opacity: p, transform: `translateX(${interpolate(p, [0, 1], [20, 0])}px)`,
                      }}
                    >
                      {label}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Phase 2 — SBERT classifies */}
        {phase2 && !phase3 && (
          <div style={{ display: "flex", gap: 28, flex: 1 }}>
            <div
              style={{
                flex: 1,
                background: BRAND.bgCard, border: `1px solid ${BRAND.indigo}44`,
                borderRadius: 12, padding: "20px 24px",
                opacity: spf(frame, fps, P2 + 10),
                transform: `translateY(${interpolate(spf(frame, fps, P2 + 10), [0, 1], [20, 0])}px)`,
              }}
            >
              <div
                style={{
                  fontFamily: "system-ui, sans-serif", fontSize: 11, fontWeight: 700,
                  letterSpacing: "0.08em", textTransform: "uppercase",
                  color: BRAND.indigoBright, marginBottom: 14,
                }}
              >
                paraphrase-multilingual-MiniLM-L12-v2 · 384-dim · cosine similarity
              </div>
              <div
                style={{
                  fontFamily: "monospace", fontSize: 12, color: BRAND.textDim,
                  marginBottom: 18, lineHeight: 1.6,
                }}
              >
                input: "Paki-review naman yung PR bago mag-deploy"<br />
                → encode(email) → cosine(emb, centroids)
              </div>
              <SimBar label="Work Tasks"      score={0.52} color={BRAND.indigo}      delay={P2 + 30} active />
              <SimBar label="Meetings"        score={0.24} color={BRAND.indigoBright} delay={P2 + 50} />
              <SimBar label="School"          score={0.14} color={BRAND.teal}        delay={P2 + 70} />
              <SimBar label="Finance"         score={0.08} color={BRAND.amber}       delay={P2 + 90} />
              <SimBar label="Alerts"          score={0.05} color={BRAND.rose}        delay={P2 + 110} />
              <div
                style={{
                  marginTop: 18,
                  background: `${BRAND.indigo}18`, borderRadius: 8, padding: "10px 16px",
                  fontFamily: "system-ui, sans-serif", fontSize: 14, color: BRAND.indigoBright,
                  opacity: spf(frame, fps, P2 + 180),
                }}
              >
                → Category:{" "}
                <strong>Work Tasks</strong>
                {" "}(base priority: P3)  ·  confidence:{" "}
                <Counter from={0} to={0.52} startFrame={P2 + 180} decimals={2} color={BRAND.indigoBright} />
              </div>
            </div>
            <div
              style={{
                flex: 1, display: "flex", flexDirection: "column", gap: 16, justifyContent: "center",
                opacity: spf(frame, fps, P2 + 60),
                transform: `translateX(${interpolate(spf(frame, fps, P2 + 60), [0, 1], [20, 0])}px)`,
              }}
            >
              <div
                style={{
                  fontFamily: "system-ui, sans-serif", fontSize: 20, fontWeight: 700, color: BRAND.text,
                }}
              >
                Step 2: Category classification
              </div>
              <div
                style={{
                  fontFamily: "system-ui, sans-serif", fontSize: 15, color: BRAND.textMuted, lineHeight: 1.75,
                }}
              >
                The email subject + body is encoded into a 384-dimensional vector. Cosine similarity is computed
                against all stored category centroids.{" "}
                <strong style={{ color: BRAND.indigoBright }}>Work Tasks wins at 0.52</strong>.
              </div>
              <div
                style={{
                  background: BRAND.bgCard, border: `1px solid ${BRAND.border}`,
                  borderRadius: 8, padding: "12px 16px",
                  fontFamily: "monospace", fontSize: 12, color: BRAND.textMuted, lineHeight: 1.7,
                  opacity: spf(frame, fps, P2 + 120),
                }}
              >
                e = sbert.encode(subject + " " + body)<br />
                sims = cosine(e, category_centroids)<br />
                label = argmax(sims)  # → "work_tasks"
              </div>
              <div
                style={{
                  background: `${BRAND.indigoBright}11`, border: `1px solid ${BRAND.indigoBright}33`,
                  borderRadius: 8, padding: "10px 14px",
                  fontFamily: "system-ui, sans-serif", fontSize: 13, color: BRAND.indigoBright,
                  opacity: spf(frame, fps, P2 + 220),
                }}
              >
                Language auto-detected: <strong>Taglish (mixed EN+TL)</strong><br />
                Same model handles 50+ languages — no separate TL pipeline.
              </div>
            </div>
          </div>
        )}

        {/* Phase 3 — Bi-LSTM-CRF tags */}
        {phase3 && !phase4 && (
          <div style={{ display: "flex", gap: 28, flex: 1 }}>
            <div
              style={{
                flex: 1,
                background: BRAND.bgCard, border: `1px solid ${BRAND.amber}44`,
                borderRadius: 12, padding: "20px 24px",
                opacity: spf(frame, fps, P3 + 10),
                transform: `translateY(${interpolate(spf(frame, fps, P3 + 10), [0, 1], [20, 0])}px)`,
              }}
            >
              <div
                style={{
                  fontFamily: "system-ui, sans-serif", fontSize: 11, fontWeight: 700,
                  letterSpacing: "0.08em", textTransform: "uppercase", color: BRAND.amber, marginBottom: 14,
                }}
              >
                Bi-LSTM-CRF v6 · BIO sequence labeling · TASK + DATE spans
              </div>
              <div
                style={{ fontFamily: "monospace", fontSize: 12, color: BRAND.textDim, marginBottom: 16 }}
              >
                input: "Could you review slides 6 and 7 next week?"
              </div>
              <div style={{ display: "flex", flexWrap: "wrap" }}>
                {[
                  { token: "Could",  tag: "B-TASK" },
                  { token: "you",    tag: "I-TASK" },
                  { token: "review", tag: "I-TASK" },
                  { token: "slides", tag: "I-TASK" },
                  { token: "6",      tag: "I-TASK" },
                  { token: "and",    tag: "I-TASK" },
                  { token: "7",      tag: "I-TASK" },
                  { token: "next",   tag: "B-DATE" },
                  { token: "week",   tag: "I-DATE" },
                  { token: "?",      tag: "O" },
                ].map((chip, i) => (
                  <BioChip key={`${chip.token}${i}`} token={chip.token} tag={chip.tag} delay={P3 + 20 + i * 15} />
                ))}
              </div>
              <div
                style={{
                  marginTop: 14,
                  background: `${BRAND.amber}18`, borderRadius: 8, padding: "10px 14px",
                  fontFamily: "system-ui, sans-serif", fontSize: 13, color: BRAND.amber,
                  opacity: spf(frame, fps, P3 + 200),
                }}
              >
                DATE span detected: "next week" → <strong>deadline boost +2</strong>
              </div>
            </div>
            <div
              style={{
                flex: 1, display: "flex", flexDirection: "column", gap: 14, justifyContent: "center",
                opacity: spf(frame, fps, P3 + 60),
                transform: `translateX(${interpolate(spf(frame, fps, P3 + 60), [0, 1], [20, 0])}px)`,
              }}
            >
              <div
                style={{
                  fontFamily: "system-ui, sans-serif", fontSize: 20, fontWeight: 700, color: BRAND.text,
                }}
              >
                Step 3: Task & deadline tagging
              </div>
              <div
                style={{
                  fontFamily: "system-ui, sans-serif", fontSize: 15, color: BRAND.textMuted, lineHeight: 1.75,
                }}
              >
                The sequence model scans for TASK and DATE tokens. Finding a deadline triggers a{" "}
                <strong style={{ color: BRAND.amber }}>+2 priority boost</strong>, surfacing time-sensitive
                emails higher in the inbox.
              </div>
              {/* Priority scoring table */}
              <div
                style={{
                  background: BRAND.bgCard, border: `1px solid ${BRAND.border}`,
                  borderRadius: 10, padding: "14px 18px",
                  opacity: spf(frame, fps, P3 + 240),
                }}
              >
                <div
                  style={{
                    fontFamily: "system-ui, sans-serif", fontSize: 11, color: BRAND.textDim,
                    letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 10,
                  }}
                >
                  Priority scoring
                </div>
                {[
                  { label: "Category (Work Tasks)", val: "+2", color: BRAND.indigo,      delay: P3 + 260 },
                  { label: "Deadline detected",      val: "+2", color: BRAND.amber,       delay: P3 + 280 },
                  { label: "Sender role (Classmate)",val: "+1", color: BRAND.teal,        delay: P3 + 300 },
                  { label: "VIP flag",               val: "+0", color: BRAND.textDim,     delay: P3 + 320 },
                ].map((r) => (
                  <div
                    key={r.label}
                    style={{
                      display: "flex", justifyContent: "space-between",
                      fontFamily: "system-ui, sans-serif", fontSize: 13,
                      padding: "5px 0", borderBottom: `1px solid ${BRAND.border}`,
                      opacity: spf(frame, fps, r.delay),
                    }}
                  >
                    <span style={{ color: BRAND.textMuted }}>{r.label}</span>
                    <span style={{ color: r.color, fontWeight: 700 }}>{r.val}</span>
                  </div>
                ))}
                <div
                  style={{
                    display: "flex", justifyContent: "space-between",
                    fontFamily: "system-ui, sans-serif", fontSize: 16, fontWeight: 700,
                    paddingTop: 10, marginTop: 4,
                    opacity: spf(frame, fps, P3 + 360),
                  }}
                >
                  <span style={{ color: BRAND.text }}>Final priority</span>
                  <span
                    style={{
                      color: BRAND.amber,
                      textShadow: `0 0 ${8 + 6 * (0.5 + 0.5 * Math.sin(frame * 0.12))}px ${BRAND.amber}`,
                    }}
                  >
                    P4 — High
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Phase 4 — Rocchio memory + email detail */}
        {phase4 && (
          <div style={{ display: "flex", gap: 28, flex: 1 }}>
            <div style={{ flex: 1.1, opacity: spf(frame, fps, P4 + 10) }}>
              <KenBurnsImg
                src="screenshots/ss-email-detail.jpg"
                startFrame={P4}
                endFrame={2699}
                fromScale={1.0} toScale={1.08}
                txTo={10} tyTo={-12}
                color={BRAND.teal}
                label="Live App — Email Detail · Priority Breakdown"
              />
            </div>
            <div
              style={{
                flex: 1, display: "flex", flexDirection: "column", gap: 16, justifyContent: "center",
                opacity: spf(frame, fps, P4 + 30),
                transform: `translateX(${interpolate(spf(frame, fps, P4 + 30), [0, 1], [20, 0])}px)`,
              }}
            >
              <div
                style={{
                  fontFamily: "system-ui, sans-serif", fontSize: 20, fontWeight: 700, color: BRAND.text,
                }}
              >
                Step 4: Rocchio memory lookup
              </div>
              <div
                style={{
                  fontFamily: "system-ui, sans-serif", fontSize: 15, color: BRAND.textMuted, lineHeight: 1.75,
                }}
              >
                Before finalising, Rocchio checks the user-adapted centroids. Any previous corrections to the{" "}
                <strong style={{ color: BRAND.teal }}>Work Tasks</strong> category already shifted the centroid —
                making the classifier smarter than its last run.
              </div>
              <div
                style={{
                  background: BRAND.bgCard, border: `1px solid ${BRAND.teal}33`,
                  borderRadius: 10, padding: "14px 18px",
                  opacity: spf(frame, fps, P4 + 100),
                }}
              >
                {[
                  { label: "Positive update", formula: "c_correct   = normalize(c + α·e)", note: "α = 0.20", color: BRAND.teal },
                  { label: "Negative update", formula: "c_incorrect = normalize(c − β·e)", note: "β = 0.15", color: BRAND.rose },
                  { label: "Complexity",      formula: "O(d) per correction",             note: "d = 384",  color: BRAND.indigoBright },
                ].map((row, i) => (
                  <div
                    key={row.label}
                    style={{ marginBottom: 12, opacity: spf(frame, fps, P4 + 110 + i * 30) }}
                  >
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
                  background: `${BRAND.teal}18`, border: `1px solid ${BRAND.teal}55`,
                  borderRadius: 8, padding: "10px 16px",
                  fontFamily: "system-ui, sans-serif", fontSize: 15, fontWeight: 700,
                  color: BRAND.teal,
                  opacity: spf(frame, fps, P4 + 240),
                  boxShadow: `0 0 ${12 + 8 * (0.5 + 0.5 * Math.sin(frame * 0.1))}px ${BRAND.teal}44`,
                }}
              >
                Final result shown in Email Detail → Priority: P4
              </div>
            </div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
