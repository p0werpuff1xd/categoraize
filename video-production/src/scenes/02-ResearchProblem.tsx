import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND } from "../constants";
import { Title } from "../components/Title";

const Stat: React.FC<{ value: string; label: string; color?: string; delay: number }> = ({
  value, label, color = BRAND.indigo, delay,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const prog = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 20, stiffness: 70 } });
  return (
    <div
      style={{
        opacity: prog,
        transform: `translateY(${interpolate(prog, [0, 1], [30, 0])}px)`,
        display: "flex",
        flexDirection: "column",
        gap: 6,
      }}
    >
      <div style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif", fontSize: 56, fontWeight: 800, color, lineHeight: 1 }}>
        {value}
      </div>
      <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 16, color: BRAND.textMuted }}>
        {label}
      </div>
    </div>
  );
};

const Problem: React.FC<{ text: string; icon: string; delay: number }> = ({ text, icon, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const prog = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 18, stiffness: 60 } });
  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: 16,
        opacity: prog,
        transform: `translateX(${interpolate(prog, [0, 1], [-40, 0])}px)`,
      }}
    >
      <span style={{ fontSize: 28, flexShrink: 0 }}>{icon}</span>
      <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 20, color: BRAND.textMuted, lineHeight: 1.5 }}>
        {text}
      </div>
    </div>
  );
};

export const ResearchProblem: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Phase 1: Stats (0–180), Phase 2: Problems (180–450), Phase 3: Hypothesis (450–)
  const phase2 = frame > 180;
  const phase3 = frame > 450;

  const h3prog = spring({ frame: Math.max(0, frame - 450), fps, config: { damping: 18, stiffness: 60 } });

  return (
    <AbsoluteFill style={{ background: BRAND.bg }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse 50% 60% at 80% 20%, ${BRAND.indigo}12 0%, transparent 60%)`,
        }}
      />

      <div style={{ padding: "80px 120px", display: "flex", flexDirection: "column", gap: 60, height: "100%" }}>
        {/* Header */}
        <Title
          eyebrow="Section 1 — Research Problem"
          headline="Why is email hard?"
          delay={0}
          size="lg"
        />

        {/* Stats Row */}
        <div style={{ display: "flex", gap: 80 }}>
          <Stat value="8" label="email categories" color={BRAND.indigo} delay={20} />
          <Stat value="3" label="languages (EN, TL, Taglish)" color={BRAND.teal} delay={30} />
          <Stat value="430" label="labeled emails in dataset" color={BRAND.amber} delay={40} />
          <Stat value="100%" label="code-switching in Filipino workplaces" color={BRAND.indigoBright} delay={50} />
        </div>

        {/* Problems */}
        {phase2 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <Problem
              icon="🌐"
              text="Philippine professionals switch languages mid-sentence — keyword matching breaks when the same intent appears as 'submit', 'isumite', or 'paki-submit'."
              delay={0}
            />
            <Problem
              icon="🔀"
              text="Semantic ambiguity: 'Team Sync – Action Items' looks like a meeting, but the email body is about deliverables."
              delay={12}
            />
            <Problem
              icon="📉"
              text="Keyword-only classifiers achieve ~68% accuracy — that's 1 in 3 emails miscategorized."
              delay={24}
            />
          </div>
        )}

        {/* Hypothesis */}
        {phase3 && (
          <div
            style={{
              background: `linear-gradient(135deg, ${BRAND.indigo}18, ${BRAND.bgCard})`,
              border: `1px solid ${BRAND.indigo}44`,
              borderRadius: 16,
              padding: "24px 32px",
              opacity: h3prog,
              transform: `translateY(${interpolate(h3prog, [0, 1], [30, 0])}px)`,
            }}
          >
            <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 14, color: BRAND.indigoBright, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 10 }}>
              Research Hypothesis
            </div>
            <div style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif", fontSize: 24, color: BRAND.text, lineHeight: 1.4, fontWeight: 500 }}>
              A hybrid system combining multilingual sentence embeddings with keyword signals and adaptive Rocchio feedback will significantly outperform keyword-only classification on Filipino professional email.
            </div>
          </div>
        )}
      </div>

      {/* Bottom question (Taglish transition cue) */}
      {frame > 720 && (
        <div
          style={{
            position: "absolute",
            bottom: 60,
            left: 0,
            right: 0,
            textAlign: "center",
            fontFamily: "system-ui, sans-serif",
            fontSize: 22,
            color: BRAND.textMuted,
            fontStyle: "italic",
            opacity: spring({ frame: frame - 720, fps, config: { damping: 20, stiffness: 60 } }),
          }}
        >
          "Madali para sa atin na maintindihan yung meaning ng email. But how does a computer actually recognize what it's about?"
        </div>
      )}
    </AbsoluteFill>
  );
};
