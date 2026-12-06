// Bloom Face: controls, upload, Live Mirror (camera + hand gestures), recording.
// Developed by Suhail Khan
'use strict';

const HANDS_LIB = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
const HANDS_MODEL = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

const stage = $('stage'), scene = makeCanvas(W, H), ctx = scene.getContext('2d');
const pointer = { x: -999, y: -999, active: false };
let source = demoPortrait(), analysis = analyse(source);
let look = 0, ready = new Set(), bornAt = 0, now = 0;
let camera = null;                               // Live Mirror state
let clip = null;                                 // uploaded video: analysed frames, looped
let autoShow = 0;                                // time of the next automatic look change

// looks draw in 1440 x 2560 units; scale every absolute transform to the real pixel size
function scaled(context) {
  context.rawTransform = context.setTransform;
  context.setTransform = (a, b, c, d, e, f) => context.rawTransform(a * Q, b * Q, c * Q, d * Q, e * Q, f * Q);
}
scaled(ctx);

function setResolution(q) {
  Q = q;
  const w = Math.round(W * Q), h = Math.round(H * Q);
  if (scene.width === w) return;
  scene.width = stage.width = w;
  scene.height = stage.height = h;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

// just enough pixels for the screen, never more than 1080 x 1920
function screenResolution() {
  const shown = stage.getBoundingClientRect().height * Math.min(devicePixelRatio || 1, 2);
  return Math.round(clamp(shown / H * 1.2, 0.5, 0.75) * 16) / 16;
}
addEventListener('resize', () => { if (!recorder) setResolution(screenResolution()); });

// ---------------------------------------------------------------- demo portrait (drawn, not a real person)
function demoPortrait() {
  const c = makeCanvas(W, H), g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  g.scale(W / 1080, H / 1920);
  const shape = (fill, d) => { g.fillStyle = fill; g.fill(new Path2D(d)); };
  const soft = (x, y, rx, ry, colour, alpha) => {
    g.save(); g.translate(x, y); g.scale(rx, ry);
    const r = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    r.addColorStop(0, `rgba(${colour},${alpha})`); r.addColorStop(1, `rgba(${colour},0)`);
    g.fillStyle = r; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore();
  };
  const line = (colour, width, d) => { g.strokeStyle = colour; g.lineWidth = width; g.lineCap = 'round'; g.stroke(new Path2D(d)); };
  shape('#4a2140', 'M540 250C230 250 190 560 200 820C210 1100 90 1280 150 1560L930 1560C990 1280 870 1100 880 820C890 560 850 250 540 250Z');
  shape('#7b3a8c', 'M140 1920C150 1560 330 1450 440 1420L640 1420C750 1450 930 1560 940 1920Z');
  shape('#c98a72', 'M450 1100L630 1100L645 1420Q540 1520 435 1420Z');
  soft(540, 1240, 150, 90, '60,20,30', .8);
  shape('#e8b196', 'M540 430C350 430 305 620 315 820C325 1040 440 1230 540 1230C640 1230 755 1040 765 820C775 620 730 430 540 430Z');
  soft(500, 640, 210, 190, '255,226,205', .85);
  soft(350, 880, 110, 260, '110,50,60', .65);
  soft(740, 880, 130, 280, '90,35,55', .8);
  soft(410, 930, 90, 60, '230,90,110', .55);
  soft(670, 930, 90, 60, '230,90,110', .45);
  shape('#5b2749', 'M300 800C280 480 430 360 570 370C760 380 820 560 790 830C750 640 690 560 640 500C560 640 420 690 300 800Z');
  g.globalAlpha = .55;
  for (let i = 0; i < 26; i++) {
    const s = i % 2 ? 1 : -1, k = i / 26;
    line('#8d4a74', 12, `M${540 + s * 40 * k} ${330 + 60 * k}C${540 + s * (260 + 90 * k)} 420 ${540 + s * (250 + 120 * k)} 900 ${540 + s * (230 + 170 * k)} 1500`);
  }
  g.globalAlpha = 1;
  for (const x of [430, 650]) {
    soft(x, 790, 95, 55, '120,50,60', .75);
    shape('#f6ece8', `M${x - 62} 800Q${x} 752 ${x + 62} 800Q${x} 836 ${x - 62} 800Z`);
    g.fillStyle = '#4a2a22'; g.beginPath(); g.arc(x, 797, 25, 0, TAU); g.fill();
    g.fillStyle = '#120808'; g.beginPath(); g.arc(x, 797, 12, 0, TAU); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 9, 788, 7, 0, TAU); g.fill();
    line('#2a0e16', 15, `M${x - 66} 801Q${x} 744 ${x + 68} 795`);
    line('#4a1d2c', 22, `M${x - 76} 728Q${x} 684 ${x + 78} 722`);
  }
  soft(572, 900, 34, 130, '130,60,60', .7);
  soft(530, 880, 20, 130, '255,232,215', .9);
  soft(540, 976, 66, 22, '120,45,50', .8);
  shape('#a82a52', 'M448 1062Q500 1020 540 1042Q580 1020 632 1062Q540 1076 448 1062Z');
  shape('#d4476e', 'M448 1062Q540 1080 632 1062Q590 1128 540 1128Q490 1128 448 1062Z');
  soft(540, 1100, 48, 15, '255,190,200', .9);
  soft(540, 1190, 90, 40, '255,222,200', .6);
  return c;
}

