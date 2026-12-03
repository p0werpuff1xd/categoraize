import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND } from "../constants";

interface MathBlockProps {
  formula: string;
  label?: string;
  delay?: number;
  size?: "sm" | "md" | "lg";
  highlight?: string[];
}

// Renders a mathematical formula with optional term highlighting
// (uses Unicode math symbols — no KaTeX dependency needed for core formulas)
export const MathBlock: React.FC<MathBlockProps> = ({
  formula,
  label,
  delay = 0,
  size = "md",
  highlight = [],
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const prog = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 20, stiffness: 70 } });

  const sizes = { sm: 20, md: 28, lg: 40 };
  const fontSize = sizes[size];

  return (
    <div
      style={{
        opacity: prog,
        transform: `translateY(${interpolate(prog, [0, 1], [16, 0])}px)`,
      }}
    >
      {label && (
        <div
          style={{
            fontFamily: "system-ui, sans-serif",
            fontSize: 14,
            fontWeight: 600,
            color: BRAND.textMuted,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            marginBottom: 10,
          }}
        >
          {label}
        </div>
      )}
      <div
        style={{
          background: BRAND.bgCard,
          border: `1px solid ${BRAND.border}`,
          borderRadius: 10,
          padding: "16px 24px",
          fontFamily: "'Courier New', 'Consolas', monospace",
          fontSize,
          fontWeight: 500,
          color: BRAND.text,
          lineHeight: 1.5,
          display: "inline-block",
        }}
      >
        {formula}
      </div>
    </div>
  );
};

interface ComplexityBadgeProps {
  timeComplexity: string;
  spaceComplexity?: string;
  note?: string;
  delay?: number;
}

export const ComplexityBadge: React.FC<ComplexityBadgeProps> = ({
  timeComplexity,
  spaceComplexity,
  note,
  delay = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const prog = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 20, stiffness: 70 } });

  return (
    <div
      style={{
        display: "inline-flex",
        flexDirection: "column",
        gap: 8,
        background: BRAND.bgPanel,
        border: `1px solid ${BRAND.indigo}44`,
        borderRadius: 10,
        padding: "14px 20px",
        opacity: prog,
        transform: `scale(${interpolate(prog, [0, 1], [0.9, 1])})`,
      }}
    >
      <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
        <div>
          <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 11, color: BRAND.textDim, letterSpacing: "0.1em", textTransform: "uppercase" }}>
            Time
          </div>
          <div style={{ fontFamily: "monospace", fontSize: 20, fontWeight: 700, color: BRAND.indigoBright }}>
            {timeComplexity}
          </div>
        </div>
        {spaceComplexity && (
          <>
            <div style={{ width: 1, height: 36, background: BRAND.border }} />
            <div>
              <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 11, color: BRAND.textDim, letterSpacing: "0.1em", textTransform: "uppercase" }}>
                Space
              </div>
              <div style={{ fontFamily: "monospace", fontSize: 20, fontWeight: 700, color: BRAND.teal }}>
                {spaceComplexity}
              </div>
            </div>
          </>
        )}
      </div>
      {note && (
        <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 13, color: BRAND.textMuted }}>
          {note}
        </div>
      )}
    </div>
  );
};
