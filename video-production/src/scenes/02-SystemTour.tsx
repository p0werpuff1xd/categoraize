import React from "react";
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

// 1800 frames total — 4 screens × 450 frames (15 s each)
const SCREEN_DUR = 450;

const SCREENS = [
  {
    file: "priority-inbox.png",
    label: "Priority Inbox",
    eyebrow: "System Tour  ·  1 / 4",
    callout: "Emails ranked P5 (Critical) – P1 (Minimal) by SBERT category, Bi-LSTM-CRF deadline detection, and Rocchio-adapted centroids.",
    color: BRAND.indigo,
    scaleFrom: 1.0, scaleTo: 1.1,
    txTo: -20, tyTo: -10,
  },
  {
    file: "email-detail.png",
    label: "Email Detail",
    eyebrow: "System Tour  ·  2 / 4",
    callout: "Full priority breakdown: category base + deadline +2 + sender role. Click 'Correct label' for Rocchio update.",
    color: BRAND.amber,
    scaleFrom: 1.08, scaleTo: 1.0,
    txTo: 15, tyTo: 12,
  },
  {
    file: "contacts.png",
    label: "Contacts & Roles",
    eyebrow: "System Tour  ·  3 / 4",
    callout: "Set sender roles — Director/Executive (+2), Manager (+1) — and mark VIPs. Priority boosts apply automatically to every email from that sender.",
    color: BRAND.teal,
    scaleFrom: 1.0, scaleTo: 1.08,
    txTo: -12, tyTo: 0,
  },
  {
    file: "label-studio.png",
    label: "Label Studio",
    eyebrow: "System Tour  ·  4 / 4",
    callout: "Define categories and teach each one with examples. The Sandbox classifies any email live — shows category, language, similarity score, and latency.",
    color: BRAND.indigoBright,
    scaleFrom: 1.04, scaleTo: 1.12,
    txTo: 10, tyTo: -8,
  },
] as const;

type ScreenDef = (typeof SCREENS)[number];

const spf = (frame: number, fps: number, delay = 0, cfg = { damping: 20, stiffness: 55 }) =>
  spring({ frame: Math.max(0, frame - delay), fps, config: cfg });

