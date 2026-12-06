// Bloom Face: shared engine (photo enhancement, colours, controls, upload, camera, recording).
// Developed by Suhail Khan
'use strict';

const W = 1440, H = 2560;                       // QHD vertical
const AW = 360, AH = 640;                       // analysis resolution
const TAU = Math.PI * 2;
const FACE = { x: W / 2, y: H * 0.43 };
const $ = id => document.getElementById(id);
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const makeCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const rgb = (c, k = 1, add = 0) => `rgb(${c.map(v => Math.round(clamp(v * k + add, 0, 255))).join(',')})`;

let seed = 7;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const PALETTES = [
  { name: 'Natural', stops: null },
  { name: 'Stargazer', stops: [[38, 6, 24], [128, 18, 72], [222, 62, 132], [250, 160, 192], [255, 242, 245]] },
  { name: 'Terminal', dark: true, stops: [[0, 14, 3], [0, 88, 24], [0, 176, 52], [56, 245, 100], [214, 255, 222]] },
  { name: 'Black', dark: true, stops: [[10, 10, 11], [66, 66, 70], [132, 132, 138], [206, 206, 212], [255, 255, 255]] },
  { name: 'Blue', stops: [[6, 10, 36], [20, 42, 124], [36, 100, 220], [112, 184, 250], [234, 248, 255]] },
  { name: 'Orchid', stops: [[26, 6, 42], [80, 18, 124], [160, 50, 204], [224, 130, 234], [253, 234, 255]] },
  { name: 'Sunset', stops: [[30, 4, 14], [130, 10, 36], [232, 48, 40], [255, 150, 60], [255, 238, 196]] },
];
let paletteIndex = 1;

function gradient(t, stops) {
  const s = clamp(t) * (stops.length - 1), i = Math.min(stops.length - 2, s | 0), k = s - i;
  return stops[i].map((v, j) => v + (stops[i + 1][j] - v) * k);
}

// colour of a point: the photo's own colour, or the palette mapped from its light and shade
function shade(a, i, tone = a.tone[i]) {
  const stops = PALETTES[paletteIndex].stops;
  if (stops) return gradient(tone, stops);
  const r = a.px[i * 4], g = a.px[i * 4 + 1], b = a.px[i * 4 + 2];
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  const gain = (16 + tone * 232) / Math.max(lum, 24);
  return [r, g, b].map(v => clamp((lum + (v - lum) * 1.25) * gain, 0, 255));
}

const indexAt = (x, y) => clamp((y * AH / H) | 0, 0, AH - 1) * AW + clamp((x * AW / W) | 0, 0, AW - 1);

// the portrait keeps a square-edged frame that only softens at the very border
const frameFade = (x, y) => clamp(Math.min(x, W - x) / (W * 0.07) + 0.15) * clamp(Math.min(y, H - y) / (H * 0.07) + 0.15);

// ---------------------------------------------------------------- photo enhancement
function boxBlur(src, w, h, r) {
  const tmp = new Float32Array(w * h), out = new Float32Array(w * h), n = 2 * r + 1;
  for (let y = 0; y < h; y++) {
    const row = y * w;
    let sum = 0;
    for (let x = -r; x <= r; x++) sum += src[row + clamp(x, 0, w - 1)];
    for (let x = 0; x < w; x++) {
      tmp[row + x] = sum / n;
      sum += src[row + Math.min(w - 1, x + r + 1)] - src[row + Math.max(0, x - r)];
    }
  }
  for (let x = 0; x < w; x++) {
    let sum = 0;
    for (let y = -r; y <= r; y++) sum += tmp[clamp(y, 0, h - 1) * w + x];
    for (let y = 0; y < h; y++) {
      out[y * w + x] = sum / n;
      sum += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x];
    }
  }
  return out;
}

