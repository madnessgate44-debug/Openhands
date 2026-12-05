# Water cycle — animated Noor lesson sample

A real, finished lesson sample built with the **anidoodle** animation skill from the four installed
in this repo. It animates the Noor water-cycle lesson ("دورة الماء") with the lesson's own narration.

- `water-cycle-lesson.mp4` — the deliverable: **720x1280, 25 fps, 35.6 s**, H.264 + AAC, real narration.
- `poster.png` — a frame from the evaporation beat.
- `watercycle.ts` — the anidoodle film source (the pure `draw(ctx, frame, env)` that paints every frame).
- `narration-b64.ts` — the lesson's narration, 16 kHz mono PCM base64, decoded and muxed by anidoodle.
- `plan.json` — the source lesson plan (beats, durations, helper captions, hot words, page params).
- `checks.txt` — the raw output of the skill's three checks (gate, framecheck, verify-export).

## Source (read-only)

Everything comes from `madnessgate44-debug/Amina` (never modified, never pushed):

- `public/lessons/water-cycle/plan.json` — 10 beats `n01..n10`, durations, helper captions, hot
  words, and the cycle/panels/chain/mindmap/ask page params.
- `src/dev/plans/audio/water-cycle/nNN.ts` — each beat's narration as base64 WAV (16 kHz mono).
  Decoded to WAV, concatenated in order at their exact durations (34.248 s of speech).
- `src/dev/scene.tsx` — the approved night palette and the shared world geometry (sun, sea, land,
  vapour, cloud, rain, river), ported 1:1 into canvas.

Palette: background `#0E1428`, panels `#141C33`, text `#F7EFE0`, accent gold `#D98E4F`, sun `#F6B93B`.
Arabic set in Cairo / Tajawal / Noto Sans Arabic, right-to-left.

## What moves (and when)

The drawing is one continuous world driven by the beat clock, so every step lands on its narration beat:

| Beat | Time (s) | What is drawn | Helper caption (hot word lit) |
|---|---|---|---|
| n01 | 0.00–3.12 | sun heats the sea, the loop arrow begins | الشمس بتسخّن مية **البحر** |
| n02 | 3.12–6.55 | vapour rises off the sea (step ١) | المية بتتحوّل **بخار** خفيف |
| n03 | 6.55–9.60 | vapour keeps rising (the wet-hand idea) | زي الإيد **المبلولة** في الهوا |
| n04 | 9.60–13.13 | vapour cools to droplets, cloud starts (step ٢) | البخار **يبرد** ويتحوّل نقط |
| n05 | 13.13–16.06 | droplets build a cloud | النقط بتبني **سحابة** |
| n06 | 16.06–19.66 | cloud grows heavy, rain falls (step ٣) | السحابة تتقل وينزل **مطر** |
| n07 | 19.66–23.06 | rain returns down the river to the sea (step ٤) | المطر يرجع **للنهر** والبحر |
| n08 | 23.06–25.30 | the loop completes; mind map (الشمس، تبخّر، تكاثف، مطر، نهر وبحر) | دي **دورة** الماء |
| n09 | 25.30–30.50 | the question card | فكّر الأول |
| n10 | 30.50–34.25 | the answer card, then a short read-hold | **الشمس** هي اللي بتبدأ الدورة كلها |

Plus: object labels (بحر، بخار، سحابة، مطر، نهر), numbered chain steps (١٢٣٤), a travelling droplet
on the loop, drifting motes, film grain, and a gentle 5% board push applied to the scene only.

## Narration and sync

The narration is the lesson's real voice: the ten beat WAVs concatenated at their exact durations.
anidoodle carries it as `film.audio`, resampled to the encoder rate and padded to the picture length,
so it is muxed into the MP4 by the same render that draws the frames. Because the drawing stages are
keyed to the same cumulative beat times, each drawn step lands on its beat.

## Checks (see `checks.txt`)

- `gate.mjs` — **PASS 15/15** (determinism, contract, no dead air, artifact).
- `framecheck.mjs --zones warn` — **PASS**: no text cut by the frame edge, reading time PASS, layout
  clean. The 24 "safe-zone" flags are the chip at the top and the caption at the bottom — that is the
  in-app Noor board design (these are social-platform UI bands, not an in-app lesson).
- `verify-export.mjs` — **PASS 10/10**: one audio stream, audible (−4.6 dBFS, not clipped), sound shape
  finished, and A/V sync correlation 0.998 / 1.000 / 1.000 at 25 / 50 / 75 %.

## Which skill made what

- **anidoodle** built this sample: every frame is its canvas `draw` function, and it rendered and
  muxed the MP4. This is the one of the four that fits a labelled, narrated science diagram.
- **huashu-art-motion** was not used here: it is tuned for art-style/explainer *segments* and needs a
  `uv` + Playwright runtime; it could make individual shots but not this single continuous diagram.
- **claude-animation-base** was not used: it is a p5.js *character* kit (boiling linework, brush
  strokes), not a labelled diagram with Arabic RTL text.
- **manim*** was not used: it needs a LaTeX toolchain and is math-centric; Arabic RTL science
  diagrams are not its strength.

## What this sample cannot do yet

- It renders the continuous **cycle + chain steps + mind map + ask** pages. The plan's separate
  side-by-side **panels** page (a 12 s evaporation/condensation comparison) was folded into the
  continuous world so the whole lesson stays inside 20–40 s; it is not shown as its own page.
- The safe-zone flags are platform-UI heuristics that do not apply to an in-app lesson; they are
  declared and explained above rather than "fixed" by moving the chip/caption off the board design.
- It is a single hand-authored sample, not a general lesson renderer. Rebuilding another lesson means
  editing `watercycle.ts` (or scaffolding a new anidoodle film) and re-muxing that lesson's beats.

## Rebuild

```bash
# in an anidoodle project (Node 20+, ffmpeg, Playwright Chromium)
cp watercycle.ts      src/canvas-core/watercycle.ts
cp narration-b64.ts   src/canvas-core/narration-b64.ts
node tools/render.mjs watercycle --out out/water-cycle-lesson.mp4
node tools/gate.mjs watercycle
node tools/framecheck.mjs watercycle --zones warn
node tools/verify-export.mjs watercycle --file out/water-cycle-lesson.mp4
```
