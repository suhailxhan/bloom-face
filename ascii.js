// Bloom Face: the Living ASCII look.
// Developed by Suhail Khan
'use strict';

const Ascii = {
  name: 'Living ASCII',
  CW: 16, CH: 24,
  aw: 8, ah: 12, atlasQ: 0, a: null, cache: layer(), stale: true, cachedAt: 0,
  glyphs: " .`',:;~-_+=ilI!<>ijtfrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$",
  atlases: new Map(), cells: [], waves: [], now: 0,

  // one row of glyphs per colour, drawn once at the exact screen size so the text stays crisp
  atlas(colour) {
    if (this.atlasQ !== Q) {
      this.atlasQ = Q;
      this.atlases.clear();
      this.aw = Math.max(6, Math.round(this.CW * Q));
      this.ah = Math.max(10, Math.round(this.CH * Q));
    }
    const q = colour.map(v => Math.min(255, Math.round(v / 24) * 24)), key = q.join(',');
    let s = this.atlases.get(key);
    if (!s) {
      s = makeCanvas(this.aw * this.glyphs.length, this.ah);
      const g = s.getContext('2d');
      g.font = `bold ${this.ah}px "Cascadia Mono", Consolas, "DejaVu Sans Mono", monospace`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = `rgb(${key})`;
      for (let i = 0; i < this.glyphs.length; i++) g.fillText(this.glyphs[i], i * this.aw + this.aw / 2, this.ah / 2 + 1);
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
    this.a = a;
    this.stale = true;
    const last = this.glyphs.length - 1;
    this.atlas([255, 255, 255]);                                 // make sure the atlas matches the screen
    this.builtQ = Q;
    for (const c of this.cells) {
      const tone = a.tone[c.i] * (0.12 + 0.88 * a.alpha[c.i]) * c.fade;
      const crisp = clamp((tone - 0.5) * 1.25 + 0.5);            // more contrast, so eyes and mouth read
      c.glyph = Math.round(Math.pow(crisp, 0.85) * last);
      const colour = shade(a, c.i, clamp(0.2 + crisp * 0.9));
      c.img = this.atlas(colour.map(v => v * (0.45 + 0.8 * clamp(crisp * 1.7))));
    }
  },

  replay() { this.waves = []; },
  burst(x, y) { this.waves = [...this.waves.slice(-3), { x, y, at: this.now }]; },

  scene(ctx, now, age, pointer) {
    paintBackdrop(ctx, '#0d0a14', '#020204');
    ghost(ctx, this.a, 0.46 * clamp((age - 0.8) / 1.6));
    const tick = now * 14 | 0, len = this.glyphs.length, white = this.atlas([255, 255, 255]);
    const aw = this.aw, ah = this.ah;
    for (const c of this.cells) {
      const since = age - c.at;
      if (since < -0.35) continue;
      let glyph = c.glyph, img = c.img, dx = 0, dy = 0;
      if (since < 0) { glyph = (c.n + tick * 7) % len; img = white; }              // falling head
      else if (since < 0.45) glyph = (c.n + tick * 3) % len;                       // still settling
      else if ((c.n + tick) % 173 === 0) glyph = (glyph + 5) % len;                // alive: random flickers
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
      if (glyph) ctx.drawImage(img, glyph * aw, 0, aw, ah, c.x + dx, c.y + dy, this.CW, this.CH);
    }
  },

  draw(ctx, now, age, dt, pointer) {
    this.now = now;
    if (this.builtQ !== Q) this.update(this.a);
    this.waves = this.waves.filter(w => now - w.at < 2);
    const calm = age > 4 && !this.waves.length && !pointer.active;
    if (!calm) this.scene(ctx, now, age, pointer);
    else {
      // at rest the screen only needs redrawing a few times a second
      if (this.cache.fit() || this.stale || now - this.cachedAt > 0.14) {
        this.scene(this.cache.g, now, age, pointer);
        this.cachedAt = now;
        this.stale = false;
      }
      ctx.drawImage(this.cache, 0, 0, W, H);
    }
    if (PALETTES[paletteIndex].dark) {                            // terminal screen: scan lines and a rolling band
      ctx.fillStyle = 'rgba(0,0,0,.2)';
      for (let y = 0; y < H; y += 8) ctx.fillRect(0, y, W, 3);
      ctx.fillStyle = PALETTES[paletteIndex].name === 'Terminal' ? 'rgba(60,255,120,.05)' : 'rgba(255,255,255,.04)';
      ctx.fillRect(0, (now * 340) % (H + 300) - 300, W, 240);
    }
  },
};

LOOKS.splice(1, 0, Ascii);
