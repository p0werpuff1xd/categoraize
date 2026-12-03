import type React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BRAND } from "../constants";
import { Title } from "../components/Title";

const Annotation: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  label: string;
  delay: number;
}> = ({ x, y, w, h, color, label, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const prog = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 18, stiffness: 60 } });

  return (
    <div style={{ position: "absolute", left: x, top: y, width: w * prog, height: h * prog, pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          border: `2px solid ${color}`,
          borderRadius: 6,
          background: `${color}18`,
          opacity: prog,
        }}
      />
      {prog > 0.6 && (
        <div
          style={{
            position: "absolute",
            top: -24,
            left: 0,
            fontFamily: "'Space Grotesk', system-ui, sans-serif",
            fontSize: 11,
            fontWeight: 700,
            color,
            background: BRAND.bg,
            padding: "2px 7px",
            borderRadius: 4,
            border: `1px solid ${color}44`,
            whiteSpace: "nowrap",
            opacity: interpolate(prog, [0.6, 1], [0, 1]),
          }}
        >
          {label}
        </div>
      )}
    </div>
  );
};

const ScreenPanel: React.FC<{
  src: string;
  title: string;
  delay: number;
  annotations?: Array<{ x: number; y: number; w: number; h: number; color: string; label: string; annotDelay: number }>;
  highlight?: string;
}> = ({ src, title, delay, annotations = [], highlight }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const prog = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 20, stiffness: 55 } });

  return (
    <div
      style={{
        opacity: prog,
        transform: `scale(${interpolate(prog, [0, 1], [0.92, 1])}) translateY(${interpolate(prog, [0, 1], [20, 0])}px)`,
        background: BRAND.bgCard,
        border: `1px solid ${highlight ? `${highlight}55` : BRAND.border}`,
        borderTop: `2px solid ${highlight ?? BRAND.indigo}`,
        borderRadius: 10,
        overflow: "hidden",
        position: "relative",
      }}
    >
      <div
        style={{
          fontFamily: "'Space Grotesk', system-ui, sans-serif",
          fontSize: 12,
          fontWeight: 700,
          color: highlight ?? BRAND.textMuted,
          padding: "8px 14px",
          background: BRAND.bgPanel,
          borderBottom: `1px solid ${BRAND.border}`,
          letterSpacing: "0.06em",
          textTransform: "uppercase",
        }}
      >
        {title}
      </div>
      <div style={{ position: "relative" }}>
        <Img
          src={staticFile(src)}
          style={{ width: "100%", display: "block" }}
        />
        {annotations.map((a, i) => (
          <Annotation key={i} x={a.x} y={a.y} w={a.w} h={a.h} color={a.color} label={a.label} delay={a.annotDelay} />
        ))}
      </div>
    </div>
  );
};

export const FinalShowcaseScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const phase2 = frame > 270;
  const phase3 = frame > 540;

  const headerProg = spring({ frame, fps, config: { damping: 22, stiffness: 60 } });

  return (
    <AbsoluteFill style={{ background: BRAND.bg }}>
      <div
        style={{
          padding: "40px 80px 40px",
          display: "flex",
          flexDirection: "column",
          gap: 20,
          height: "100%",
          overflow: "hidden",
        }}
      >
        <Title eyebrow="Section 10 — Live System" headline="CategorAIze running in production" delay={0} size="sm" />

        {/* Live badge */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            opacity: headerProg,
          }}
        >
          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              background: BRAND.green,
              boxShadow: `0 0 8px ${BRAND.green}`,
            }}
          />
          <span
            style={{
              fontFamily: "system-ui, sans-serif",
              fontSize: 13,
              color: BRAND.green,
              fontWeight: 600,
            }}
          >
            Live — real emails, real classifications, real user corrections
          </span>
        </div>

        {/* Phase 1: Priority inbox */}
        {!phase2 && (
          <ScreenPanel
            src="priority-inbox.png"
            title="Priority Inbox — P1–P5 ranked, multilingual (English · Filipino · Taglish)"
            delay={30}
            highlight={BRAND.indigo}
            annotations={[
              { x: 2, y: 110, w: 420, h: 32, color: BRAND.indigo, label: "P4-High tag", annotDelay: 80 },
              { x: 2, y: 185, w: 180, h: 20, color: BRAND.amber, label: "Filipino body", annotDelay: 100 },
              { x: 2, y: 320, w: 310, h: 25, color: BRAND.teal, label: "Taglish body", annotDelay: 120 },
              { x: 230, y: 110, w: 150, h: 22, color: BRAND.rose, label: "Deadline detected", annotDelay: 140 },
            ]}
          />
        )}

        {/* Phase 2: Email detail + label studio side by side */}
        {phase2 && !phase3 && (
          <div style={{ display: "flex", gap: 20, flex: 1 }}>
            <div style={{ flex: 1 }}>
              <ScreenPanel
                src="email-detail.png"
                title="Email Detail — why this priority, label + confidence, correction"
                delay={280}
                highlight={BRAND.amber}
                annotations={[
                  { x: 2, y: 90, w: 320, h: 90, color: BRAND.amber, label: "Priority breakdown", annotDelay: 320 },
                  { x: 2, y: 230, w: 260, h: 55, color: BRAND.teal, label: "\"Correct label\" feedback", annotDelay: 360 },
                ]}
              />
            </div>
            <div style={{ flex: 1 }}>
              <ScreenPanel
                src="label-studio.png"
                title="Label Studio — classify any text, see category + language"
                delay={300}
                highlight={BRAND.teal}
                annotations={[
                  { x: 2, y: 170, w: 310, h: 40, color: BRAND.indigoBright, label: "Taglish input", annotDelay: 340 },
                  { x: 2, y: 265, w: 250, h: 28, color: BRAND.teal, label: "Language: Taglish · 32 ms", annotDelay: 380 },
                ]}
              />
            </div>
          </div>
        )}

        {/* Phase 3: Contacts */}
        {phase3 && (
          <ScreenPanel
            src="contacts.png"
            title="Contacts — sender roles feed into priority scoring (Director +2, Manager +1, VIP → P4+)"
            delay={550}
            highlight={BRAND.green}
            annotations={[
              { x: 320, y: 30, w: 220, h: 25, color: BRAND.indigo, label: "Role: Manager +1", annotDelay: 590 },
              { x: 320, y: 185, w: 220, h: 25, color: BRAND.green, label: "VIP → raised to P4", annotDelay: 610 },
              { x: 320, y: 130, w: 220, h: 25, color: BRAND.amber, label: "Director/Executive +2", annotDelay: 630 },
            ]}
          />
        )}
      </div>
    </AbsoluteFill>
  );
};
