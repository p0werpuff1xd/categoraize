# CategorAIze — Video Production

Remotion-based cinematic video production for the DLSU-D NLP Final Project.

## Quick Start

```bash
cd video-production
npm install

# Render Scene 01 only (fast test, 20s):
npx remotion render src/index.ts Scene01-ColdOpen renders/Scene01_ColdOpen_test.mp4 \
  --browser-executable=/opt/pw-browsers/chromium \
  --codec=h264 --width=1280 --height=720 --frames=0-89

# Render full preview (Scene 01, 720p):
npm run video:preview

# Render all 12 scenes, 1080p silent master:
npm run video:render

# After recording voiceovers → place in audio/:
node scripts/rendering/final-render.mjs
```

## Project Structure

```
video-production/
├── src/
│   ├── index.ts              # Remotion entry (registerRoot)
│   ├── Root.tsx              # Composition registry (12 scenes + Preview)
│   ├── constants.ts          # All verified data constants
│   ├── components/
│   │   ├── Title.tsx         # Animated heading component
│   │   ├── ChartBar.tsx      # BarChart + DonutChart
│   │   ├── EmbeddingViz.tsx  # 384-dim vector viz + VectorSpace
│   │   └── MathBlock.tsx     # Formula renderer + ComplexityBadge
│   └── scenes/
│       ├── 01-ColdOpen.tsx         # 20s — Email cards fly in
│       ├── 02-ResearchProblem.tsx  # 30s — Problem statement
│       ├── 03-Dataset.tsx          # 40s — 430 emails, 3 languages
│       ├── 04-NLPPipeline.tsx      # 30s — Text preprocessing
│       ├── 05-Multilingual.tsx     # 30s — SBERT + embeddings
│       ├── 06-Comparison.tsx       # 40s — B1 vs B4 comparison
│       ├── 07-Feedback.tsx         # 30s — Rocchio centroid update
│       ├── 08-Robustness.tsx       # 30s — 5 robustness tests
│       ├── 09-Evaluation.tsx       # 50s — Metrics, CI, BIO tagger
│       ├── 10-Contribution.tsx     # 20s — Contributions + limitations
│       ├── 11-FinalShowcase.tsx    # 30s — Live system demo
│       └── 12-Credits.tsx          # 20s — Team credits
├── narration/
│   ├── full-script.md        # Complete Taglish narration script
│   ├── member-01.md          # Scenes 1, 2, 8, 11, 12
│   ├── member-02.md          # Scenes 3, 4, 5, 10
│   └── member-03.md          # Scenes 6, 7, 9
├── audio/                    # Place WAVs here before final render
│   ├── member-01.wav         # (record from narration/member-01.md)
│   ├── member-02.wav
│   └── member-03.wav
├── renders/                  # Output MP4 files
│   ├── CategorAIze_Preview.mp4         # 720p preview
│   ├── CategorAIze_Silent_Master.mp4   # 1080p, no audio
│   └── CategorAIze.mp4                 # Final with voiceover
├── scripts/
│   ├── rendering/
│   │   ├── produce.mjs       # Renders Preview + Silent Master
│   │   └── final-render.mjs  # Muxes voiceover audio into final MP4
│   └── audit/                # Data verification scripts
├── evidence/
│   └── audit-report.json     # Verified data sources for all numbers
└── remotion.config.ts        # Remotion configuration
```

## Compositions

| ID | Frames | Duration | Description |
|----|--------|----------|-------------|
| `Preview` | 600 | 20s | Scene 01 at 720p — quick test |
| `CategorAIzeFull` | 11,100 | ~6:10 | All 12 scenes at 1080p |
| `Scene01-ColdOpen` … `Scene12-Credits` | varies | 20–50s each | Individual scene renders |

## Final Four Steps (for the group)

1. **Review** — Run `npm run video:preview` and watch `renders/CategorAIze_Preview.mp4`
2. **Record** — Record narration from `narration/member-0{1,2,3}.md` into WAV files
3. **Place** — Copy `member-01.wav`, `member-02.wav`, `member-03.wav` into `audio/`
4. **Render** — Run `node scripts/rendering/final-render.mjs` → `renders/CategorAIze.mp4`

## Data Verification

All numbers in the video come from actual experimental outputs. Sources:

| Value | Source |
|-------|--------|
| B4 Accuracy 77% | `fastapi_core/eval/results/B4_test.json` |
| B1 Accuracy 68% | `fastapi_core/eval/results/B1_test.json` |
| B4 Macro-F1 0.770 | computed from B4_test.json per-category F1 |
| Bootstrap CI | 10,000 resamples, seed=42, `evidence/audit-report.json` |
| alpha=0.20, beta=0.15 | `fastapi_core/app/algorithms/feedback.py` |
| DATE F1=0.963, TASK F1=0.732 | `fastapi_core/eval/results/tagger_holdout.json` |
| Language dist. 34/33/33 | `fastapi_core/data/dataset_stats.json` |

See `evidence/audit-report.json` for the full verified data manifest.

## Requirements

- Node.js 18+ (tested on v22.23.5)
- Chromium at `/opt/pw-browsers/chromium` (pre-installed in cloud container)
- FFmpeg 6+ (for `final-render.mjs`)
- ~2GB disk for a full 1080p render