// ---------------------------------------------------------------- looks and colours
// Looks that must be laid out evenly when the picture moves
const movingLayout = l => !!camera || (!!clip && (l === Stardust || l === Thread));

function show(index, restart = true) {
  const next = (index + LOOKS.length) % LOOKS.length;
  if (next !== look && ready.size) FX.shatter(scene, now);
  look = next;
  const l = LOOKS[look];
  if (!ready.has(l)) { l.layout(analysis, movingLayout(l)); ready.add(l); }
  else if (camera || clip) l.update(analysis);
  if (restart) replay();
  document.querySelectorAll('#looks button').forEach((b, i) => b.classList.toggle('on', i === look));
}

function replay() {
  LOOKS[look].replay();
  bornAt = camera || clip ? now - 3 : now;        // moving pictures appear faster
}

function nextPalette() {
  paletteIndex = (paletteIndex + 1) % PALETTES.length;
  $('colourName').textContent = PALETTES[paletteIndex].name;
  if (ready.has(LOOKS[look])) {
    LOOKS[look].update(analysis);
    if (LOOKS[look] === Thread) replay();
  }
  ready = new Set([LOOKS[look]]);                // others rebuild with the new colour when opened
}

function useImage(image) {
  clip = null;
  source = image;
  analysis = analyse(source);
  FX.setDepth(analysis);
  ready = new Set();
  show(look);
}

function useClip(frames, fps) {
  clip = { frames, fps, index: 0, start: now };
  analysis = frames[0];
  FX.setDepth(analysis);
  ready = new Set();
  show(look);
}

function clipStep() {
  const index = Math.floor((now - clip.start) * clip.fps) % clip.frames.length;
  if (index === clip.index || index < 0) return;
  clip.index = index;
  analysis = clip.frames[index];
  if (ready.has(LOOKS[look])) LOOKS[look].update(analysis);
}

let lastDraw = 0;
function frame(time) {
  if (time - lastDraw < 22 && time > lastDraw) { requestAnimationFrame(frame); return; }   // about 40 frames a second is plenty
  lastDraw = time;
  const dt = Math.min(0.05, Math.max(0, time / 1000 - now));
  now = time / 1000;
  if (camera) cameraStep();
  else if (clip) clipStep();
  if (autoShow && now > autoShow) { show(look + 1); autoShow = now + 6; }
  Vinyl.spectrum = Music.spectrum();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  LOOKS[look].draw(ctx, now, now - bornAt, dt, pointer);
  if (camera && camera.hand) {                   // small marker where the hand is
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(pointer.x, pointer.y, camera.pinching ? 18 : 34, 0, TAU); ctx.stroke();
  }
  FX.render(scene, now, dt, pointer);
  requestAnimationFrame(frame);
}

