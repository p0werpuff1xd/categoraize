import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND, MODEL_CONFIG } from "../constants";
import { Title } from "../components/Title";
import { EmbeddingViz, } from "../components/EmbeddingViz";

const emails = [
  { lang: "English",  flag: "🇬🇧", badge: "EN",  text: "Please submit the updated report tomorrow." },
  { lang: "Filipino", flag: "🇵🇭", badge: "TL",  text: "Pakisumite ang bagong ulat bukas." },
  { lang: "Taglish",  flag: "🏷️",  badge: "MIX", text: "Paki-submit yung updated report bukas." },
];

const pipelineSteps = [
  "SBERT Tokenizer",
  "WordPiece tokens",
  "12-layer Transformer",
  "Mean Pooling",
  "384-dim embedding",
  "L2 Normalize",
];

export const MultilingualScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const phase2 = frame > 240;
  const phase3 = frame > 480;

  const pipelineProg = spring({ frame: Math.max(0, frame - 240), fps, config: { damping: 25, stiffness: 60 } });

  return (
    <AbsoluteFill style={{ background: BRAND.bg }}>
      <div style={{ padding: "60px 120px", display: "flex", flexDirection: "column", gap: 40, height: "100%", overflow: "hidden" }}>
        <Title
          eyebrow="Section 4 — Multilingual Embeddings"
          headline="Can AI understand Taglish?"
          delay={0}
          size="sm"
        />

        {/* Three email cards */}
        <div style={{ display: "flex", gap: 24 }}>
          {emails.map((e, i) => {
            const prog = spring({ frame: Math.max(0, frame - i * 15), fps, config: { damping: 18, stiffness: 60 } });
            return (
              <div
                key={e.lang}
                style={{
                  flex: 1,
                  opacity: prog,
                  transform: `translateY(${interpolate(prog, [0, 1], [30, 0])}px)`,
                }}
              >
                <div
                  style={{
                    background: BRAND.bgCard,
                    border: `1px solid ${BRAND.border}`,
                    borderRadius: 14,
                    padding: "20px 24px",
                    height: "100%",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
                    <span style={{ fontSize: 24 }}>{e.flag}</span>
                    <div>
                      <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 11, color: BRAND.textDim, letterSpacing: "0.08em", textTransform: "uppercase" }}>
                        {e.lang}
                      </div>
                      <div
                        style={{
                          display: "inline-block",
                          background: `${BRAND.indigo}22`,
                          border: `1px solid ${BRAND.indigo}44`,
                          borderRadius: 4,
                          padding: "1px 6px",
                          fontSize: 10,
                          fontWeight: 700,
                          color: BRAND.indigoBright,
                        }}
                      >
                        {e.badge}
                      </div>
                    </div>
                  </div>
                  <div
                    style={{
                      fontFamily: "system-ui, sans-serif",
                      fontSize: 17,
                      color: BRAND.text,
                      lineHeight: 1.5,
                      fontStyle: "italic",
                    }}
                  >
                    "{e.text}"
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* SBERT model info + pipeline */}
        <div
          style={{
            background: BRAND.bgPanel,
            border: `1px solid ${BRAND.indigo}33`,
            borderRadius: 12,
            padding: "16px 24px",
            opacity: pipelineProg,
            transform: `translateY(${interpolate(pipelineProg, [0, 1], [20, 0])}px)`,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 14 }}>
            <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 13, color: BRAND.indigoBright, fontWeight: 600 }}>
              {MODEL_CONFIG.sbert.model}
            </div>
            <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 13, color: BRAND.textDim }}>
              {MODEL_CONFIG.sbert.dim}-dimensional output · multilingual (50+ languages)
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 0 }}>
            {pipelineSteps.map((step, i) => {
              const p = spring({ frame: Math.max(0, frame - 240 - i * 10), fps, config: { damping: 20, stiffness: 80 } });
              return (
                <React.Fragment key={step}>
                  <div
                    style={{
                      background: `${BRAND.indigo}22`,
                      border: `1px solid ${BRAND.indigo}44`,
                      borderRadius: 8,
                      padding: "8px 14px",
                      fontFamily: "system-ui, sans-serif",
                      fontSize: 13,
                      color: BRAND.indigoBright,
                      opacity: p,
                      transform: `scale(${interpolate(p, [0, 1], [0.7, 1])})`,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {step}
                  </div>
                  {i < pipelineSteps.length - 1 && (
                    <div
                      style={{
                        color: BRAND.indigo,
                        fontSize: 18,
                        opacity: p,
                        margin: "0 4px",
                      }}
                    >
                      →
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Embedding comparison */}
        {phase2 && (
          <div style={{ display: "flex", gap: 24 }}>
            {emails.map((e, i) => (
              <div key={e.lang} style={{ flex: 1 }}>
                <EmbeddingViz
                  label={`${e.lang} embedding`}
                  color={[BRAND.indigo, BRAND.teal, BRAND.indigoBright][i]}
                  delay={i * 15}
                  dims={384}
                />
              </div>
            ))}
          </div>
        )}

        {/* Key insight + live language detection side-by-side */}
        {phase3 && (
          <div style={{ display: "flex", gap: 20, alignItems: "flex-start" }}>
            <div
              style={{
                flex: 1,
                background: `linear-gradient(135deg, ${BRAND.teal}18, ${BRAND.bgCard})`,
                border: `1px solid ${BRAND.teal}44`,
                borderRadius: 12,
                padding: "16px 24px",
                opacity: spring({ frame: frame - 480, fps, config: { damping: 18, stiffness: 60 } }),
              }}
            >
              <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 16, color: BRAND.text, lineHeight: 1.6 }}>
                <strong style={{ color: BRAND.teal }}>Result:</strong> All three embeddings achieve high cosine similarity (&gt;0.70) with the
                {" "}<strong style={{ color: BRAND.indigoBright }}>work_tasks</strong> centroid — despite using different languages.
                The multilingual model maps semantically equivalent sentences to the same region of the 384-dimensional space.
              </div>
            </div>
            <div
              style={{
                flex: 1,
                background: BRAND.bgCard,
                border: `2px solid ${BRAND.teal}55`,
                borderRadius: 10,
                overflow: "hidden",
                opacity: spring({ frame: Math.max(0, frame - 500), fps, config: { damping: 20, stiffness: 55 } }),
                transform: `translateY(${interpolate(spring({ frame: Math.max(0, frame - 500), fps, config: { damping: 20, stiffness: 55 } }), [0, 1], [20, 0])}px)`,
              }}
            >
              <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 11, fontWeight: 700, color: BRAND.teal, padding: "7px 14px", background: BRAND.bgPanel, borderBottom: `1px solid ${BRAND.border}`, letterSpacing: "0.08em", textTransform: "uppercase" }}>
                Live App — Taglish email classified · language auto-detected
              </div>
              <Img src={staticFile("label-studio.png")} style={{ width: "100%", display: "block" }} />
            </div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
