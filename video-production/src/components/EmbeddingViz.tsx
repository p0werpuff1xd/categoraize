import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND } from "../constants";

interface EmbeddingVizProps {
  label: string;
  color?: string;
  delay?: number;
  dims?: number;
  values?: number[];
}

// Animated embedding vector display (truncated, 384-dim labeled)
export const EmbeddingViz: React.FC<EmbeddingVizProps> = ({
  label,
  color = BRAND.indigo,
  delay = 0,
  dims = 384,
  values,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const prog = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 20, stiffness: 70 } });

  // Show first 12 values as small bars
  const displayCount = 16;
  const seed = label.length * 7;
  const fakeValues = values ?? Array.from({ length: displayCount }, (_, i) =>
    Math.sin((i + seed) * 0.7) * 0.6 + Math.cos((i + seed) * 1.3) * 0.4
  );

  return (
    <div
      style={{
        background: BRAND.bgCard,
        border: `1px solid ${BRAND.border}`,
        borderRadius: 12,
        padding: "16px 20px",
        opacity: prog,
        transform: `translateY(${interpolate(prog, [0, 1], [20, 0])}px)`,
      }}
    >
      <div
        style={{
          fontFamily: "system-ui, sans-serif",
          fontSize: 13,
          fontWeight: 600,
          color,
          letterSpacing: "0.06em",
          textTransform: "uppercase",
          marginBottom: 10,
        }}
      >
        {label}
      </div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 40 }}>
        {fakeValues.slice(0, displayCount).map((v, i) => {
          const h = Math.abs(v) * 36 * Math.min(prog, 1);
          return (
            <div
              key={i}
              style={{
                width: 10,
                height: h,
                background: v > 0 ? color : BRAND.rose,
                borderRadius: 2,
                opacity: 0.7 + 0.3 * Math.abs(v),
              }}
            />
          );
        })}
        <div
          style={{
            fontFamily: "monospace",
            fontSize: 12,
            color: BRAND.textDim,
            marginLeft: 6,
            alignSelf: "center",
          }}
        >
          …{dims}d
        </div>
      </div>
      <div
        style={{
          fontFamily: "monospace",
          fontSize: 11,
          color: BRAND.textDim,
          marginTop: 8,
        }}
      >
        [{fakeValues.slice(0, 4).map((v) => v.toFixed(3)).join(", ")}, …]
      </div>
    </div>
  );
};

interface VectorSpaceProps {
  points: Array<{ label: string; x: number; y: number; color: string; isEmail?: boolean }>;
  delay?: number;
  size?: number;
}

// 2D projection of vector space for visualization
export const VectorSpace: React.FC<VectorSpaceProps> = ({ points, delay = 0, size = 400 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div style={{ position: "relative", width: size, height: size }}>
      {/* Grid */}
      <svg
        width={size}
        height={size}
        style={{ position: "absolute", top: 0, left: 0 }}
      >
        {[0.25, 0.5, 0.75].map((t) => (
          <React.Fragment key={t}>
            <line
              x1={t * size} y1={0} x2={t * size} y2={size}
              stroke={BRAND.border} strokeWidth={1} strokeDasharray="4,4"
            />
            <line
              x1={0} y1={t * size} x2={size} y2={t * size}
              stroke={BRAND.border} strokeWidth={1} strokeDasharray="4,4"
            />
          </React.Fragment>
        ))}
        <text x={size / 2 + 4} y={14} fill={BRAND.textDim} fontSize={11} fontFamily="system-ui">
          PCA Projection (2D)
        </text>
      </svg>
      {points.map((pt, i) => {
        const prog = spring({
          frame: Math.max(0, frame - delay - i * 5),
          fps,
          config: { damping: 18, stiffness: 80 },
        });
        const x = interpolate(pt.x, [-1, 1], [32, size - 32]);
        const y = interpolate(pt.y, [1, -1], [32, size - 32]);
        return (
          <div
            key={pt.label}
            style={{
              position: "absolute",
              left: x - (pt.isEmail ? 12 : 8),
              top: y - (pt.isEmail ? 12 : 8),
              opacity: prog,
              transform: `scale(${prog})`,
            }}
          >
            <div
              style={{
                width: pt.isEmail ? 24 : 16,
                height: pt.isEmail ? 24 : 16,
                borderRadius: pt.isEmail ? 6 : "50%",
                background: pt.color,
                border: pt.isEmail ? `2px solid ${BRAND.text}` : "none",
                boxShadow: `0 0 12px ${pt.color}88`,
              }}
            />
            <div
              style={{
                position: "absolute",
                top: pt.isEmail ? 28 : 20,
                left: "50%",
                transform: "translateX(-50%)",
                whiteSpace: "nowrap",
                fontFamily: "system-ui, sans-serif",
                fontSize: pt.isEmail ? 13 : 11,
                fontWeight: pt.isEmail ? 600 : 400,
                color: pt.color,
              }}
            >
              {pt.label}
            </div>
          </div>
        );
      })}
    </div>
  );
};