// local histogram equalisation: brings out features in shadows and highlights
function equalise(lum) {
  const TX = 5, TY = 8, tw = AW / TX, th = AH / TY, maps = [];
  for (let ty = 0; ty < TY; ty++) for (let tx = 0; tx < TX; tx++) {
    const hist = new Float32Array(64);
    for (let y = ty * th; y < (ty + 1) * th; y++) for (let x = tx * tw; x < (tx + 1) * tw; x++) hist[(lum[y * AW + x] * 63) | 0]++;
    const limit = tw * th / 64 * 2.2;
    let spill = 0;
    for (let i = 0; i < 64; i++) if (hist[i] > limit) { spill += hist[i] - limit; hist[i] = limit; }
    let sum = 0;
    for (let i = 0; i < 64; i++) { sum += hist[i] + spill / 64; hist[i] = sum / (tw * th); }
    maps.push(hist);
  }
  const out = new Float32Array(AW * AH);
  for (let y = 0; y < AH; y++) {
    const fy = clamp(y / th - 0.5, 0, TY - 1), y0 = fy | 0, y1 = Math.min(TY - 1, y0 + 1), ky = fy - y0;
    for (let x = 0; x < AW; x++) {
      const fx = clamp(x / tw - 0.5, 0, TX - 1), x0 = fx | 0, x1 = Math.min(TX - 1, x0 + 1), kx = fx - x0;
      const b = (lum[y * AW + x] * 63) | 0;
      out[y * AW + x] = (maps[y0 * TX + x0][b] * (1 - kx) + maps[y0 * TX + x1][b] * kx) * (1 - ky)
        + (maps[y1 * TX + x0][b] * (1 - kx) + maps[y1 * TX + x1][b] * kx) * ky;
    }
  }
  return out;
}

// plain backgrounds are found by growing inwards from the top and sides
function findBackground(px) {
  const bg = new Uint8Array(AW * AH), seen = new Uint8Array(AW * AH), queue = [], refs = [], seeds = [];
  const dist = (i, r, g, b) => Math.hypot(px[i * 4] - r, px[i * 4 + 1] - g, px[i * 4 + 2] - b);
  for (let x = 0; x < AW; x += 4) seeds.push(x);
  for (let y = 0; y < AH * 0.6; y += 4) seeds.push(y * AW, y * AW + AW - 1);
  for (const i of seeds) {
    if (refs.length < 14 && !refs.some(c => dist(i, ...c) < 28)) refs.push([px[i * 4], px[i * 4 + 1], px[i * 4 + 2]]);
    seen[i] = 1;
    queue.push(i);
  }
  while (queue.length) {
    const i = queue.pop(), x = i % AW, y = (i / AW) | 0;
    bg[i] = 1;
    for (const j of [x < AW - 1 ? i + 1 : -1, x > 0 ? i - 1 : -1, y < AH - 1 ? i + AW : -1, y > 0 ? i - AW : -1]) {
      if (j < 0 || seen[j]) continue;
      const jx = j % AW, jy = (j / AW) | 0;
      if (Math.abs(jx - AW / 2) < AW * 0.22 && Math.abs(jy - AH * 0.43) < AH * 0.14) continue;   // keep the face
      seen[j] = 1;
      if (dist(j, px[i * 4], px[i * 4 + 1], px[i * 4 + 2]) < 14 && refs.some(c => dist(j, ...c) < 46)) queue.push(j);
    }
  }
  return bg;
}

const analysisCanvas = makeCanvas(AW, AH);
const analysisCtx = analysisCanvas.getContext('2d', { willReadFrequently: true });

