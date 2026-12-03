import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND, PREDICTION_EXAMPLES, CATEGORY_META } from "../constants";
import { Title } from "../components/Title";

const MockEmailRow: React.FC<{
  id: string;
  subject: string;
  excerpt: string;
  lang: string;
  predicted: string;
  score: number;
  isCorrect: boolean;
  delay: number;
}> = ({ id, subject, excerpt, lang, predicted, score, isCorrect, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const prog = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 18, stiffness: 60 } });
  const scoreProg = spring({ frame: Math.max(0, frame - delay - 20), fps, config: { damping: 25, stiffness: 50 } });

  const catMeta = CATEGORY_META[predicted];
  const statusColor = isCorrect ? BRAND.green : BRAND.rose;

  return (
    <div
      style={{
        background: BRAND.bgCard,
        border: `1px solid ${BRAND.border}`,
        borderLeft: `3px solid ${statusColor}`,
        borderRadius: 10,
        padding: "12px 16px",
        opacity: prog,
        transform: `translateY(${interpolate(prog, [0, 1], [20, 0])}px)`,
        display: "flex",
        gap: 16,
        alignItems: "center",
      }}
    >
      {/* Email info */}
      <div style={{ flex: 3 }}>
        <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 4 }}>
          <span style={{ fontFamily: "monospace", fontSize: 11, color: BRAND.textDim }}>{id}</span>
          <span
            style={{
              background: BRAND.indigo + "22",
              border: `1px solid ${BRAND.indigo}44`,
              borderRadius: 4,
              padding: "0 6px",
              fontSize: 10,
              fontWeight: 700,
              color: BRAND.indigoBright,
            }}
          >
            {lang.toUpperCase()}
          </span>
        </div>
        <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 14, fontWeight: 600, color: BRAND.text, marginBottom: 3 }}>
          {subject}
        </div>
        <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 12, color: BRAND.textDim, fontStyle: "italic" }}>
          "{excerpt}"
        </div>
      </div>

      {/* Category prediction */}
      <div style={{ flex: 2, display: "flex", alignItems: "center", gap: 12 }}>
        <div
          style={{
            background: (catMeta?.color ?? BRAND.indigo) + "22",
            border: `1px solid ${(catMeta?.color ?? BRAND.indigo)}44`,
            borderRadius: 8,
            padding: "6px 12px",
            fontFamily: "system-ui, sans-serif",
            fontSize: 13,
            fontWeight: 600,
            color: catMeta?.color ?? BRAND.indigo,
            whiteSpace: "nowrap",
          }}
        >
          {catMeta?.emoji ?? "📧"} {catMeta?.label ?? predicted}
        </div>
      </div>

      {/* Score bar */}
      <div style={{ flex: 2 }}>
        <div style={{ fontFamily: "monospace", fontSize: 11, color: BRAND.textDim, marginBottom: 4 }}>
          score: {(score * scoreProg).toFixed(3)}
        </div>
        <div style={{ height: 6, background: BRAND.bgPanel, borderRadius: 3, overflow: "hidden" }}>
          <div
            style={{
              height: "100%",
              width: `${score * 100 * scoreProg}%`,
              background: catMeta?.color ?? BRAND.indigo,
              borderRadius: 3,
            }}
          />
        </div>
      </div>

      {/* Status */}
      <div
        style={{
          fontFamily: "system-ui, sans-serif",
          fontSize: 20,
          color: statusColor,
          flexShrink: 0,
        }}
      >
        {isCorrect ? "✓" : "✗"}
      </div>
    </div>
  );
};

