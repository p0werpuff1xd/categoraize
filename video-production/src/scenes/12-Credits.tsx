import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND } from "../constants";

const MemberCard: React.FC<{
  number: string;
  role: string;
  sections: string;
  color: string;
  delay: number;
}> = ({ number, role, sections, color, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const prog = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 20, stiffness: 55 } });

  return (
    <div
      style={{
        background: BRAND.bgCard,
        border: `1px solid ${color}33`,
        borderTop: `4px solid ${color}`,
        borderRadius: 14,
        padding: "24px 28px",
        opacity: prog,
        transform: `translateY(${interpolate(prog, [0, 1], [40, 0])}px)`,
        flex: 1,
      }}
    >
      <div
        style={{
          fontFamily: "'Space Grotesk', system-ui, sans-serif",
          fontSize: 48,
          fontWeight: 800,
          color: color + "44",
          lineHeight: 1,
          marginBottom: 8,
        }}
      >
        {number}
      </div>
      <div style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif", fontSize: 18, fontWeight: 700, color, marginBottom: 6 }}>
        {role}
      </div>
      <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 20, fontWeight: 600, color: BRAND.text, marginBottom: 10 }}>
        [Member Name]
      </div>
      <div
        style={{
          background: BRAND.bgPanel,
          borderRadius: 8,
          padding: "10px 14px",
          fontFamily: "system-ui, sans-serif",
          fontSize: 13,
          color: BRAND.textMuted,
          lineHeight: 1.5,
        }}
      >
        {sections}
      </div>
    </div>
  );
};

const StatPill: React.FC<{ label: string; value: string; delay: number }> = ({ label, value, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const prog = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 22, stiffness: 80 } });

  return (
    <div
      style={{
        background: BRAND.bgCard,
        border: `1px solid ${BRAND.border}`,
        borderRadius: 10,
        padding: "10px 20px",
        textAlign: "center",
        opacity: prog,
        transform: `scale(${interpolate(prog, [0, 1], [0.8, 1])})`,
      }}
    >
      <div style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif", fontSize: 24, fontWeight: 800, color: BRAND.indigo }}>
        {value}
      </div>
      <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 11, color: BRAND.textDim, textTransform: "uppercase", letterSpacing: "0.08em" }}>
        {label}
      </div>
    </div>
  );
};

export const CreditsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleProg = spring({ frame, fps, config: { damping: 24, stiffness: 50 } });
  const phase2 = frame > 180;
  const phase3 = frame > 500;
  const phase4 = frame > 750;

  return (
    <AbsoluteFill style={{ background: BRAND.bg }}>
      {/* Background gradient */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse 80% 60% at 50% 100%, ${BRAND.indigo}18, transparent)`,
        }}
      />

      <div style={{ padding: "80px 120px", display: "flex", flexDirection: "column", gap: 40, height: "100%", overflow: "hidden", position: "relative" }}>
        {/* Header */}
        <div style={{ textAlign: "center", opacity: titleProg, transform: `translateY(${interpolate(titleProg, [0, 1], [-30, 0])}px)` }}>
          <div
            style={{
              fontFamily: "system-ui, sans-serif",
              fontSize: 13,
              letterSpacing: "0.15em",
              textTransform: "uppercase",
              color: BRAND.textMuted,
              marginBottom: 12,
            }}
          >
            NLP Final Project · DLSU-D · 2024–2025
          </div>
          <div
            style={{
              fontFamily: "'Space Grotesk', system-ui, sans-serif",
              fontSize: 56,
              fontWeight: 800,
              color: BRAND.text,
              lineHeight: 1.1,
            }}
          >
            Categor<span style={{ color: BRAND.indigo }}>AI</span>ze
          </div>
          <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 20, color: BRAND.textMuted, marginTop: 8 }}>
            Multilingual Email Categorization for Philippine Academic Contexts
          </div>
        </div>

        {/* Team members */}
        {phase2 && (
          <div style={{ display: "flex", gap: 20 }}>
            <MemberCard
              number="01"
              role="Lead Developer"
              sections="Sections 1–4: Problem, Dataset, NLP Pipeline, Multilingual Embeddings"
              color={BRAND.indigo}
              delay={190}
            />
            <MemberCard
              number="02"
              role="ML Engineer"
              sections="Sections 5–7: Comparison, Rocchio Feedback, Robustness Testing"
              color={BRAND.teal}
              delay={220}
            />
            <MemberCard
              number="03"
              role="Researcher"
              sections="Sections 8–10: Evaluation, Contributions, Final Demo"
              color={BRAND.indigoBright}
              delay={250}
            />
          </div>
        )}

        {/* Stats row */}
        {phase3 && (
          <div style={{ display: "flex", gap: 16, justifyContent: "center" }}>
            <StatPill label="Emails" value="430" delay={510} />
            <StatPill label="Categories" value="8" delay={525} />
            <StatPill label="Languages" value="3" delay={540} />
            <StatPill label="Accuracy" value="77%" delay={555} />
            <StatPill label="Improvement" value="+9pp" delay={570} />
            <StatPill label="Macro-F1" value="0.770" delay={585} />
          </div>
        )}

        {/* Footer note */}
        {phase4 && (
          <div
            style={{
              textAlign: "center",
              opacity: spring({ frame: frame - 750, fps, config: { damping: 20, stiffness: 60 } }),
            }}
          >
            <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 14, color: BRAND.textDim, lineHeight: 1.6 }}>
              All numerical results verified from experimental outputs · Source code available in repository
              <br />
              Bi-LSTM-CRF v6 · paraphrase-multilingual-MiniLM-L12-v2 · Rocchio Centroid Adaptation
              <br />
              Bootstrap 95% CI (n=10,000 resamples) · B4 Macro-F1: 0.770 · Bootstrap CI [0.690, 0.850]
            </div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
