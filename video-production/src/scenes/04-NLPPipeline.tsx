import type React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND } from "../constants";
import { Title } from "../components/Title";

const rawText = "Paki-review ang <b>PR #47</b>   bago mag-deploy   ngayong hapon!!";
const cleanedText = "Paki-review ang PR #47 bago mag-deploy ngayong hapon";
const normalizedText = "paki review ang pr 47 bago mag deploy ngayong hapon";
const tokens = ["paki", "review", "ang", "pr", "47", "bago", "mag", "deploy", "ngayong", "hapon"];

const TextStep: React.FC<{
  label: string;
  text: string;
  highlight?: string[];
  color?: string;
  delay: number;
  badge?: string;
}> = ({ label, text, color = BRAND.indigo, delay, badge }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const prog = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 20, stiffness: 70 } });

  return (
    <div
      style={{
        opacity: prog,
        transform: `translateX(${interpolate(prog, [0, 1], [30, 0])}px)`,
        display: "flex",
        alignItems: "flex-start",
        gap: 20,
      }}
    >
      {/* Arrow connector */}
      {delay > 0 && (
        <div
          style={{
            position: "absolute",
            left: 0,
            marginTop: -20,
            color: BRAND.border,
            fontSize: 20,
          }}
        />
      )}
      <div style={{ flex: 1 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
          <div
            style={{
              background: `${color}22`,
              border: `1px solid ${color}44`,
              borderRadius: 6,
              padding: "2px 10px",
              fontFamily: "system-ui, sans-serif",
              fontSize: 11,
              fontWeight: 700,
              color,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            {label}
          </div>
          {badge && (
            <div
              style={{
                fontFamily: "system-ui, sans-serif",
                fontSize: 11,
                color: BRAND.textDim,
                fontStyle: "italic",
              }}
            >
              {badge}
            </div>
          )}
        </div>
        <div
          style={{
            background: BRAND.bgCard,
            border: `1px solid ${BRAND.border}`,
            borderRadius: 8,
            padding: "12px 16px",
            fontFamily: "'Courier New', monospace",
            fontSize: 16,
            color: BRAND.text,
            lineHeight: 1.5,
            wordBreak: "break-all",
          }}
        >
          {text}
        </div>
      </div>
    </div>
  );
};

const TokenDisplay: React.FC<{ tokens: string[]; delay: number }> = ({ tokens, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
      {tokens.map((tok, i) => {
        const prog = spring({ frame: Math.max(0, frame - delay - i * 4), fps, config: { damping: 18, stiffness: 80 } });
        return (
          <div
            key={i}
            style={{
              background: `${BRAND.indigo}22`,
              border: `1px solid ${BRAND.indigo}44`,
              borderRadius: 8,
              padding: "6px 12px",
              fontFamily: "'Courier New', monospace",
              fontSize: 15,
              fontWeight: 600,
              color: BRAND.indigoBright,
              opacity: prog,
              transform: `scale(${interpolate(prog, [0, 1], [0.6, 1])})`,
            }}
          >
            {tok}
          </div>
        );
      })}
    </div>
  );
};

export const NLPPipeline: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p2 = frame > 180;
  const p3 = frame > 360;
  const p4 = frame > 540;
  const p5 = frame > 660;
  const p6 = frame > 780;

  return (
    <AbsoluteFill style={{ background: BRAND.bg }}>
      <div style={{ padding: "60px 120px", display: "flex", flexDirection: "column", gap: 28, height: "100%", overflow: "hidden" }}>
        <Title eyebrow="Section 3 — NLP Pipeline" headline="From raw text to features" delay={0} size="sm" />

        {/* Pipeline steps */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <TextStep
            label="1 · Raw Input"
            text={rawText}
            color={BRAND.textDim}
            delay={30}
          />

          {p2 && (
            <TextStep
              label="2 · HTML Clean + Whitespace Normalize"
              text={cleanedText}
              color={BRAND.teal}
              delay={0}
            />
          )}

          {p3 && (
            <TextStep
              label="3 · Lowercase + Digit Fold"
              text={normalizedText}
              color={BRAND.indigo}
              delay={0}
            />
          )}

          {p4 && (
            <div>
              <div
                style={{
                  background: `${BRAND.indigo}22`,
                  border: `1px solid ${BRAND.indigo}44`,
                  borderRadius: 6,
                  padding: "2px 10px",
                  fontFamily: "system-ui, sans-serif",
                  fontSize: 11,
                  fontWeight: 700,
                  color: BRAND.indigo,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  display: "inline-block",
                  marginBottom: 10,
                }}
              >
                4 · Tokenization
              </div>
              <TokenDisplay tokens={tokens} delay={10} />
            </div>
          )}
        </div>

        {/* Note on what's NOT in production */}
        {p5 && (
          <div
            style={{
              background: `${BRAND.amber}11`,
              border: `1px solid ${BRAND.amber}33`,
              borderRadius: 10,
              padding: "14px 20px",
              marginTop: 8,
            }}
          >
            <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 13, color: BRAND.amber, fontWeight: 600, marginBottom: 4 }}>
              Note: NLP Course Demonstrations (not in production pipeline)
            </div>
            <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 14, color: BRAND.textMuted }}>
              Stop-word removal, stemming, and lemmatization were explored as supplementary NLP demonstrations. They were deliberately excluded from the production classifier because removing semantic context — e.g., stripping the word "not" — can change meaning in ways that hurt SBERT's contextual similarity.
            </div>
          </div>
        )}

        {/* Negation example */}
        {p5 && !p6 && (
          <div style={{ display: "flex", gap: 24 }}>
            <div style={{ flex: 1, background: BRAND.bgCard, border: `1px solid ${BRAND.green}33`, borderRadius: 10, padding: "14px 18px" }}>
              <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 12, color: BRAND.green, fontWeight: 700, marginBottom: 6 }}>
                Original (preserved)
              </div>
              <div style={{ fontFamily: "monospace", fontSize: 14, color: BRAND.text }}>
                "I am <strong style={{ color: BRAND.green }}>not</strong> available for the meeting tomorrow."
              </div>
              <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 12, color: BRAND.textMuted, marginTop: 6 }}>
                → Semantic: declining / unavailable
              </div>
            </div>
            <div style={{ flex: 1, background: BRAND.bgCard, border: `1px solid ${BRAND.rose}33`, borderRadius: 10, padding: "14px 18px" }}>
              <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 12, color: BRAND.rose, fontWeight: 700, marginBottom: 6 }}>
                After stop-word removal (meaning lost)
              </div>
              <div style={{ fontFamily: "monospace", fontSize: 14, color: BRAND.text }}>
                "available meeting tomorrow"
              </div>
              <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 12, color: BRAND.textMuted, marginTop: 6 }}>
                → Semantic: attending / available ⚠️
              </div>
            </div>
          </div>
        )}

        {/* Live system: Label Studio running the real pipeline */}
        {p6 && (
          <div
            style={{
              opacity: spring({ frame: frame - 780, fps, config: { damping: 20, stiffness: 55 } }),
              transform: `translateY(${interpolate(spring({ frame: frame - 780, fps, config: { damping: 20, stiffness: 55 } }), [0, 1], [24, 0])}px)`,
              background: BRAND.bgCard,
              border: `2px solid ${BRAND.indigo}55`,
              borderRadius: 10,
              overflow: "hidden",
            }}
          >
            <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 11, fontWeight: 700, color: BRAND.indigoBright, padding: "7px 14px", background: BRAND.bgPanel, borderBottom: `1px solid ${BRAND.border}`, letterSpacing: "0.08em", textTransform: "uppercase" }}>
              Live System — Label Studio · same pipeline running on real Taglish input (32 ms)
            </div>
            <Img src={staticFile("label-studio.png")} style={{ width: "100%", display: "block" }} />
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
