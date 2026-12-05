// Bloom Face: the Living ASCII look.
// Developed by Suhail Khan
'use strict';

const Ascii = {
  name: 'Living ASCII',
  CW: 14, CH: 22,
  glyphs: " .`',:;~-_+=ilI!<>ijtfrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$",
  atlases: new Map(), cells: [], waves: [], now: 0,

  // one row of glyphs per colour, drawn once
  atlas(colour) {
    const q = colour.map(v => Math.min(255, Math.round(v / 28) * 28)), key = q.join(',');
    let s = this.atlases.get(key);
    if (!s) {
      s = makeCanvas(this.CW * this.glyphs.length, this.CH);
      const g = s.getContext('2d');
      g.font = `bold ${this.CH - 1}px Consolas, "DejaVu Sans Mono", monospace`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = `rgb(${key})`;
      for (let i = 0; i < this.glyphs.length; i++) g.fillText(this.glyphs[i], i * this.CW + this.CW / 2, this.CH / 2 + 1);
      this.atlases.set(key, s);
    }
    return s;
  },

  layout(a) {
    seed = 5;
    this.cols = Math.ceil(W / this.CW);
    this.rows = Math.ceil(H / this.CH);
    this.cells = [];
    const drops = Array.from({ length: this.cols }, () => rand() * 1.6);
    for (let row = 0; row < this.rows; row++) for (let col = 0; col < this.cols; col++) {
      const x = col * this.CW, y = row * this.CH, cx = x + this.CW / 2, cy = y + this.CH / 2;
      this.cells.push({ x, y, i: indexAt(cx, cy), fade: frameFade(cx, cy), at: drops[col] + row * 0.022 + rand() * 0.25,
        n: rand() * 1000 | 0, glyph: 0, img: null });
    }
    this.update(a);
  },

  update(a) {
    const last = this.glyphs.length - 1;
    for (const c of this.cells) {
      const tone = a.tone[c.i] * (0.18 + 0.82 * a.alpha[c.i]) * c.fade;
      c.glyph = Math.round(Math.pow(tone, 0.85) * last);
      const colour = shade(a, c.i, clamp(0.18 + tone * 0.9));
      c.img = this.atlas(colour.map(v => v * (0.35 + 0.65 * clamp(tone * 2.2))));
    }
  },

  replay() { this.waves = []; },
  burst(x, y) { this.waves = [...this.waves.slice(-3), { x, y, at: this.now }]; },

  draw(ctx, now, age, dt, pointer) {
    this.now = now;
    paintBackdrop(ctx, '#0d0a14', '#020204');
    const tick = now * 14 | 0, len = this.glyphs.length, white = this.atlas([255, 255, 255]);
    this.waves = this.waves.filter(w => now - w.at < 2);
    for (const c of this.cells) {
      const since = age - c.at;
      if (since < -0.35) continue;
      let glyph = c.glyph, img = c.img, dx = 0, dy = 0;
      if (since < 0) { glyph = (c.n + tick * 7) % len; img = white; }              // falling head
      else if (since < 0.45) glyph = (c.n + tick * 3) % len;                       // still settling
      else if ((c.n + tick) % 211 === 0) glyph = (glyph + 5) % len;                // alive: random flickers
      for (const w of this.waves) {
        const ex = c.x - w.x, ey = c.y - w.y, d = Math.hypot(ex, ey), edge = d - (now - w.at) * 1500;
        if (Math.abs(edge) < 110) {
          const k = (1 - Math.abs(edge) / 110) * (1 - (now - w.at) / 2);
          dx += ex / (d || 1) * 44 * k; dy += ey / (d || 1) * 44 * k;
          if (k > 0.25) { glyph = (c.n + tick) % len; img = white; }
        }
      }
      if (pointer.active) {
        const ex = c.x - pointer.x, ey = c.y - pointer.y, d2 = ex * ex + ey * ey;
        if (d2 < 26000) {
          const d = Math.sqrt(d2) || 1, k = 1 - d / 162;
          dx += ex / d * 30 * k; dy += ey / d * 30 * k;
          if (k > 0.45) glyph = (c.n + tick) % len;
        }
      }
      if (glyph) ctx.drawImage(img, glyph * this.CW, 0, this.CW, this.CH, c.x + dx, c.y + dy, this.CW, this.CH);
    }
  },
};

LOOKS.splice(1, 0, Ascii);
