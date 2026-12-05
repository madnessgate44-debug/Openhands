// Water cycle — "دورة الماء" — a Noor lesson, drawn entirely in code for anidoodle.
// Source of truth: madnessgate44-debug/Amina  public/lessons/water-cycle/plan.json (beats,
// durations, helper captions, hot words, cycle/chain/mindmap/ask params) and src/dev/scene.tsx
// (night palette + shared world geometry). Narration WAVs are the lesson's own 16 kHz mono beats,
// decoded from src/dev/plans/audio/water-cycle/nNN.ts and muxed afterwards by ffmpeg.
//
// Contract: draw(ctx, frame, env) is a pure function of the frame. No clock, no Math.random.
import { Ctx, Env, rng } from "./core";
import { Film } from "./film";
import NARR from "./narration-b64";

const FPS = 25;
const DURATION = 890; // frames @25fps = 35.6 s; the narration is 34.248 s, then a short silent hold to read the answer.

// ---- approved night palette (identical to Amina src/dev/scene.tsx) ----
const NIGHT = "#0E1428", PANEL = "#141C33", PANEL2 = "#1A2340", PANEL3 = "#1F2742";
const GOLD = "#D98E4F", GOLD2 = "#F6B93B", LIGHT = "#F7EFE0", CARD_INK = "#2E1F18";
const WHITE = "#FFFFFF", LABEL = "#F3E9D8", SECOND = "#C9D2E8";
const BLUE = "#4A6B9C", BLUE_D = "#33507C", BLUE_L = "#8FB0DC";
const GREEN = "#5AC8A5", EARTH = "#7A4E2E", EARTH_L = "#A9713F";
const CLOUD = "#F7EFE0", CLOUD_H = "#4A6B9C";

// logical board is 1080x1920 (Amina's), drawn into the 720x1280 film by a scale of 2/3.
const BW = 1080, BH = 1920;

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const smooth = (p: number) => p * p * (3 - 2 * p);
const seg = (t: number, a: number, b: number) => smooth(clamp((t - a) / (b - a)));
const rnd = (i: number, k = 1) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const FONT = `"Cairo", "Tajawal", "Noto Sans Arabic", sans-serif`;

// ---- the lesson clock: beats laid back to back from the real WAV durations (seconds) ----
type Beat = { id: string; start: number; end: number; helper: string; hot: string };
const DUR = [3.12, 3.432, 3.048, 3.528, 2.928, 3.6, 3.408, 2.232, 5.208, 3.744];
const HELP = [
  "الشمس بتسخّن مية البحر", "المية بتتحوّل بخار خفيف", "زي الإيد المبلولة في الهوا",
  "البخار يبرد ويتحوّل نقط", "النقط بتبني سحابة", "السحابة تتقل وينزل مطر",
  "المطر يرجع للنهر والبحر", "دي دورة الماء", "فكّر الأول", "الشمس هي اللي بتبدأ الدورة كلها",
];
const HOT = ["البحر", "بخار", "المبلولة", "يبرد", "سحابة", "مطر", "النهر", "دورة", "", "الشمس"];
const BEATS: Beat[] = (() => {
  let c = 0;
  return DUR.map((d, i) => { const b = { id: `n0${i + 1}`.slice(-2), start: c, end: c + d, helper: HELP[i], hot: HOT[i] }; c += d; return b; });
})();
const TOTAL = BEATS[BEATS.length - 1].end; // 34.248
const beatAt = (t: number) => BEATS.find((b) => t >= b.start && t < b.end) ?? BEATS[BEATS.length - 1];