// ---------------------------------------------------------------- pointer
function toStage(e) {
  const box = stage.getBoundingClientRect(), k = Math.min(box.width / W, box.height / H);
  return [(e.clientX - box.left - (box.width - W * k) / 2) / k, (e.clientY - box.top - (box.height - H * k) / 2) / k];
}
let downAt = null;
stage.addEventListener('pointermove', e => { [pointer.x, pointer.y] = toStage(e); pointer.active = true; });
stage.addEventListener('pointerdown', e => { downAt = { t: performance.now(), p: toStage(e) }; });
stage.addEventListener('pointerup', e => {
  const p = toStage(e);
  if (downAt && performance.now() - downAt.t < 260 && Math.hypot(p[0] - downAt.p[0], p[1] - downAt.p[1]) < 40) LOOKS[look].burst(...p);
  if (e.pointerType !== 'mouse') pointer.active = false;
});
stage.addEventListener('pointerleave', () => { pointer.active = false; });
stage.addEventListener('pointercancel', () => { pointer.active = false; });

// ---------------------------------------------------------------- upload and framing
const cropBox = $('crop'), cropView = $('cropView'), cg = cropView.getContext('2d');
let photo = null, view = { zoom: 1, x: 0, y: 0 }, drag = null;

const sizeOf = m => m.videoWidth ? [m.videoWidth, m.videoHeight] : [m.width, m.height];

function placePhoto(g, w, h, media = photo) {
  const [mw, mh] = sizeOf(media);
  const k = Math.max(w / mw, h / mh) * view.zoom;
  const dw = mw * k, dh = mh * k;
  view.x = clamp(view.x, -(dw - w) / 2 / w, (dw - w) / 2 / w);
  view.y = clamp(view.y, -(dh - h) / 2 / h, (dh - h) / 2 / h);
  g.imageSmoothingQuality = 'high';
  g.drawImage(media, (w - dw) / 2 + view.x * w, (h - dh) / 2 + view.y * h, dw, dh);
}

function drawCrop() {
  cg.fillStyle = '#000';
  cg.fillRect(0, 0, 360, 640);
  placePhoto(cg, 360, 640);
  cg.strokeStyle = 'rgba(255,255,255,.85)';
  cg.setLineDash([8, 7]); cg.lineWidth = 2;
  const side = 270, x = 180 - side / 2, y = 640 * 0.43 - side / 2;
  cg.strokeRect(x, y, side, side);
  cg.setLineDash([]); cg.lineWidth = 6; cg.strokeStyle = '#ff3d8b';
  for (const [cx, cy, dx, dy] of [[x, y, 1, 1], [x + side, y, -1, 1], [x, y + side, 1, -1], [x + side, y + side, -1, -1]]) {
    cg.beginPath(); cg.moveTo(cx + dx * 34, cy); cg.lineTo(cx, cy); cg.lineTo(cx, cy + dy * 34); cg.stroke();
  }
}

function openCrop(media) {
  stopCamera();
  $('intro').hidden = true;
  photo = media;
  view = { zoom: 1, x: 0, y: 0 };
  $('zoom').value = 1;
  cropBox.hidden = false;
  drawCrop();
}

const once = (el, event) => new Promise((resolve, reject) => {
  const done = e => { el.removeEventListener(event, done); el.removeEventListener('error', done); e.type === 'error' ? reject(e) : resolve(); };
  el.addEventListener(event, done);
  el.addEventListener('error', done);
});

async function loadFile(file) {
  if (!file) return;
  const video = file.type.startsWith('video/');
  if (!video && !file.type.startsWith('image/')) return;
  const url = URL.createObjectURL(file);
  try {
    if (video) {
      const v = document.createElement('video');
      v.muted = true; v.playsInline = true; v.preload = 'auto';
      const loaded = once(v, 'loadeddata');
      v.src = url;
      await loaded;
      openCrop(v);
    } else {
      const img = new Image();
      const loaded = once(img, 'load');
      img.src = url;
      await loaded;
      openCrop(img);
    }
  } catch (e) {
    alert('This file could not be opened. Try a JPG or PNG photo, or an MP4 or WebM video.');
  }
}

