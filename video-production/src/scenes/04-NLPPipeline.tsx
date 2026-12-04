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

const sp = (frame: number, fps: number, delay = 0, cfg = { damping: 20, stiffness: 60 }) =>
  spring({ frame: Math.max(0, frame - delay), fps, config: cfg });

const SimBar: React.FC<{ label: string; score: number; color: string; delay: number; active?: boolean }> = ({
  label, score, color, delay, active,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = sp(frame, fps, delay);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
      <div style={{ width: 130, fontFamily: "system-ui, sans-serif", fontSize: 13, color: active ? BRAND.text : BRAND.textMuted, fontWeight: active ? 700 : 400, textAlign: "right", flexShrink: 0 }}>
        {label}
      </div>
      <div style={{ flex: 1, background: BRAND.bgPanel, borderRadius: 4, height: 10, overflow: "hidden" }}>
        <div style={{ width: `${interpolate(p, [0, 1], [0, score * 100])}%`, height: "100%", background: active ? color : `${color}66`, borderRadius: 4 }} />
      </div>
      <div style={{ width: 42, fontFamily: "system-ui, sans-serif", fontSize: 13, color: active ? color : BRAND.textDim, fontWeight: active ? 700 : 400 }}>
        {score.toFixed(2)}
      </div>
    </div>
  );
};

const BioChip: React.FC<{ token: string; tag: string; delay: number }> = ({ token, tag, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = sp(frame, fps, delay);
  const tagColors: Record<string, string> = {
    "B-TASK": BRAND.indigo, "I-TASK": BRAND.indigoBright,
    "B-DATE": BRAND.amber, "I-DATE": `${BRAND.amber}bb`,
    "O": BRAND.textDim,
  };
  const color = tagColors[tag] ?? BRAND.textDim;
  return (
    <div style={{
      display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 3,
      marginRight: 8, marginBottom: 8,
      opacity: p,
      transform: `translateY(${interpolate(p, [0, 1], [12, 0])}px)`,
    }}>
      <div style={{ background: `${color}22`, border: `1px solid ${color}55`, borderRadius: 5, padding: "5px 8px", fontFamily: "monospace", fontSize: 13, color: BRAND.text }}>
        {token}
      </div>
      <div style={{ fontFamily: "monospace", fontSize: 10, color, fontWeight: 700 }}>{tag}</div>
    </div>
  );
};

const ScoreRow: React.FC<{ label: string; value: string; color: string; delay: number }> = ({ label, value, color, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = sp(frame, fps, delay);
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "7px 0", borderBottom: `1px solid ${BRAND.border}`, opacity: p }}>
      <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 14, color: BRAND.textMuted }}>{label}</div>
      <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 14, fontWeight: 700, color }}>{value}</div>
    </div>
  );
};

