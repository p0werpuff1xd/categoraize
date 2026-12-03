import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND, EVAL_DATA, CATEGORY_META } from "../constants";
import { Title } from "../components/Title";
import { MathBlock, ComplexityBadge } from "../components/MathBlock";

const AnimatedNumber: React.FC<{ value: number; decimals?: number; unit?: string; color?: string; delay: number; size?: number }> = ({
  value, decimals = 1, unit = "%", color = BRAND.indigo, delay, size = 56
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const prog = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 25, stiffness: 50 } });
  const displayVal = (value * prog * 100).toFixed(decimals);
  return (
    <span style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif", fontSize: size, fontWeight: 800, color }}>
      {displayVal}{unit}
    </span>
  );
};

const SystemCard: React.FC<{
  system: string;
  label: string;
  accuracy: number;
  macroF1?: number;
  color: string;
  delay: number;
  perCat?: Record<string, number>;
}> = ({ system, label, accuracy, macroF1, color, delay, perCat }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const prog = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 18, stiffness: 60 } });
  const phase2 = frame > delay + 60;

  return (
    <div
      style={{
        flex: 1,
        background: BRAND.bgCard,
        border: `1px solid ${color}44`,
        borderTop: `4px solid ${color}`,
        borderRadius: 14,
        padding: "24px",
        opacity: prog,
        transform: `translateY(${interpolate(prog, [0, 1], [40, 0])}px)`,
      }}
    >
      <div style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif", fontSize: 14, letterSpacing: "0.08em", textTransform: "uppercase", color, marginBottom: 6 }}>
        {system}
      </div>
      <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 14, color: BRAND.textMuted, marginBottom: 20 }}>
        {label}
      </div>

      <div style={{ display: "flex", gap: 32, marginBottom: 20 }}>
        <div>
          <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 11, color: BRAND.textDim, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 4 }}>
            Accuracy
          </div>
          <AnimatedNumber value={accuracy} delay={delay + 20} color={color} size={48} />
        </div>
        {macroF1 !== undefined && (
          <div>
            <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 11, color: BRAND.textDim, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 4 }}>
              Macro-F1
            </div>
            <AnimatedNumber value={macroF1} delay={delay + 30} color={color} size={48} />
          </div>
        )}
      </div>

      {/* Per-category mini bars */}
      {perCat && phase2 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {Object.entries(perCat).map(([cat, f1], i) => {
            const p = spring({ frame: Math.max(0, frame - delay - 60 - i * 5), fps, config: { damping: 20, stiffness: 70 } });
            return (
              <div key={cat} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 100, fontFamily: "system-ui, sans-serif", fontSize: 11, color: BRAND.textMuted }}>
                  {CATEGORY_META[cat]?.emoji} {CATEGORY_META[cat]?.label ?? cat}
                </div>
                <div style={{ flex: 1, height: 8, background: BRAND.bgPanel, borderRadius: 4, overflow: "hidden" }}>
                  <div
                    style={{
                      height: "100%",
                      width: `${f1 * 100 * p}%`,
                      background: color,
                      borderRadius: 4,
                      opacity: 0.8,
                    }}
                  />
                </div>
                <div style={{ width: 36, fontFamily: "monospace", fontSize: 11, color }}>
                  {(f1 * 100).toFixed(0)}%
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const ComparisonScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const phase3 = frame > 600;
  const phase4 = frame > 900;

  const improveProg = spring({ frame: Math.max(0, frame - 300), fps, config: { damping: 20, stiffness: 60 } });

  return (
    <AbsoluteFill style={{ background: BRAND.bg }}>
      <div style={{ padding: "60px 100px", display: "flex", flexDirection: "column", gap: 32, height: "100%", overflow: "hidden" }}>
        <Title eyebrow="Section 5 — System Comparison" headline="Baseline vs Full System" delay={0} size="sm" />

        {/* Side-by-side comparison */}
        <div style={{ display: "flex", gap: 24, flex: 1 }}>
          <SystemCard
            system="B1 — Keyword Baseline"
            label="TF-IDF keywords + sender role"
            accuracy={EVAL_DATA.B1.accuracy}
            macroF1={EVAL_DATA.B1.macroF1}
            color={BRAND.textMuted}
            delay={30}
            perCat={EVAL_DATA.B1.perCategoryF1}
          />
          <SystemCard
            system="B4 — Full System"
            label="SBERT + Keywords + Bi-LSTM-CRF + Rocchio"
            accuracy={EVAL_DATA.B4.accuracy}
            macroF1={EVAL_DATA.B4.macroF1}
            color={BRAND.indigo}
            delay={60}
            perCat={EVAL_DATA.B4.perCategoryF1}
          />
        </div>

        {/* Improvement banner */}
        <div
          style={{
            display: "flex",
            gap: 40,
            background: `linear-gradient(135deg, ${BRAND.indigo}22, ${BRAND.bgCard})`,
            border: `1px solid ${BRAND.indigo}44`,
            borderRadius: 12,
            padding: "16px 28px",
            alignItems: "center",
            opacity: improveProg,
            transform: `translateY(${interpolate(improveProg, [0, 1], [20, 0])}px)`,
          }}
        >
          <div style={{ textAlign: "center" }}>
            <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 11, color: BRAND.textDim, textTransform: "uppercase", letterSpacing: "0.08em" }}>Accuracy ↑</div>
            <div style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif", fontSize: 36, fontWeight: 800, color: BRAND.indigo }}>+9.0pp</div>
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 11, color: BRAND.textDim, textTransform: "uppercase", letterSpacing: "0.08em" }}>Macro-F1 ↑</div>
            <div style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif", fontSize: 36, fontWeight: 800, color: BRAND.teal }}>+4.5pp</div>
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 11, color: BRAND.textDim, textTransform: "uppercase", letterSpacing: "0.08em" }}>Relative</div>
            <div style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif", fontSize: 36, fontWeight: 800, color: BRAND.amber }}>+13.2%</div>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 14, color: BRAND.textMuted, lineHeight: 1.5 }}>
              B4 uses multilingual SBERT (384-dim cosine similarity) with keyword/role boosts and Rocchio centroid adaptation.
              B2 alone (zero-shot SBERT) classified 72% as null — below threshold — showing keywords are essential.
            </div>
          </div>
        </div>

        {/* Cosine formula */}
        {phase3 && (
          <div style={{ display: "flex", gap: 32, alignItems: "flex-start" }}>
            <MathBlock
              formula={"score(e, c) = cos(e, centroid_c) + λ·kw_hits + ρ·role_match"}
              label="Classification Score"
              delay={0}
              size="sm"
            />
            <ComplexityBadge
              timeComplexity="O(|C|·d)"
              spaceComplexity="O(|C|·d)"
              note="|C|=8 categories, d=384 — O(3072) per email"
              delay={15}
            />
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
