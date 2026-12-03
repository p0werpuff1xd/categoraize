import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND, DATASET, CATEGORY_META } from "../constants";
import { Title } from "../components/Title";
import { DonutChart, BarChart } from "../components/ChartBar";

const SplitBar: React.FC<{ delay: number }> = ({ delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const prog = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 20, stiffness: 60 } });

  const splits = [
    { label: "Train", n: 300, pct: 300 / 430, color: BRAND.indigo },
    { label: "Dev",   n: 30,  pct: 30 / 430,  color: BRAND.teal  },
    { label: "Test",  n: 100, pct: 100 / 430,  color: BRAND.amber },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, opacity: prog, transform: `translateY(${interpolate(prog, [0, 1], [20, 0])}px)` }}>
      <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 14, color: BRAND.textMuted, letterSpacing: "0.08em", textTransform: "uppercase" }}>
        Dataset Splits
      </div>
      <div style={{ display: "flex", height: 40, borderRadius: 8, overflow: "hidden", width: "100%" }}>
        {splits.map((s) => (
          <div
            key={s.label}
            style={{
              flex: s.pct * prog,
              background: s.color,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: "system-ui, sans-serif",
              fontSize: 14,
              fontWeight: 700,
              color: BRAND.bg,
              minWidth: 0,
              overflow: "hidden",
              whiteSpace: "nowrap",
            }}
          >
            {s.label} {s.n}
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 24 }}>
        {splits.map((s) => (
          <div key={s.label} style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <div style={{ width: 10, height: 10, borderRadius: 2, background: s.color }} />
            <span style={{ fontFamily: "system-ui, sans-serif", fontSize: 14, color: BRAND.textMuted }}>
              {s.label}: <strong style={{ color: BRAND.text }}>{s.n}</strong> ({((s.pct) * 100).toFixed(0)}%)
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const DatasetScene: React.FC = () => {
  const frame = useCurrentFrame();

  const phase2 = frame > 300;
  const phase3 = frame > 600;

  return (
    <AbsoluteFill style={{ background: BRAND.bg }}>
      <div style={{ padding: "60px 120px", display: "flex", flexDirection: "column", gap: 40, height: "100%" }}>
        <Title eyebrow="Section 2 — Dataset" headline="Where the data comes from" delay={0} size="md" />

        {/* Top row: language + category donuts */}
        <div style={{ display: "flex", gap: 80, alignItems: "flex-start" }}>
          {/* Language distribution */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 14, color: BRAND.textMuted, letterSpacing: "0.08em", textTransform: "uppercase" }}>
              Language Distribution (test set)
            </div>
            <DonutChart
              segments={[
                { label: "English",  value: 34, color: BRAND.indigo     },
                { label: "Taglish",  value: 33, color: BRAND.teal       },
                { label: "Filipino", value: 33, color: BRAND.indigoBright },
              ]}
              size={200}
              delay={40}
            />
          </div>

          {/* Category bar chart */}
          {phase2 && (
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 14, color: BRAND.textMuted, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 16 }}>
                Category Distribution (test set, n=100)
              </div>
              <BarChart
                data={Object.entries(DATASET.testCategoryCount).map(([k, v]) => ({
                  label: CATEGORY_META[k]?.label ?? k,
                  value: v,
                  color: CATEGORY_META[k]?.color ?? BRAND.indigo,
                }))}
                maxValue={16}
                height={160}
                delay={0}
                showValues
              />
            </div>
          )}
        </div>

        {/* Split breakdown */}
        {phase2 && <SplitBar delay={0} />}

        {/* Key notes */}
        {phase3 && (
          <div style={{ display: "flex", gap: 20 }}>
            {[
              {
                title: "Synthetic + Human",
                body: "Training data combines LLM-generated emails with human-reviewed ground truth (human_reviewed=true).",
                color: BRAND.indigo,
              },
              {
                title: "Frozen Test Split",
                body: "Test set (n=100) was frozen before evaluation. No hyperparameters were tuned using test data.",
                color: BRAND.teal,
              },
              {
                title: "Balanced Languages",
                body: "Equal distribution (~⅓ each) across English, Filipino, and Taglish ensures fair cross-lingual evaluation.",
                color: BRAND.amber,
              },
            ].map((card, i) => {
              const { fps } = useVideoConfig();
              const prog = spring({ frame: Math.max(0, frame - i * 15), fps, config: { damping: 18, stiffness: 60 } });
              return (
                <div
                  key={card.title}
                  style={{
                    flex: 1,
                    background: BRAND.bgCard,
                    border: `1px solid ${card.color}33`,
                    borderTop: `3px solid ${card.color}`,
                    borderRadius: 10,
                    padding: "16px 20px",
                    opacity: prog,
                    transform: `translateY(${interpolate(prog, [0, 1], [20, 0])}px)`,
                  }}
                >
                  <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 15, fontWeight: 700, color: card.color, marginBottom: 8 }}>
                    {card.title}
                  </div>
                  <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 14, color: BRAND.textMuted, lineHeight: 1.5 }}>
                    {card.body}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
