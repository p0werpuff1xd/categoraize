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

// ─── Shared helpers ────────────────────────────────────────────────────────

const sp = (frame: number, fps: number, delay = 0, cfg = { damping: 20, stiffness: 60 }) =>
  spring({ frame: Math.max(0, frame - delay), fps, config: cfg });

/** Animated highlight box drawn over the screenshot */
const Spot: React.FC<{
  xPct: number; yPct: number; wPct: number; hPct: number;
  color: string; delay: number; label?: string; labelPos?: "top" | "bottom";
}> = ({ xPct, yPct, wPct, hPct, color, delay, label, labelPos = "top" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = sp(frame, fps, delay, { damping: 18, stiffness: 55 });
  const lp = sp(frame, fps, delay + 10, { damping: 18, stiffness: 70 });
  return (
    <div
      style={{
        position: "absolute",
        left: `${xPct}%`,
        top: `${yPct}%`,
        width: `${wPct * p}%`,
        height: `${hPct}%`,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          border: `2px solid ${color}`,
          borderRadius: 5,
          background: `${color}20`,
          opacity: p,
          boxShadow: `0 0 12px ${color}44`,
        }}
      />
      {label && lp > 0.4 && (
        <div
          style={{
            position: "absolute",
            [labelPos]: labelPos === "top" ? -26 : "auto",
            bottom: labelPos === "bottom" ? -26 : "auto",
            left: 0,
            fontFamily: "'Space Grotesk', system-ui, sans-serif",
            fontSize: 11,
            fontWeight: 700,
            color,
            background: BRAND.bg,
            padding: "2px 8px",
            borderRadius: 4,
            border: `1px solid ${color}44`,
            whiteSpace: "nowrap",
            opacity: interpolate(lp, [0.4, 1], [0, 1]),
          }}
        >
          {label}
        </div>
      )}
    </div>
  );
};

/** Algorithm badge pill */
const AlgoBadge: React.FC<{ n: string; label: string; color: string; delay: number }> = ({ n, label, color, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = sp(frame, fps, delay);
  return (
    <div
      style={{
        opacity: p,
        transform: `translateY(${interpolate(p, [0, 1], [16, 0])}px)`,
        display: "flex",
        alignItems: "center",
        gap: 10,
        background: `${color}18`,
        border: `1px solid ${color}55`,
        borderRadius: 8,
        padding: "8px 16px",
      }}
    >
      <div
        style={{
          width: 24,
          height: 24,
          borderRadius: "50%",
          background: color,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "system-ui, sans-serif",
          fontSize: 12,
          fontWeight: 800,
          color: BRAND.bg,
          flexShrink: 0,
        }}
      >
        {n}
      </div>
      <span style={{ fontFamily: "system-ui, sans-serif", fontSize: 14, fontWeight: 600, color, whiteSpace: "nowrap" }}>
        {label}
      </span>
    </div>
  );
};

/** Animated horizontal bar for similarity scores */
const SimBar: React.FC<{ label: string; score: number; color: string; delay: number; active?: boolean }> = ({ label, score, color, delay, active }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = sp(frame, fps, delay);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
      <div style={{ width: 110, fontFamily: "system-ui, sans-serif", fontSize: 12, color: active ? color : BRAND.textMuted, fontWeight: active ? 700 : 400, textAlign: "right", flexShrink: 0 }}>
        {label}
      </div>
      <div style={{ flex: 1, background: BRAND.bgPanel, borderRadius: 4, height: 14, overflow: "hidden" }}>
        <div style={{ width: `${score * 100 * p}%`, height: "100%", background: active ? color : `${color}55`, borderRadius: 4, transition: "none" }} />
      </div>
      <div style={{ width: 36, fontFamily: "monospace", fontSize: 12, color: active ? color : BRAND.textDim }}>
        {(score * p).toFixed(2)}
      </div>
    </div>
  );
};

/** BIO token chip */
const BioChip: React.FC<{ token: string; tag: string; delay: number }> = ({ token, tag, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = sp(frame, fps, delay, { damping: 18, stiffness: 80 });
  const tagColor = tag.includes("DATE") ? BRAND.amber : tag.includes("TASK") ? BRAND.teal : BRAND.textDim;
  return (
    <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 3, opacity: p, transform: `scale(${interpolate(p, [0, 1], [0.6, 1])})` }}>
      <div style={{ background: `${tagColor}22`, border: `1px solid ${tagColor}44`, borderRadius: 5, padding: "3px 8px", fontFamily: "monospace", fontSize: 12, color: BRAND.text }}>
        {token}
      </div>
      <div style={{ fontFamily: "monospace", fontSize: 9, color: tagColor, fontWeight: 700 }}>{tag}</div>
    </div>
  );
};

