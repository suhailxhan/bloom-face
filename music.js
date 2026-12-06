// Bloom Face: soundtrack. A built-in loop made from code (no copyrighted audio), your own song, and mute.
// Developed by Suhail Khan
'use strict';

const Music = {
  ac: null, input: null, volume: null, analyser: null, out: null, data: null,
  file: null, timer: 0, step: 0, next: 0, muted: false, noise: null,

  // Browsers only allow sound after a click or key press, so this runs on the first one.
  start() {
    if (this.ac) { if (this.ac.state === 'suspended') this.ac.resume(); return; }
    const ac = this.ac = new (window.AudioContext || window.webkitAudioContext)();
    this.input = ac.createGain();
    this.analyser = ac.createAnalyser();
    this.analyser.fftSize = 256;
    this.analyser.smoothingTimeConstant = 0.75;
    this.data = new Uint8Array(this.analyser.frequencyBinCount);
    this.volume = ac.createGain();
    this.volume.gain.value = this.muted ? 0 : 1;
    this.out = ac.createMediaStreamDestination();
    this.input.connect(this.analyser);
    this.analyser.connect(this.volume);
    this.volume.connect(ac.destination);
    this.volume.connect(this.out);
    this.noise = ac.createBuffer(1, ac.sampleRate * 0.2, ac.sampleRate);
    const samples = this.noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    if (ac.state === 'suspended') ac.resume();
    if (!this.file) this.loop();
  },

  note(freq, at, length, type, level, cutoff = 2400) {
    const ac = this.ac, osc = ac.createOscillator(), filter = ac.createBiquadFilter(), gain = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    filter.type = 'lowpass';
    filter.frequency.value = cutoff;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.linearRampToValueAtTime(level, at + Math.min(0.06, length / 4));
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    osc.connect(filter).connect(gain).connect(this.input);
    osc.start(at);
    osc.stop(at + length + 0.05);
  },

  drum(at, kick) {
    const ac = this.ac, gain = ac.createGain();
    if (kick) {
      const osc = ac.createOscillator();
      osc.frequency.setValueAtTime(130, at);
      osc.frequency.exponentialRampToValueAtTime(42, at + 0.16);
      gain.gain.setValueAtTime(0.42, at);
      gain.gain.exponentialRampToValueAtTime(0.001, at + 0.26);
      osc.connect(gain).connect(this.input);
      osc.start(at); osc.stop(at + 0.3);
    } else {
      const src = ac.createBufferSource(), filter = ac.createBiquadFilter();
      src.buffer = this.noise;
      filter.type = 'highpass';
      filter.frequency.value = 7000;
      gain.gain.setValueAtTime(0.07, at);
      gain.gain.exponentialRampToValueAtTime(0.001, at + 0.07);
      src.connect(filter).connect(gain).connect(this.input);
      src.start(at); src.stop(at + 0.1);
    }
  },

  // a dreamy night-drive loop: A minor, F, C, G
  loop() {
    const chords = [[220, 261.63, 329.63], [174.61, 220, 261.63], [261.63, 329.63, 392], [196, 246.94, 293.66]];
    const eighth = 60 / 92 / 2;
    this.next = this.ac.currentTime + 0.1;
    const schedule = () => {
      while (this.next < this.ac.currentTime + 1.2) {
        const bar = (this.step / 8 | 0) % 4, beat = this.step % 8, chord = chords[bar], at = this.next;
        if (beat === 0) for (const f of chord) {
          this.note(f, at, eighth * 8.4, 'sawtooth', 0.035, 900);
          this.note(f * 1.004, at, eighth * 8.4, 'sawtooth', 0.03, 900);
        }
        if (beat % 2 === 0) this.note(chord[0] / 2, at, eighth * 1.6, 'triangle', 0.16, 500);
        this.note(chord[[0, 1, 2, 1, 2, 1, 0, 1][beat]] * 2, at, eighth * 1.5, 'square', 0.028, 1800 + 900 * Math.sin(this.step / 11));
        if (beat === 0 || beat === 4) this.drum(at, true);
        if (beat % 2 === 1) this.drum(at, false);
        this.step++;
        this.next += eighth;
      }
    };
    clearInterval(this.timer);
    schedule();
    this.timer = setInterval(schedule, 120);
  },

  // your own song replaces the built-in loop
  play(file) {
    this.start();
    clearInterval(this.timer);
    this.input.disconnect();                       // drop notes already scheduled
    this.input = this.ac.createGain();
    this.input.connect(this.analyser);
    if (!this.file) {
      this.file = new Audio();
      this.file.loop = true;
      this.fileSource = this.ac.createMediaElementSource(this.file);
    }
    this.fileSource.disconnect();
    this.fileSource.connect(this.input);
    if (this.file.src) URL.revokeObjectURL(this.file.src);
    this.file.src = URL.createObjectURL(file);
    this.file.play().catch(() => alert('This audio file could not be played. Try an MP3 or M4A.'));
  },

  toggle() {
    this.muted = !this.muted;
    if (this.volume) this.volume.gain.value = this.muted ? 0 : 1;
    return this.muted;
  },

  spectrum() {
    if (!this.analyser || this.muted) return null;
    this.analyser.getByteFrequencyData(this.data);
    return this.data;
  },
};
