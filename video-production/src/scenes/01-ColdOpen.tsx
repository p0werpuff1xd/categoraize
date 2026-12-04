import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, } from "remotion";
import { BRAND, DEMO_EMAILS, CATEGORY_META } from "../constants";

const EmailCard: React.FC<{
  email: (typeof DEMO_EMAILS)[0];
  x: number;
  y: number;
  delay: number;
  rotation: number;
}> = ({ email, x, y, delay, rotation }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const prog = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 18, stiffness: 60 } });
  const catMeta = CATEGORY_META[email.cat];

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: 320,
        opacity: interpolate(prog, [0, 0.3, 1], [0, 0.6, 1]),
        transform: `
          translateY(${interpolate(prog, [0, 1], [80, 0])}px)
          rotate(${interpolate(prog, [0, 1], [rotation * 2, rotation])}deg)
          scale(${interpolate(prog, [0, 1], [0.8, 1])})
        `,
      }}
    >
      <div
        style={{
          background: BRAND.bgCard,
          border: `1px solid ${BRAND.border}`,
          borderRadius: 14,
          padding: "16px 20px",
          boxShadow: `0 20px 40px rgba(0,0,0,0.5), 0 0 0 1px ${BRAND.border}`,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
          <div>
            <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 11, color: BRAND.textDim, marginBottom: 2 }}>
              from: {email.from}
            </div>
            <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 14, fontWeight: 600, color: BRAND.text, lineHeight: 1.3 }}>
              {email.subject}
            </div>
          </div>
          <div
            style={{
              background: `${BRAND.indigo}22`,
              border: `1px solid ${BRAND.indigo}44`,
              borderRadius: 6,
              padding: "2px 8px",
              fontSize: 10,
              fontFamily: "system-ui, sans-serif",
              fontWeight: 700,
              letterSpacing: "0.08em",
              color: BRAND.indigoBright,
              flexShrink: 0,
              marginLeft: 8,
            }}
          >
            {email.lang}
          </div>
        </div>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            background: `${catMeta.color}22`,
            border: `1px solid ${catMeta.color}44`,
            borderRadius: 6,
            padding: "3px 8px",
            fontSize: 11,
            fontFamily: "system-ui, sans-serif",
            color: catMeta.color,
            fontWeight: 600,
          }}
        >
          <span>{catMeta.emoji}</span>
          <span>{catMeta.label}</span>
        </div>
      </div>
    </div>
  );
};

export const ColdOpen: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Email cards appear chaotically, then system reveals
  const brandProg = spring({
    frame: Math.max(0, frame - 300),
    fps,
    config: { damping: 22, stiffness: 50 },
  });

  const taglineProg = spring({
    frame: Math.max(0, frame - 390),
    fps,
    config: { damping: 20, stiffness: 60 },
  });

  const positions = [
    { x: 40,   y: 120, rotation: -4 },
    { x: 400,  y: 60,  rotation: 2  },
    { x: 760,  y: 140, rotation: -2 },
    { x: 1140, y: 80,  rotation: 3  },
    { x: 1540, y: 120, rotation: -3 },
    { x: 100,  y: 580, rotation: 3  },
    { x: 500,  y: 620, rotation: -2 },
    { x: 940,  y: 580, rotation: 2  },
  ];

  // Real inbox screenshot fades in briefly before the brand overlay blurs over it
  const inboxRevealProg = spring({ frame: Math.max(0, frame - 60), fps, config: { damping: 20, stiffness: 40 } });
  const inboxFadeOut = interpolate(frame, [240, 320], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: BRAND.bg }}>
      {/* Real priority inbox — glimpse of the live system before brand reveal */}
      <div style={{ position: "absolute", inset: 0, opacity: inboxRevealProg * inboxFadeOut }}>
        <Img src={staticFile("screenshots/ss-priority-inbox.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }} />
        <div style={{ position: "absolute", inset: 0, background: "rgba(13,14,20,0.55)" }} />
      </div>

      {/* Subtle radial glow */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse 60% 50% at 50% 50%, ${BRAND.indigo}18 0%, transparent 70%)`,
        }}
      />

      {/* Email cards */}
      {DEMO_EMAILS.map((email, i) => (
        <EmailCard
          key={email.subject}
          email={email}
          x={positions[i].x}
          y={positions[i].y}
          rotation={positions[i].rotation}
          delay={i * 12}
        />
      ))}

      {/* Brand reveal (centered overlay) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: `rgba(13,14,20,${interpolate(brandProg, [0, 1], [0, 0.88])})`,
          backdropFilter: `blur(${interpolate(brandProg, [0, 1], [0, 8])}px)`,
        }}
      >
        <div
          style={{
            opacity: brandProg,
            transform: `scale(${interpolate(brandProg, [0, 1], [0.7, 1])})`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 24,
          }}
        >
          {/* Logo word-mark */}
          <div
            style={{
              fontFamily: "'Space Grotesk', system-ui, sans-serif",
              fontSize: 96,
              fontWeight: 800,
              letterSpacing: "-0.04em",
              color: BRAND.text,
              lineHeight: 1,
            }}
          >
            Categor<span style={{ color: BRAND.indigo }}>AI</span>ze
          </div>

          {/* Divider */}
          <div
            style={{
              width: interpolate(brandProg, [0, 1], [0, 400]),
              height: 2,
              background: `linear-gradient(90deg, transparent, ${BRAND.indigo}, transparent)`,
            }}
          />

          {/* Tagline */}
          <div
            style={{
              fontFamily: "system-ui, sans-serif",
              fontSize: 24,
              fontWeight: 400,
              color: BRAND.textMuted,
              letterSpacing: "0.04em",
              opacity: taglineProg,
              transform: `translateY(${interpolate(taglineProg, [0, 1], [20, 0])}px)`,
              textAlign: "center",
            }}
          >
            Multilingual Email Intelligence · English · Filipino · Taglish
          </div>

          {/* Institution */}
          <div
            style={{
              fontFamily: "system-ui, sans-serif",
              fontSize: 16,
              color: BRAND.textDim,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              opacity: interpolate(frame, [420, 480], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            }}
          >
            NLP Final Project · DLSU-D · 2026
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