// ─── Main scene ─────────────────────────────────────────────────────────────

export const FinalShowcaseScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Phase boundaries (3000 frames total = 100s)
  const phase2 = frame >= 600;  // SBERT explanation
  const phase3 = frame >= 1200; // Bi-LSTM-CRF explanation
  const phase4 = frame >= 1800; // Rocchio explanation
  const phase5 = frame >= 2400; // All 3 annotated together

  // Inbox column width: full → 60% when panel slides in
  const panelOpen = frame >= 600 && !phase5;
  const inboxWidthPct = panelOpen
    ? interpolate(frame, [600, 800], [100, 60], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : 100;

  const panelProg = sp(frame, fps, 620, { damping: 22, stiffness: 50 });
  const p5prog = sp(frame, fps, 2400, { damping: 20, stiffness: 50 });

  return (
    <AbsoluteFill style={{ background: BRAND.bg, overflow: "hidden" }}>

      {/* ── HEADER BAR ───────────────────────────────────────────────────── */}
      <div
        style={{
          position: "absolute",
          top: 0, left: 0, right: 0,
          zIndex: 10,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "18px 48px 14px",
          background: `linear-gradient(180deg, ${BRAND.bg}EE 0%, ${BRAND.bg}00 100%)`,
        }}
      >
        <div style={{ opacity: sp(frame, fps, 0) }}>
          <div style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif", fontSize: 11, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: BRAND.indigo, marginBottom: 4 }}>
            Section 10 — Live System Demonstration
          </div>
          <div style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif", fontSize: 28, fontWeight: 800, color: BRAND.text, letterSpacing: "-0.02em" }}>
            Priority Inbox — 3 algorithms, one unified view
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, opacity: sp(frame, fps, 20) }}>
          <div style={{ width: 9, height: 9, borderRadius: "50%", background: BRAND.green, boxShadow: `0 0 8px ${BRAND.green}` }} />
          <span style={{ fontFamily: "system-ui, sans-serif", fontSize: 12, fontWeight: 600, color: BRAND.green }}>Live</span>
        </div>
      </div>

      {/* ── BODY: inbox + side panel ─────────────────────────────────────── */}
      <div style={{ position: "absolute", top: 90, bottom: 0, left: 0, right: 0, display: "flex" }}>

        {/* Inbox screenshot column */}
        <div style={{ width: `${inboxWidthPct}%`, position: "relative", overflow: "hidden", transition: "none" }}>
          <Img
            src={staticFile("screenshots/ss-priority-inbox.jpg")}
            style={{ width: "100%", display: "block" }}
          />

          {/* ── Phase 1 annotations: overview ── */}
          {!phase2 && (
            <>
              <Spot xPct={0} yPct={9}  wPct={100} hPct={12} color={BRAND.border}  delay={40} />
              <Spot xPct={0} yPct={9}  wPct={28}  hPct={6}  color={BRAND.indigo}  delay={60}  label="① SBERT → Orders (0.47)" />
              <Spot xPct={28} yPct={9} wPct={16}  hPct={6}  color={BRAND.amber}   delay={80}  label="② Tagger → P4-High" />
              <Spot xPct={0} yPct={21} wPct={100} hPct={11} color={BRAND.border}  delay={50} />
              <Spot xPct={0} yPct={21} wPct={28}  hPct={6}  color={BRAND.indigoBright} delay={100} label="① SBERT → Family & Friends (0.41)" />
              <Spot xPct={0} yPct={32} wPct={100} hPct={11} color={BRAND.border}  delay={60} />
            </>
          )}

          {/* ── Phase 2: highlight the SBERT label on Lazada email ── */}
          {phase2 && !phase3 && (
            <>
              <Spot xPct={0}  yPct={9}  wPct={100} hPct={12} color={BRAND.indigo} delay={600} />
              <Spot xPct={0}  yPct={9}  wPct={28}  hPct={6}  color={BRAND.indigo} delay={615} label="Orders (0.47) — highest cosine similarity" labelPos="bottom" />
              <Spot xPct={58} yPct={9}  wPct={16}  hPct={6}  color={BRAND.indigoBright} delay={630} label="Language: Taglish" />
            </>
          )}

          {/* ── Phase 3: highlight the priority badge (tagger output) ── */}
          {phase3 && !phase4 && (
            <>
              <Spot xPct={0}  yPct={9}  wPct={100} hPct={12} color={BRAND.amber} delay={1200} />
              <Spot xPct={28} yPct={9}  wPct={16}  hPct={6}  color={BRAND.amber} delay={1215} label="P4-High · +2 deadline detected" />
              <Spot xPct={0}  yPct={21} wPct={100} hPct={11} color={BRAND.amber} delay={1225} />
              <Spot xPct={28} yPct={21} wPct={16}  hPct={6}  color={BRAND.amber} delay={1240} label="P4-High · VIP sender" />
            </>
          )}

          {/* ── Phase 4: show email detail screenshot instead ── */}
          {phase4 && !phase5 && (
            <div style={{ position: "absolute", inset: 0, opacity: interpolate(frame, [1800, 1870], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
              <Img src={staticFile("screenshots/ss-email-detail.jpg")} style={{ width: "100%", display: "block" }} />
              <Spot xPct={0}  yPct={42} wPct={72}  hPct={12} color={BRAND.teal}  delay={1830}  label="Correct label → triggers Rocchio update" />
              <Spot xPct={0}  yPct={18} wPct={80}  hPct={22} color={BRAND.amber} delay={1850}  label="Why this priority: scoring breakdown" labelPos="top" />
            </div>
          )}

          {/* ── Phase 5: all 3 annotated together ── */}
          {phase5 && (
            <div style={{ position: "absolute", inset: 0, opacity: p5prog }}>
              {/* SBERT outputs */}
              <Spot xPct={0}  yPct={9}  wPct={28}  hPct={6}  color={BRAND.indigo}      delay={2400} label="① Orders (0.47)" />
              <Spot xPct={0}  yPct={21} wPct={30}  hPct={6}  color={BRAND.indigo}      delay={2415} label="① Family & Friends (0.41)" />
              {/* Tagger outputs */}
              <Spot xPct={28} yPct={9}  wPct={16}  hPct={6}  color={BRAND.amber}       delay={2430} label="② P4-High" />
              <Spot xPct={28} yPct={21} wPct={16}  hPct={6}  color={BRAND.amber}       delay={2435} label="② P4-High (VIP)" />
              {/* Language detection */}
              <Spot xPct={58} yPct={9}  wPct={16}  hPct={6}  color={BRAND.teal}        delay={2440} label="Taglish detected" />
              <Spot xPct={58} yPct={21} wPct={16}  hPct={6}  color={BRAND.teal}        delay={2445} label="Filipino (TL)" />
            </div>
          )}
        </div>

        {/* ── SIDE PANEL ──────────────────────────────────────────────── */}
        {panelOpen && (
          <div
            style={{
              flex: 1,
              opacity: panelProg,
              transform: `translateX(${interpolate(panelProg, [0, 1], [40, 0])}px)`,
              padding: "0 32px 32px 24px",
              display: "flex",
              flexDirection: "column",
              gap: 16,
              overflowY: "hidden",
            }}
          >

            {/* ── SBERT panel ── */}
            {phase2 && !phase3 && (
              <>
                <div style={{ background: `${BRAND.indigo}18`, border: `1px solid ${BRAND.indigo}44`, borderRadius: 10, padding: "14px 18px" }}>
                  <div style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif", fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: BRAND.indigo, marginBottom: 10 }}>
                    ① SBERT + Keyword Classifier
                  </div>
                  <div style={{ fontFamily: "monospace", fontSize: 12, color: BRAND.textMuted, marginBottom: 12, lineHeight: 1.5 }}>
                    "Your parcel is out for delivery"
                    <span style={{ color: BRAND.indigoBright }}> + keyword boost</span>
                    <br />→ 384-dim embedding → cosine(emb, centroid)
                  </div>
                  <div>
                    <SimBar label="Orders"       score={0.47} color={BRAND.indigo}      delay={630} active />
                    <SimBar label="Promotions"   score={0.22} color={BRAND.indigoBright} delay={645} />
                    <SimBar label="Finance"      score={0.15} color={BRAND.amber}        delay={660} />
                    <SimBar label="Alerts"       score={0.11} color={BRAND.rose}         delay={675} />
                    <SimBar label="Work Tasks"   score={0.07} color={BRAND.teal}         delay={690} />
                  </div>
                </div>
                <div style={{ background: BRAND.bgCard, border: `1px solid ${BRAND.border}`, borderRadius: 10, padding: "12px 16px", opacity: sp(frame, fps, 820) }}>
                  <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 13, color: BRAND.text, lineHeight: 1.6 }}>
                    <strong style={{ color: BRAND.indigo }}>model:</strong> paraphrase-multilingual-MiniLM-L12-v2
                    <br />
                    <strong style={{ color: BRAND.indigo }}>dim:</strong> 384 · threshold: 0.35 · keyword weight: 0.30
                    <br />
                    <strong style={{ color: BRAND.indigo }}>result:</strong> Label = <strong>Orders</strong>, confidence = <strong>0.47</strong>
                  </div>
                </div>
                <div style={{ background: `${BRAND.indigoBright}11`, border: `1px solid ${BRAND.indigoBright}33`, borderRadius: 8, padding: "10px 14px", opacity: sp(frame, fps, 900) }}>
                  <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 12, color: BRAND.indigoBright }}>
                    Language auto-detected: <strong>Taglish (mixed EN+TL)</strong>
                    <br />Same model — 50+ languages, no separate TL model needed
                  </div>
                </div>
              </>
            )}

            {/* ── Bi-LSTM-CRF panel ── */}
            {phase3 && !phase4 && (
              <>
                <div style={{ background: `${BRAND.amber}18`, border: `1px solid ${BRAND.amber}44`, borderRadius: 10, padding: "14px 18px" }}>
                  <div style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif", fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: BRAND.amber, marginBottom: 10 }}>
                    ② Bi-LSTM-CRF Entity Tagger (v6)
                  </div>
                  <div style={{ fontFamily: "monospace", fontSize: 12, color: BRAND.textMuted, marginBottom: 12 }}>
                    input: "Your parcel is out for delivery today"
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
                    <BioChip token="Your"      tag="O"      delay={1220} />
                    <BioChip token="parcel"    tag="O"      delay={1230} />
                    <BioChip token="is"        tag="O"      delay={1240} />
                    <BioChip token="out"       tag="O"      delay={1250} />
                    <BioChip token="for"       tag="O"      delay={1260} />
                    <BioChip token="delivery"  tag="O"      delay={1270} />
                    <BioChip token="today"     tag="B-DATE" delay={1280} />
                  </div>
                  <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 12, color: BRAND.textMuted }}>
                    DATE span detected: <strong style={{ color: BRAND.amber }}>"today"</strong> → deadline urgency
                  </div>
                </div>
                <div style={{ background: BRAND.bgCard, border: `1px solid ${BRAND.border}`, borderRadius: 10, padding: "12px 16px", opacity: sp(frame, fps, 1440) }}>
                  <div style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif", fontSize: 11, color: BRAND.textDim, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 8 }}>Priority scoring</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                    {[
                      { label: "Category base priority (Orders)", val: "+2", color: BRAND.indigo },
                      { label: "Deadline detected (+DATE span)",  val: "+2", color: BRAND.amber },
                      { label: "Sender role (no role assigned)",  val: "+0", color: BRAND.textDim },
                      { label: "VIP flag",                        val: "+0", color: BRAND.textDim },
                    ].map((r, i) => (
                      <div key={i} style={{ display: "flex", justifyContent: "space-between", fontFamily: "system-ui, sans-serif", fontSize: 12, opacity: sp(frame, fps, 1460 + i * 20) }}>
                        <span style={{ color: BRAND.textMuted }}>{r.label}</span>
                        <span style={{ color: r.color, fontWeight: 700 }}>{r.val}</span>
                      </div>
                    ))}
                    <div style={{ borderTop: `1px solid ${BRAND.border}`, marginTop: 4, paddingTop: 6, display: "flex", justifyContent: "space-between", fontFamily: "system-ui, sans-serif", fontSize: 14, fontWeight: 700, opacity: sp(frame, fps, 1540) }}>
                      <span style={{ color: BRAND.text }}>Final priority</span>
                      <span style={{ color: BRAND.amber }}>P4 — High</span>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* ── Rocchio panel ── */}
            {phase4 && !phase5 && (
              <>
                <div style={{ background: `${BRAND.teal}18`, border: `1px solid ${BRAND.teal}44`, borderRadius: 10, padding: "14px 18px" }}>
                  <div style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif", fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: BRAND.teal, marginBottom: 10 }}>
                    ③ Rocchio Feedback (adaptive centroids)
                  </div>
                  <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 13, color: BRAND.textMuted, marginBottom: 14, lineHeight: 1.6 }}>
                    User clicks <strong style={{ color: BRAND.teal }}>"Correct label"</strong> on any email.
                    No retraining — centroid shifts instantly in O(d) time.
                  </div>
                  <div style={{ background: BRAND.bgPanel, borderRadius: 8, padding: "10px 14px", marginBottom: 10 }}>
                    <div style={{ fontFamily: "monospace", fontSize: 13, color: BRAND.indigoBright, lineHeight: 2 }}>
                      <span style={{ color: BRAND.textDim }}>positive:</span>  c_correct   = normalize(c + <strong style={{ color: BRAND.green }}>α</strong>·e)
                      <br />
                      <span style={{ color: BRAND.textDim }}>negative:</span>  c_incorrect = normalize(c − <strong style={{ color: BRAND.rose }}>β</strong>·e)
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 24, fontFamily: "system-ui, sans-serif", fontSize: 13 }}>
                    <div><span style={{ color: BRAND.textDim }}>α = </span><strong style={{ color: BRAND.green }}>0.20</strong></div>
                    <div><span style={{ color: BRAND.textDim }}>β = </span><strong style={{ color: BRAND.rose }}>0.15</strong></div>
                    <div><span style={{ color: BRAND.textDim }}>d = </span><strong style={{ color: BRAND.indigoBright }}>384</strong></div>
                    <div><span style={{ color: BRAND.textDim }}>γ = </span><strong style={{ color: BRAND.textDim }}>none</strong></div>
                  </div>
                </div>
                <div style={{ background: BRAND.bgCard, border: `1px solid ${BRAND.border}`, borderRadius: 10, padding: "12px 16px", opacity: sp(frame, fps, 1900) }}>
                  <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 13, color: BRAND.text, lineHeight: 1.6 }}>
                    <strong style={{ color: BRAND.teal }}>Effect:</strong> Every correction nudges the category centroid toward the corrected email's embedding. Next similar email is classified correctly — without touching the SBERT model.
                  </div>
                </div>
                <div style={{ background: `${BRAND.green}11`, border: `1px solid ${BRAND.green}33`, borderRadius: 8, padding: "10px 14px", opacity: sp(frame, fps, 1950) }}>
                  <div style={{ fontFamily: "monospace", fontSize: 11, color: BRAND.green }}>
                    complexity: O(d) per correction · d=384 · no GPU required
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* ── Phase 1 footer: algo badge strip ─────────────────────────────── */}
      {!phase2 && (
        <div
          style={{
            position: "absolute",
            bottom: 24,
            left: 48,
            right: 48,
            display: "flex",
            gap: 16,
          }}
        >
          <AlgoBadge n="1" label="SBERT + Keyword Classifier" color={BRAND.indigo}      delay={80} />
          <AlgoBadge n="2" label="Bi-LSTM-CRF Tagger"         color={BRAND.amber}       delay={100} />
          <AlgoBadge n="3" label="Rocchio Feedback"            color={BRAND.teal}        delay={120} />
        </div>
      )}

      {/* ── Phase 5 footer: summary ───────────────────────────────────────── */}
      {phase5 && (
        <div
          style={{
            position: "absolute",
            bottom: 20,
            left: 48,
            right: 48,
            opacity: p5prog,
            display: "flex",
            gap: 16,
            justifyContent: "center",
          }}
        >
          {[
            { label: "77% accuracy",           color: BRAND.indigo },
            { label: "3 languages",             color: BRAND.teal },
            { label: "O(d) feedback updates",   color: BRAND.amber },
            { label: "real Taglish emails",      color: BRAND.indigoBright },
          ].map((s) => (
            <div
              key={s.label}
              style={{
                background: `${s.color}18`,
                border: `1px solid ${s.color}44`,
                borderRadius: 6,
                padding: "6px 16px",
                fontFamily: "system-ui, sans-serif",
                fontSize: 13,
                fontWeight: 600,
                color: s.color,
              }}
            >
              {s.label}
            </div>
          ))}
        </div>
      )}
    </AbsoluteFill>
  );
};
