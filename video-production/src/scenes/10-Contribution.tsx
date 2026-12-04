import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND } from "../constants";
import { Title } from "../components/Title";

const ContribCard: React.FC<{
  number: string;
  heading: string;
  body: string;
  color: string;
  delay: number;
}> = ({ number, heading, body, color, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const prog = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 18, stiffness: 55 } });

  return (
    <div
      style={{
        background: BRAND.bgCard,
        border: `1px solid ${color}33`,
        borderLeft: `4px solid ${color}`,
        borderRadius: 12,
        padding: "20px 24px",
        opacity: prog,
        transform: `translateX(${interpolate(prog, [0, 1], [-40, 0])}px)`,
        display: "flex",
        gap: 20,
        alignItems: "flex-start",
      }}
    >
      <div
        style={{
          fontFamily: "'Space Grotesk', system-ui, sans-serif",
          fontSize: 42,
          fontWeight: 800,
          color: `${color}55`,
          lineHeight: 1,
          flexShrink: 0,
          marginTop: -4,
        }}
      >
        {number}
      </div>
      <div>
        <div style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif", fontSize: 17, fontWeight: 700, color, marginBottom: 8 }}>
          {heading}
        </div>
        <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 14, color: BRAND.textMuted, lineHeight: 1.6 }}>
          {body}
        </div>
      </div>
    </div>
  );
};

const LimitationRow: React.FC<{ icon: string; text: string; detail: string; delay: number }> = ({ icon, text, detail, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const prog = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 20, stiffness: 70 } });

  return (
    <div
      style={{
        display: "flex",
        gap: 14,
        alignItems: "flex-start",
        opacity: prog,
        transform: `translateY(${interpolate(prog, [0, 1], [12, 0])}px)`,
      }}
    >
      <span style={{ fontSize: 20, flexShrink: 0, marginTop: 2 }}>{icon}</span>
      <div>
        <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 14, fontWeight: 600, color: BRAND.text }}>
          {text}
        </div>
        <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 13, color: BRAND.textDim, lineHeight: 1.5 }}>
          {detail}
        </div>
      </div>
    </div>
  );
};

export const ContributionScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const phase2 = frame > 420;
  const phase3 = frame > 700;

  const p2prog = spring({ frame: Math.max(0, frame - 420), fps, config: { damping: 18, stiffness: 55 } });

  return (
    <AbsoluteFill style={{ background: BRAND.bg }}>
      <div style={{ padding: "60px 100px", display: "flex", flexDirection: "column", gap: 28, height: "100%", overflow: "hidden" }}>
        <Title eyebrow="Section 9 — Research Contributions" headline="What we contributed to the field" delay={0} size="sm" />

        <div style={{ display: "flex", gap: 32 }}>
          {/* Contributions column */}
          <div style={{ flex: 3, display: "flex", flexDirection: "column", gap: 16 }}>
            <ContribCard
              number="01"
              heading="Multilingual Hybrid Classifier"
              body="Combined SBERT multilingual embeddings (paraphrase-multilingual-MiniLM-L12-v2) with TF-IDF keyword boosts and sender role signals. Addresses the gap in Tagalog/Taglish NLP tooling for email categorization."
              color={BRAND.indigo}
              delay={30}
            />
            <ContribCard
              number="02"
              heading="Bi-LSTM-CRF NER for Code-Switching"
              body="Trained a sequence tagger (v6) on code-switched Filipino-English BIO data. Achieves DATE F1=0.963 and TASK F1=0.732 on a held-out 100-email test set without an external Filipino NER corpus."
              color={BRAND.teal}
              delay={60}
            />
            <ContribCard
              number="03"
              heading="Rocchio Lightweight Adaptation"
              body="Demonstrated that O(d) centroid updates (α=0.20, β=0.15, no γ) allow real-time user corrections without retraining the transformer — suitable for low-latency email clients on constrained hardware."
              color={BRAND.indigoBright}
              delay={90}
            />
            <ContribCard
              number="04"
              heading="Balanced Multilingual Dataset"
              body="Assembled and annotated 430 emails (300 train / 30 dev / 100 test) with 34% English, 33% Taglish, 33% Filipino across your defined categories — a novel Philippine academic/workplace email corpus."
              color={BRAND.amber}
              delay={120}
            />
          </div>

          {/* Limitations + future work column */}
          <div style={{ flex: 2 }}>
            {phase2 && (
              <div
                style={{
                  opacity: p2prog,
                  transform: `translateX(${interpolate(p2prog, [0, 1], [30, 0])}px)`,
                }}
              >
                <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 14, color: BRAND.textMuted, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 16 }}>
                  Limitations
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  <LimitationRow
                    icon="📏"
                    text="Small test set (n=100)"
                    detail="Bootstrap CIs overlap between B1 and B4; a larger set is needed for statistical significance."
                    delay={0}
                  />
                  <LimitationRow
                    icon="🌐"
                    text="Closed category set"
                    detail="8 fixed categories — does not handle out-of-distribution emails or multi-label categorization."
                    delay={15}
                  />
                  <LimitationRow
                    icon="🔁"
                    text="Negation not fully handled"
                    detail="'NOT available' still maps to meetings centroid. A dedicated negation module would improve robustness."
                    delay={30}
                  />
                  <LimitationRow
                    icon="⚡"
                    text="SBERT inference latency"
                    detail="~120ms per email without GPU. Real-time batch use at scale requires model distillation or caching."
                    delay={45}
                  />
                </div>

                {phase3 && (
                  <div style={{ marginTop: 20 }}>
                    <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 14, color: BRAND.textMuted, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 14 }}>
                      Future Work
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                      {[
                        "Fine-tune on Philippine academic corpus",
                        "Add negation-aware cosine penalty",
                        "Multi-label classification for mixed-intent",
                        "GPT-4o zero-shot comparison",
                        "Deploy to production Gmail add-on",
                      ].map((item, i) => {
                        const fp = spring({ frame: Math.max(0, frame - 700 - i * 10), fps, config: { damping: 20, stiffness: 80 } });
                        return (
                          <div
                            key={item}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 10,
                              opacity: fp,
                              transform: `translateX(${interpolate(fp, [0, 1], [16, 0])}px)`,
                            }}
                          >
                            <div style={{ width: 6, height: 6, borderRadius: "50%", background: BRAND.indigo, flexShrink: 0 }} />
                            <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 13, color: BRAND.textMuted }}>
                              {item}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