export const NLPPipeline: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const phase2 = frame >= 300;
  const phase3 = frame >= 600;
  const phase4 = frame >= 900;

  const headerP = sp(frame, fps, 0);

  return (
    <AbsoluteFill style={{ background: BRAND.bg }}>
      <div style={{ padding: "48px 60px", display: "flex", flexDirection: "column", gap: 24, height: "100%", overflow: "hidden" }}>

        <div style={{ opacity: headerP, transform: `translateY(${interpolate(headerP, [0, 1], [20, 0])}px)` }}>
          <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: BRAND.textDim, marginBottom: 6 }}>
            NLP Pipeline — Live System Application
          </div>
          <div style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif", fontSize: 36, fontWeight: 800, color: BRAND.text, letterSpacing: "-0.02em" }}>
            How an email becomes a priority score
          </div>
        </div>

        {/* Phase 1 — Email arrives */}
        {!phase2 && (
          <div style={{ display: "flex", gap: 24, flex: 1 }}>
            <div style={{ flex: 1.1, borderRadius: 12, overflow: "hidden", border: `2px solid ${BRAND.indigo}44`, opacity: sp(frame, fps, 20) }}>
              <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 11, fontWeight: 700, color: BRAND.indigoBright, padding: "7px 14px", background: BRAND.bgPanel, borderBottom: `1px solid ${BRAND.border}`, letterSpacing: "0.08em", textTransform: "uppercase" }}>
                Live App — Priority Inbox
              </div>
              <Img src={staticFile("priority-inbox.png")} style={{ width: "100%", display: "block" }} />
            </div>
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 16, justifyContent: "center", opacity: sp(frame, fps, 60) }}>
              <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 20, fontWeight: 700, color: BRAND.text }}>Step 1: Email arrives</div>
              <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 15, color: BRAND.textMuted, lineHeight: 1.7 }}>
                A new email lands in the inbox. The NLP pipeline runs <strong style={{ color: BRAND.indigoBright }}>automatically</strong> — classifying its category, detecting task/deadline tokens, and looking up the sender's role.
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                {["SBERT Classifier", "Bi-LSTM-CRF Tagger", "Rocchio Memory"].map((tag, i) => {
                  const p = sp(frame, fps, 90 + i * 20);
                  return (
                    <div key={tag} style={{ background: `${BRAND.indigo}22`, border: `1px solid ${BRAND.indigo}44`, borderRadius: 7, padding: "6px 12px", fontFamily: "system-ui, sans-serif", fontSize: 12, fontWeight: 600, color: BRAND.indigoBright, opacity: p }}>
                      {tag}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Phase 2 — SBERT classifies */}
        {phase2 && !phase3 && (
          <div style={{ display: "flex", gap: 24, flex: 1 }}>
            <div style={{ flex: 1, background: BRAND.bgCard, border: `1px solid ${BRAND.indigo}44`, borderRadius: 12, padding: "20px 24px" }}>
              <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: BRAND.indigoBright, marginBottom: 14 }}>
                Algorithm 1 — SBERT Classifier
              </div>
              <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 13, color: BRAND.textDim, marginBottom: 16 }}>
                paraphrase-multilingual-MiniLM-L12-v2 · 384-dim · cosine similarity to category centroids
              </div>
              <SimBar label="Orders" score={0.47} color={BRAND.indigo} delay={300} active />
              <SimBar label="Promotions" score={0.22} color={BRAND.indigo} delay={320} />
              <SimBar label="Finance" score={0.15} color={BRAND.indigo} delay={340} />
              <SimBar label="Alerts" score={0.11} color={BRAND.indigo} delay={360} />
              <SimBar label="Work Tasks" score={0.07} color={BRAND.indigo} delay={380} />
              <div style={{ marginTop: 16, background: `${BRAND.indigo}18`, borderRadius: 8, padding: "10px 14px", fontFamily: "system-ui, sans-serif", fontSize: 13, color: BRAND.indigoBright, opacity: sp(frame, fps, 420) }}>
                → Category: <strong>Orders</strong> (base priority: P3, +2 for category)
              </div>
            </div>
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 14, justifyContent: "center", opacity: sp(frame, fps, 310) }}>
              <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 20, fontWeight: 700, color: BRAND.text }}>Step 2: Category classification</div>
              <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 15, color: BRAND.textMuted, lineHeight: 1.7 }}>
                The email subject + body is encoded into a 384-dimensional vector. Cosine similarity is computed against all stored category centroids. <strong style={{ color: BRAND.indigoBright }}>Orders wins at 0.47</strong>.
              </div>
              <div style={{ background: BRAND.bgCard, border: `1px solid ${BRAND.border}`, borderRadius: 8, padding: "12px 16px", fontFamily: "monospace", fontSize: 12, color: BRAND.textMuted, opacity: sp(frame, fps, 380) }}>
                e = sbert.encode("Your Lazada order has shipped")<br />
                similarity = cosine(e, category_centroids)<br />
                label = argmax(similarity)  # → "Orders"
              </div>
            </div>
          </div>
        )}

        {/* Phase 3 — Bi-LSTM-CRF tags */}
        {phase3 && !phase4 && (
          <div style={{ display: "flex", gap: 24, flex: 1 }}>
            <div style={{ flex: 1, background: BRAND.bgCard, border: `1px solid ${BRAND.amber}44`, borderRadius: 12, padding: "20px 24px" }}>
              <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: BRAND.amber, marginBottom: 14 }}>
                Algorithm 2 — Bi-LSTM-CRF Tagger v6
              </div>
              <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 13, color: BRAND.textDim, marginBottom: 16 }}>
                BIO sequence labeling — detects TASK and DATE spans in the email body
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", marginBottom: 16 }}>
                {[
                  { token: "Submit", tag: "B-TASK" },
                  { token: "report", tag: "I-TASK" },
                  { token: "by", tag: "O" },
                  { token: "Friday", tag: "B-DATE" },
                  { token: "5PM", tag: "I-DATE" },
                  { token: ".", tag: "O" },
                ].map((chip, i) => (
                  <BioChip key={`${chip.token}${i}`} token={chip.token} tag={chip.tag} delay={600 + i * 18} />
                ))}
              </div>
              <div style={{ background: `${BRAND.amber}18`, borderRadius: 8, padding: "10px 14px", fontFamily: "system-ui, sans-serif", fontSize: 13, color: BRAND.amber, opacity: sp(frame, fps, 730) }}>
                → Deadline detected → Priority boost <strong>+2</strong>
              </div>
            </div>
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 14, justifyContent: "center", opacity: sp(frame, fps, 610) }}>
              <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 20, fontWeight: 700, color: BRAND.text }}>Step 3: Task & deadline tagging</div>
              <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 15, color: BRAND.textMuted, lineHeight: 1.7 }}>
                The sequence model scans for TASK and DATE tokens. Finding a deadline triggers a <strong style={{ color: BRAND.amber }}>+2 priority boost</strong>, surfacing time-sensitive emails higher in the inbox.
              </div>
              <div>
                <ScoreRow label="Category (Orders)" value="+2" color={BRAND.indigo} delay={700} />
                <ScoreRow label="Deadline detected" value="+2" color={BRAND.amber} delay={730} />
                <ScoreRow label="Sender role (Classmate)" value="+1" color={BRAND.teal} delay={760} />
                <ScoreRow label="VIP flag" value="+0" color={BRAND.textDim} delay={790} />
                <ScoreRow label="Final score → P4" value="5 / 10" color={BRAND.indigoBright} delay={820} />
              </div>
            </div>
          </div>
        )}

        {/* Phase 4 — Rocchio memory + final score */}
        {phase4 && (
          <div style={{ display: "flex", gap: 24, flex: 1 }}>
            <div style={{ flex: 1.1, borderRadius: 12, overflow: "hidden", border: `2px solid ${BRAND.teal}44`, opacity: sp(frame, fps, 905) }}>
              <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 11, fontWeight: 700, color: BRAND.teal, padding: "7px 14px", background: BRAND.bgPanel, borderBottom: `1px solid ${BRAND.border}`, letterSpacing: "0.08em", textTransform: "uppercase" }}>
                Live App — Email Detail · Priority Breakdown
              </div>
              <Img src={staticFile("email-detail.png")} style={{ width: "100%", display: "block" }} />
            </div>
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 14, justifyContent: "center", opacity: sp(frame, fps, 910) }}>
              <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 20, fontWeight: 700, color: BRAND.text }}>Step 4: Rocchio memory lookup</div>
              <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 15, color: BRAND.textMuted, lineHeight: 1.7 }}>
                Before finalizing, Rocchio checks the user-adapted centroids. Any previous corrections to the <strong style={{ color: BRAND.teal }}>Orders</strong> category already shifted the centroid, making the classifier smarter than the last run.
              </div>
              <div style={{ background: BRAND.bgCard, border: `1px solid ${BRAND.teal}33`, borderRadius: 8, padding: "12px 16px", fontFamily: "monospace", fontSize: 12, color: BRAND.textMuted, opacity: sp(frame, fps, 970) }}>
                c_new = normalize(c_old + α·e_feedback)<br />
                α = 0.20 · β = 0.15 · no γ (no forgetting)<br />
                O(d) per correction · d = 384
              </div>
              <div style={{ background: `${BRAND.teal}18`, border: `1px solid ${BRAND.teal}44`, borderRadius: 8, padding: "10px 14px", fontFamily: "system-ui, sans-serif", fontSize: 14, fontWeight: 700, color: BRAND.teal, opacity: sp(frame, fps, 1050) }}>
                Result shown in Email Detail → Priority: P4
              </div>
            </div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
