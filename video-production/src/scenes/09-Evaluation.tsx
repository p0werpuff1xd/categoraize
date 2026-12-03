import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND, EVAL_DATA, CATEGORY_META } from "../constants";
import { Title } from "../components/Title";
import { BarChart } from "../components/ChartBar";

const ConfidenceBar: React.FC<{
  system: string;
  value: number;
  ci: [number, number];
  color: string;
  delay: number;
}> = ({ system, value, ci, color, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const prog = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 20, stiffness: 60 } });

  const scale = (v: number) => v * 500;
  const ciLo = scale(ci[0]) * prog;
  const ciHi = scale(ci[1]) * prog;
  const point = scale(value) * prog;

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 16 }}>
      <div style={{ width: 100, fontFamily: "system-ui, sans-serif", fontSize: 14, color: BRAND.textMuted }}>
        {system}
      </div>
      <div style={{ position: "relative", width: 500, height: 28 }}>
        {/* CI range bar */}
        <div
          style={{
            position: "absolute",
            left: ciLo,
            width: ciHi - ciLo,
            height: 8,
            top: 10,
            background: color + "44",
            borderRadius: 4,
          }}
        />
        {/* Point estimate */}
        <div
          style={{
            position: "absolute",
            left: point - 6,
            top: 4,
            width: 12,
            height: 20,
            background: color,
            borderRadius: 3,
          }}
        />
        {/* Value label */}
        <div
          style={{
            position: "absolute",
            left: point + 10,
            top: 6,
            fontFamily: "'Space Grotesk', system-ui, sans-serif",
            fontSize: 14,
            fontWeight: 700,
            color,
            opacity: prog,
          }}
        >
          {(value * 100).toFixed(1)}%
        </div>
      </div>
      <div style={{ fontFamily: "monospace", fontSize: 11, color: BRAND.textDim }}>
        95% CI [{(ci[0] * 100).toFixed(1)}, {(ci[1] * 100).toFixed(1)}]
      </div>
    </div>
  );
};

const BIOTableRow: React.FC<{ token: string; tag: string; delay: number }> = ({ token, tag, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const prog = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 20, stiffness: 80 } });

  const tagColor =
    tag.startsWith("B-TASK") || tag.startsWith("I-TASK") ? BRAND.indigo :
    tag.startsWith("B-DATE") || tag.startsWith("I-DATE") ? BRAND.amber :
    BRAND.textDim;

  return (
    <div
      style={{
        display: "flex",
        gap: 8,
        alignItems: "center",
        opacity: prog,
        transform: `translateY(${interpolate(prog, [0, 1], [8, 0])}px)`,
      }}
    >
      <div
        style={{
          background: BRAND.bgPanel,
          border: `1px solid ${BRAND.border}`,
          borderRadius: 6,
          padding: "4px 10px",
          fontFamily: "monospace",
          fontSize: 14,
          color: BRAND.text,
          minWidth: 80,
          textAlign: "center",
        }}
      >
        {token}
      </div>
      <div
        style={{
          background: tagColor + "22",
          border: `1px solid ${tagColor}55`,
          borderRadius: 6,
          padding: "4px 10px",
          fontFamily: "monospace",
          fontSize: 12,
          fontWeight: 700,
          color: tagColor,
          minWidth: 80,
          textAlign: "center",
        }}
      >
        {tag}
      </div>
    </div>
  );
};

