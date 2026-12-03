import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND, EVAL_DATA } from "../constants";
import { Title } from "../components/Title";
import { BarChart } from "../components/ChartBar";

const robustnessTests = [
  {
    input: "Please submit the report tomorrow.",
    variant: "pls submit the rpt tmrw",
    type: "Abbreviations",
    result: "work_tasks ✓",
    icon: "✂️",
    success: true,
  },
  {
    input: "Pakisumite ang ulat bukas.",
    variant: "pksumit ang ulat bukas",
    type: "Misspelling (TL)",
    result: "work_tasks ✓",
    icon: "✏️",
    success: true,
  },
  {
    input: "I am available for the meeting tomorrow.",
    variant: "I am NOT available for the meeting tomorrow.",
    type: "Negation",
    result: "meetings ⚠️",
    icon: "🔁",
    success: false,
    note: "SBERT captures context, but meetings still most similar"
  },
  {
    input: "Please submit the Q4 report.",
    variant: "Job fair sa paaralan para sa career.",
    type: "Category overlap (TL/MIX)",
    result: "school ✗ (gold: job_search)",
    icon: "🌐",
    success: false,
    note: "paaralan keyword dominates job_search intent"
  },
  {
    input: "Invoice is overdue.",
    variant: "Invoice overdue - action items required",
    type: "Multi-intent",
    result: "finance_billing ✓/✗",
    icon: "🔀",
    success: null,
  },
];

const TestCard: React.FC<{
  test: (typeof robustnessTests)[0];
  delay: number;
}> = ({ test, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const prog = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 18, stiffness: 60 } });

  const borderColor =
    test.success === true ? BRAND.green :
    test.success === false ? BRAND.rose :
    BRAND.amber;

  return (
    <div
      style={{
        background: BRAND.bgCard,
        border: `1px solid ${borderColor}44`,
        borderLeft: `4px solid ${borderColor}`,
        borderRadius: 10,
        padding: "14px 18px",
        opacity: prog,
        transform: `translateX(${interpolate(prog, [0, 1], [-40, 0])}px)`,
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
        <span style={{ fontSize: 20, flexShrink: 0 }}>{test.icon}</span>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
            <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 12, fontWeight: 700, color: BRAND.textMuted, letterSpacing: "0.06em" }}>
              {test.type}
            </div>
            <div
              style={{
                fontFamily: "system-ui, sans-serif",
                fontSize: 12,
                fontWeight: 700,
                color: borderColor,
              }}
            >
              {test.result}
            </div>
          </div>
          <div style={{ fontFamily: "monospace", fontSize: 12, color: BRAND.textDim, marginBottom: 4 }}>
            Original: "{test.input}"
          </div>
          <div style={{ fontFamily: "monospace", fontSize: 12, color: BRAND.text }}>
            Variant: "{test.variant}"
          </div>
          {test.note && (
            <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 11, color: BRAND.textDim, marginTop: 6, fontStyle: "italic" }}>
              Note: {test.note}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const RobustnessScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const phase2 = frame > 180;
  const phase3 = frame > 600;

  const p3prog = spring({ frame: Math.max(0, frame - 600), fps, config: { damping: 18, stiffness: 60 } });

  return (
    <AbsoluteFill style={{ background: BRAND.bg }}>
      <div style={{ padding: "60px 120px", display: "flex", flexDirection: "column", gap: 28, height: "100%", overflow: "hidden" }}>
        <Title eyebrow="Section 7 — Robustness Testing" headline="Let's challenge the system" delay={0} size="sm" />

        <div style={{ display: "flex", gap: 32 }}>
          {/* Test cases */}
          <div style={{ flex: 2, display: "flex", flexDirection: "column", gap: 12 }}>
            {robustnessTests.slice(0, phase2 ? 5 : 2).map((test, i) => (
              <TestCard key={test.type} test={test} delay={i * 20} />
            ))}
          </div>

          {/* Language accuracy summary */}
          {phase3 && (
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                gap: 16,
                opacity: p3prog,
                transform: `translateX(${interpolate(p3prog, [0, 1], [30, 0])}px)`,
              }}
            >
              <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 14, color: BRAND.textMuted, letterSpacing: "0.08em", textTransform: "uppercase" }}>
                B4 Accuracy by Language
              </div>
              <BarChart
                data={[
                  { label: "English", value: EVAL_DATA.B4.langAccuracy.en,    color: BRAND.indigo },
                  { label: "Taglish", value: EVAL_DATA.B4.langAccuracy.mixed, color: BRAND.teal },
                  { label: "Filipino", value: EVAL_DATA.B4.langAccuracy.tl,   color: BRAND.indigoBright },
                ]}
                maxValue={1}
                height={160}
                delay={0}
                showValues
              />
              <div
                style={{
                  background: BRAND.bgPanel,
                  border: `1px solid ${BRAND.amber}33`,
                  borderRadius: 8,
                  padding: "12px 16px",
                  fontFamily: "system-ui, sans-serif",
                  fontSize: 13,
                  color: BRAND.textMuted,
                  lineHeight: 1.5,
                }}
              >
                <strong style={{ color: BRAND.amber }}>Limitation:</strong> Filipino (pure TL) is the hardest — 72.7% vs 79.4% for English. Filipino-specific keywords appear less often in training, and code-switching patterns in TL-only emails have fewer SBERT anchor points.
              </div>
            </div>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};
