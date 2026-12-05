// Water cycle v2 — storyboard-driven, PICTURES ONLY (no words, letters or numbers).
// Vertical 720x1280, 30 fps, 37.9 s, silent. Pure function of (frame, env); randomness only rng(seed).
//
// Grid: band A y0-110 (header, empty), sky y110-780, land+sea y780-1130, band D y1130-1230
// (caption, empty), band E y1230-1280 (margin, empty). Sun zone x0-300 (centre 130,260), cloud
// zone x330-560 (centre 440,380), vapour lane x120-330, sea left x0-380 surface y960, land right
// with hill (600,820), river hill(580,860)->sea mouth(400,1060).
//
// Deliberate deviations from the literal storyboard (recorded in SPEC.md):
//  - the cloud is kept compact so its base sits at y396 (storyboard says y450), so the y400-760
//    question-card band stays clear as the delivery checks require; rain starts at y400.
//  - "soft teal" is approximated with the palette's warmer water blue (no green is in the palette).
//  - beat 8's "loop and rain stop" is drawn as a fade-out, so the question-card band is clear.
import { Ctx, Env, rng, sample } from "./core";
import { Film } from "./film";

const FPS = 30;
const DUR = 37.9;
const DURATION = Math.round(DUR * FPS); // 1137
const W = 720, H = 1280;

const NIGHT = "#0E1428", PANEL = "#141C33", GOLD = "#D98E4F", SUN = "#F6B93B", LIGHT = "#F7EFE0";
const SEA = "#1f4278", BLUE = "#6fa9ff", PALE = "#cfe3ff", LAND = "#26304f";

// beat starts (s); B[10] = end
const B = [0, 3.47, 7.25, 10.65, 14.53, 17.81, 21.76, 25.51, 28.10, 33.65, 37.9];
const F = (s: number) => Math.round(s * FPS);

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const seg = (t: number, a: number, b: number) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const lerp = (a: number, b: number, x: number) => a + (b - a) * x;
const hex = (c: string) => c[0] === "#"
  ? [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]
  : (c.match(/\d+/g) ?? ["0", "0", "0"]).slice(0, 3).map(Number);
const mix = (a: string, b: string, x: number) => { const A = hex(a), C = hex(b); return `rgb(${Math.round(lerp(A[0], C[0], x))},${Math.round(lerp(A[1], C[1], x))},${Math.round(lerp(A[2], C[2], x))})`; };

// grid
const SEA_X1 = 380, SEA_SURF = 960, C_BOTTOM = 1130;
const SUN_CX = 130, SUN_CY = 260, SUN_R = 52;
const LANE_X0 = 120, LANE_X1 = 330;
const CLOUD_CX = 440, CLOUD_BASE = 396; // base bottom; humps above, so bottom stays <= 400
const HAND_X = 590, HAND_Y = 640;

const seaTop = (t: number) => SEA_SURF - 10 * seg(t, 21.76, 24.0);

const worldDim = (t: number) => {
  if (t < 25.51) return 1;
  if (t < 26.0) return lerp(1, 0.4, seg(t, 25.51, 26.0));
  if (t < 33.65) return 0.4;
  if (t < 34.3) return lerp(0.4, 1, seg(t, 33.65, 34.3));
  return 1;
};

const sunOp = (t: number) => {
  if (t < 10.65) return seg(t, 0, 0.6);
  if (t < 11.3) return lerp(1, 0.5, seg(t, 10.65, 11.3));
  if (t < 25.51) return 0.5;
  if (t < 26.0) return lerp(0.5, 1, seg(t, 25.51, 26.0));
  if (t < 28.10) return 1;
  if (t < 28.8) return lerp(1, 0.15, seg(t, 28.10, 28.8));
  if (t < 33.65) return 0.15;
  if (t < 34.3) return lerp(0.15, 1, seg(t, 33.65, 34.3));
  return 1;
};