const ScreenView: React.FC<{
  screen: ScreenDef;
  screenIdx: number;
  localFrame: number;
  fps: number;
}> = ({ screen, screenIdx, localFrame, fps }) => {
  const enterP = spf(localFrame, fps, 0, { damping: 18, stiffness: 60 });

  // Ken Burns
  const kbProg = Math.min(1, localFrame / SCREEN_DUR);
  const scale = interpolate(kbProg, [0, 1], [screen.scaleFrom, screen.scaleTo]);
  const tx = interpolate(kbProg, [0, 1], [0, screen.txTo]);
  const ty = interpolate(kbProg, [0, 1], [0, screen.tyTo]);

  // Scan line sweep (first 60 frames of each screen)
  const scanProg = Math.min(1, Math.max(0, localFrame / 60));
  const scanY = interpolate(scanProg, [0, 1], [0, 102]);
  const scanOp = interpolate(scanProg, [0, 0.04, 0.85, 1.0], [0, 1, 1, 0]);

  // Pulsing glow (sin wave)
  const glow = 0.5 + 0.5 * Math.sin(localFrame * 0.07);
  const borderHex = Math.round(44 + 44 * glow).toString(16).padStart(2, "0");
  const shadowPx = Math.round(16 + 24 * glow);

  // Typewriter for callout (starts at localFrame 25, 1 char per 2.2 frames)
  const twStart = 25;
  const charsVisible = Math.min(
    screen.callout.length,
    Math.floor(Math.max(0, localFrame - twStart) / 2.2),
  );
  const twText = screen.callout.slice(0, charsVisible);
  const twCursor = charsVisible < screen.callout.length && localFrame > twStart;

  return (
    <AbsoluteFill style={{ background: BRAND.bg, opacity: interpolate(enterP, [0, 0.6, 1], [0, 0.9, 1]) }}>

      {/* Eyebrow */}
      <div
        style={{
          position: "absolute", top: 28, left: 60,
          fontFamily: "system-ui, sans-serif",
          fontSize: 12, fontWeight: 700,
          letterSpacing: "0.14em", textTransform: "uppercase",
          color: screen.color,
          opacity: spf(localFrame, fps, 8),
        }}
      >
        CategorAIze — {screen.eyebrow}
      </div>

      {/* Title */}
      <div
        style={{
          position: "absolute", top: 54, left: 60,
          fontFamily: "'Space Grotesk', system-ui, sans-serif",
          fontSize: 28, fontWeight: 800, color: BRAND.text,
          letterSpacing: "-0.02em",
          opacity: spf(localFrame, fps, 12),
          transform: `translateY(${interpolate(spf(localFrame, fps, 12), [0, 1], [14, 0])}px)`,
        }}
      >
        {screen.label}
      </div>

      {/* Main screenshot container */}
      <div
        style={{
          position: "absolute",
          left: 60, right: 60,
          top: 100, bottom: 155,
          borderRadius: 14, overflow: "hidden",
          border: `2px solid ${screen.color}${borderHex}`,
          boxShadow: `0 0 ${shadowPx}px ${screen.color}33, inset 0 0 60px ${screen.color}08`,
          opacity: spf(localFrame, fps, 4, { damping: 22, stiffness: 50 }),
        }}
      >
        {/* Ken Burns image */}
        <Img
          src={staticFile(screen.file)}
          style={{
            position: "absolute",
            left: 0, top: 0,
            width: "100%", height: "100%",
            objectFit: "cover",
            objectPosition: "top center",
            display: "block",
            transform: `scale(${scale}) translate(${tx}px, ${ty}px)`,
            transformOrigin: "center top",
          }}
        />

        {/* Subtle dark overlay */}
        <div style={{ position: "absolute", inset: 0, background: "rgba(13,14,20,0.07)", pointerEvents: "none" }} />

        {/* Scan line sweep */}
        <div
          style={{
            position: "absolute", left: 0, right: 0,
            top: `${scanY}%`, height: 3, zIndex: 2,
            background: `linear-gradient(90deg, transparent 0%, ${screen.color}cc 25%, #ffffff99 50%, ${screen.color}cc 75%, transparent 100%)`,
            opacity: scanOp, pointerEvents: "none",
          }}
        />

        {/* Top label bar */}
        <div
          style={{
            position: "absolute", zIndex: 3, top: 0, left: 0, right: 0,
            background: `${BRAND.bgPanel}f4`, padding: "7px 16px",
            display: "flex", alignItems: "center", gap: 8,
            borderBottom: `1px solid ${screen.color}44`,
          }}
        >
          <div
            style={{
              width: 7, height: 7, borderRadius: "50%",
              background: screen.color,
              boxShadow: `0 0 6px ${screen.color}`,
            }}
          />
          <span
            style={{
              fontFamily: "system-ui, sans-serif", fontSize: 11, fontWeight: 700,
              color: screen.color, letterSpacing: "0.08em", textTransform: "uppercase",
            }}
          >
            Live Application — {screen.label}
          </span>
        </div>
      </div>

      {/* Bottom callout card */}
      <div
        style={{
          position: "absolute",
          bottom: 36, left: 60, right: 60,
          display: "flex", alignItems: "center", gap: 20,
          opacity: spf(localFrame, fps, 16),
          transform: `translateY(${interpolate(spf(localFrame, fps, 16), [0, 1], [20, 0])}px)`,
        }}
      >
        <div
          style={{
            flex: 1,
            background: `${screen.color}10`,
            border: `1px solid ${screen.color}30`,
            borderRadius: 10, padding: "12px 20px",
            fontFamily: "system-ui, sans-serif",
            fontSize: 16, lineHeight: 1.5, color: BRAND.text,
            minHeight: 52,
          }}
        >
          {twText}
          {twCursor && (
            <span
              style={{
                opacity: Math.floor(localFrame / 6) % 2 === 0 ? 1 : 0,
                color: screen.color,
              }}
            >
              |
            </span>
          )}
        </div>

        {/* Step dots */}
        <div style={{ display: "flex", flexDirection: "column", gap: 8, flexShrink: 0 }}>
          {SCREENS.map((_, i) => (
            <div
              key={i}
              style={{
                width: i === screenIdx ? 11 : 6,
                height: i === screenIdx ? 11 : 6,
                borderRadius: "50%",
                background: i === screenIdx ? screen.color : BRAND.border,
                boxShadow: i === screenIdx ? `0 0 8px ${screen.color}` : "none",
              }}
            />
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const SystemTourScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const screenIdx = Math.min(SCREENS.length - 1, Math.floor(frame / SCREEN_DUR));
  const localFrame = frame - screenIdx * SCREEN_DUR;

  return (
    <ScreenView
      screen={SCREENS[screenIdx]}
      screenIdx={screenIdx}
      localFrame={localFrame}
      fps={fps}
    />
  );
};
