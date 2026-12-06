// Bloom Face: the six looks. Each one has
//   layout(a)  build for a new photo      update(a)  refresh from a new image (camera)
//   replay()   restart the reveal         burst(x,y) tap / pinch
//   draw(ctx, now, age, dt, pointer)
// Developed by Suhail Khan
'use strict';

const easeOutBack = t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;

// ================================================================ 1. LILY BLOOM
const lilyCache = new Map(), petalCache = new Map();
const LS = 96, LH = LS / 2;

function lilySprite(colour, variant, size = LS) {
  const q = colour.map(v => Math.min(255, Math.round(v / 20) * 20));
  const key = size + ':' + variant + ':' + q.join(',');
  let s = lilyCache.get(key);
  if (s) return s;
  s = makeCanvas(size, size);
  const g = s.getContext('2d');
  g.translate(size / 2, size / 2);
  g.scale(size / LS, size / LS);
  let n = 11 + variant * 53;
  const r = () => (n = (n * 16807) % 2147483647) / 2147483647;

  g.fillStyle = rgb(q, 0.85);
  g.beginPath(); g.arc(0, 0, 21, 0, TAU); g.fill();

  // six tepals: three narrow behind, three broad in front
  for (const [start, len, wide] of [[Math.PI / 3, 44, 11], [0, 46, 17]]) {
    for (let i = 0; i < 3; i++) {
      g.save();
      g.rotate(start + i * TAU / 3 + (r() - 0.5) * 0.18);
      const curl = (r() - 0.5) * 9;
      const fill = g.createLinearGradient(0, 0, len, 0);
      fill.addColorStop(0, rgb(q, 0.7));
      fill.addColorStop(0.45, rgb(q));
      fill.addColorStop(0.8, rgb(q, 1.06, 8));
      fill.addColorStop(1, rgb(q, 1.1, 38));
      g.fillStyle = fill;
      g.beginPath();
      g.moveTo(0, -3);
      g.bezierCurveTo(len * 0.28, -wide * 1.15, len * 0.72, -wide * 0.85, len, curl);
      g.bezierCurveTo(len * 0.72, wide * 0.85, len * 0.28, wide * 1.15, 0, 3);
      g.fill();
      g.strokeStyle = rgb(q, 1.15, 45);                          // pale rim
      g.lineWidth = 0.9;
      g.stroke();
      g.strokeStyle = rgb(q, 0.74);                              // midrib
      g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(5, 0); g.quadraticCurveTo(len * 0.5, curl * 0.15, len * 0.86, curl * 0.8); g.stroke();
      g.fillStyle = rgb(q, 0.45);                                // stargazer freckles
      for (let k = 0; k < 9; k++) {
        const x = 9 + r() * len * 0.42, y = (r() - 0.5) * wide * 1.1;
        g.beginPath(); g.arc(x, y, 0.7 + r() * 0.9, 0, TAU); g.fill();
      }
      g.restore();
    }
  }
  g.lineCap = 'round';
  for (let i = 0; i < 5; i++) {                                  // stamens
    const a = i * TAU / 5 + 0.5 + r() * 0.5, len = 17 + r() * 8;
    const x = Math.cos(a) * len, y = Math.sin(a) * len;
    g.strokeStyle = rgb(q, 1.2, 40); g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(x * 0.4 - y * 0.2, y * 0.4 + x * 0.2, x, y); g.stroke();
    g.fillStyle = rgb(q, 0.38, 14);
    g.beginPath(); g.ellipse(x, y, 3.2, 1.6, a + 1.4, 0, TAU); g.fill();
  }
  g.fillStyle = rgb(q, 0.8, 30);
  g.beginPath(); g.arc(0, 0, 3.6, 0, TAU); g.fill();
  lilyCache.set(key, s);
  return s;
}

