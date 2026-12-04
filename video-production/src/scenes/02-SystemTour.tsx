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

const screens = [
  {
    file: "contacts.png",
    label: "Contacts & Roles",
    desc: "Assign sender roles (Classmate, Professor, Admin) and VIP flags — feeds the priority score",
    color: BRAND.teal,
    start: 0,
  },
  {
    file: "priority-inbox.png",
    label: "Priority Inbox",
    desc: "Emails ranked P1–P5 by NLP-computed priority. Category tags + deadline alerts visible at a glance",
    color: BRAND.indigo,
    start: 210,
  },
  {
    file: "email-detail.png",
    label: "Email Detail",
    desc: "Full priority breakdown: Category base + Deadline +2 + Sender role. One-click label correction",
    color: BRAND.amber,
    start: 450,
  },
  {
    file: "label-studio.png",
    label: "Classifier Tester",
    desc: "Type any email text and see SBERT classify it in real-time — scores, language, latency all shown",
    color: BRAND.indigoBright,
    start: 660,
  },
];

export const SystemTourScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const activeIdx = screens.reduce((acc, s, i) => (frame >= s.start ? i : acc), 0);
  const active = screens[activeIdx];

  const sp = (delay: number) =>
    spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 20, stiffness: 55 } });

  return (
    <AbsoluteFill style={{ background: BRAND.bg }}>
      <div
        style={{
          position: "absolute",
          top: 36,
          left: 60,
          fontFamily: "system-ui, sans-serif",
          fontSize: 13,
          fontWeight: 700,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          color: BRAND.textDim,
          opacity: sp(0),
        }}
      >
        System Tour — CategorAIze Live Application
      </div>

      <div
        style={{
          position: "absolute",
          left: 60,
          right: 60,
          top: 90,
          bottom: 160,
          borderRadius: 14,
          overflow: "hidden",
          border: `2px solid ${active.color}55`,
          boxShadow: `0 0 60px ${active.color}22`,
        }}
      >
        {screens.map((s, i) => {
          const show = i === activeIdx;
          const enterProg = show ? sp(s.start + 10) : 0;
          return (
            <div
              key={s.file}
              style={{
                position: "absolute",
                inset: 0,
                opacity: show ? interpolate(enterProg, [0, 1], [0, 1]) : 0,
              }}
            >
              <Img
                src={staticFile(s.file)}
                style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }}
              />
              <div style={{ position: "absolute", inset: 0, background: "rgba(13,14,20,0.08)" }} />
            </div>
          );
        })}
      </div>

      <div
        style={{
          position: "absolute",
          bottom: 36,
          left: 60,
          right: 60,
          display: "flex",
          alignItems: "center",
          gap: 20,
        }}
      >
        <div
          style={{
            background: `${active.color}22`,
            border: `1px solid ${active.color}44`,
            borderRadius: 10,
            padding: "10px 20px",
            flex: "0 0 auto",
          }}
        >
          <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 16, fontWeight: 700, color: active.color }}>
            {active.label}
          </div>
        </div>
        <div
          style={{
            fontFamily: "system-ui, sans-serif",
            fontSize: 15,
            color: BRAND.textMuted,
            lineHeight: 1.5,
            flex: 1,
          }}
        >
          {active.desc}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {screens.map((s, i) => (
            <div
              key={s.file}
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: i === activeIdx ? active.color : BRAND.border,
              }}
            />
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
