import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND } from "../constants";

interface BarChartProps {
  data: Array<{ label: string; value: number; color?: string; ci?: [number, number] }>;
  title?: string;
  maxValue?: number;
  delay?: number;
  height?: number;
  showValues?: boolean;
  showCI?: boolean;
  horizontal?: boolean;
}

export const BarChart: React.FC<BarChartProps> = ({
  data,
  title,
  maxValue = 1,
  delay = 0,
  height = 400,
  showValues = true,
  showCI = false,
  horizontal = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const barWidth = horizontal ? 0 : Math.floor(560 / data.length) - 12;
  const chartW = horizontal ? 560 : barWidth * data.length + 12 * (data.length - 1);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {title && (
        <div
          style={{
            fontFamily: "system-ui, sans-serif",
            fontSize: 18,
            fontWeight: 600,
            color: BRAND.textMuted,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
          }}
        >
          {title}
        </div>
      )}
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          gap: horizontal ? 0 : 12,
          flexDirection: horizontal ? "column" : "row",
          width: horizontal ? "100%" : chartW,
        }}
      >
        {data.map((item, i) => {
          const prog = spring({
            frame: Math.max(0, frame - delay - i * 6),
            fps,
            config: { damping: 20, stiffness: 60 },
          });
          const fillH = interpolate(prog, [0, 1], [0, height * (item.value / maxValue)]);
          const color = item.color ?? BRAND.indigo;

          if (horizontal) {
            const fillW = interpolate(prog, [0, 1], [0, 500 * (item.value / maxValue)]);
            return (
              <div
                key={item.label}
                style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", marginBottom: 10 }}
              >
                <div
                  style={{
                    width: 160,
                    textAlign: "right",
                    fontFamily: "system-ui, sans-serif",
                    fontSize: 15,
                    color: BRAND.textMuted,
                    flexShrink: 0,
                  }}
                >
                  {item.label}
                </div>
                <div style={{ position: "relative", height: 36, flex: 1 }}>
                  <div
                    style={{
                      position: "absolute",
                      left: 0,
                      top: 0,
                      height: 36,
                      width: fillW,
                      background: `linear-gradient(90deg, ${color}CC, ${color})`,
                      borderRadius: 4,
                      transition: "none",
                    }}
                  />
                </div>
                {showValues && (
                  <div
                    style={{
                      width: 56,
                      fontFamily: "system-ui, sans-serif",
                      fontSize: 15,
                      fontWeight: 700,
                      color: BRAND.text,
                      opacity: prog,
                    }}
                  >
                    {(item.value * 100).toFixed(1)}%
                  </div>
                )}
              </div>
            );
          }

          return (
            <div
              key={item.label}
              style={{ display: "flex", flexDirection: "column", alignItems: "center", width: barWidth }}
            >
              {showValues && (
                <div
                  style={{
                    fontFamily: "system-ui, sans-serif",
                    fontSize: 15,
                    fontWeight: 700,
                    color: color,
                    marginBottom: 6,
                    opacity: prog,
                  }}
                >
                  {(item.value * 100).toFixed(1)}%
                </div>
              )}
              {showCI && item.ci && (
                <div
                  style={{
                    position: "relative",
                    width: 2,
                    height: height * ((item.ci[1] - item.ci[0]) / maxValue),
                    background: color + "66",
                    marginBottom: -height * ((item.ci[1] - item.value) / maxValue),
                  }}
                />
              )}
              <div
                style={{
                  width: barWidth,
                  height: fillH,
                  background: `linear-gradient(180deg, ${color}CC 0%, ${color} 100%)`,
                  borderRadius: "4px 4px 0 0",
                  transition: "none",
                }}
              />
              <div
                style={{
                  fontFamily: "system-ui, sans-serif",
                  fontSize: 13,
                  color: BRAND.textMuted,
                  marginTop: 8,
                  textAlign: "center",
                  lineHeight: 1.3,
                }}
              >
                {item.label}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface DonutProps {
  segments: Array<{ label: string; value: number; color: string }>;
  size?: number;
  delay?: number;
}

export const DonutChart: React.FC<DonutProps> = ({ segments, size = 200, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const prog = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 25, stiffness: 60 } });

  const r = size / 2 - 20;
  const circumference = 2 * Math.PI * r;
  let cumulativePct = 0;

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 32 }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        {segments.map((seg) => {
          const pct = seg.value / 100;
          const offset = circumference * (1 - pct * prog);
          const dashArray = circumference;
          const rotation = cumulativePct * 360;
          cumulativePct += pct;
          return (
            <circle
              key={seg.label}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={seg.color}
              strokeWidth={18}
              strokeDasharray={`${circumference * pct * prog} ${circumference * (1 - pct * prog)}`}
              strokeDashoffset={-circumference * (cumulativePct - pct) * prog}
              style={{ transform: `rotate(${rotation}deg)`, transformOrigin: "center" }}
            />
          );
        })}
      </svg>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {segments.map((seg) => (
          <div key={seg.label} style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 12, height: 12, borderRadius: 3, background: seg.color, flexShrink: 0 }} />
            <span style={{ fontFamily: "system-ui, sans-serif", fontSize: 16, color: BRAND.text }}>
              {seg.label}
            </span>
            <span style={{ fontFamily: "system-ui, sans-serif", fontSize: 16, fontWeight: 700, color: seg.color, marginLeft: 4 }}>
              {seg.value}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