// up to 4 seconds of video, 12 frames a second
async function readClip(v) {
  const FPS = 12;
  let length = v.duration;
  if (!isFinite(length)) {                       // some recordings do not report a length
    v.currentTime = 1e6; await once(v, 'seeked');
    length = v.currentTime;
  }
  const count = Math.max(2, Math.floor(Math.min(length, 4) * FPS));
  const c = makeCanvas(AW, AH), g = c.getContext('2d'), frames = [];
  for (let i = 0; i < count; i++) {
    const seeked = once(v, 'seeked');
    v.currentTime = Math.min(i / FPS + 0.001, Math.max(0, length - 0.01));
    await seeked;
    g.fillStyle = '#000'; g.fillRect(0, 0, AW, AH);
    placePhoto(g, AW, AH, v);
    frames.push(analyse(c, false, frames[0] || null));
    $('go').textContent = `Reading ${Math.round((i + 1) / count * 100)}%`;
  }
  return [frames, FPS];
}

$('upload').onclick = $('introUpload').onclick = () => $('file').click();
$('file').onchange = e => { loadFile(e.target.files[0]); e.target.value = ''; };
addEventListener('dragover', e => e.preventDefault());
addEventListener('drop', e => { e.preventDefault(); loadFile(e.dataTransfer.files[0]); });
$('zoom').oninput = e => { view.zoom = +e.target.value; drawCrop(); };
cropView.onpointerdown = e => { drag = [e.clientX, e.clientY]; cropView.setPointerCapture(e.pointerId); };
cropView.onpointermove = e => {
  if (!drag) return;
  view.x += (e.clientX - drag[0]) / cropView.clientWidth;
  view.y += (e.clientY - drag[1]) / cropView.clientHeight;
  drag = [e.clientX, e.clientY];
  drawCrop();
};
cropView.onpointerup = cropView.onpointercancel = () => { drag = null; };
$('cancel').onclick = () => { cropBox.hidden = true; };
$('go').onclick = async () => {
  if ($('go').disabled) return;
  if (photo.videoWidth) {
    $('go').disabled = true;
    try {
      const [frames, fps] = await readClip(photo);
      cropBox.hidden = true;
      useClip(frames, fps);
    } catch (e) {
      alert('The video could not be read. Try a short MP4 or WebM.');
    }
    $('go').disabled = false;
    $('go').textContent = 'Bring it to life';
    return;
  }
  const c = makeCanvas(W, H), g = c.getContext('2d');
  g.fillStyle = '#000';
  g.fillRect(0, 0, W, H);
  placePhoto(g, W, H);
  cropBox.hidden = true;
  useImage(c);
};

// ---------------------------------------------------------------- Live Mirror
async function startCamera() {
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' } });
  } catch (e) {
    alert('The camera could not be opened. Allow camera access and close other apps that use it.');
    return;
  }
  const video = document.createElement('video');
  video.muted = true; video.playsInline = true; video.srcObject = stream;
  await video.play();
  clip = null;
  camera = { video, stream, canvas: makeCanvas(AW, AH), last: 0, detector: null, hand: false, pinching: false,
    trail: [], vSince: 0, cooldown: 0 };
  cameraStep(true);
  FX.setDepth(analysis);
  ready = new Set();
  show(look);
  $('live').classList.add('live');
  loadHands(camera);
}

function stopCamera() {
  if (!camera) return;
  camera.stream.getTracks().forEach(t => t.stop());
  camera = null;
  pointer.active = false;
  $('live').classList.remove('live');
  useImage(source);
}

