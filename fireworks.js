// Bloom Face: the Fireworks look. Rockets climb, burst, and the sparks settle into your face.
// Developed by Suhail Khan
'use strict';

const Fireworks = {
  name: 'Fireworks',
  GROUPS: 4, ROWS: 4,
  sparks: [], shells: [], rockets: [], a: null, now: 0, nextShow: 0, trail: layer(),
  hues: [[255, 70, 130], [255, 190, 60], [90, 220, 255], [170, 110, 255], [120, 255, 150], [255, 90, 60]],

  layout(a, live) {
    seed = 33;
    this.a = a;
    this.sparks = [];
    const want = live ? 3800 : 6500;
    for (let tries = 0; this.sparks.length < want && tries < want * 30; tries++) {
      const x = rand() * W, y = rand() * H, i = indexAt(x, y);
      const weight = live ? 0.7 : (0.04 + Math.pow(a.tone[i], 1.4) + a.edge[i] * 1.6) * (0.05 + 0.95 * a.alpha[i]);
      if (rand() > weight * frameFade(x, y)) continue;
      // each patch of the picture belongs to one rocket
      const gx = Math.min(this.GROUPS - 1, x / W * this.GROUPS | 0), gy = Math.min(this.ROWS - 1, y / H * this.ROWS | 0);
      this.sparks.push({ x, y, i, group: gy * this.GROUPS + gx, phase: rand() * TAU, k: 0.7 + rand() * 0.6, wait: rand() * 0.3 });
    }
    this.shells = Array.from({ length: this.GROUPS * this.ROWS }, (_, g) => ({
      x: (g % this.GROUPS + 0.5) * W / this.GROUPS, y: ((g / this.GROUPS | 0) + 0.5) * H / this.ROWS,
      at: 0.3 + ((g * 7) % 16) * 0.2,
    }));
    this.update(a);
  },

  update(a) {
    this.a = a;
    for (const s of this.sparks) {
      const tone = a.tone[s.i] * (0.2 + 0.8 * a.alpha[s.i]);
      s.img = Stardust.sprite(shade(a, s.i, clamp(0.2 + tone * 0.72)));
      s.size = (8 + 12 * tone) * s.k;
    }
  },

  replay() {
    this.rockets = [];
    this.parts = [];
    this.nextShow = 0;
    if (this.trail.g) this.trail.g.clearRect(0, 0, W, H);
  },

  burst(x, y) { this.launch(clamp(x || W * (0.2 + Math.random() * 0.6), 80, W - 80), clamp(y || H * 0.25, 200, H * 0.8)); },

  launch(x, y) {
    if (this.rockets.length < 8) this.rockets.push({ x, y, from: H + 40, at: this.now, colour: this.hues[Math.random() * this.hues.length | 0] });
  },

  explode(x, y, colour) {
    const img = Stardust.sprite(colour), core = Stardust.sprite([255, 255, 255]), n = 90;
    for (let i = 0; i < n && this.parts.length < 700; i++) {
      const a = i / n * TAU + Math.random() * 0.1, speed = (i % 3 ? 620 : 360) * (0.85 + Math.random() * 0.3);
      this.parts.push({ x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, life: 0, max: 1.1 + Math.random() * 0.7, img: i % 9 ? img : core });
    }
  },

  draw(ctx, now, age, dt) {
    this.now = now;
    this.parts = this.parts || [];
    paintBackdrop(ctx, '#0b0a1e', '#010107');
    ghost(ctx, this.a, 0.4 * clamp((age - 2) / 3));

    // trails live on their own layer that slowly fades
    this.trail.fit();
    const g = this.trail.g;
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = `rgba(0,0,0,${clamp(dt * 7)})`;
    g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'lighter';

    if (age > 5 && age > this.nextShow) {                        // celebrations above and beside the face
      const side = Math.random() < 0.5 ? 0.14 : 0.86;
      this.launch(W * (Math.random() < 0.5 ? side : 0.2 + Math.random() * 0.6), H * (0.07 + Math.random() * 0.16));
      this.nextShow = age + 0.7 + Math.random() * 0.9;
    }
    this.rockets = this.rockets.filter(r => {
      const t = (now - r.at) / 0.75;
      if (t >= 1) { this.explode(r.x, r.y, r.colour); return false; }
      const y = r.from + (r.y - r.from) * (1 - (1 - t) ** 2);
      g.drawImage(Stardust.sprite(r.colour), r.x - 16 + Math.sin(t * 30) * 5, y - 16, 32, 32);
      return true;
    });
    this.parts = this.parts.filter(p => (p.life += dt) < p.max);
    for (const p of this.parts) {
      p.vx *= 1 - 1.9 * dt; p.vy = p.vy * (1 - 1.9 * dt) + 300 * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      const size = 26 * (1 - p.life / p.max) + 5;
      g.drawImage(p.img, p.x - size / 2, p.y - size / 2, size, size);
    }

    // the face: one rocket per patch, then its sparks fly out to their places
    for (const s of this.shells) {
      const t = (age - s.at) / 0.7;
      if (t <= 0 || t >= 1) continue;
      const y = H + (s.y - H) * (1 - (1 - t) ** 2);
      g.drawImage(Stardust.sprite([255, 214, 140]), s.x - 18, y - 18, 36, 36);
    }
    g.globalCompositeOperation = 'source-over';
    ctx.globalCompositeOperation = 'lighter';
    ctx.drawImage(this.trail, 0, 0, W, H);
    const white = Stardust.sprite([255, 255, 255]);
    for (const s of this.sparks) {
      const shell = this.shells[s.group];
      const t = (age - shell.at - 0.7 - s.wait) / 1.1;
      if (t <= -s.wait) continue;
      const k = clamp(t), e = 1 - (1 - k) ** 4;
      const x = shell.x + (s.x - shell.x) * e, y = shell.y + (s.y - shell.y) * e + Math.sin(k * Math.PI) * 60;
      const twinkle = 0.85 + 0.3 * Math.sin(now * 5 + s.phase);
      const size = s.size * (k < 1 ? 1.5 - 0.5 * k : twinkle);
      ctx.drawImage(k < 0.25 ? white : s.img, x - size / 2, y - size / 2, size, size);
    }
    ctx.globalCompositeOperation = 'source-over';
  },
};

LOOKS.splice(2, 0, Fireworks);
