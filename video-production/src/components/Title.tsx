import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND } from "../constants";

interface TitleProps {
  eyebrow?: string;
  headline: string;
  sub?: string;
  delay?: number;
  align?: "left" | "center";
  size?: "sm" | "md" | "lg" | "xl";
}

export const Title: React.FC<TitleProps> = ({
  eyebrow,
  headline,
  sub,
  delay = 0,
  align = "left",
  size = "lg",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = Math.max(0, frame - delay);

  const eyebrowProgress = spring({ frame: f, fps, config: { damping: 20, stiffness: 80 } });
  const headlineProgress = spring({ frame: Math.max(0, f - 8), fps, config: { damping: 18, stiffness: 70 } });
  const subProgress = spring({ frame: Math.max(0, f - 20), fps, config: { damping: 18, stiffness: 70 } });

  const sizes = {
    sm: { eyebrow: 18, headline: 42, sub: 20 },
    md: { eyebrow: 20, headline: 56, sub: 22 },
    lg: { eyebrow: 22, headline: 72, sub: 24 },
    xl: { eyebrow: 24, headline: 96, sub: 28 },
  };

  const s = sizes[size];

  return (
    <div style={{ textAlign: align === "center" ? "center" : "left" }}>
      {eyebrow && (
        <div
          style={{
            fontFamily: "'Space Grotesk', system-ui, sans-serif",
            fontSize: s.eyebrow,
            fontWeight: 600,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            color: BRAND.indigo,
            marginBottom: 16,
            opacity: eyebrowProgress,
            transform: `translateY(${interpolate(eyebrowProgress, [0, 1], [20, 0])}px)`,
          }}
        >
          {eyebrow}
        </div>
      )}
      <div
        style={{
          fontFamily: "'Space Grotesk', system-ui, sans-serif",
          fontSize: s.headline,
          fontWeight: 700,
          lineHeight: 1.08,
          letterSpacing: "-0.025em",
          color: BRAND.text,
          marginBottom: 20,
          opacity: headlineProgress,
          transform: `translateY(${interpolate(headlineProgress, [0, 1], [32, 0])}px)`,
        }}
      >
        {headline}
      </div>
      {sub && (
        <div
          style={{
            fontFamily: "system-ui, sans-serif",
            fontSize: s.sub,
            fontWeight: 400,
            lineHeight: 1.6,
            color: BRAND.textMuted,
            opacity: subProgress,
            transform: `translateY(${interpolate(subProgress, [0, 1], [20, 0])}px)`,
          }}
        >
          {sub}
        </div>
      )}
    </div>
  );
};