// the large, detailed Stargazer lily used to frame the portrait
function heroSprite(stops, variant) {
  const S = 640, c = makeCanvas(S, S), g = c.getContext('2d');
  let n = 101 + variant * 97;
  const r = () => (n = (n * 16807) % 2147483647) / 2147483647;
  const mix = (a, b, k) => a.map((v, j) => v + (b[j] - v) * k);
  const deep = mix(stops[1], stops[2], 0.45), mid = stops[2], pale = stops[3], white = stops[4];
  g.translate(S / 2, S / 2);
  g.lineCap = 'round';
  for (const [start, len, wide] of [[Math.PI / 3, 292, 70], [0, 305, 108]]) {
    for (let i = 0; i < 3; i++) {
      g.save();
      g.rotate(start + i * TAU / 3 + (r() - 0.5) * 0.2);
      const curl = (r() - 0.5) * 70;
      const tepal = new Path2D();
      tepal.moveTo(0, -14);
      tepal.bezierCurveTo(len * 0.2, -wide * 0.75, len * 0.52, -wide * 1.18, len * 0.74, -wide * 0.55);
      tepal.bezierCurveTo(len * 0.86, -wide * 0.25, len * 0.93, curl * 0.5 - 6, len, curl);
      tepal.bezierCurveTo(len * 0.9, curl * 0.5 + 14, len * 0.82, wide * 0.34, len * 0.7, wide * 0.62);
      tepal.bezierCurveTo(len * 0.48, wide * 1.15, len * 0.18, wide * 0.7, 0, 14);
      g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 26;
      g.fillStyle = rgb(white);
      g.fill(tepal);
      g.shadowBlur = 0;
      g.save();
      g.clip(tepal);
      const heart = g.createRadialGradient(len * 0.3, 0, 4, len * 0.34, 0, len * 0.62);   // crimson to white edge
      heart.addColorStop(0, rgb(deep));
      heart.addColorStop(0.38, rgb(mid));
      heart.addColorStop(0.68, rgb(pale));
      heart.addColorStop(1, rgb(white));
      g.fillStyle = heart;
      g.fillRect(0, -wide * 1.4, len + 40, wide * 2.8);
      for (let v = -4; v <= 4; v++) {                            // fine veins
        g.strokeStyle = rgb(deep, 1, 0).replace('rgb', 'rgba').replace(')', ',0.2)');
        g.lineWidth = 1.6;
        g.beginPath(); g.moveTo(10, v * 3); g.quadraticCurveTo(len * 0.45, v * wide * 0.27, len * 0.92, curl * 0.8 + v * 3); g.stroke();
      }
      g.strokeStyle = rgb(white, 1, 10); g.lineWidth = 9;        // raised midrib
      g.beginPath(); g.moveTo(26, 0); g.quadraticCurveTo(len * 0.45, curl * 0.1, len * 0.8, curl * 0.7); g.stroke();
      g.strokeStyle = rgb(deep, 0.85); g.lineWidth = 3;
      g.beginPath(); g.moveTo(26, 4); g.quadraticCurveTo(len * 0.45, curl * 0.1 + 5, len * 0.8, curl * 0.7 + 3); g.stroke();
      g.fillStyle = rgb(deep, 0.62);                             // freckles
      for (let k = 0; k < 55; k++) {
        const t = r() * r(), x = 40 + t * len * 0.62, y = (r() - 0.5) * wide * (0.5 + t);
        g.beginPath(); g.ellipse(x, y, 2 + r() * 4, 1.6 + r() * 2.4, r() * 3, 0, TAU); g.fill();
      }
      g.restore();
      g.restore();
    }
  }
  const throat = g.createRadialGradient(0, 0, 0, 0, 0, 62);
  throat.addColorStop(0, 'rgba(190,214,120,.95)');
  throat.addColorStop(1, 'rgba(190,214,120,0)');
  g.fillStyle = throat;
  g.beginPath(); g.arc(0, 0, 62, 0, TAU); g.fill();
  for (let i = 0; i < 7; i++) {                                  // long stamens with rust anthers, and the pistil
    const a = -1.3 + i * 0.36 + (r() - 0.5) * 0.2 + variant, len = 130 + r() * 75;
    const x = Math.cos(a) * len, y = Math.sin(a) * len;
    g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 10;
    g.strokeStyle = 'rgb(226,238,190)'; g.lineWidth = i === 3 ? 9 : 5.5;
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(x * 0.45 - y * 0.25, y * 0.45 + x * 0.25, x, y); g.stroke();
    g.fillStyle = i === 3 ? 'rgb(150,178,90)' : 'rgb(138,44,22)';
    g.beginPath(); g.ellipse(x, y, i === 3 ? 12 : 21, i === 3 ? 12 : 8, a + 1.35, 0, TAU); g.fill();
    g.shadowBlur = 0;
  }
  return c;
}

function petalSprite(colour) {
  const key = colour.map(v => Math.round(v / 40)).join(',');
  let s = petalCache.get(key);
  if (s) return s;
  s = makeCanvas(48, 24);
  const g = s.getContext('2d');
  g.fillStyle = rgb(colour, 1.05, 14);
  g.beginPath(); g.moveTo(1, 12); g.bezierCurveTo(12, -4, 34, 2, 47, 12); g.bezierCurveTo(34, 22, 12, 28, 1, 12); g.fill();
  g.strokeStyle = rgb(colour, 0.7); g.lineWidth = 1.2;
  g.beginPath(); g.moveTo(4, 12); g.lineTo(36, 12); g.stroke();
  petalCache.set(key, s);
  return s;
}