// ---- the cycle loop (Amina scene.tsx SEGS): where the water actually goes ----
type Pt = { x: number; y: number };
const SEGS: [Pt, Pt, Pt, Pt][] = [
  [{ x: 200, y: 1470 }, { x: 150, y: 1150 }, { x: 200, y: 830 }, { x: 380, y: 700 }],
  [{ x: 380, y: 700 }, { x: 500, y: 620 }, { x: 640, y: 600 }, { x: 700, y: 520 }],
  [{ x: 700, y: 520 }, { x: 830, y: 480 }, { x: 880, y: 700 }, { x: 840, y: 860 }],
  [{ x: 840, y: 860 }, { x: 800, y: 1080 }, { x: 760, y: 1300 }, { x: 640, y: 1440 }],
  [{ x: 640, y: 1440 }, { x: 520, y: 1560 }, { x: 330, y: 1560 }, { x: 200, y: 1470 }],
];
const bez = (p0: Pt, c1: Pt, c2: Pt, p1: Pt, u: number): Pt => {
  const v = 1 - u;
  return { x: v * v * v * p0.x + 3 * v * v * u * c1.x + 3 * v * u * u * c2.x + u * u * u * p1.x,
           y: v * v * v * p0.y + 3 * v * v * u * c1.y + 3 * v * u * u * c2.y + u * u * u * p1.y };
};
const SEGL = SEGS.map(([a, b, c, d]) => { let len = 0, prev = a; for (let i = 1; i <= 28; i++) { const q = bez(a, b, c, d, i / 28); len += Math.hypot(q.x - prev.x, q.y - prev.y); prev = q; } return len; });
const LOOPLEN = SEGL.reduce((a, b) => a + b, 0);
const loopAt = (u: number): Pt => {
  let d = clamp(u) * LOOPLEN;
  for (let i = 0; i < SEGS.length; i++) {
    if (d <= SEGL[i] || i === SEGS.length - 1) { const [a, b, c, e] = SEGS[i]; return bez(a, b, c, e, clamp(d / SEGL[i])); }
    d -= SEGL[i];
  }
  return SEGS[0][0];
};

// ---- text helpers (Arabic is right-to-left; canvas shapes it with the installed font) ----
const setFont = (ctx: Ctx, size: number, weight: number) => { ctx.font = `${weight} ${size}px ${FONT}`; ctx.direction = "rtl"; ctx.textBaseline = "middle"; };
const fitSize = (ctx: Ctx, text: string, maxW: number, size: number, weight: number): number => {
  setFont(ctx, size, weight);
  while (size > 14 && ctx.measureText(text).width > maxW) { size -= 2; setFont(ctx, size, weight); }
  return size;
};
const centerRTL = (ctx: Ctx, text: string, cx: number, cy: number, size: number, weight: number, color: string) => {
  setFont(ctx, size, weight); ctx.textAlign = "center"; ctx.fillStyle = color; ctx.fillText(text, cx, cy);
};
// a helper line with one word lit: split at the hot word, lay segments out right-to-left, highlight it.
const richRTL = (ctx: Ctx, helper: string, hot: string, cx: number, cy: number, size0: number, weight: number, lit: boolean) => {
  const parts = (hot && helper.includes(hot))
    ? [helper.slice(0, helper.indexOf(hot)), hot, helper.slice(helper.indexOf(hot) + hot.length)]
    : [helper];
  const size = fitSize(ctx, helper, 884, size0, weight);
  setFont(ctx, size, weight); ctx.textAlign = "right";
  const widths = parts.map((p) => ctx.measureText(p).width);
  const total = widths.reduce((a, b) => a + b, 0);
  let right = cx + total / 2;
  const pos = parts.map((text, i) => { const o = { text, x: right, w: widths[i], hot: lit && parts.length === 3 && i === 1 }; right -= widths[i]; return o; });
  const hh = size * 1.5;
  for (const p of pos) if (p.hot) { ctx.fillStyle = "rgba(217,142,79,0.32)"; ctx.beginPath(); ctx.roundRect(p.x - p.w - 7, cy - hh / 2, p.w + 14, hh, 10); ctx.fill(); }
  for (const p of pos) { ctx.fillStyle = p.hot ? GOLD : CARD_INK; ctx.fillText(p.text, p.x, cy); }
};

