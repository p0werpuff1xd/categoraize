#!/usr/bin/env node
/**
 * CategorAIze — Master Production Script
 * Run: node scripts/rendering/produce.mjs
 *
 * Renders:
 *   1. CategorAIze_Silent_Master.mp4   (1920×1080, all 12 scenes)
 *   2. CategorAIze_Preview.mp4         (1280×720, Scene 01 only)
 *
 * Requires: npm install already run, Chromium at /opt/pw-browsers/chromium
 */

import { execSync } from "child_process";
import { existsSync, mkdirSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "../..");
const renders = path.join(root, "renders");

if (!existsSync(renders)) mkdirSync(renders, { recursive: true });

const CHROMIUM = "/opt/pw-browsers/chromium";
const BASE_FLAGS = `--browser-executable=${CHROMIUM} --concurrency=2`;

function run(label, cmd) {
  console.log(`\n▶ ${label}`);
  console.log(`  ${cmd}\n`);
  execSync(cmd, { cwd: root, stdio: "inherit" });
}

// 1. Preview (Scene 01, 720p, fast)
run(
  "Rendering Preview (Scene 01 · 720p)",
  `npx remotion render src/index.ts Preview renders/CategorAIze_Preview.mp4 ${BASE_FLAGS} ` +
  `--codec=h264 --width=1280 --height=720 --jpeg-quality=80`
);

// 2. Silent Master (all scenes, 1080p)
run(
  "Rendering Silent Master (all 12 scenes · 1080p)",
  `npx remotion render src/index.ts CategorAIzeFull renders/CategorAIze_Silent_Master.mp4 ${BASE_FLAGS} ` +
  `--codec=h264 --width=1920 --height=1080 --jpeg-quality=90 --concurrency=4`
);

console.log("\n✓ Production complete.");
console.log("  renders/CategorAIze_Preview.mp4");
console.log("  renders/CategorAIze_Silent_Master.mp4");
console.log("\nNext: record voiceovers and run: node scripts/rendering/final-render.mjs");