const Lily = {
  name: 'Lily Bloom',
  flowers: [], heroes: [], petals: [], gust: null, now: 0, a: null, cache: layer(), stale: true,

  layout(a, live) {
    seed = 7;
    this.flowers = []; this.petals = []; this.gust = null;
    const cell = 40, cols = Math.ceil(W / cell), rows = Math.ceil(H / cell);
    const grid = Array.from({ length: cols * rows }, () => []);
    const add = (x, y, r, spacing) => {
      const gx = (x / cell) | 0, gy = (y / cell) | 0, reach = Math.ceil((r + 24) / cell);
      for (let j = Math.max(0, gy - reach); j <= Math.min(rows - 1, gy + reach); j++)
        for (let i = Math.max(0, gx - reach); i <= Math.min(cols - 1, gx + reach); i++)
          for (const o of grid[j * cols + i])
            if ((o.x - x) ** 2 + (o.y - y) ** 2 < (spacing * (o.r + r)) ** 2) return;
      const i = indexAt(x, y), back = a.alpha[i] < 0.5, fade = frameFade(x, y);
      if (rand() > fade || (back && rand() > 0.04)) return;
      const f = {
        x, y, r, i, back, fade, variant: (rand() * 4) | 0, angle: rand() * TAU, phase: rand() * TAU, shedAt: -99,
        delay: Math.hypot(x - FACE.x, y - FACE.y) / 440 + rand() * 0.7,
        fromX: x + (rand() - 0.5) * 900, fromY: y + rand() * 650 + 130,
      };
      grid[gy * cols + gx].push(f);
      this.flowers.push(f);
    };
    // big lilies in smooth areas, tiny ones where there is detail (the camera uses an even mix)
    const size = (x, y) => live
      ? 17 - 6 * clamp(1 - Math.hypot(x - FACE.x, (y - FACE.y) * 0.8) / 560)
      : 31 - 23 * clamp(a.detail[indexAt(x, y)] * 6);
    for (let k = 0; k < (live ? 26000 : 110000); k++) {
      const x = rand() * W, y = rand() * H;
      add(x, y, size(x, y), live ? 0.82 : 0.75);
    }
    if (!live) for (let k = 0; k < 70000; k++) {
      const x = rand() * W, y = rand() * H;
      if (size(x, y) < 14) add(x, y, 7.5, 0.62);
    }
    this.flowers.sort((p, q) => q.r - p.r);
    this.flowers.forEach((f, k) => { f.sway = k % 38 === 0; });
    this.settleAt = this.flowers.reduce((m, f) => Math.max(m, f.delay), 0) + 1;
    // a few large Stargazer lilies frame the portrait
    this.heroes = [[90, 2330, 215], [390, 2455, 165], [1340, 2290, 230], [1040, 2450, 170], [720, 2520, 130],
      [60, 2040, 120], [1395, 1985, 125], [1335, 175, 135], [105, 235, 105]]
      .map(([x, y, r], i) => ({ x, y, r, variant: i % 4, angle: i * 2.4, delay: 3.2 + i * 0.22 }));
    this.update(a);
  },

  update(a) {
    for (const f of this.flowers) {
      f.colour = shade(a, f.i);
      if (f.back || f.fade < 1) f.colour = f.colour.map(v => v * (f.back ? 0.3 : 0.45 + 0.55 * f.fade));
      f.img = lilySprite(f.colour, f.variant);
    }
    const stops = PALETTES[paletteIndex].stops || PALETTES[1].stops;
    if (this.heroPalette !== paletteIndex) { this.heroArt = [0, 1, 2, 3].map(v => heroSprite(stops, v)); this.heroPalette = paletteIndex; }
    for (const h of this.heroes) h.img = this.heroArt[h.variant];
    this.a = a;
    this.stale = true;
  },

  replay() { this.petals = []; this.gust = null; for (const f of this.flowers) f.shedAt = -99; },

  petalsFrom(f, vx, vy, count) {
    for (let i = 0; i < count && this.petals.length < 450; i++) this.petals.push({
      x: f.x, y: f.y, vx: vx + (Math.random() - 0.5) * 160, vy: vy + (Math.random() - 0.5) * 160,
      a: Math.random() * TAU, spin: (Math.random() - 0.5) * 7, phase: Math.random() * TAU,
      size: f.r * (1.5 + Math.random()), life: 0, max: 1.6 + Math.random() * 1.4, img: petalSprite(f.colour),
    });
  },

  burst(x, y) { this.gust = { x, y, at: this.now, last: 0 }; },

  put(g, f, scale, spin) {
    const k = f.r * 2.7 * scale / LS, a = f.angle + spin;
    const cos = Math.cos(a) * k * Q, sin = Math.sin(a) * k * Q;
    (g.rawTransform || g.setTransform).call(g, cos, sin, -sin, cos, f.x * Q, f.y * Q);
    g.drawImage(f.img, -LH, -LH);
  },

  draw(ctx, now, age, dt, pointer) {
    this.now = now;
    const settled = age > this.settleAt && !this.gust;
    if (settled) {
      if (this.cache.fit() || (this.stale && !(now - this.builtAt < 0.17))) {   // draw every flower once; at most 6 times a second for video
        this.builtAt = now;
        const g = this.cache.g;
        paintBackdrop(g);
        ghost(g, this.a, 0.72);
        for (const f of this.flowers) this.put(g, f, 1, 0);
        this.stale = false;
      }
      ctx.drawImage(this.cache, 0, 0, W, H);
      for (const f of this.flowers) if (f.sway && !f.back) this.put(ctx, f, 1.12 + 0.12 * Math.sin(now * 2 + f.phase), Math.sin(now * 0.9 + f.phase) * 0.35);
    } else {
      paintBackdrop(ctx);
      const radius = this.gust ? (now - this.gust.at) * 2000 : 0;
      ghost(ctx, this.a, 0.72 * clamp((age - 2) / 2.5) * (this.gust ? clamp(1 - radius / 1500) : 1));
      for (const f of this.flowers) {
        if (this.gust && !f.back) {
          const d = Math.hypot(f.x - this.gust.x, f.y - this.gust.y);
          if (d <= radius && d > this.gust.last) {
            f.shedAt = now;
            if (Math.random() < 0.09) this.petalsFrom(f, (f.x - this.gust.x) / (d || 1) * 340 + 190, (f.y - this.gust.y) / (d || 1) * 340 - 100, 1);
          }
        }
        const t = (age - f.delay) / 0.9;
        if (t < 0) {                                             // pollen drifting to its place
          const k = clamp((age - f.delay + 1.4) / 1.4);
          if (k <= 0 || f.r < 14) continue;
          const e = k * k * (3 - 2 * k);
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.fillStyle = '#ffd9ea';
          ctx.fillRect(f.fromX + (f.x - f.fromX) * e, f.fromY + (f.y - f.fromY) * e, 6, 6);
          continue;
        }
        let scale = t < 1 ? easeOutBack(t) : 1, spin = t < 1 ? (1 - t) * 2.4 : 0;
        const since = now - f.shedAt;
        if (since < 3.4) scale *= since < 0.18 ? 1 - since / 0.18 * 0.85 : since < 1.8 ? 0.15 : 0.15 + 0.85 * easeOutBack((since - 1.8) / 1.6);
        this.put(ctx, f, scale, spin);
      }
      if (this.gust) { this.gust.last = radius; if (radius > 3100 && now - this.gust.at > 5) { this.gust = null; this.stale = true; } }
    }
    for (const h of this.heroes) {
      const t = clamp((age - h.delay) / 1.5);
      if (t <= 0) continue;
      const k = h.r * 2.15 * easeOutBack(t) / 640 * Q, a = h.angle + (1 - t) * 1.6 + Math.sin(now * 0.6 + h.angle) * 0.05;
      ctx.setTransform(Math.cos(a) * k / Q, Math.sin(a) * k / Q, -Math.sin(a) * k / Q, Math.cos(a) * k / Q, h.x, h.y);
      ctx.drawImage(h.img, -320, -320);
    }
    // petals drift off now and then, and wherever the cursor brushes; the flowers stay, so the face stays clear
    if (age > 4 && this.flowers.length) {
      for (let tries = 0; tries < (pointer.active ? 90 : 1); tries++) {
        const f = this.flowers[(Math.random() * this.flowers.length) | 0];
        if (f.back) continue;
        if (pointer.active ? Math.hypot(f.x - pointer.x, f.y - pointer.y) < 140 : Math.random() < 0.14)
          this.petalsFrom(f, 40, -30, 1);
      }
    }
    this.petals = this.petals.filter(p => (p.life += dt) < p.max);
    for (const p of this.petals) {
      p.vx += (Math.sin(now * 2 + p.phase) * 140 + 60) * dt;
      p.vy += 280 * dt;
      p.vx *= 1 - 0.9 * dt; p.vy *= 1 - 0.9 * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.spin * dt;
      const k = p.size / 30, flip = Math.cos(now * 4 + p.phase), cos = Math.cos(p.a), sin = Math.sin(p.a);
      ctx.setTransform(cos * k, sin * k, -sin * k * flip, cos * k * flip, p.x, p.y);
      ctx.globalAlpha = clamp((p.max - p.life) / 0.7);
      ctx.drawImage(p.img, -24, -12);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
  },
};

// ================================================================ 2. VINYL SOUL
const Vinyl = {
  name: 'Vinyl Soul',
  a: null, rings: [], spectrum: null, pulseAt: -9, now: 0,

  layout(a) {
    this.a = a;
    this.rings = [];
    for (let r = 14; r < 1180; r += 13) {
      const count = Math.max(48, Math.round(TAU * r / 14)), ring = { r, pts: [] };
      for (let k = 0; k <= count; k++) {
        const t = k / count * TAU, cos = Math.cos(t), sin = Math.sin(t);
        ring.pts.push({ cos, sin, i: indexAt(FACE.x + cos * r, FACE.y + sin * r),
          inside: FACE.x + cos * r >= 0 && FACE.x + cos * r <= W, w: 0 });
      }
      this.rings.push(ring);
    }
    this.update(a);
  },

  update(a) {
    this.a = a;
    for (const ring of this.rings) {
      for (const p of ring.pts) p.w = p.inside ? 0.8 + 11.4 * Math.pow(a.tone[p.i], 1.35) * (0.12 + 0.88 * a.alpha[p.i]) : 0.8;
    }
  },

  replay() {},
  burst() { this.pulseAt = this.now; },

  draw(ctx, now, age, dt, pointer) {
    this.now = now;
    paintBackdrop(ctx, '#1c0710', '#030102');
    ctx.fillStyle = '#0b0608';
    ctx.beginPath(); ctx.arc(FACE.x, FACE.y, 1195, 0, TAU); ctx.fill();
    ghost(ctx, this.a, 0.26 * clamp(age / 3));
    const stops = PALETTES[paletteIndex].stops || [[70, 40, 34], [190, 130, 100], [255, 236, 214]];
    const colour = ctx.createLinearGradient(0, FACE.y - 800, 0, FACE.y + 900);
    colour.addColorStop(0, rgb(stops[stops.length - 3]));
    colour.addColorStop(0.35, rgb(stops[stops.length - 1]));
    colour.addColorStop(0.65, rgb(stops[stops.length - 2]));
    colour.addColorStop(1, rgb(stops[stops.length - 3]));
    ctx.fillStyle = colour;

    const since = now - this.pulseAt, sp = this.spectrum;
    const bass = sp ? (sp[1] + sp[2] + sp[3] + sp[4]) / 1020 : 0.18 * Math.max(0, Math.sin(now * 5.2)) ** 6;
    this.rings.forEach((ring, n) => {
      const reveal = clamp((age * 24 - n) / 5);                  // the needle writes outwards
      if (reveal <= 0) return;
      const level = sp ? sp[2 + ((n * 1.7) | 0) % 90] / 255 : 0;
      const kick = since < 2 ? Math.exp(-(((ring.r - since * 900) / 80) ** 2)) * 26 : 0;
      const count = Math.max(2, Math.floor(reveal * ring.pts.length));
      const wobble = k => ring.r + kick + level * 7 * Math.sin(k / ring.pts.length * TAU * 24 + now * 9 + n)
        + bass * 9 * Math.exp(-n / 40);
      ctx.beginPath();
      for (let k = 0; k < count; k++) {
        const p = ring.pts[k], r = wobble(k) + p.w / 2 * (1 + level * 0.15);
        ctx.lineTo(FACE.x + p.cos * r, FACE.y + p.sin * r);
      }
      for (let k = count - 1; k >= 0; k--) {
        const p = ring.pts[k], r = wobble(k) - p.w / 2 * (1 + level * 0.15);
        ctx.lineTo(FACE.x + p.cos * r, FACE.y + p.sin * r);
      }
      ctx.fill();
    });

    // spinning sheen, like light on a real record
    ctx.save();
    ctx.translate(FACE.x, FACE.y);
    ctx.globalCompositeOperation = 'lighter';
    for (const offset of [0, Math.PI]) {
      const a = now * 0.9 + offset;
      ctx.fillStyle = 'rgba(255,170,190,0.035)';
      for (const wide of [0.42, 0.24, 0.1]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 1190, a - wide, a + wide); ctx.fill(); }
    }
    ctx.restore();
    ctx.fillStyle = '#ff2f55';
    ctx.beginPath(); ctx.arc(FACE.x, FACE.y, 6, 0, TAU); ctx.fill();
    // tone arm marker riding the edge
    ctx.fillStyle = '#ff2f55';
    ctx.beginPath(); ctx.arc(FACE.x + Math.cos(now * 3.5) * 1188, FACE.y + Math.sin(now * 3.5) * 1188, 9 + bass * 14, 0, TAU); ctx.fill();
  },
};