// image -> { px, tone (enhanced light), soft (smoothed), detail, alpha (subject), canvas }
// ref: reuse the light levels and background of a first frame, so video frames do not flicker
function analyse(image, live = false, ref = null) {
  analysisCtx.imageSmoothingQuality = 'high';
  analysisCtx.drawImage(image, 0, 0, AW, AH);
  const px = analysisCtx.getImageData(0, 0, AW, AH).data;
  const n = AW * AH, lum = new Float32Array(n);
  for (let i = 0; i < n; i++) lum[i] = (0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2]) / 255;

  const back = live || ref ? null : findBackground(px);
  const sample = [];
  for (let i = 0; i < n; i += 5) if (!back || !back[i]) sample.push(lum[i]);
  sample.sort((a, b) => a - b);
  const low = ref ? ref.low : sample[(sample.length * 0.015) | 0] || 0;
  const high = ref ? ref.high : Math.max(low + 0.25, sample[(sample.length * 0.985) | 0] || 1);
  for (let i = 0; i < n; i++) lum[i] = clamp((lum[i] - low) / (high - low));

  const eq = live ? lum : equalise(lum), small = boxBlur(lum, AW, AH, 1), wide = boxBlur(lum, AW, AH, 10);
  const tone = new Float32Array(n), edge = new Float32Array(n), alpha = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const mixed = lum[i] * 0.65 + eq[i] * 0.35;
    tone[i] = clamp(mixed + (lum[i] - wide[i]) * 0.65 + (lum[i] - small[i]) * 1.7);   // sharpen
    alpha[i] = back && back[i] ? 0 : 1;
  }
  for (let y = 1; y < AH - 1; y++) for (let x = 1; x < AW - 1; x++) {
    const i = y * AW + x;
    edge[i] = Math.hypot(tone[i + 1] - tone[i - 1], tone[i + AW] - tone[i - AW]);
  }
  return {
    px, tone, edge, soft: boxBlur(tone, AW, AH, 2), detail: boxBlur(edge, AW, AH, 4),
    alpha: ref ? ref.alpha : boxBlur(alpha, AW, AH, 3), low, high,
  };
}

function paintBackdrop(ctx, inner = '#190d1f', outer = '#050307') {
  if (PALETTES[paletteIndex].dark) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); return; }
  const g = ctx.createRadialGradient(W / 2, H * 0.44, 100, W / 2, H * 0.44, H * 0.62);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

// ---------------------------------------------------------------- likeness layer
// A soft copy of the enhanced photo in the current colours. Looks draw it faintly underneath
// so the person stays recognisable.
const GHOST = makeCanvas(AW, AH), ghostCtx = GHOST.getContext('2d');
let ghostFor = null, ghostPalette = -1, ghostMask = null, ghostImage = null;

function ghost(ctx, a, alpha) {
  if (ghostFor !== a || ghostPalette !== paletteIndex) {
    ghostFor = a;
    ghostPalette = paletteIndex;
    ghostMask = ghostMask || Float32Array.from({ length: AW * AH }, (_, i) => frameFade((i % AW) * W / AW, ((i / AW) | 0) * H / AH));
    ghostImage = ghostImage || ghostCtx.createImageData(AW, AH);
    const d = ghostImage.data, stops = PALETTES[paletteIndex].stops;
    const table = stops && Array.from({ length: 256 }, (_, v) => gradient(v / 255, stops));
    for (let i = 0; i < AW * AH; i++) {
      const j = i * 4, t = a.tone[i];
      if (table) {
        const c = table[(t * 255) | 0];
        d[j] = c[0]; d[j + 1] = c[1]; d[j + 2] = c[2];
      } else {
        const gain = (16 + t * 232) / Math.max(24, 0.299 * a.px[j] + 0.587 * a.px[j + 1] + 0.114 * a.px[j + 2]);
        d[j] = a.px[j] * gain; d[j + 1] = a.px[j + 1] * gain; d[j + 2] = a.px[j + 2] * gain;
      }
      d[j + 3] = 255 * (0.12 + 0.88 * a.alpha[i]) * ghostMask[i];
    }
    ghostCtx.putImageData(ghostImage, 0, 0);
  }
  const before = ctx.globalAlpha;
  ctx.globalAlpha = alpha;
  ctx.drawImage(GHOST, 0, 0, W, H);
  ctx.globalAlpha = before;
}

// ---------------------------------------------------------------- render resolution
// Looks are written in 1440 x 2560 units. Q scales the real pixels so we never draw more than the screen shows.
let Q = 0.5;

// a canvas the size of the screen image that still accepts 1440 x 2560 coordinates
function layer() {
  const c = makeCanvas(1, 1);
  c.fit = () => {
    const w = Math.round(W * Q), h = Math.round(H * Q);
    const changed = c.width !== w || c.height !== h;
    if (changed) { c.width = w; c.height = h; }
    c.g = c.g || c.getContext('2d');
    c.g.setTransform(Q, 0, 0, Q, 0, 0);
    return changed;
  };
  return c;
}
