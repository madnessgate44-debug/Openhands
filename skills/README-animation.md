# Animation skills

Four animation skills were vetted and installed. All four are real, and all four can run
**without money, a card or a paid API key**. Each lives at `skills/<name>/` (a `SKILL.md` at the
top) and is mirrored into `.agents/skills/<name>/` so the OpenHands marketplace loads it.

| Skill | What it is for | Needs to run | Money / card / paid key? | Installed |
|---|---|---|---|---|
| `anidoodle` | Code-drawn stills, films, explainers and 3D motion in 32 art styles, with an optional score and narration. Pure `draw(ctx, frame, env)` canvas engine; deterministic; renders MP4 via ffmpeg. | Node 20+, `playwright-core` + Chromium, `ffmpeg` (for motion). | **No.** Core is fully local and free. Optional cloud narration voices (Gemini/OpenAI/ElevenLabs) are paid per use and are *not* required — a `files` provider muxes your own audio. | Yes |
| `huashu-art-motion` | Art-style and explainer animation in code: 36 art-style recipes, 9 explainer grammars, 8 parameterised clip grammars and narrated whole films. | `uv` (Python), `ffmpeg`, Playwright Chromium. | **No.** Core rendering is free. Optional voice clone (Volcengine) is a paid cloud service and optional image generation is opt-in — neither is required. | Yes |
| `claude-animation-base` | p5.js + p5.brush character-animation starter kit (`ANIMATION_GUIDE.md`): storyboard, shot-by-shot scenes, contact-sheet self-checks, headless MP4 render. | Node.js, Google Chrome/Chromium, `ffmpeg`. | **No.** | Yes (wrapped with a `SKILL.md`; upstream ships only `ANIMATION_GUIDE.md`) |
| `manimce-best-practices` | Manim Community Edition best practices (Scene, animations, MathTex/LaTeX, 3D, camera, CLI). | Python `manim`, `ffmpeg`, a LaTeX distribution. | **No** (open source), but the runtime needs a full TeX install. | Yes (docs installed) |
| `manimgl-best-practices` | ManimGL (3Blue1Brown) best practices (InteractiveScene, camera frame, interactive mode, 3D). | Python `manimgl`, `ffmpeg`, LaTeX, OpenGL. | **No** (open source), same runtime caveat. | Yes (docs installed) |
| `manim-composer` | Plans a Manim explainer video scene by scene before any code is written. | Nothing to run itself (a planning skill); pairs with the two Manim skills. | **No.** | Yes |

## Which skill for what

- **Drawing that moves, with Arabic labels and muxed narration** -> `anidoodle` (canvas, deterministic, `--size 720x1280 --fps 25`). This is what built the water-cycle sample.
- **Art-style animation / explainer video segments in a chosen visual grammar** -> `huashu-art-motion`.
- **Hand-drawn character animation with boiling linework and brush strokes** -> `claude-animation-base`.
- **Mathematical / diagrammatic explainers with LaTeX** -> the `manim*` skills (adds `texlive` + `manim` at run time).

## What could not be installed, and why

Nothing failed vetting — every repo exists and every core is free, so all four were installed.
Two caveats are recorded honestly:

1. **Manim runtime is not provisioned in this sandbox.** The `manim*` skills (documentation) are
   installed, but running them needs `pip install manim`/`manimgl`, `ffmpeg` and a LaTeX
   distribution (TeX Live). TeX Live was not installed here (it is very large). The skills load and
   are usable as references; a machine that installs the runtime can execute them.
2. **Optional paid features were deliberately not configured.** `anidoodle` can call Gemini,
   OpenAI or ElevenLabs for narration, and `huashu-art-motion` can call Volcengine for a cloned
   voice. Those are paid cloud services. They are optional; the samples here use only local code
   and the lesson's own audio.

To keep the plugin repository reasonable, only large **promotional** media were left out of the
installed copies (all functional code, references and engines are present):

- `huashu-art-motion`: `assets/showcase/` (about 41 MB of demo GIFs).
- `claude-animation-base`: `docs/emotions.webp` (about 6.6 MB; the static `docs/*.jpg` remain).

## Quick start per skill

```bash
# anidoodle (Node 20+, ffmpeg, Playwright Chromium)
node skills/anidoodle/engine/tools/scaffold.mjs ~/art --film intro --size 720x1280 --fps 25 --duration 12
cd ~/art && npm install && npx playwright-core install chromium
node tools/render.mjs intro

# huashu-art-motion (uv, ffmpeg, Playwright Chromium)
uv run --with playwright python skills/huashu-art-motion/scripts/engine/render.py --help

# claude-animation-base (Node, Chrome, ffmpeg)
cd skills/claude-animation-base && npm install && node render.mjs --clip --out=out/video.mp4

# manim (needs pip install manim + ffmpeg + TeX Live)
manim -pql scene.py MyScene
```