async function loadHands(cam) {                   // gestures are optional: buttons and keys still work
  try {
    const lib = await import(HANDS_LIB + '/vision_bundle.mjs');
    const files = await lib.FilesetResolver.forVisionTasks(HANDS_LIB + '/wasm');
    cam.detector = await lib.HandLandmarker.createFromOptions(files, {
      baseOptions: { modelAssetPath: HANDS_MODEL }, runningMode: 'VIDEO', numHands: 1,
    });
  } catch (e) {
    console.warn('Hand gestures are unavailable:', e.message);
  }
}

function cameraStep(first = false) {
  const c = camera;
  if (!first && now - c.last < 0.1) return;       // about 10 updates a second
  c.last = now;
  const v = c.video, g = c.canvas.getContext('2d');
  if (!v.videoWidth) return;
  const k = Math.max(AW / v.videoWidth, AH / v.videoHeight), dw = v.videoWidth * k, dh = v.videoHeight * k;
  g.setTransform(-1, 0, 0, 1, AW, 0);             // mirrored
  g.drawImage(v, (AW - dw) / 2, (AH - dh) / 2, dw, dh);
  analysis = analyse(c.canvas, true);
  if (ready.has(LOOKS[look])) LOOKS[look].update(analysis);
  if (c.detector) readHand(c, v, k, dw, dh);
}

// swipe = next look, pinch = burst, V sign held = next colour, finger = pointer
function readHand(c, v, k, dw, dh) {
  const result = c.detector.detectForVideo(v, performance.now());
  const marks = result.landmarks && result.landmarks[0];
  c.hand = !!marks;
  pointer.active = false;
  if (!marks) { c.trail = []; c.vSince = 0; return; }
  const pts = marks.map(m => [W - ((AW - dw) / 2 + m.x * dw) * W / AW, ((AH - dh) / 2 + m.y * dh) * H / AH]);
  const d = (a, b) => Math.hypot(pts[a][0] - pts[b][0], pts[a][1] - pts[b][1]);
  const size = Math.max(d(0, 9), 1);
  const up = [8, 12, 16, 20].map(t => d(0, t) > 1.15 * d(0, t - 2));
  const pinch = d(4, 8) / size < (c.pinching ? 0.45 : 0.3) && d(0, 8) / size > 1.05;
  [pointer.x, pointer.y] = pts[8];
  pointer.active = true;
  if (pinch && !c.pinching) LOOKS[look].burst(...pts[8]);
  c.pinching = pinch;

  if (up[0] && up[1] && !up[2] && !up[3] && !pinch) {
    c.vSince = c.vSince || now;
    if (now - c.vSince > 0.6 && now > c.cooldown) { nextPalette(); c.cooldown = now + 1.5; c.vSince = 0; }
  } else c.vSince = 0;

  if (up.every(Boolean) && !pinch) {
    c.trail.push([now, pts[9][0]]);
    while (c.trail.length && now - c.trail[0][0] > 0.4) c.trail.shift();
    const move = pts[9][0] - c.trail[0][1];
    if (Math.abs(move) > W * 0.4 && now > c.cooldown) { show(look + (move > 0 ? 1 : -1)); c.cooldown = now + 1.2; c.trail = []; }
  } else c.trail = [];
}

$('live').onclick = () => camera ? stopCamera() : startCamera();

// ---------------------------------------------------------------- music
$('music').onclick = () => $('song').click();
$('song').onchange = e => {
  if (e.target.files[0]) Music.play(e.target.files[0]);
  e.target.value = '';
};
$('mute').onclick = () => {
  Music.start();
  const muted = Music.toggle();
  $('muteIcon').textContent = muted ? '🔇' : '🔊';
  $('muteText').textContent = muted ? 'Unmute' : 'Mute';
};
// the soundtrack starts with the first click or key press
const wake = () => Music.start();
addEventListener('pointerdown', wake, true);
addEventListener('keydown', wake, true);