// ---- shared world (port of scene.tsx World) ----
type World = {
  sun: number; vapour: number; cloud: number; heavy: number; rain: number; river: number;
  seaTop: number; landTop: number; landFrom: number; vapourCx: number; vapourSpread: number; rainCx: number; rainSpread: number;
};
const drawWorld = (ctx: Ctx, t: number, w: World) => {
  // sky
  const sky = ctx.createLinearGradient(0, 0, 0, BH); sky.addColorStop(0, PANEL2); sky.addColorStop(0.6, NIGHT);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, BW, BH);
  // sun with rays
  if (w.sun > 0.01) {
    ctx.save(); ctx.fillStyle = GOLD2;
    ctx.globalAlpha = clamp(w.sun) * 0.14; ctx.beginPath(); ctx.arc(880, 330, 132, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = clamp(w.sun); ctx.beginPath(); ctx.arc(880, 330, 96, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = GOLD2; ctx.lineWidth = 9; ctx.lineCap = "round";
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + t * 0.15; ctx.beginPath(); ctx.moveTo(880 + Math.cos(a) * 118, 330 + Math.sin(a) * 118); ctx.lineTo(880 + Math.cos(a) * 158, 330 + Math.sin(a) * 158); ctx.stroke(); }
    ctx.restore();
  }
  // land
  ctx.fillStyle = EARTH;
  ctx.beginPath();
  ctx.moveTo(w.landFrom, w.seaTop);
  ctx.bezierCurveTo(w.landFrom + 34, w.landTop + 130, w.landFrom + 90, w.landTop + 40, w.landFrom + 210, w.landTop + 6);
  ctx.bezierCurveTo(w.landFrom + 420, w.landTop - 40, 900, w.landTop + 10, 1080, w.landTop - 14);
  ctx.lineTo(1080, w.seaTop); ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 0.4; ctx.fillStyle = EARTH_L;
  ctx.beginPath();
  ctx.moveTo(w.landFrom + 18, w.seaTop);
  ctx.bezierCurveTo(w.landFrom + 60, w.landTop + 150, w.landFrom + 120, w.landTop + 90, w.landFrom + 240, w.landTop + 52);
  ctx.bezierCurveTo(w.landFrom + 440, w.landTop + 6, 900, w.landTop + 50, 1080, w.landTop + 26);
  ctx.lineTo(1080, w.seaTop); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
  // sea
  const surf = (dx: number) => { ctx.beginPath(); ctx.moveTo(0, w.seaTop + dx); ctx.bezierCurveTo(200, w.seaTop - 22 + dx, 360, w.seaTop + 20 + dx, 560, w.seaTop + dx); ctx.bezierCurveTo(760, w.seaTop - 22 + dx, 920, w.seaTop + 20 + dx, 1080, w.seaTop - 6 + dx); };
  ctx.fillStyle = BLUE; surf(0); ctx.lineTo(1080, BH); ctx.lineTo(0, BH); ctx.closePath(); ctx.fill();
  ctx.fillStyle = BLUE_L; ctx.globalAlpha = 0.22; surf(0); ctx.lineTo(1080, w.seaTop + 54); ctx.bezierCurveTo(920, w.seaTop + 74, 760, w.seaTop + 32, 560, w.seaTop + 54); ctx.bezierCurveTo(360, w.seaTop + 74, 200, w.seaTop + 32, 0, w.seaTop + 54); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
  ctx.strokeStyle = BLUE_L; ctx.lineWidth = 9; surf(0); ctx.stroke();
  ctx.strokeStyle = BLUE_L; ctx.lineWidth = 7; ctx.lineCap = "round"; ctx.globalAlpha = 0.5;
  for (let i = 0; i < 5; i++) {
    const y = w.seaTop + 60 + i * 74, ph = t * 1.6 + i, dx = Math.sin(ph) * 12;
    ctx.beginPath(); ctx.moveTo(60 + dx, y); ctx.bezierCurveTo(180 + dx, y - 12, 260 + dx, y + 12, 380 + dx, y); ctx.bezierCurveTo(500 + dx, y - 14, 600 + dx, y + 14, 720 + dx, y); ctx.bezierCurveTo(830 + dx, y - 12, 940 + dx, y + 10, 1030 + dx, y); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // vapour: a soft haze with puffs that rise and fade
  if (w.vapour > 0.01) {
    ctx.save(); ctx.globalAlpha = clamp(w.vapour);
    const g = ctx.createRadialGradient(w.vapourCx, (w.seaTop + 660) / 2, 10, w.vapourCx, (w.seaTop + 660) / 2, w.vapourSpread * 0.6);
    g.addColorStop(0, "rgba(201,210,232,0.30)"); g.addColorStop(0.55, "rgba(201,210,232,0.12)"); g.addColorStop(1, "rgba(201,210,232,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(w.vapourCx, (w.seaTop + 660) / 2, w.vapourSpread * 0.6, (w.seaTop - 660) / 2, 0, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 6; i++) {
      const ph = (t * 0.42 + i / 6) % 1;
      const x = w.vapourCx + Math.sin(i * 2.1 + ph * 5) * w.vapourSpread * 0.3 + (i % 2 ? 1 : -1) * w.vapourSpread * 0.1;
      const y = lerp(w.seaTop - 8, 660 + 18, smooth(ph));
      const r = lerp(46, 26, ph); const o = 0.55 + 0.45 * Math.sin(Math.PI * ph);
      ctx.globalAlpha = clamp(w.vapour) * o;
      ctx.fillStyle = SECOND; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = SECOND; ctx.globalAlpha = clamp(w.vapour) * o * 0.7; ctx.beginPath(); ctx.arc(x + r * 0.5, y + 8, r * 0.62, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = WHITE; ctx.globalAlpha = clamp(w.vapour) * o * 0.5; ctx.beginPath(); ctx.arc(x - r * 0.52, y + 10, r * 0.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  // cloud
  if (w.cloud > 0.01) {
    ctx.save(); ctx.globalAlpha = clamp(w.cloud * 1.4); ctx.translate(0, lerp(-40, 0, w.cloud));
    const c = w.cloud;
    ctx.fillStyle = CLOUD;
    ctx.beginPath(); ctx.arc(540, 560, 150 * c, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(400, 600, 112 * c, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(690, 598, 120 * c, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = WHITE;
    ctx.beginPath(); ctx.arc(470, 500, 96 * c, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(620, 505, 104 * c, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = clamp(w.cloud) * (0.2 + 0.75 * w.heavy); ctx.fillStyle = CLOUD_H;
    ctx.beginPath(); ctx.roundRect(390, 600, 320 * c, 70, 34); ctx.fill();
    ctx.restore();
  }
  // rain
  if (w.rain > 0.01) {
    ctx.save(); ctx.strokeStyle = GREEN; ctx.fillStyle = GREEN; ctx.lineWidth = 11; ctx.lineCap = "round";
    for (let i = 0; i < 16; i++) {
      const x = w.rainCx - w.rainSpread / 2 + (i % 8) * (w.rainSpread / 7);
      const ph = (t * 1.9 + rnd(i, 3)) % 1;
      const y = lerp(640, w.landTop + 60, ph);
      ctx.globalAlpha = clamp(w.rain) * (0.65 + 0.35 * Math.sin(Math.PI * ph));
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 9, y + 52); ctx.stroke();
      ctx.beginPath(); ctx.arc(x - 10, y + 58, 8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  // river
  if (w.river > 0.01) {
    ctx.save(); ctx.globalAlpha = clamp(w.river * 1.5);
    const riverPath = () => { ctx.beginPath(); ctx.moveTo(900, w.landTop + 10); ctx.bezierCurveTo(840, w.landTop + 90, 760, w.seaTop - 120, 660, w.seaTop - 40); ctx.bezierCurveTo(600, w.seaTop + 10, 520, w.seaTop + 20, 440, w.seaTop + 30); };
    ctx.strokeStyle = BLUE; ctx.lineWidth = lerp(10, 46, w.river); ctx.lineCap = "round"; riverPath(); ctx.stroke();
    ctx.strokeStyle = BLUE_L; ctx.lineWidth = lerp(3, 12, w.river); ctx.setLineDash([26, 34]); ctx.lineDashOffset = -t * 90; riverPath(); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
  }
};

// ---- loop arrow, tags, step badges ----
const drawLoop = (ctx: Ctx, t: number, draw: number, travel: number, dot: boolean) => {
  if (draw > 0.001) {
    ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = 10; ctx.lineCap = "round"; ctx.lineJoin = "round";
    const N = 120; ctx.beginPath(); const p0 = loopAt(0); ctx.moveTo(p0.x, p0.y);
    for (let i = 1; i <= N * draw; i++) { const q = loopAt(i / N); ctx.lineTo(q.x, q.y); }
    ctx.stroke(); ctx.restore();
  }
  if (dot && travel > 0) {
    const d = loopAt(travel), b = loopAt(clamp(travel - 0.035));
    const ang = Math.atan2(d.y - b.y, d.x - b.x);
    ctx.save(); ctx.globalAlpha = 0.22; ctx.fillStyle = GOLD2; ctx.beginPath(); ctx.arc(d.x, d.y, 32, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    ctx.translate(d.x, d.y); ctx.rotate(ang); ctx.fillStyle = GOLD; ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(-30, -19); ctx.lineTo(-30, 19); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.save(); ctx.fillStyle = NIGHT; ctx.strokeStyle = GOLD2; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(d.x, d.y, 19, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
  }
};
type Tag = { label: string; x: number; y: number; dark: boolean; at: number };
const TAGS: Tag[] = [
  { label: "بحر", x: 235, y: 1490, dark: false, at: 0.5 },
  { label: "بخار", x: 360, y: 1000, dark: true, at: 3.4 },
  { label: "سحابة", x: 540, y: 560, dark: true, at: 13.4 },
  { label: "مطر", x: 712, y: 790, dark: false, at: 16.3 },
  { label: "نهر", x: 640, y: 1330, dark: false, at: 19.9 },
];
const drawTags = (ctx: Ctx, t: number, fade = 1) => {
  for (const n of TAGS) {
    const a = seg(t, n.at, n.at + 0.45) * fade; if (a <= 0.01) continue;
    ctx.save(); ctx.globalAlpha = a;
    ctx.fillStyle = n.dark ? PANEL : LIGHT; ctx.strokeStyle = GOLD; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(n.x - 74, n.y - 30, 148, 60, 30); ctx.fill(); ctx.stroke();
    centerRTL(ctx, n.label, n.x, n.y + 2, 32, 900, n.dark ? LABEL : CARD_INK);
    ctx.restore();
  }
};
type Step = { n: string; x: number; y: number; at: number };
const STEPS: Step[] = [
  { n: "١", x: 660, y: 820, at: 3.2 },   // evaporation (n02)
  { n: "٢", x: 820, y: 430, at: 9.7 },   // condensation (n04)
  { n: "٣", x: 900, y: 1030, at: 16.2 }, // precipitation (n06)
  { n: "٤", x: 470, y: 1330, at: 19.8 }, // collection (n07)
];
const drawSteps = (ctx: Ctx, t: number) => {
  for (const b of STEPS) {
    const a = seg(t, b.at, b.at + 0.5); if (a <= 0.01) continue;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(b.x, b.y); const s = lerp(0.7, 1, a); ctx.scale(s, s);
    ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(0, 0, 42, 0, Math.PI * 2); ctx.fill();
    centerRTL(ctx, b.n, 0, 2, 42, 900, NIGHT); ctx.restore();
  }
};

// ---- chip, helper card ----
const drawChip = (ctx: Ctx, text: string, alpha: number) => {
  if (alpha <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alpha;
  const size = 30; setFont(ctx, size, 800);
  const w = ctx.measureText(text).width + 60;
  ctx.fillStyle = PANEL; ctx.strokeStyle = GOLD; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(540 - w / 2, 46, w, 58, 29); ctx.fill(); ctx.stroke();
  centerRTL(ctx, text, 540, 76, size, 800, LABEL);
  ctx.restore();
};
const drawHelper = (ctx: Ctx, t: number, alpha: number) => {
  if (alpha <= 0.01) return;
  const b = beatAt(t);
  const p = clamp((t - b.start) / Math.max(0.001, b.end - b.start));
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.fillStyle = LIGHT; ctx.strokeStyle = GOLD; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(70, 1560, 940, 150, 26); ctx.fill(); ctx.stroke();
  richRTL(ctx, b.helper, b.hot, 540, 1635, 46, 800, p > 0.1);
  ctx.restore();
};

// ---- n08 mind map (port of MindMapPage) ----
const drawMindmap = (ctx: Ctx, t: number, alpha: number) => {
  if (alpha <= 0.01) return;
  const t0 = BEATS[7].start, t1 = BEATS[7].end;
  const p = clamp((t - t0) / Math.max(0.001, t1 - t0));
  const branches = [
    { label: "الشمس", x: 250, y: 470 }, { label: "تبخّر", x: 840, y: 470 },
    { label: "تكاثف", x: 210, y: 1180 }, { label: "مطر", x: 880, y: 1180 },
    { label: "نهر وبحر", x: 545, y: 1440 },
  ];
  const CX = 540, CY = 880, R = 205, HW = 168, HH = 58;
  const minX = Math.min(CX - R, ...branches.map((b) => b.x - HW));
  const maxX = Math.max(CX + R, ...branches.map((b) => b.x + HW));
  const minY = Math.min(CY - R, ...branches.map((b) => b.y - HH));
  const maxY = Math.max(CY + R, ...branches.map((b) => b.y + HH));
  const BAND_TOP = 200, BAND_BOTTOM = 1510, PAD = 40;
  const fit = Math.min((BW - 2 * PAD) / Math.max(1, maxX - minX), (BAND_BOTTOM - BAND_TOP) / Math.max(1, maxY - minY), 1.2);
  const shiftX = BW / 2 - ((minX + maxX) / 2) * fit;
  const shiftY = (BAND_TOP + BAND_BOTTOM) / 2 - ((minY + maxY) / 2) * fit;
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(shiftX, shiftY); ctx.scale(fit, fit);
  const startAt = 0.04, step = 0.12;
  branches.forEach((b, i) => {
    const a = seg(p, startAt + i * step, startAt + i * step + 0.14); if (a <= 0.001) return;
    const cx = lerp(CX, b.x, a), cy = lerp(CY, b.y, a);
    ctx.strokeStyle = BLUE; ctx.lineWidth = 11; ctx.lineCap = "round"; ctx.globalAlpha = alpha * 0.8;
    ctx.beginPath(); ctx.moveTo(CX, CY); ctx.lineTo(cx, cy); ctx.stroke();
    ctx.globalAlpha = alpha;
    ctx.save(); ctx.translate(b.x, b.y); const s = lerp(0.6, 1, a); ctx.scale(s, s);
    ctx.fillStyle = PANEL; ctx.strokeStyle = GOLD; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(-HW, -HH, HW * 2, HH * 2, 28); ctx.fill(); ctx.stroke();
    centerRTL(ctx, b.label, 0, 4, 42, 800, LABEL); ctx.restore();
  });
  ctx.globalAlpha = alpha; ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(CX, CY, R, 0, Math.PI * 2); ctx.fill();
  centerRTL(ctx, "دورة", CX, CY - 34, 54, 900, NIGHT);
  centerRTL(ctx, "الماء", CX, CY + 36, 54, 900, NIGHT);
  ctx.restore();
};

// ---- n09/n10 ask card (port of AskPage) ----
const drawAsk = (ctx: Ctx, t: number, alpha: number) => {
  if (alpha <= 0.01) return;
  const t0 = BEATS[8].start;
  const q = seg(t, t0, t0 + 0.8);
  const a = seg(t, BEATS[9].start + 0.1, BEATS[9].start + 0.9);
  const qLines = ["لو الشمس اختفت يوم كامل،", "إيه اللي يحصل للدورة؟"];
  const TOP = 200, BOTTOM = 1510, GAP = 40;
  const qH = 194 + (qLines.length - 1) * 84 + 60;
  const aH = 190 + 0 * 74 + 100;
  const groupH = qH + (GAP + aH) * a;
  const qY = (TOP + BOTTOM) / 2 - groupH / 2;
  const aY = qY + qH + GAP;
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.globalAlpha = alpha * q;
  ctx.fillStyle = PANEL; ctx.strokeStyle = GOLD; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(90, qY, 900, qH, 40); ctx.fill(); ctx.stroke();
  centerRTL(ctx, "سؤال", 540, qY + 102, 40, 800, GOLD);
  qLines.forEach((ln, i) => { const sz = fitSize(ctx, ln, 820, 56, 900); centerRTL(ctx, ln, 540, qY + 194 + i * 84, sz, 900, WHITE); });
  // answer card
  if (a > 0.01) {
    ctx.globalAlpha = alpha * a;
    ctx.fillStyle = PANEL2; ctx.strokeStyle = GREEN; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.roundRect(90, aY, 900, aH, 40); ctx.fill(); ctx.stroke();
    centerRTL(ctx, "الإجابة", 540, aY + 100, 38, 800, GREEN);
    const ans = "الشمس هي اللي بتبدأ الدورة كلها.";
    const sz = fitSize(ctx, ans, 820, 44, 900); centerRTL(ctx, ans, 540, aY + 190, sz, 900, LABEL);
    const note = "من غير شمس، مفيش بخار، ومفيش سحاب.";
    const nsz = fitSize(ctx, note, 820, 34, 700); centerRTL(ctx, note, 540, aY + 190 + 56, nsz, 700, SECOND);
  }
  ctx.restore();
};

// ---- drifting motes: a constant, gentle motion so no held card is ever a frozen frame ----
const MOTES = Array.from({ length: 48 }, (_, i) => ({
  x: rnd(i, 1) * BW, y0: rnd(i, 2) * BH, sp: 26 + rnd(i, 3) * 26,
  amp: 24 + rnd(i, 4) * 70, ph: rnd(i, 5) * Math.PI * 2, r: 8 + rnd(i, 6) * 10,
}));
const drawMotes = (ctx: Ctx, t: number) => {
  ctx.save(); ctx.fillStyle = BLUE_L; ctx.globalAlpha = 0.22;
  for (const m of MOTES) {
    const y = ((m.y0 - t * m.sp) % BH + BH) % BH;
    const x = m.x + Math.sin(t * 0.6 + m.ph) * m.amp;
    ctx.beginPath(); ctx.arc(x, y, m.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
};

// ---- world state as a pure function of time, beat-aligned ----
const worldState = (t: number): World => {
  const sun = 0.55 + 0.45 * seg(t, 0.2, 2.8);
  let vapour = 0.15 * seg(t, 2.4, 3.12) + 0.85 * seg(t, 3.12, 6.4) - 0.8 * seg(t, 9.8, 13.0);
  let cloud = 0.7 * seg(t, 9.9, 13.1) + 0.3 * seg(t, 13.1, 16.0);
  const heavy = seg(t, 16.1, 18.2);
  let rain = seg(t, 16.3, 18.6) - 0.5 * seg(t, 23.1, 25.3);
  const river = seg(t, 19.7, 22.9);
  vapour = clamp(vapour); cloud = clamp(cloud); rain = clamp(rain);
  return { sun, vapour, cloud, heavy, rain, river, seaTop: 1380, landTop: 1060, landFrom: 520, vapourCx: 360, vapourSpread: 240, rainCx: 820, rainSpread: 420 };
};

const draw = (ctx: Ctx, frame: number, env: Env) => {
  const t = frame / FPS;
  const S = env.W / BW; // 720/1080 = 2/3
  ctx.setTransform(S, 0, 0, S, 0, 0);
  const prog = clamp(t / TOTAL);
  // the board breathes: a slow 5% push and a 24px rise over the whole lesson (as in the player).
  // Applied to the scene only — the chip and caption stay fixed so nothing drifts off the frame.
  const board = () => { ctx.translate(540, 960 - 24 * prog); ctx.scale(1 + 0.05 * prog, 1 + 0.05 * prog); ctx.translate(-540, -960); };

  // --- n01..n07: the living cycle ---
  const w = worldState(t);
  const worldAlpha = 1 - 0.68 * seg(t, 23.0, 23.4); // dim under the mind map
  ctx.save(); board(); ctx.globalAlpha = worldAlpha;
  drawWorld(ctx, t, w);
  // the loop draws itself across the whole telling, completing at n08
  const loopDraw = seg(t, 0.4, 24.9);
  const travel = clamp((t - 23.2) / 2.0) % 1; // a droplet runs the loop while the mind map holds
  drawLoop(ctx, t, loopDraw, travel, t > 23.2);
  drawTags(ctx, t, 1 - seg(t, 22.9, 23.2)); // labels bow out when the mind map takes over
  drawSteps(ctx, t);
  ctx.restore();

  // --- n08: mind map over the dimmed cycle ---
  ctx.save(); board();
  drawMindmap(ctx, t, seg(t, 23.06, 23.5) * (1 - seg(t, 25.0, 25.4)));
  ctx.restore();

  // --- n09/n10: night fades in, question then answer ---
  ctx.save(); board();
  const nightIn = seg(t, 25.2, 25.6);
  if (nightIn > 0.001) { ctx.save(); ctx.globalAlpha = nightIn; ctx.fillStyle = NIGHT; ctx.fillRect(0, 0, BW, BH); ctx.restore(); }
  drawMotes(ctx, t);
  drawAsk(ctx, t, seg(t, 25.7, 26.2));
  ctx.restore();

  // --- chrome: chip and helper card ride on top of every page, fixed to the frame ---
  drawChip(ctx, "علوم · الصف الخامس · دورة الماء", 1);
  drawHelper(ctx, t, 1);

  // film grain in device pixels, changing every frame, so no window is ever a frozen frame
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 0.08; ctx.fillStyle = WHITE;
  const gseed = frame + 7; const r = rng(gseed);
  for (let i = 0; i < 1400; i++) { ctx.fillRect(r() * env.W, r() * env.H, 2, 2); }
  ctx.restore();
};

// The lesson's own narration (Amina's 10 beats, concatenated in order at their exact durations),
// decoded from the embedded base64 PCM and resampled to whatever rate the encoder asks for.
const SRC_RATE = 16000;
let _narr: Int16Array | null = null;
const narrPCM = (): Int16Array => {
  if (_narr) return _narr;
  const bin = atob(NARR); const n = bin.length >> 1; const a = new Int16Array(n);
  for (let i = 0; i < n; i++) a[i] = (bin.charCodeAt(2 * i + 1) << 8) | bin.charCodeAt(2 * i);
  _narr = a; return a;
};
const narrationAudio = (sampleRate: number): [Float32Array, Float32Array] => {
  const pcm = narrPCM();
  const targetLen = Math.round((DURATION / FPS) * sampleRate); // pad to the picture length with silence
  const L = new Float32Array(targetLen), R = new Float32Array(targetLen);
  const ratio = sampleRate / SRC_RATE;
  for (let i = 0; i < targetLen; i++) {
    const x = i / ratio, i0 = Math.floor(x);
    if (i0 >= pcm.length) continue;
    const f = x - i0, a = pcm[i0], b = i0 + 1 < pcm.length ? pcm[i0 + 1] : a;
    const v = (a + (b - a) * f) / 32768; L[i] = v; R[i] = v;
  }
  return [L, R];
};

export const watercycle: Film = {
  meta: { title: "watercycle", W: 720, H: 1280, fps: FPS, bpm: 60, durationFrames: DURATION, kind: "explainer", poster: Math.round(6.0 * FPS),
    checks: { layoutExempt: [
      [400, 660, "labelled water-cycle diagram: chip + caption + object labels + numbered steps are the lesson's intended composition"],
      [740, DURATION, "centred question/answer cards are the ask page's intended composition"],
    ] },
    // the lesson's own cadence: each spoken sentence ends with a natural pause, and the answer is held to read
    quiet: [
      [52, 87, "pause between spoken sentences"], [138, 173, "pause between spoken sentences"],
      [213, 249, "pause between spoken sentences"], [302, 337, "pause between spoken sentences"],
      [375, 411, "pause between spoken sentences"], [464, 500, "pause between spoken sentences"],
      [550, 585, "pause between spoken sentences"], [605, 642, "pause between spoken sentences"],
      [686, 704, "pause between spoken sentences"], [736, 772, "pause between spoken sentences"],
      [829, DURATION, "the last sentence ends; the answer card is held to be read"],
    ] },
  assets: { images: {} },
  audio: narrationAudio,
  shots: [{ id: "lesson", start: 0, end: DURATION, draw }],
};
