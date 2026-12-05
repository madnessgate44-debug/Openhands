# Water cycle v2 — spec and source

Second version of the Noor water-cycle clip, rebuilt from `STORYBOARD.md` with the **anidoodle**
skill. It is **pictures only** (no words, letters or numbers anywhere) so captions, the header chip
and the question card can be composited later by the Noor renderer.

- `water-cycle-v2.mp4` — **720x1280, 30 fps, 37.900 s, silent** (H.264, no audio stream).
- `watercycle2.ts` — the anidoodle film source: a pure `draw(ctx, frame, env)`, randomness only
  `rng(seed)`, so any frame renders identically.
- `STORYBOARD.md` — the storyboard this was built from.
- `contact-sheet.png` — stills at every beat start (frames 0, 104, 218, 320, 436, 534, 653, 765, 843, 1010).
- `poster.png` — a frame from the answer beat.
- `checks.txt` — raw gate / framecheck / verify-export output.

## Beats (seconds → what is drawn)

| Beat | Time | New thing | Palette |
|---|---|---|---|
| 0 | 0.00-3.47 | sun fades in at (130,260) and pulses; 4 gold dashed rays travel to the sea (left half); sea warms | sun, gold, sea blues |
| 1 | 3.47-7.25 | 10 thin pale wisps rise in the vapour lane, y960→y560; rays fade | pale |
| 2 | 7.25-10.65 | a small hand outline at (590,640) with 4 drops lifting off; vapour dimmed to 60% | light, blue |
| 3 | 10.65-14.53 | wisps become small blue dots above y640 and drift right; sun dims to 50% | blue |
| 4 | 14.53-17.81 | cloud grows from a puff to full (flat base + 4 humps) at (440,380) over 2.6 s; dots stream in | pale |
| 5 | 17.81-21.76 | cloud darkens grey-blue and grows 10%; 24 rain streaks fall in x380-520 to the shore; vapour stops | sea, blue |
| 6 | 21.76-25.51 | river draws itself hill→mouth over 2.2 s with flowing dashes; rain thins; sea rises 10 px | blue, pale |
| 7 | 25.51-28.10 | everything at 40%; a gold loop with arrowheads travels once clockwise through sea→lane→cloud→rain→river→sea; sun full | gold |
| 8 | 28.10-33.65 | sun to 15% + dashed rotating outline; cloud frozen/darkened; loop and rain fade out; centre of sky empty | gold outline |
| 9 | 33.65-37.4 | sun full + a gold ring expands once; vapour rises again; cloud lightens; loop flows once more; final frame held 0.5 s | gold, pale |

The drawing is one continuous world keyed to the beat clock, so each new thing enters on its beat and
everything eases in/out (smoothstep); no jumps (looping rain/vapour use opacity envelopes).

## Checks (see `checks.txt`)

- `gate.mjs` — **PASS 14/14**. Beat 8 and the final 0.5 s are declared `meta.holds` (the stillness is
  meant); the rest of the film moves every second.
- `framecheck.mjs --zones warn` — **PASS**. `READING-TIME: NONE — no text was drawn on any of the 1137
  frames checked`, which is the machine proof of the "no words" rule. Safe zones and layout clean.
- `verify-export.mjs` — **PASS 4/4**: 720x1280, 1137 frames, 37.900 s, and **no audio stream** (silent,
  as required; audio is added later).

## What I could not follow from the storyboard, and why

These are deliberate, honest deviations:

1. **Cloud base raised, rain origin moved.** The storyboard puts the cloud base / rain origin at
   y450, but the question card owns y400-760 and the delivery checks require that band clear. I kept
   the cloud compact with its base at y396 and start rain at y400. (The storyboard's own coordinates
   put the cloud inside the card band, so the two rules cannot both hold literally.)
2. **Vapour is faded out after beat 5 and absent in beat 8**, not held frozen in place. Beat 8 asks
   both to "freeze and darken" the vapour (which lives in y560-960) and to keep y400-760 empty; those
   conflict, so I chose the clear card band. "Vapour stops" at beat 5 is read as "ceases".
3. **Beat 8 "loop and rain stop" is drawn as a fade-out**, not frozen in place, for the same reason
   (a frozen rain curtain would sit in the card band).
4. **"Soft teal" is approximated with the palette's warmer water blue.** The allowed palette has no
   green, so the sea warms from #1f4278 toward #6fa9ff rather than to a true teal.
5. **Shore/beach starts at the sea surface (380,960), not the literal (380,1130).** With the literal
   stand-in slope the sea rectangle stopped at x380 while the slope started higher, leaving a
   background wedge. Starting the beach at the waterline makes sea, beach and land meet cleanly.
6. **The loop path is an approximation.** The storyboard names the zones the loop passes through but
   not its exact curve; I drew a closed clockwise path sea → vapour lane → cloud → rain → river → sea
   with a travelling arrowhead and static chevrons.
7. **The cloud is stylised compact (~170 px wide)** to sit inside the x330-560 cloud zone and clear
   the y400-760 band.

Everything else follows the grid and the beats: bands A, D and E are empty; the sun zone, cloud zone,
vapour lane, sea, shore, land hill and river mouth are where the grid says; one new thing enters per
beat; and no two elements share an area except the cloud and its rain origin.

## Rebuild

```bash
# in an anidoodle project (Node 20+, ffmpeg, Playwright Chromium)
cp watercycle2.ts src/canvas-core/watercycle2.ts
node tools/render.mjs watercycle2 --out out/water-cycle-v2.mp4
node tools/gate.mjs watercycle2
node tools/framecheck.mjs watercycle2 --zones warn
node tools/verify-export.mjs watercycle2 --file out/water-cycle-v2.mp4
```