// ---------------------------------------------------------------- recording and saving
function download(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

let recorder = null, timers = [];
function toggleRecord() {
  if (recorder) { recorder.stop(); return; }
  if (!window.MediaRecorder || !stage.captureStream) { alert('Recording is not supported in this browser. Try Chrome or Edge.'); return; }
  const type = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm']
    .find(t => MediaRecorder.isTypeSupported(t));
  setResolution(0.75);                           // record at 1080 x 1920
  const stream = stage.captureStream(30), chunks = [];
  if (Music.out && !Music.muted) Music.out.stream.getAudioTracks().forEach(t => stream.addTrack(t.clone()));
  recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 16e6 });
  recorder.ondataavailable = e => chunks.push(e.data);
  recorder.onstop = () => {
    timers.forEach(clearTimeout);
    download(new Blob(chunks, { type }), 'bloom-face.' + (type.includes('mp4') ? 'mp4' : 'webm'));
    recorder = null;
    setResolution(screenResolution());
    $('recordText').textContent = 'Record';
    $('record').classList.remove('live');
  };
  if (!camera) replay();
  recorder.start();
  $('recordText').textContent = 'Stop';
  $('record').classList.add('live');
  // photo mode runs itself: full reveal, then a burst. The camera records until you press Stop.
  if (!camera) timers = [setTimeout(() => LOOKS[look].burst(0, H * 0.35), 11000), setTimeout(() => recorder && recorder.stop(), 15000)];
}

$('colour').onclick = nextPalette;
$('auto').onclick = () => { autoShow = autoShow ? 0 : now + 4; $('auto').classList.toggle('live', !!autoShow); };
$('introDemo').onclick = () => { $('intro').hidden = true; replay(); };
$('introCamera').onclick = () => { $('intro').hidden = true; startCamera(); };
$('replay').onclick = replay;
$('record').onclick = toggleRecord;
// stills are saved at full QHD
$('save').onclick = () => {
  const back = Q;
  if (!recorder) setResolution(1);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  LOOKS[look].draw(ctx, now, now - bornAt, 0, pointer);
  FX.render(scene, now, 0, pointer);
  stage.toBlob(b => download(b, 'bloom-face.png'));
  if (!recorder) setResolution(back);
};

const ICONS = { 'Lily Bloom': '🌸', 'Living ASCII': '⌨', 'Fireworks': '🎆', 'Vinyl Soul': '💿', 'Thread Portrait': '🧵', 'Stardust': '✨', 'Neon Sign': '⚡', 'Liquid Chrome': '💧' };
LOOKS.forEach((l, i) => {
  const b = document.createElement('button');
  b.innerHTML = `<i>${ICONS[l.name]}</i><span>${l.name}</span><kbd>${i + 1}</kbd>`;
  b.onclick = () => show(i);
  $('looks').appendChild(b);
});

let hideTimer = 0, pinnedHidden = false;
function showBars() {
  if (pinnedHidden) return;
  document.body.classList.remove('quiet');
  clearTimeout(hideTimer);
  hideTimer = setTimeout(() => document.body.classList.add('quiet'), 4000);
}
addEventListener('pointermove', showBars);
addEventListener('pointerdown', showBars);
addEventListener('keydown', e => {
  const key = e.key.toLowerCase();
  if (!cropBox.hidden || e.ctrlKey || e.metaKey) return;
  if (!$('intro').hidden) { if (key === 'enter' || key === ' ') $('introDemo').click(); return; }
  if (key >= '1' && key <= '8') show(+key - 1);
  if (key === 'm') $('mute').click();
  if (key === 'l') $('live').click();
  if (key === 'a') $('auto').click();
  if (key === 'arrowright') show(look + 1);
  if (key === 'arrowleft') show(look - 1);
  if (key === 'u') $('file').click();
  if (key === 's') nextPalette();
  if (key === 'r') replay();
  if (key === 'c') toggleRecord();
  if (key === 'w') LOOKS[look].burst(0, H * 0.35);
  if (key === 'h') { pinnedHidden = !pinnedHidden; document.body.classList.toggle('quiet', pinnedHidden); }
});

$('colourName').textContent = PALETTES[paletteIndex].name;
requestAnimationFrame(t => { now = t / 1000; setResolution(screenResolution()); FX.setDepth(analysis); show(0); showBars(); requestAnimationFrame(frame); });