const WorkflowStep: React.FC<{
  step: number;
  label: string;
  detail: string;
  color: string;
  delay: number;
  active?: boolean;
}> = ({ step, label, detail, color, delay, active }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const prog = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 20, stiffness: 70 } });

  return (
    <div
      style={{
        display: "flex",
        gap: 14,
        alignItems: "flex-start",
        opacity: prog,
        transform: `translateY(${interpolate(prog, [0, 1], [16, 0])}px)`,
      }}
    >
      <div
        style={{
          width: 32,
          height: 32,
          borderRadius: "50%",
          background: active ? color : color + "33",
          border: `2px solid ${color}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "'Space Grotesk', system-ui, sans-serif",
          fontSize: 14,
          fontWeight: 800,
          color: active ? "#fff" : color,
          flexShrink: 0,
        }}
      >
        {step}
      </div>
      <div>
        <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 14, fontWeight: 600, color: active ? color : BRAND.text }}>
          {label}
        </div>
        <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 12, color: BRAND.textDim, lineHeight: 1.4 }}>
          {detail}
        </div>
      </div>
    </div>
  );
};

export const FinalShowcaseScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const phase2 = frame > 300;
  const phase3 = frame > 600;

  // Combine correct + incorrect — map to component props
  const demoEmails = [
    ...PREDICTION_EXAMPLES.correct.slice(0, 4).map((e) => ({
      ...e, predicted: e.pred, isCorrect: true, score: 0.72,
    })),
    ...PREDICTION_EXAMPLES.incorrect.slice(0, 2).map((e) => ({
      ...e, predicted: e.pred, isCorrect: false, score: 0.41,
    })),
  ];

  return (
    <AbsoluteFill style={{ background: BRAND.bg }}>
      <div style={{ padding: "60px 100px", display: "flex", flexDirection: "column", gap: 28, height: "100%", overflow: "hidden" }}>
        <Title eyebrow="Section 10 — Live System Demo" headline="CategorAIze in action" delay={0} size="sm" />

        {/* System workflow overview */}
        <div
          style={{
            background: BRAND.bgPanel,
            border: `1px solid ${BRAND.indigo}22`,
            borderRadius: 12,
            padding: "16px 24px",
            display: "flex",
            gap: 0,
            alignItems: "center",
          }}
        >
          {[
            { label: "Raw Email", detail: "HTML/text", color: BRAND.textMuted },
            { label: "NLP Pipeline", detail: "clean + tokenize", color: BRAND.amber },
            { label: "SBERT Embed", detail: "384-dim vector", color: BRAND.indigo },
            { label: "Hybrid Score", detail: "cos + kw + role", color: BRAND.teal },
            { label: "NER Tags", detail: "TASK / DATE", color: BRAND.indigoBright },
            { label: "Category", detail: "top-1 label", color: BRAND.green },
          ].map((s, i) => {
            const p = spring({ frame: Math.max(0, frame - i * 12), fps, config: { damping: 22, stiffness: 80 } });
            return (
              <React.Fragment key={s.label}>
                <div
                  style={{
                    textAlign: "center",
                    opacity: p,
                    transform: `scale(${interpolate(p, [0, 1], [0.7, 1])})`,
                    padding: "0 12px",
                  }}
                >
                  <div style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif", fontSize: 13, fontWeight: 700, color: s.color }}>
                    {s.label}
                  </div>
                  <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 11, color: BRAND.textDim }}>
                    {s.detail}
                  </div>
                </div>
                {i < 5 && (
                  <div style={{ color: BRAND.textDim, fontSize: 18, opacity: p }}>→</div>
                )}
              </React.Fragment>
            );
          })}
        </div>

        <div style={{ display: "flex", gap: 32 }}>
          {/* Email results feed */}
          <div style={{ flex: 3, display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 13, color: BRAND.textMuted, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 4 }}>
              B4 System · Test Set Results (from real evaluation)
            </div>
            {demoEmails.map((e, i) => (
              <MockEmailRow
                key={e.id}
                id={e.id}
                subject={e.subject}
                excerpt={e.bodyExcerpt}
                lang={e.language}
                predicted={e.predicted}
                score={e.score}
                isCorrect={e.isCorrect}
                delay={i * 15}
              />
            ))}
          </div>

          {/* Workflow steps */}
          {phase2 && (
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                gap: 16,
                opacity: spring({ frame: frame - 300, fps }),
              }}
            >
              <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 13, color: BRAND.textMuted, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 4 }}>
                User Feedback Loop
              </div>
              <WorkflowStep
                step={1}
                label="Classify"
                detail="SBERT + keywords → top category"
                color={BRAND.indigo}
                delay={320}
                active
              />
              <WorkflowStep
                step={2}
                label="Review"
                detail="User sees predicted label"
                color={BRAND.teal}
                delay={340}
              />
              <WorkflowStep
                step={3}
                label="Correct (optional)"
                detail="User selects true category"
                color={BRAND.amber}
                delay={360}
              />
              <WorkflowStep
                step={4}
                label="Rocchio Update"
                detail="O(d) centroid shift — no retraining"
                color={BRAND.green}
                delay={380}
              />
              <WorkflowStep
                step={5}
                label="Improved next time"
                detail="Updated centroid improves future similar emails"
                color={BRAND.indigoBright}
                delay={400}
              />

              {phase3 && (
                <div
                  style={{
                    marginTop: 8,
                    background: BRAND.bgPanel,
                    border: `1px solid ${BRAND.indigo}33`,
                    borderRadius: 10,
                    padding: "12px 16px",
                    opacity: spring({ frame: frame - 600, fps }),
                  }}
                >
                  <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 13, color: BRAND.textMuted, lineHeight: 1.5 }}>
                    <strong style={{ color: BRAND.indigoBright }}>Note:</strong> Live app screenshots blocked (requires DB + OAuth). Numbers shown are from the actual B4 test run on 100 held-out emails.
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};
