# Water-cycle v2 — storyboard (as delivered)

Format: vertical 720x1280, 30 fps, 37.9 s, silent. Narration (Egyptian Arabic) is a separate audio
track, already timed. Beat start times in seconds: 0, 3.47, 7.25, 10.65, 14.53, 17.81, 21.76,
25.51, 28.10, 33.65.

## Hard rules
1. The engine draws NO words, letters or numbers. Pictures only. Captions, the header chip and the
   question card are added later by our own renderer, so keep their bands empty.
2. Palette only: night #0E1428, panel #141C33, gold #D98E4F, sun #F6B93B, light #F7EFE0, plus water
   blues #1f4278 / #6fa9ff / #cfe3ff and land #26304f.
3. Nothing overlaps unless the beat says it should. One new thing enters per beat. Everything else
   stays where it is or fades to 40 percent.
4. Every movement eases in and out. No jumps.

## Grid (720 x 1280)
- Band A, y 0-110: reserved for the header chip. Empty.
- Band B, sky, y 110-780. Left column x 0-300 is the sun zone (sun centre 130,260). Centre-right
  x 330-560 is the cloud zone (cloud centre 440,380). The strip x 120-330 is the vapour lane,
  rising from the sea.
- Band C, land and sea, y 780-1130. Sea on the left, x 0-380, surface at y 960. Shore slopes up
  from (380,1130) to (470,870). Land on the right with a hill top at (600,820). River runs from the
  hill (580,860) down to the sea mouth (400,1060).
- Band D, y 1130-1230: reserved for the caption strip. Empty.
- Band E, y 1230-1280: bottom margin. Empty.

## Pieces to place (drawn elsewhere, do not redraw)
- sea.svg, placed in band C left, surface at y 960.
- shore.svg, placed at the sea and land edge.
- river.svg, placed hill to sea mouth.
Until those arrive, use plain stand-ins: a flat blue band, a dark slope, a blue line.

## Beats
0. (0.0-3.47) The sun heats the sea. Sun fades in at 130,260 and pulses slowly. Four gold dashed rays
   travel from the sun down to the sea surface, left half only. Sea tint warms from blue to a soft
   teal over 3 s.
1. (3.47-7.25) The water becomes light vapour. Thin pale wisps rise from the sea, 8 to 10 of them,
   inside the vapour lane only, climbing from y 960 to y 560 at a slow steady pace. Rays fade out.
2. (7.25-10.65) Like a wet hand in the air. A small hand outline with 4 drops lifting off appears at
   590,640, right side, away from the vapour lane. It holds, then fades at the end of the beat.
   Vapour keeps rising, dimmed to 60 percent.
3. (10.65-14.53) Vapour cools and becomes drops. Rising wisps turn into small blue dots as they pass
   y 640. Dots drift right toward the cloud zone. Sun dims to 50 percent.
4. (14.53-17.81) Drops build a cloud. A cloud grows from a small puff to full size at 440,380 over
   2.6 s, built from a flat base and 4 round humps. Dots stream into it from the left. Nothing else
   enters.
5. (17.81-21.76) The cloud gets heavy and rain falls. Cloud darkens to grey-blue and grows 10 percent.
   Rain: 24 short streaks falling from the cloud base (y 450) in x 380-520, down to the land and
   shore, landing at y 900 to 960. Vapour stops.
6. (21.76-25.51) Rain returns to river and sea. The river draws itself from hill to sea mouth over
   2.2 s, with light dashes flowing along it. Rain thins out. Sea level rises 10 px.
7. (25.51-28.10) This is the water cycle. Everything stays as is at 40 percent opacity. A gold loop
   with arrowheads travels once, clockwise: sea, up the vapour lane, across to the cloud, down the
   rain, along the river, back to the sea. Sun back at full strength.
8. (28.10-33.65) Think first. The question beat. Loop and rain stop. Sun dims to 15 percent and gets a
   dashed outline. Vapour and cloud freeze and darken. The centre of the sky stays empty: the
   question card goes there from our renderer (y 400-760).
9. (33.65-37.4) The answer. Sun brightens back to full with a gold ring that expands once. Vapour
   starts rising again, the cloud lightens, the loop flows once more. Hold the final frame for 0.5 s.

## Checks before delivery
- No text anywhere in the frame.
- No two elements share the same area except cloud and rain origin.
- Header, caption and question card bands are clear.