// ================================================================ 3. THREAD PORTRAIT
const Thread = {
  name: 'Thread Portrait',
  PINS: 260, layer: makeCanvas(W / 2, H / 2), pins: [], need: null, lines: [], pin: 0, count: 0, live: false,

  layout(a, live) {
    this.live = !!live;
    this.pins = [];
    for (let k = 0; k < this.PINS; k++) {
      const t = k / this.PINS * TAU;
      this.pins.push([clamp(AW / 2 + Math.cos(t) * AW * 0.49, 1, AW - 2), clamp(AH * 0.45 + Math.sin(t) * AH * 0.40, 1, AH - 2)]);
    }
    this.target = new Float32Array(AW * AH);
    this.need = new Float32Array(AW * AH);
    this.setTarget(a);
    this.need.set(this.target);
    this.replay();
  },

  setTarget(a) {
    this.a = a;
    for (let i = 0; i < AW * AH; i++) this.target[i] = clamp(Math.pow(a.tone[i], 1.7) + a.edge[i] * 0.35) * (0.05 + 0.95 * a.alpha[i]);
  },

  update(a) {
    const old = Float32Array.from(this.target);
    this.setTarget(a);
    for (let i = 0; i < AW * AH; i++) this.need[i] += this.target[i] - old[i];
  },

  replay() {
    this.lines = []; this.pin = 0; this.count = 0;
    if (this.target) this.need.set(this.target);
    const g = this.layer.getContext('2d');
    g.setTransform(0.5, 0, 0, 0.5, 0, 0);
    g.clearRect(0, 0, W, H);
  },
  burst() { this.replay(); },

  walk(p, q, fn) {
    const dx = q[0] - p[0], dy = q[1] - p[1], steps = Math.max(1, Math.hypot(dx, dy) / 1.5 | 0);
    for (let s = 0; s <= steps; s++) fn(((p[1] + dy * s / steps) | 0) * AW + ((p[0] + dx * s / steps) | 0));
  },

  nextLine() {                                                   // greedy: the thread that adds the most light
    const from = this.pins[this.pin];
    let best = -1, bestScore = -1e9;
    for (let k = (this.count * 7) % 3; k < this.PINS; k += 2) {
      const gap = Math.min(Math.abs(k - this.pin), this.PINS - Math.abs(k - this.pin));
      if (gap < 18) continue;
      let sum = 0, n = 0;
      this.walk(from, this.pins[k], i => { sum += this.need[i]; n++; });
      const score = sum / n;
      if (score > bestScore) { bestScore = score; best = k; }
    }
    const line = [this.pin, best];
    if (bestScore < -0.015) return null;
    this.walk(from, this.pins[best], i => { this.need[i] -= 0.13; });
    this.pin = best;
    this.count++;
    return line;
  },

  stroke(g, line, alpha, mode) {
    const p = this.pins[line[0]], q = this.pins[line[1]], stops = PALETTES[paletteIndex].stops;
    g.globalCompositeOperation = mode;
    g.strokeStyle = rgb(stops ? stops[3] : [255, 214, 180]);
    g.globalAlpha = alpha;
    g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(p[0] * W / AW, p[1] * H / AH); g.lineTo(q[0] * W / AW, q[1] * H / AH); g.stroke();
  },

  draw(ctx, now, age) {
    paintBackdrop(ctx, '#120c14', '#040305');
    const g = this.layer.getContext('2d'), limit = this.live ? 2800 : 6500;
    let current = null;
    for (let k = 0; k < (this.live ? 30 : 18); k++) {
      if (!this.live && this.count >= limit) break;
      if (this.lines.length >= limit) {                          // camera: retire the oldest thread
        const old = this.lines.shift();
        this.walk(this.pins[old[0]], this.pins[old[1]], i => { this.need[i] += 0.13; });
        this.stroke(g, old, 0.16, 'destination-out');
      }
      const line = this.nextLine();
      if (!line) { this.pin = (this.pin + 97) % this.PINS; continue; }
      current = line;
      this.lines.push(current);
      this.stroke(g, current, 0.17, 'source-over');
    }
    ghost(ctx, this.a, this.live ? 0.66 : 0.15 + 0.5 * clamp(this.count / 4500));
    ctx.drawImage(this.layer, 0, 0, W, H);
    if (current && this.count < limit) { this.stroke(ctx, current, 0.95, 'source-over'); }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#d8c3a5';
    for (const p of this.pins) { ctx.beginPath(); ctx.arc(p[0] * W / AW, p[1] * H / AH, 4.5, 0, TAU); ctx.fill(); }
  },
};

