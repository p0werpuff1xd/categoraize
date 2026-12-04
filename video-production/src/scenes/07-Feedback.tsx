import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND, MODEL_CONFIG, PREDICTION_EXAMPLES } from "../constants";
import { Title } from "../components/Title";
import { MathBlock, ComplexityBadge } from "../components/MathBlock";
import { EmbeddingViz } from "../components/EmbeddingViz";

const wrongExample = PREDICTION_EXAMPLES.incorrect[0]; // test-en-001: work_tasks → meetings

const _VectorArrow: React.FC<{
  from: { x: number; y: number };
  to: { x: number; y: number };
  color: string;
  label: string;
  delay: number;
}> = ({ from, to, color, label, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const prog = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 20, stiffness: 70 } });
  const mx = from.x + (to.x - from.x) * prog;
  const my = from.y + (to.y - from.y) * prog;

  return (
    <g>
      <line x1={from.x} y1={from.y} x2={mx} y2={my} stroke={color} strokeWidth={3} markerEnd="url(#arrow)" opacity={prog} />
      <text x={(from.x + mx) / 2 + 8} y={(from.y + my) / 2 - 8} fill={color} fontSize={12} fontFamily="system-ui">
        {label}
      </text>
    </g>
  );
};

export const FeedbackScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const phase2 = frame > 180;
  const phase3 = frame > 360;
  const phase4 = frame > 540;
  const phase5 = frame > 720;

  const p2prog = spring({ frame: Math.max(0, frame - 180), fps, config: { damping: 18, stiffness: 60 } });
  const p3prog = spring({ frame: Math.max(0, frame - 360), fps, config: { damping: 18, stiffness: 60 } });
  const p4prog = spring({ frame: Math.max(0, frame - 540), fps, config: { damping: 18, stiffness: 60 } });

  // Animated centroid shift visualization
  const alpha = MODEL_CONFIG.rocchioFeedback.alpha; // 0.20
  const beta = MODEL_CONFIG.rocchioFeedback.beta;   // 0.15

  return (
    <AbsoluteFill style={{ background: BRAND.bg }}>
      <div style={{ padding: "60px 120px", display: "flex", flexDirection: "column", gap: 28, height: "100%", overflow: "hidden" }}>
        <Title eyebrow="Section 6 — Rocchio Feedback" headline="Learning from mistakes" delay={0} size="sm" />

        {/* Misclassification example + live app screenshot side-by-side */}
        <div style={{ display: "flex", gap: 20, alignItems: "flex-start" }}>
          {/* Abstract card (left) */}
          <div
            style={{
              flex: 1,
              background: BRAND.bgCard,
              border: `1px solid ${BRAND.rose}33`,
              borderRadius: 12,
              padding: "16px 20px",
              display: "flex",
              flexDirection: "column",
              gap: 14,
            }}
          >
            <div>
              <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 12, color: BRAND.textDim, marginBottom: 4 }}>
                {wrongExample.id} · {wrongExample.language.toUpperCase()}
              </div>
              <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 16, fontWeight: 600, color: BRAND.text, marginBottom: 8 }}>
                {wrongExample.subject}
              </div>
              <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 14, color: BRAND.textMuted, fontStyle: "italic" }}>
                "{wrongExample.bodyExcerpt}"
              </div>
            </div>
            <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
              <div>
                <div style={{ fontSize: 11, color: BRAND.textDim, marginBottom: 4 }}>Predicted</div>
                <div style={{ background: `${BRAND.rose}22`, border: `1px solid ${BRAND.rose}44`, borderRadius: 8, padding: "6px 14px", fontFamily: "system-ui, sans-serif", fontSize: 14, fontWeight: 700, color: BRAND.rose }}>
                  📅 meetings
                </div>
              </div>
              <div style={{ fontSize: 20, color: BRAND.textDim }}>→</div>
              <div>
                <div style={{ fontSize: 11, color: BRAND.textDim, marginBottom: 4 }}>User corrects to</div>
                <div style={{ background: `${BRAND.green}22`, border: `1px solid ${BRAND.green}44`, borderRadius: 8, padding: "6px 14px", fontFamily: "system-ui, sans-serif", fontSize: 14, fontWeight: 700, color: BRAND.green }}>
                  💼 work_tasks
                </div>
              </div>
            </div>
          </div>

          {/* Live app screenshot (right) — shows the real "Correct label" UI */}
          <div
            style={{
              flex: 1,
              background: BRAND.bgCard,
              border: `2px solid ${BRAND.teal}55`,
              borderRadius: 10,
              overflow: "hidden",
              opacity: spring({ frame: Math.max(0, frame - 20), fps, config: { damping: 20, stiffness: 55 } }),
              transform: `translateY(${interpolate(spring({ frame: Math.max(0, frame - 20), fps, config: { damping: 20, stiffness: 55 } }), [0, 1], [20, 0])}px)`,
            }}
          >
            <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 11, fontWeight: 700, color: BRAND.teal, padding: "7px 14px", background: BRAND.bgPanel, borderBottom: `1px solid ${BRAND.border}`, letterSpacing: "0.08em", textTransform: "uppercase" }}>
              Live App — Email Detail · "Correct label" triggers Rocchio update
            </div>
            <div style={{ position: "relative" }}>
              <Img src={staticFile("screenshots/ss-email-detail.jpg")} style={{ width: "100%", display: "block" }} />
              {/* Annotation over the feedback buttons */}
              {frame > 60 && (
                <div
                  style={{
                    position: "absolute",
                    left: "2%",
                    top: "58%",
                    width: `${interpolate(spring({ frame: frame - 60, fps, config: { damping: 18, stiffness: 60 } }), [0, 1], [0, 70])}%`,
                    height: "14%",
                    border: `2px solid ${BRAND.teal}`,
                    borderRadius: 6,
                    background: `${BRAND.teal}18`,
                    pointerEvents: "none",
                  }}
                />
              )}
              {frame > 80 && (
                <div style={{ position: "absolute", top: "53%", left: "2%", fontFamily: "system-ui, sans-serif", fontSize: 10, fontWeight: 700, color: BRAND.teal, background: BRAND.bg, padding: "2px 7px", borderRadius: 4, border: `1px solid ${BRAND.teal}44`, opacity: interpolate(spring({ frame: frame - 80, fps }), [0, 1], [0, 1]) }}>
                  User clicks "Correct label" here
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Rocchio formulas */}
        {phase2 && (
          <div
            style={{
              opacity: p2prog,
              transform: `translateY(${interpolate(p2prog, [0, 1], [20, 0])}px)`,
              display: "flex",
              gap: 20,
              alignItems: "flex-start",
            }}
          >
            <MathBlock
              formula={`c_correct = normalize(c + α·e)   α = ${alpha}`}
              label="Positive Update (pull toward correction)"
              delay={0}
              size="sm"
            />
            <MathBlock
              formula={`c_incorrect = normalize(c − β·e)   β = ${beta}`}
              label="Negative Update (push away from wrong label)"
              delay={15}
              size="sm"
            />
          </div>
        )}

        {/* Before/After embeddings */}
        {phase3 && (
          <div
            style={{
              opacity: p3prog,
              transform: `translateY(${interpolate(p3prog, [0, 1], [20, 0])}px)`,
              display: "flex",
              gap: 20,
            }}
          >
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 12, color: BRAND.textDim, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 8 }}>
                Before feedback
              </div>
              <EmbeddingViz label="work_tasks centroid (original)" color={BRAND.indigo} delay={0} />
            </div>
            <div style={{ display: "flex", alignItems: "center", fontSize: 28, color: BRAND.indigoBright }}>→</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 12, color: BRAND.green, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 8 }}>
                After feedback
              </div>
              <EmbeddingViz label="work_tasks centroid (shifted +α·e)" color={BRAND.green} delay={10} />
            </div>
          </div>
        )}

        {/* Key properties */}
        {phase4 && (
          <div
            style={{
              display: "flex",
              gap: 20,
              opacity: p4prog,
              transform: `translateY(${interpolate(p4prog, [0, 1], [20, 0])}px)`,
            }}
          >
            <ComplexityBadge
              timeComplexity="O(d)"
              spaceComplexity="O(d)"
              note="d=384 operations per correction — the transformer is never retrained"
              delay={0}
            />
            <div
              style={{
                flex: 1,
                background: BRAND.bgPanel,
                border: `1px solid ${BRAND.border}`,
                borderRadius: 10,
                padding: "14px 18px",
              }}
            >
              <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 14, color: BRAND.textMuted, lineHeight: 1.6 }}>
                <strong style={{ color: BRAND.indigoBright }}>No γ term:</strong> There is no "forgetting" of old training data — only the user-driven adaptive offset is applied.
                Both updated centroids are L2-normalized, keeping them on the unit sphere for consistent cosine comparisons.
              </div>
            </div>
          </div>
        )}

        {/* Verification label */}
        {phase5 && (
          <div
            style={{
              fontFamily: "system-ui, sans-serif",
              fontSize: 11,
              color: BRAND.textDim,
              opacity: spring({ frame: frame - 720, fps }),
            }}
          >
            ✓ VERIFIED FROM SOURCE CODE — fastapi_core/app/algorithms/feedback.py · alpha=0.20, beta=0.15
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
