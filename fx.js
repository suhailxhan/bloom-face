// Bloom Face: motion layer. Gives every look 3D parallax that follows the cursor,
// a liquid push where you move, colour split on fast moves and a shatter transition.
// Developed by Suhail Khan
'use strict';

const FX = (() => {
  const view = $('stage');
  const gl = view.getContext('webgl', { preserveDrawingBuffer: true, antialias: false });
  const state = { tx: 0, ty: 0, mx: 0.5, my: 0.43, vx: 0, vy: 0, push: 0, cut: -9 };
  const depthCanvas = makeCanvas(AW / 4, AH / 4);
  const depthCtx = depthCanvas.getContext('2d');
  let program, textures, flat = null;

  if (!gl) flat = view.getContext('2d');
  else {
    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    };
    program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER,
      'attribute vec2 p; varying vec2 uv; void main(){ uv = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p,0.,1.); }'));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, `
      precision highp float;
      varying vec2 uv;
      uniform sampler2D scene, before, depth;
      uniform vec2 tilt, mouse, vel;
      uniform float push, time, cut;
      const vec2 aspect = vec2(1., 1.7778);

      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

      // which triangle a point belongs to: each grid square is cut along its diagonal
      vec2 shardOf(vec2 g) { vec2 c = floor(g), f = fract(g); return c + vec2(f.x > f.y ? .5 : 0., 0.); }

      void main() {
        // breathing and 3D parallax: near parts move more than far parts
        vec2 q = (uv - vec2(.5, .45)) / (1.045 + .006*sin(time*1.5)) + vec2(.5, .45);
        float d = texture2D(depth, q).r;
        d = texture2D(depth, q - tilt*(d - .35)*.05).r;
        q -= tilt * (d - .35) * .06;

        // liquid push under the cursor
        vec2 away = (uv - mouse) * aspect;
        float near = exp(-dot(away, away) / .018) * push;
        q -= (uv - mouse) * near * .11;
        q -= vel * near * 1.2;
        float ring = length(away);
        q += normalize(away + .0001) / aspect * sin(ring*80. - time*9.) * near * .004;

        vec2 split = vel * (.2 + near*.4) + vec2(.0004, 0.) * push * near;
        vec3 col = vec3(texture2D(scene, q + split).r, texture2D(scene, q).g, texture2D(scene, q - split).b);

        // shatter: the old picture breaks into triangular shards that fall away
        if (cut < 1.) {
          vec2 grid = vec2(6., 10.);
          vec2 here = shardOf(uv*grid);
          float found = 0.;
          for (int j = -4; j <= 1; j++) for (int i = -3; i <= 3; i++) {
            if (found > .5) break;
            vec2 c = here + vec2(float(i)*.5, float(j));
            float h = hash(c);
            float t = clamp(cut*1.7 - h*.5, 0., 1.);
            vec2 src = uv - vec2((h - .5)*.3, t*(.3 + h*.35)) * t;
            vec2 g = src*grid;
            if (t < 1. && all(lessThan(abs(shardOf(g) - c), vec2(.1)))) {
              vec2 f = fract(g);
              float edge = min(min(min(f.x, 1.-f.x), min(f.y, 1.-f.y)), abs(f.x - f.y)*.7);
              float flash = max(0., 1. - cut*6.);
              vec3 old = texture2D(before, src).rgb * (1. - t*.55);
              old += smoothstep(.035, .0, edge) * (1. - t) * .85 + flash*.65;
              col = mix(old, col, smoothstep(.75, 1., t));
              found = 1.;
            }
          }
          col += vec3(1., .5, .75) * exp(-abs(uv.y - (1.15 - cut*1.3))*90.) * (1. - cut);
        }
        float vignette = smoothstep(1.05, .35, length((uv - .5)*vec2(1.25, 1.05)));
        gl_FragColor = vec4(col * (.72 + .28*vignette), 1.);
      }`));
    gl.linkProgram(program);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    textures = ['scene', 'before', 'depth'].map((name, unit) => {
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, t);
      for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
      gl.uniform1i(gl.getUniformLocation(program, name), unit);
      return t;
    });
  }

  function upload(unit, source) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, textures[unit]);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  }

  return {
    // a simple depth map: the subject stands out, the middle of the face most of all
    setDepth(a) {
      if (!gl) return;
      const w = depthCanvas.width, h = depthCanvas.height, img = depthCtx.createImageData(w, h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * 4 * AW + x * 4;
        const dx = (x / w - 0.5) / 0.34, dy = (y / h - 0.44) / 0.24;
        const bulge = Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy));
        const v = 255 * clamp(a.alpha[i] * (0.38 + 0.52 * bulge) + a.soft[i] * 0.1);
        img.data.set([v, v, v, 255], (y * w + x) * 4);
      }
      depthCtx.putImageData(img, 0, 0);
      upload(2, depthCanvas);
    },

    shatter(scene, now) {
      if (!gl) return;
      upload(1, scene);
      state.cut = now;
    },

    render(scene, now, dt, pointer) {
      if (!gl) { flat.drawImage(scene, 0, 0); return; }
      // follow the cursor smoothly; sway gently when there is none
      const goalX = pointer.active ? clamp(pointer.x / W * 2 - 1, -1, 1) : Math.sin(now * 0.7) * 0.45;
      const goalY = pointer.active ? clamp(pointer.y / H * 2 - 1, -1, 1) : Math.cos(now * 0.53) * 0.25;
      const ease = 1 - Math.pow(0.004, dt);
      state.tx += (goalX - state.tx) * ease;
      state.ty += (goalY - state.ty) * ease;
      const mx = pointer.active ? pointer.x / W : state.mx, my = pointer.active ? pointer.y / H : state.my;
      const k = Math.pow(0.002, dt);
      state.vx = state.vx * k + clamp(mx - state.mx, -0.05, 0.05) * (pointer.active ? 0.22 : 0);
      state.vy = state.vy * k + clamp(my - state.my, -0.05, 0.05) * (pointer.active ? 0.22 : 0);
      state.mx = mx; state.my = my;
      state.push += ((pointer.active ? 1 : 0) - state.push) * ease;

      upload(0, scene);
      gl.viewport(0, 0, view.width, view.height);
      const set = name => gl.getUniformLocation(program, name);
      gl.uniform2f(set('tilt'), state.tx, state.ty);
      gl.uniform2f(set('mouse'), state.mx, state.my);
      gl.uniform2f(set('vel'), clamp(state.vx, -0.02, 0.02), clamp(state.vy, -0.02, 0.02));
      gl.uniform1f(set('push'), state.push);
      gl.uniform1f(set('time'), now % 1000);
      gl.uniform1f(set('cut'), clamp((now - state.cut) / 1.1));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
})();
