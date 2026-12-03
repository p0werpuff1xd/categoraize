#!/usr/bin/env node
/**
 * CategorAIze — Final Render (with voiceover audio)
 * Run: node scripts/rendering/final-render.mjs
 *
 * Requires:
 *   - renders/CategorAIze_Silent_Master.mp4   (from produce.mjs)
 *   - audio/member-01.wav
 *   - audio/member-02.wav
 *   - audio/member-03.wav
 *   - ffmpeg in PATH
 *
 * Output: renders/CategorAIze.mp4
 */

import { execSync } from "child_process";
import { existsSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "../..");

function check(p, label) {
  if (!existsSync(path.join(root, p))) {
    console.error(`✗ Missing: ${p} — ${label}`);
    process.exit(1);
  }
}

// Verify inputs
check("renders/CategorAIze_Silent_Master.mp4", "run produce.mjs first");
check("audio/member-01.wav", "record member 01 narration first");
check("audio/member-02.wav", "record member 02 narration first");
check("audio/member-03.wav", "record member 03 narration first");

console.log("▶ Merging audio tracks...");

// Step 1: mix the three member audio files into one stereo track
execSync(
  `ffmpeg -y \
    -i audio/member-01.wav \
    -i audio/member-02.wav \
    -i audio/member-03.wav \
    -filter_complex "[0:a][1:a][2:a]amix=inputs=3:duration=longest:normalize=0[aout]" \
    -map "[aout]" \
    -ar 44100 -ac 2 \
    /tmp/voiceover_mixed.wav`,
  { cwd: root, stdio: "inherit" }
);

console.log("▶ Muxing audio with video...");

// Step 2: mux mixed audio with the silent master
execSync(
  `ffmpeg -y \
    -i renders/CategorAIze_Silent_Master.mp4 \
    -i /tmp/voiceover_mixed.wav \
    -c:v copy \
    -c:a aac -b:a 192k \
    -map 0:v:0 -map 1:a:0 \
    -shortest \
    renders/CategorAIze.mp4`,
  { cwd: root, stdio: "inherit" }
);

console.log("\n✓ Final render complete: renders/CategorAIze.mp4");