// ================================================================ 4. STARDUST
const Stardust = {
  name: 'Stardust',
  stars: [], sprites: new Map(),

  layout(a, live) {
    seed = 21;
    this.stars = [];
    this.a = a;
    const want = live ? 8000 : 15000;
    for (let tries = 0; this.stars.length < want && tries < want * 20; tries++) {
      const x = rand() * W, y = rand() * H, i = indexAt(x, y);
      const weight = live ? 1 : (0.1 + a.tone[i] * 0.9 + a.edge[i]) * (0.06 + 0.94 * a.alpha[i]);
      if (rand() > weight * frameFade(x, y)) continue;
      this.stars.push({ hx: x, hy: y, x: rand() * W, y: rand() * H, vx: 0, vy: 0, i, phase: rand() * TAU,
        k: rand() < 0.02 ? 2.2 : 0.7 + rand() * 0.5 });
    }
    this.update(a);
  },

  sprite(colour) {
    const q = colour.map(v => Math.min(255, Math.round(v / 24) * 24)), key = q.join(',');
    let s = this.sprites.get(key);
    if (!s) {
      s = makeCanvas(24, 24);
      const g = s.getContext('2d'), grad = g.createRadialGradient(12, 12, 0, 12, 12, 12);
      grad.addColorStop(0, rgb(q, 1.1, 50));
      grad.addColorStop(0.3, `rgba(${q.join(',')},0.9)`);
      grad.addColorStop(1, `rgba(${q.join(',')},0)`);
      g.fillStyle = grad;
      g.fillRect(0, 0, 24, 24);
      this.sprites.set(key, s);
    }
    return s;
  },

  update(a) {
    this.a = a;
    for (const s of this.stars) {
      const tone = a.tone[s.i] * (0.25 + 0.75 * a.alpha[s.i]);
      s.img = this.sprite(shade(a, s.i, tone));
      s.size = (7 + 13 * tone) * s.k;
    }
  },

  replay() { for (const s of this.stars) { s.x = Math.random() * W; s.y = Math.random() * H; s.vx = s.vy = 0; } },

  burst(x, y) {
    for (const s of this.stars) {
      const dx = s.x - x, dy = s.y - y, d = Math.hypot(dx, dy) || 1, f = 2600 * Math.exp(-d / 1100) * (0.4 + Math.random());
      s.vx += dx / d * f; s.vy += dy / d * f;
    }
  },

  draw(ctx, now, age, dt, pointer) {
    paintBackdrop(ctx, '#0c0a1c', '#020208');
    const damp = Math.pow(0.035, dt), pull = 20 * clamp(age / 2.5);
    ghost(ctx, this.a, 0.34 * clamp((age - 1) / 2));
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.85;
    for (const s of this.stars) {
      if (pointer.active) {
        const dx = s.x - pointer.x, dy = s.y - pointer.y, d2 = dx * dx + dy * dy;
        if (d2 < 40000) { const d = Math.sqrt(d2) || 1, f = (200 - d) * 60 * dt; s.vx += dx / d * f; s.vy += dy / d * f; }
      }
      s.vx = (s.vx + (s.hx - s.x) * pull * dt) * damp;
      s.vy = (s.vy + (s.hy - s.y) * pull * dt) * damp;
      s.x += s.vx * dt; s.y += s.vy * dt;
      const size = s.size * (0.9 + 0.2 * Math.sin(now * 2.4 + s.phase));
      ctx.drawImage(s.img, s.x - size / 2, s.y - size / 2, size, size);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  },
};

// ================================================================ 5. NEON SIGN
const Neon = {
  name: 'Neon Sign',
  paths: [], flickerAt: -9, now: 0, a: null, cache: layer(), stale: true,

  layout(a) { this.update(a); },

  // contour lines of the face (marching squares), strongest edges only
  update(a) {
    this.a = a;
    this.stale = true;
    const field = a.soft, step = 2, sx = W / AW, sy = H / AH;
    this.paths = [0.2, 0.4, 0.6, 0.8].map(level => {
      const segs = [];
      for (let y = step; y < AH - step; y += step) for (let x = step; x < AW - step; x += step) {
        const i = y * AW + x;
        if (a.alpha[i] < 0.5 || a.detail[i] < 0.055 || frameFade(x * sx, y * sy) < 0.4) continue;
        const v = [field[i], field[i + step], field[i + step * AW + step], field[i + step * AW]];
        const corner = [[x, y], [x + step, y], [x + step, y + step], [x, y + step]], cuts = [];
        for (let e = 0; e < 4; e++) {
          const n = (e + 1) % 4;
          if ((v[e] < level) === (v[n] < level)) continue;
          const k = (level - v[e]) / (v[n] - v[e]);
          cuts.push((corner[e][0] + (corner[n][0] - corner[e][0]) * k) * sx, (corner[e][1] + (corner[n][1] - corner[e][1]) * k) * sy);
        }
        for (let c = 0; c + 3 < cuts.length; c += 4) segs.push(cuts.slice(c, c + 4));
      }
      return segs;
    });
  },

  replay() {},
  burst() { this.flickerAt = this.now; },

  tubes(g, edge) {
    paintBackdrop(g, '#140a1e', '#030207');
    ghost(g, this.a, 0.3 * clamp(edge / H));
    const stops = PALETTES[paletteIndex].stops;
    const colours = stops ? [stops[1], stops[2], stops[3], stops[4]] : [[130, 60, 255], [255, 40, 150], [60, 220, 255], [255, 236, 200]];
    g.lineCap = 'round';
    g.globalCompositeOperation = 'lighter';
    this.paths.forEach((segs, n) => {
      const path = new Path2D();
      for (const s of segs) {
        if (s[1] > edge) continue;
        path.moveTo(s[0], s[1]);
        path.lineTo(s[2], s[3]);
      }
      for (const [width, alpha, white] of [[20, 0.1, 0], [8, 0.4, 0], [4, 0.9, 0], [1.8, 0.85, 190]]) {
        g.lineWidth = width;
        g.globalAlpha = alpha;
        g.strokeStyle = rgb(colours[n], 1, white);
        g.stroke(path);
      }
    });
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
  },

  draw(ctx, now, age) {
    this.now = now;
    const drawn = clamp(age / 4.5), edge = H * 0.04 + drawn * H * 0.96;
    if (drawn < 1) {
      this.tubes(ctx, edge);
      ctx.fillStyle = '#fff';
      ctx.fillRect(W * 0.1, edge, W * 0.8, 3);
      return;
    }
    if (this.cache.fit() || this.stale) { this.tubes(this.cache.g, H); this.stale = false; }
    ctx.drawImage(this.cache, 0, 0, W, H);
    const flicker = now - this.flickerAt < 1.2 ? Math.random() < 0.45 : Math.sin(now * 31) > 0.995;
    if (flicker) { ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(0, 0, W, H); }
  },
};

// ================================================================ 6. LIQUID CHROME (WebGL)
const Chrome = {
  name: 'Liquid Chrome',
  gl: null, canvas: makeCanvas(720, 1280), ripples: [], now: 0, failed: false,

  setup() {
    const gl = this.canvas.getContext('webgl', { preserveDrawingBuffer: true });
    if (!gl) { this.failed = true; return; }
    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    };
    const p = gl.createProgram();
    gl.attachShader(p, compile(gl.VERTEX_SHADER,
      'attribute vec2 p; varying vec2 uv; void main(){ uv = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p,0.,1.); }'));
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, `
      precision highp float;
      varying vec2 uv;
      uniform sampler2D map;
      uniform float time, reveal;
      uniform vec3 ripple[4], tintA, tintB;
      float height(vec2 q) {
        vec2 flow = vec2(sin(q.y*23. + time*1.4) + sin(q.y*57. - time*2.1)*.4, cos(q.x*19. + time*1.1)) * .0022;
        vec2 s = texture2D(map, q + flow).rg;
        float h = s.r * (.2 + .8*s.g);
        for (int i = 0; i < 4; i++) {
          vec2 d = (q - ripple[i].xy) * vec2(1., 1.7778);
          float age = ripple[i].z, r = length(d);
          if (age >= 0. && age < 2.5)
            h += .22 * sin((r - age*.45)*90.) * exp(-pow((r - age*.45)*14., 2.)) * (1. - age/2.5);
        }
        return h;
      }
      void main() {
        vec2 e = vec2(.0028, .0016);
        float h = height(uv);
        float dx = height(uv + vec2(e.x,0.)) - height(uv - vec2(e.x,0.));
        float dy = height(uv + vec2(0.,e.y)) - height(uv - vec2(0.,e.y));
        vec3 n = normalize(vec3(-dx*3.4, -dy*3.4, .3));
        vec3 r = reflect(vec3(0.,0.,-1.), n);
        float band = sin(r.y*7. + r.x*4. + h*5. + time*.5)*.5 + .5;
        vec3 env = mix(tintA, tintB, smoothstep(-.8, .8, r.x));
        float spec = pow(max(dot(r, normalize(vec3(-.5,-.6,.65))), 0.), 22.);
        float tone = pow(h, 1.25);
        vec3 col = vec3(tone) * (.55 + .75*band) + env * (.18 + .55*(1.-band)) * smoothstep(.04, .5, h) + spec * .85 * smoothstep(.05,.3,h);
        float oval = length((uv - vec2(.5,.45)) * vec2(1.6, 2.0));
        col *= smoothstep(1.12, .82, oval);
        col = mix(vec3(.015,.012,.025), col, smoothstep(.0, .12, reveal*1.6 - length(uv - vec2(.5,.43))));
        gl_FragColor = vec4(col + vec3(.015,.012,.025), 1.);
      }`));
    gl.linkProgram(p);
    gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    this.at = name => gl.getUniformLocation(p, name);
    this.gl = gl;
  },

  layout(a) {
    if (!this.gl && !this.failed) this.setup();
    this.update(a);
  },

  update(a) {
    if (!this.gl) return;
    const fine = boxBlur(a.tone, AW, AH, 1), data = new Uint8Array(AW * AH * 4);
    for (let i = 0; i < AW * AH; i++) { data[i * 4] = fine[i] * 255; data[i * 4 + 1] = a.alpha[i] * 255; data[i * 4 + 3] = 255; }
    this.gl.texImage2D(this.gl.TEXTURE_2D, 0, this.gl.RGBA, AW, AH, 0, this.gl.RGBA, this.gl.UNSIGNED_BYTE, data);
  },

  replay() { this.ripples = []; },
  burst(x, y) { this.ripples = [...this.ripples.slice(-3), { x: x / W, y: y / H, at: this.now }]; },

  draw(ctx, now, age, dt, pointer) {
    this.now = now;
    const gl = this.gl;
    if (!gl) { paintBackdrop(ctx); ctx.fillStyle = '#fff'; ctx.font = '48px sans-serif'; ctx.fillText('WebGL is not available', 400, 1200); return; }
    const last = this.ripples[this.ripples.length - 1];
    if (pointer.active && (!last || now - last.at > 0.35)) this.burst(pointer.x, pointer.y);
    const data = new Float32Array(12).fill(-1);
    this.ripples.slice(-4).forEach((r, i) => data.set([r.x, r.y, now - r.at], i * 3));
    const stops = PALETTES[paletteIndex].stops || [[20, 60, 90], [60, 120, 170], [150, 190, 220], [255, 190, 150], [255, 255, 255]];
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.uniform1f(this.at('time'), now % 1000);
    gl.uniform1f(this.at('reveal'), clamp(age / 3));
    gl.uniform3fv(this.at('ripple'), data);
    gl.uniform3fv(this.at('tintA'), stops[2].map(v => v / 255));
    gl.uniform3fv(this.at('tintB'), stops[3].map(v => v / 255));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    ctx.drawImage(this.canvas, 0, 0, W, H);
  },
};

const LOOKS = [Lily, Vinyl, Thread, Stardust, Neon, Chrome];