// ---------------------------------------------------------------- stage
const drawSky = (ctx: Ctx) => {
  const g = ctx.createLinearGradient(0, 110, 0, 780);
  g.addColorStop(0, NIGHT); g.addColorStop(1, mix(NIGHT, PANEL, 0.55));
  ctx.fillStyle = g; ctx.fillRect(0, 110, W, 780 - 110);
};

const drawSea = (ctx: Ctx, t: number) => {
  const top = seaTop(t), warm = seg(t, 0, 3.0), base = mix(SEA, BLUE, 0.45 * warm);
  ctx.save(); ctx.globalAlpha = worldDim(t);
  const g = ctx.createLinearGradient(0, top, 0, C_BOTTOM);
  g.addColorStop(0, mix(base, PALE, 0.22)); g.addColorStop(1, base);
  ctx.fillStyle = g; ctx.fillRect(0, top, SEA_X1, C_BOTTOM - top);
  ctx.strokeStyle = mix(base, PALE, 0.55); ctx.lineWidth = 2;
  for (let k = 0; k < 5; k++) {
    ctx.globalAlpha = worldDim(t) * (0.5 - k * 0.06);
    ctx.beginPath();
    const yy = top + 16 + k * 26;
    for (let x = 0; x <= SEA_X1; x += 10) {
      const y = yy + Math.sin(x * 0.028 + t * 1.6 + k * 0.9) * 3.2;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
};

const drawLand = (ctx: Ctx, t: number) => {
  const top = seaTop(t);
  ctx.save(); ctx.globalAlpha = worldDim(t);
  // beach wedge: from the sea surface at x380 up the shore slope, so sea and land meet with no gap
  ctx.fillStyle = mix(LAND, SEA, 0.35);
  ctx.beginPath(); ctx.moveTo(380, top); ctx.lineTo(470, 870); ctx.lineTo(470, C_BOTTOM); ctx.lineTo(380, C_BOTTOM); ctx.closePath(); ctx.fill();
  // land hill
  ctx.fillStyle = LAND;
  ctx.beginPath();
  ctx.moveTo(470, 870); ctx.quadraticCurveTo(540, 828, 600, 820);
  ctx.quadraticCurveTo(660, 828, 720, 862); ctx.lineTo(720, C_BOTTOM); ctx.lineTo(470, C_BOTTOM); ctx.closePath(); ctx.fill();
  ctx.restore();
};

const drawSun = (ctx: Ctx, t: number) => {
  const op = sunOp(t);
  if (op <= 0.001) return;
  const r = SUN_R * (1 + 0.04 * Math.sin(t * 1.7));
  ctx.save();
  const g = ctx.createRadialGradient(SUN_CX, SUN_CY, r * 0.6, SUN_CX, SUN_CY, r * 2.1);
  g.addColorStop(0, `rgba(246,185,59,${0.32 * op})`); g.addColorStop(1, "rgba(246,185,59,0)");
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(SUN_CX, SUN_CY, r * 2.1, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = op; ctx.fillStyle = SUN;
  ctx.beginPath(); ctx.arc(SUN_CX, SUN_CY, r, 0, Math.PI * 2); ctx.fill();
  const dash = seg(t, 28.1, 28.8) * (1 - seg(t, 33.65, 34.3));
  if (dash > 0.01) {
    ctx.globalAlpha = 0.75 * dash; ctx.strokeStyle = GOLD; ctx.lineWidth = 3;
    ctx.setLineDash([10, 10]); ctx.lineDashOffset = -t * 26;
    ctx.beginPath(); ctx.arc(SUN_CX, SUN_CY, r * 1.42, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
};

const drawRays = (ctx: Ctx, t: number) => {
  const op = seg(t, 0.3, 1.0) * (1 - seg(t, 3.47, 4.2));
  if (op <= 0.001) return;
  ctx.save(); ctx.globalAlpha = op * 0.9; ctx.strokeStyle = GOLD; ctx.lineWidth = 4; ctx.lineCap = "round";
  ctx.setLineDash([10, 12]); ctx.lineDashOffset = -t * 70;
  const surf = seaTop(t);
  for (const tx of [60, 140, 220, 300]) { ctx.beginPath(); ctx.moveTo(SUN_CX, SUN_CY + 30); ctx.lineTo(tx, surf); ctx.stroke(); }
  ctx.setLineDash([]); ctx.restore();
};

// ---------------------------------------------------------------- vapour / drops
const VAP = Array.from({ length: 10 }, (_, i) => { const r = rng(1000 + i * 7); return { bx: lerp(LANE_X0 + 16, LANE_X1 - 16, r()), ph: r(), sw: 5 + r() * 9, sp: 0.9 + r() * 0.3 }; });

const vapourOp = (t: number) => {
  let o = seg(t, 3.47, 4.0);
  const dim = 1 - 0.4 * seg(t, 7.25, 7.9) + 0.4 * seg(t, 10.65, 11.3);
  o *= clamp(dim, 0.6, 1);
  o *= 1 - seg(t, 21.0, 21.76);
  o += seg(t, 33.65, 34.3);
  return clamp(o);
};

const drawVapour = (ctx: Ctx, t: number) => {
  const op = vapourOp(t);
  if (op <= 0.01) return;
  const dotMix = seg(t, 10.65, 11.5), inB4 = t >= 14.53 && t < 17.81;
  const t0 = t < 21.0 ? 3.47 : 33.65;
  for (const v of VAP) {
    const p = ((((t - t0) * 0.28 * v.sp + v.ph) % 1) + 1) % 1;
    const y = lerp(SEA_SURF - 6, 560, p), env = Math.sin(Math.PI * p);
    let x = v.bx + Math.sin(t * 1.4 + v.ph * 6.28) * v.sw;
    let a = op * env * 0.9;
    if (a <= 0.01) continue;
    if (dotMix > 0.01 && y < 640) {
      const k = clamp((640 - y) / 170) * dotMix;
      x = lerp(x, 402, k * 0.9);
      if (inB4) a *= 1 - seg(x, 360, 400);
      ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = BLUE;
      ctx.beginPath(); ctx.arc(x, y, 3.6, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    } else {
      ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = PALE; ctx.lineWidth = 3; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(x, y + 16); ctx.quadraticCurveTo(x + 7, y, x, y - 6); ctx.quadraticCurveTo(x - 7, y - 12, x, y - 18); ctx.stroke();
      ctx.restore();
    }
  }
};

// ---------------------------------------------------------------- hand (beat 2)
const drawHand = (ctx: Ctx, t: number) => {
  const a = seg(t, 7.25, 7.9) * (1 - seg(t, 10.0, 10.65));
  if (a <= 0.01) return;
  const x = HAND_X, y = HAND_Y;
  ctx.save(); ctx.globalAlpha = a * worldDim(t);
  ctx.strokeStyle = LIGHT; ctx.lineWidth = 3.2; ctx.lineJoin = "round"; ctx.lineCap = "round";
  ctx.beginPath(); ctx.roundRect(x - 34, y - 8, 68, 52, 16); ctx.stroke();
  for (let i = 0; i < 4; i++) { const fx = x - 24 + i * 16, top = y - 48 + (i === 0 ? 8 : i === 3 ? 6 : 0); ctx.beginPath(); ctx.moveTo(fx, y - 8); ctx.lineTo(fx, top); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(x - 34, y + 6); ctx.quadraticCurveTo(x - 52, y - 8, x - 50, y - 30); ctx.stroke();
  ctx.fillStyle = BLUE;
  for (let i = 0; i < 4; i++) {
    const fx = x - 24 + i * 16, dy = (t * 34 + i * 17) % 46, yy = (y - 52) - dy;
    ctx.globalAlpha = a * (1 - dy / 46) * worldDim(t);
    ctx.beginPath(); ctx.arc(fx, yy, 3.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
};

// ---------------------------------------------------------------- cloud (beat 4+)
const drawCloud = (ctx: Ctx, t: number) => {
  const grow = seg(t, 14.53, 17.13);
  if (grow <= 0.001) return;
  const heavy = seg(t, 17.81, 18.6), dark8 = seg(t, 28.1, 28.8), light9 = seg(t, 33.65, 34.3);
  let col = PALE;
  col = mix(col, mix(PALE, SEA, 0.45), heavy);
  col = mix(col, NIGHT, 0.55 * dark8);
  col = mix(col, PALE, 0.5 * light9 * heavy);
  const scale = lerp(0.32, 1, grow) * (1 + 0.10 * heavy);
  ctx.save(); ctx.globalAlpha = clamp(worldDim(t) * (1 - 0.55 * dark8));
  ctx.translate(CLOUD_CX, 368); ctx.scale(scale, scale); ctx.translate(-CLOUD_CX, -368);
  ctx.fillStyle = col;
  ctx.beginPath(); ctx.roundRect(CLOUD_CX - 85, CLOUD_BASE - 24, 170, 24, 12); ctx.fill();
  for (const dx of [-60, -20, 20, 60]) { ctx.beginPath(); ctx.arc(CLOUD_CX + dx, CLOUD_BASE - 25, 25, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
};

// ---------------------------------------------------------------- rain (beat 5+)
const RAIN = Array.from({ length: 24 }, (_, i) => { const r = rng(5000 + i * 5); return { x: lerp(384, 496, r()), off: r(), len: 15 + r() * 10, sp: 0.85 + r() * 0.5 }; });

const rainStrength = (t: number) => {
  if (t < 17.81) return 0;
  if (t < 18.6) return seg(t, 17.81, 18.6);
  if (t < 21.76) return 1;
  if (t < 23.0) return lerp(1, 0.45, seg(t, 21.76, 23.0));
  if (t < 28.1) return 0.45;
  if (t < 28.8) return lerp(0.45, 0, seg(t, 28.1, 28.8));
  return 0;
};

const drawRain = (ctx: Ctx, t: number) => {
  const s = rainStrength(t);
  if (s <= 0.01) return;
  const fallT = Math.min(t, 28.1);
  ctx.save(); ctx.strokeStyle = BLUE; ctx.lineWidth = 3; ctx.lineCap = "round";
  for (const d of RAIN) {
    const y = 400 + ((d.off * 560 + fallT * 95 * d.sp) % 560);
    const env = Math.min(seg(y, 400, 430), 1 - seg(y, 920, 960));
    const a = s * env * 0.85 * worldDim(t);
    if (a <= 0.01) continue;
    ctx.globalAlpha = a; ctx.beginPath(); ctx.moveTo(d.x, y); ctx.lineTo(d.x - 2.5, y + d.len); ctx.stroke();
  }
  ctx.restore();
};

// ---------------------------------------------------------------- river (beat 6)
const RP0 = [580, 860], RC = [520, 980], RP1 = [400, 1060];
const quad = (u: number) => { const v = 1 - u; return [v * v * RP0[0] + 2 * v * u * RC[0] + u * u * RP1[0], v * v * RP0[1] + 2 * v * u * RC[1] + u * u * RP1[1]]; };

const drawRiver = (ctx: Ctx, t: number) => {
  const p = seg(t, 21.76, 23.96);
  if (p <= 0.001) return;
  const N = 28, pts: number[][] = [];
  for (let i = 0; i <= N; i++) pts.push(quad((i / N) * p));
  ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.globalAlpha = worldDim(t);
  const path = () => { ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke(); };
  ctx.strokeStyle = mix(SEA, NIGHT, 0.2); ctx.lineWidth = 20; path();
  ctx.strokeStyle = BLUE; ctx.lineWidth = 13; path();
  ctx.strokeStyle = PALE; ctx.lineWidth = 3; ctx.setLineDash([8, 14]); ctx.lineDashOffset = -t * 42; path(); ctx.setLineDash([]);
  ctx.restore();
};

// ---------------------------------------------------------------- the loop (beats 7, 9)
const LOOP_PTS = sample([[210, 1000], [222, 720], [228, 575], [330, 520], [430, 410], [470, 470], [470, 760], [470, 905], [520, 930], [470, 1030], [300, 1020]], true, 14);

const arrow = (ctx: Ctx, a: number[], b: number[], size: number, color: string, alpha: number) => {
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  ctx.save(); ctx.globalAlpha *= alpha; ctx.fillStyle = color; ctx.translate(b[0], b[1]); ctx.rotate(ang);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-size * 1.7, -size); ctx.lineTo(-size * 1.7, size); ctx.closePath(); ctx.fill(); ctx.restore();
};

const loopAmt = (t: number) => {
  if (t < 25.51) return 0;
  if (t < 26.0) return seg(t, 25.51, 26.0);
  if (t < 28.1) return 1;
  if (t < 28.8) return 1 - seg(t, 28.1, 28.8);
  if (t < 33.65) return 0;
  if (t < 34.3) return seg(t, 33.65, 34.3);
  return 1;
};

const drawLoop = (ctx: Ctx, t: number) => {
  const amt = loopAmt(t);
  if (amt <= 0.01) return;
  let u = -1;
  if (t >= 25.51 && t <= 28.1) u = seg(t, 25.51, 28.1);
  else if (t >= 33.65) u = seg(t, 33.65, 36.6);
  ctx.save(); ctx.globalAlpha = amt;
  ctx.strokeStyle = mix(GOLD, NIGHT, 0.35); ctx.lineWidth = 4; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath(); LOOP_PTS.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath(); ctx.stroke();
  const M = LOOP_PTS.length;
  for (const frac of [0.16, 0.4, 0.66, 0.9]) {
    const i = Math.floor(frac * (M - 1)), a = LOOP_PTS[i], b = LOOP_PTS[Math.min(M - 1, i + 1)];
    arrow(ctx, a, b, 6, mix(GOLD, NIGHT, 0.1), 0.85);
  }
  if (u >= 0) {
    const i = Math.min(M - 2, Math.floor(u * (M - 1))), a = LOOP_PTS[i], b = LOOP_PTS[i + 1];
    arrow(ctx, a, b, 11, GOLD, 1);
  }
  ctx.restore();
};

// ---------------------------------------------------------------- sun ring (beat 9)
const drawSunRing = (ctx: Ctx, t: number) => {
  const p = seg(t, 33.65, 35.2);
  if (p <= 0.001 || p >= 0.999) return;
  ctx.save(); ctx.globalAlpha = (1 - p) * 0.8; ctx.strokeStyle = GOLD; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(SUN_CX, SUN_CY, SUN_R + p * 95, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
};

// ---------------------------------------------------------------- frame
const draw = (ctx: Ctx, frame: number, env: Env) => {
  const t = Math.min(frame / FPS, 37.4); // hold the final frame for 0.5 s
  ctx.fillStyle = NIGHT; ctx.fillRect(0, 0, W, H);
  drawSky(ctx);
  drawSea(ctx, t);
  drawLand(ctx, t);
  drawRiver(ctx, t);
  drawSun(ctx, t);
  drawRays(ctx, t);
  drawVapour(ctx, t);
  drawCloud(ctx, t);
  drawRain(ctx, t);
  drawHand(ctx, t);
  drawLoop(ctx, t);
  drawSunRing(ctx, t);
};

export const watercycle2: Film = {
  meta: {
    title: "watercycle2", W, H, fps: FPS, bpm: 60, durationFrames: DURATION, kind: "drawing", poster: F(1.6),
    holds: [[F(28.10), F(33.65), "beat 8 think hold: the question card is composited later"], [F(37.4), DURATION, "hold the final frame"]],
  },
  assets: { images: {} },
  shots: [{ id: "cycle", start: 0, end: DURATION, draw }],
};
