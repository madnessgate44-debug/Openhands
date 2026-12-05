---
name: claude-animation-base
description: "p5.js and p5.brush character-animation starter kit with ANIMATION_GUIDE.md: storyboard, shot-by-shot scenes, contact-sheet self-checks and headless MP4 render. Needs Node, Chrome and ffmpeg. Use for hand-drawn character animation and boiling linework."
triggers:
- "p5.js"
- "p5.brush"
- "character animation"
- "storyboard"
- "boiling line"
- "clawd"
- "contact sheet"
metadata:
  source: "https://github.com/JohnHeibel/ClaudeAnimationBase"
  license: "MIT"
---
# Claude Animation Base

A starter kit for animating a character in p5.js and p5.brush, written to be driven by a coding
agent. It ships the full rules, the painting/timing/motion helpers, a headless renderer, and a
worked character (Clawd) with views, emotions and dances.

## Read first

- `ANIMATION_GUIDE.md` - the rules, the workflow and the full API. Read it before drawing.
- `src/core.js`, `src/timeline.js`, `src/clawd.js` - the painting, timing, motion and character kit.
- `src/scenes/demo.js` - the 11-second example scene.

## Make a video

1. Storyboard first, then build shot by shot; render contact sheets to check your own work.
2. Put your scene in `src/scenes/` and point the renderer at it.
3. Render to MP4:

```bash
npm install
node render.mjs --clip --out=out/video.mp4
```

Open `studio.html` in Chrome to scrub. If Chrome is not in a standard location pass
`--chrome=<path>` or set `CHROME_PATH`. On headless Linux add `--soft-gl` when there is no GPU.

## What it needs

Node.js, Google Chrome (or Chromium), and ffmpeg. No API keys, no paid services. Watercolour
(p5.brush) fills are slow without a GPU; ask for other fills on integrated graphics.

## When to use it

Hand-drawn, alive, one-piece character animation with boiling linework, brush strokes and a
wipe transition. Not for diagrams, charts or Arabic RTL text (use anidoodle or manim for those).