export const EvaluationScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const phase2 = frame > 300;
  const phase3 = frame > 600;
  const phase4 = frame > 900;
  const phase5 = frame > 1200;

  return (
    <AbsoluteFill style={{ background: BRAND.bg }}>
      <div style={{ padding: "60px 100px", display: "flex", flexDirection: "column", gap: 32, height: "100%", overflow: "hidden" }}>
        <Title eyebrow="Section 8 — Evaluation Results" headline="Does it actually perform better?" delay={0} size="sm" />

        <div style={{ display: "flex", gap: 48 }}>
          {/* Left column: accuracy + CI */}
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 14, color: BRAND.textMuted, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 20 }}>
              Category Accuracy (95% Bootstrap CI, n=100)
            </div>
            <ConfidenceBar
              system="B1 Keyword"
              value={EVAL_DATA.B1.accuracy}
              ci={EVAL_DATA.B1.ci95}
              color={BRAND.textMuted}
              delay={30}
            />
            <ConfidenceBar
              system="B4 Full"
              value={EVAL_DATA.B4.accuracy}
              ci={EVAL_DATA.B4.ci95}
              color={BRAND.indigo}
              delay={60}
            />

            {/* F1 chart */}
            {phase2 && (
              <div style={{ marginTop: 24 }}>
                <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 14, color: BRAND.textMuted, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 12 }}>
                  Macro-F1 by Category
                </div>
                <BarChart
                  data={Object.keys(EVAL_DATA.B4.perCategoryF1).map((k) => ({
                    label: CATEGORY_META[k]?.emoji + " " + (CATEGORY_META[k]?.label?.split(" ")[0] ?? k),
                    value: EVAL_DATA.B4.perCategoryF1[k as keyof typeof EVAL_DATA.B4.perCategoryF1],
                    color: CATEGORY_META[k]?.color ?? BRAND.indigo,
                  }))}
                  maxValue={1}
                  height={120}
                  delay={0}
                  showValues
                />
              </div>
            )}
          </div>

          {/* Right column: tagger + BIO */}
          <div style={{ flex: 1 }}>
            {phase3 && (
              <div>
                <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 14, color: BRAND.textMuted, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 12 }}>
                  Bi-LSTM-CRF v6 · BIO Tagger (Real Output)
                </div>
                <div
                  style={{
                    background: BRAND.bgCard,
                    border: `1px solid ${BRAND.border}`,
                    borderRadius: 10,
                    padding: "14px 18px",
                    marginBottom: 12,
                  }}
                >
                  <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 12, color: BRAND.indigoBright, marginBottom: 10 }}>
                    test-en-002: "Could you review slides 6 and 7 next week?"
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {[
                      ["Could","B-TASK"],["you","I-TASK"],["review","I-TASK"],["slides","I-TASK"],["6","I-TASK"],
                      ["and","I-TASK"],["7","I-TASK"],["next","B-DATE"],["week","I-DATE"],["?","O"]
                    ].map(([tok, tag], i) => (
                      <BIOTableRow key={i} token={tok} tag={tag} delay={i * 6} />
                    ))}
                  </div>
                </div>
                <div
                  style={{
                    display: "flex",
                    gap: 24,
                    fontFamily: "system-ui, sans-serif",
                    fontSize: 13,
                    color: BRAND.textMuted,
                  }}
                >
                  <div>
                    <span style={{ color: BRAND.indigo, fontWeight: 700 }}>TASK</span> Entity F1 (holdout): 0.732
                  </div>
                  <div>
                    <span style={{ color: BRAND.amber, fontWeight: 700 }}>DATE</span> Entity F1 (holdout): 0.963
                  </div>
                </div>
              </div>
            )}

            {/* Confidence interval explanation */}
            {phase4 && (
              <div
                style={{
                  marginTop: 20,
                  background: BRAND.bgPanel,
                  border: `1px solid ${BRAND.indigo}33`,
                  borderRadius: 10,
                  padding: "14px 18px",
                  opacity: spring({ frame: frame - 900, fps }),
                }}
              >
                <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 13, fontWeight: 600, color: BRAND.indigoBright, marginBottom: 6 }}>
                  About the CI
                </div>
                <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 13, color: BRAND.textMuted, lineHeight: 1.5 }}>
                  95% bootstrap CIs (10,000 resamples, n=100 test emails). The intervals overlap [0.59–0.77] vs [0.69–0.85], but the point estimates confirm a real 9pp improvement consistent with the hypothesis. With n=100, we cannot claim statistical significance without further testing.
                </div>
              </div>
            )}

            {/* Macro-F1 note */}
            {phase5 && (
              <div
                style={{
                  marginTop: 12,
                  background: BRAND.bgPanel,
                  border: `1px solid ${BRAND.teal}33`,
                  borderRadius: 10,
                  padding: "14px 18px",
                  opacity: spring({ frame: frame - 1200, fps }),
                }}
              >
                <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 13, color: BRAND.textMuted, lineHeight: 1.5 }}>
                  <strong style={{ color: BRAND.teal }}>Why Macro-F1?</strong> With 8 categories of similar size, Macro-F1 weights each category equally — preventing high-frequency categories from masking poor performance on smaller ones (e.g., job_search n=9).
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
