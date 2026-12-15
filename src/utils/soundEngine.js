/**
 * Procedural Web Audio API sound engine.
 * Synthesizes a single signature tactile click SFX and warm ambient background music
 * with hall reverb — zero external audio files required.
 */

const TARGET_SELECTOR = [
  'a',
  'button',
  '[role="button"]',
  '.scrapbook-box',
  '.service-card',
  '.metric-card',
  '.exp-card',
  '.pipeline-node',
  '.card-hover',
].join(', ');

const BEAT = 0.78; // ~77 BPM, 4 beats per bar
const midiToFreq = (m) => 440 * Math.pow(2, (m - 69) / 12);

const AMBIENT_BARS = [
  [45, [57, 60, 64, 67], [[76, 1.5], [72, 1.5], [79, 1]]],
  [41, [57, 60, 64, 69], [[77, 2], [76, 1], [72, 1]]],
  [48, [55, 60, 64, 67], [[74, 1.5], [76, 1.5], [72, 1]]],
  [43, [55, 59, 62, 67], [[71, 2], [74, 2]]],
  [45, [57, 60, 64, 71], [[81, 1.5], [79, 1], [76, 1.5]]],
  [50, [57, 62, 65, 69], [[77, 1.5], [74, 1.5], [72, 1]]],
  [40, [56, 59, 64, 67], [[76, 2], [74, 1], [71, 1]]],
  [45, [57, 60, 64, 67], [[69, 3], [0, 1]]],
];

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.out = null;
    this.sfxBus = null;
    this.musicBus = null;
    this.verb = null;
    this.noiseBuf = null;

    this.started = false;
    this.musicOn = true;
    this.sfxOn = true;

    this.bar = 0;
    this.nextBar = 0;
    this.schedulerTimer = null;

    this.clicks = 0;
    this.targets = 0;
    this.listeners = new Set();
    this.listenersAttached = false;
    this.cleanupFns = [];
  }

  /** Lazily initialize Web Audio graph; returns false if unsupported (e.g. jsdom). */
  init() {
    if (this.ctx) return true;
    if (typeof window === 'undefined') return false;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    const ctx = new AudioCtx();
    this.ctx = ctx;

    const out = ctx.createDynamicsCompressor();
    out.threshold.value = -16;
    out.ratio.value = 4;
    out.connect(ctx.destination);
    this.out = out;

    // Generated hall reverb impulse response shared by SFX and music
    const verb = ctx.createConvolver();
    const len = Math.floor(ctx.sampleRate * 2.2);
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const data = ir.getChannelData(c);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
      }
    }
    verb.buffer = ir;
    const verbGain = ctx.createGain();
    verbGain.gain.value = 0.38;
    verb.connect(verbGain);
    verbGain.connect(out);
    this.verb = verb;

    // SFX bus
    const sfxBus = ctx.createGain();
    sfxBus.gain.value = 0.78;
    sfxBus.connect(out);
    this.sfxBus = sfxBus;

    // Music bus with warm low-pass filter
    const musicBus = ctx.createGain();
    musicBus.gain.value = 0;
    const warmFilter = ctx.createBiquadFilter();
    warmFilter.type = 'lowpass';
    warmFilter.frequency.value = 2100;
    musicBus.connect(warmFilter);
    warmFilter.connect(out);

    const reverbSend = ctx.createGain();
    reverbSend.gain.value = 0.52;
    warmFilter.connect(reverbSend);
    reverbSend.connect(verb);
    this.musicBus = musicBus;

    return true;
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  ensureNoiseBuffer() {
    if (this.noiseBuf || !this.ctx) return;
    const len = Math.floor(this.ctx.sampleRate * 0.25);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuf = buf;
  }

  /** Play the single signature tactile mechanical click + soft hall tail. */
  playTap() {
    if (!this.sfxOn || !this.init()) return;
    this.resume();
    this.ensureNoiseBuffer();

    const ctx = this.ctx;
    const t = ctx.currentTime;

    // Crisp filtered transient
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1850;
    bp.Q.value = 1.4;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.45, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
    noise.connect(bp);
    bp.connect(ng);
    ng.connect(this.sfxBus);

    const ns = ctx.createGain();
    ns.gain.value = 0.28;
    ng.connect(ns);
    ns.connect(this.verb);
    noise.start(t);
    noise.stop(t + 0.07);

    // Tactile body thump
    const thump = ctx.createOscillator();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(185, t);
    thump.frequency.exponentialRampToValueAtTime(52, t + 0.08);
    const tg = ctx.createGain();
    tg.gain.setValueAtTime(0.42, t);
    tg.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    thump.connect(tg);
    tg.connect(this.sfxBus);
    thump.start(t);
    thump.stop(t + 0.1);
  }

  tone(freq, t, dur, vol, type, vibrato = false) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = freq;

    if (vibrato) {
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 4.5;
      lfoGain.gain.value = freq * 0.004;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.start(t);
      lfo.stop(t + dur + 0.35);
    }

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.05);
    g.gain.setValueAtTime(vol, t + Math.max(0.06, dur - 0.1));
    g.gain.exponentialRampToValueAtTime(0.0005, t + dur + 0.3);
    osc.connect(g);
    g.connect(this.musicBus);
    osc.start(t);
    osc.stop(t + dur + 0.35);
  }

  bell(freq, t, vol) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq * 2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0005, t + 1.3);
    osc.connect(g);
    g.connect(this.musicBus);
    osc.start(t);
    osc.stop(t + 1.35);
  }

  scheduleBar(t) {
    const [root, chord, melody] = AMBIENT_BARS[this.bar % AMBIENT_BARS.length];

    this.tone(midiToFreq(root), t, BEAT * 1.8, 0.16, 'triangle');
    this.tone(midiToFreq(root - 12), t, BEAT * 1.8, 0.09, 'sine');
    for (const beat of [0, 2]) {
      chord.forEach((m) => {
        this.tone(midiToFreq(m), t + beat * BEAT, BEAT * 1.4, 0.032, 'sine');
      });
    }

    let offset = 0;
    for (const [m, beats] of melody) {
      if (m) {
        const noteDur = beats * BEAT * 0.92;
        this.tone(midiToFreq(m), t + offset * BEAT, noteDur, 0.065, 'sine', true);
        this.tone(midiToFreq(m) * 1.002, t + offset * BEAT, noteDur, 0.022, 'triangle', true);
        this.bell(midiToFreq(m), t + offset * BEAT, 0.018);
      }
      offset += beats;
    }

    this.bar += 1;
  }

  tick() {
    if (!this.ctx) return;
    while (this.nextBar < this.ctx.currentTime + 1.2) {
      this.scheduleBar(this.nextBar);
      this.nextBar += BEAT * 4;
    }
  }

  startMusic() {
    if (this.started || !this.init()) return;
    this.started = true;
    this.nextBar = this.ctx.currentTime + 0.25;
    this.tick();
    this.schedulerTimer = setInterval(() => this.tick(), 250);

    if (this.musicOn) {
      this.musicBus.gain.cancelScheduledValues(this.ctx.currentTime);
      this.musicBus.gain.setValueAtTime(this.musicBus.gain.value, this.ctx.currentTime);
      this.musicBus.gain.linearRampToValueAtTime(0.45, this.ctx.currentTime + 2.5);
    }
  }

  toggleMusic() {
    this.musicOn = !this.musicOn;
    if (this.init()) {
      this.resume();
      if (this.musicOn && !this.started) {
        this.startMusic();
      } else if (this.musicBus) {
        const now = this.ctx.currentTime;
        this.musicBus.gain.cancelScheduledValues(now);
        this.musicBus.gain.setValueAtTime(this.musicBus.gain.value, now);
        this.musicBus.gain.linearRampToValueAtTime(this.musicOn ? 0.45 : 0, now + 0.6);
      }
    }
    this.notify();
    return this.musicOn;
  }

  toggleSfx() {
    this.sfxOn = !this.sfxOn;
    if (this.sfxOn) {
      this.playTap();
    }
    this.notify();
    return this.sfxOn;
  }

  getState() {
    return {
      musicOn: this.musicOn,
      sfxOn: this.sfxOn,
      clicks: this.clicks,
      targets: this.targets,
    };
  }

  subscribe(listener) {
    this.listeners.add(listener);
    listener(this.getState());
    return () => this.listeners.delete(listener);
  }

  notify() {
    const state = this.getState();
    this.listeners.forEach((fn) => fn(state));
  }

  attachGlobalListeners() {
    if (this.listenersAttached || typeof window === 'undefined') return () => {};
    this.listenersAttached = true;

    const onPointerDown = (e) => {
      const targetEl = e.target && typeof e.target.closest === 'function'
        ? e.target.closest(TARGET_SELECTOR)
        : null;
      const isSoundDock = e.target && typeof e.target.closest === 'function'
        ? Boolean(e.target.closest('[data-sound-dock="true"]'))
        : false;

      if (!isSoundDock) {
        this.clicks += 1;
        if (targetEl) this.targets += 1;
        this.notify();
        this.playTap();
      }

      if (this.musicOn) {
        this.startMusic();
      }
    };

    const wake = () => {
      this.resume();
      if (this.musicOn && !this.started) {
        this.startMusic();
      }
    };

    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    const wakeEvents = ['keydown', 'touchstart', 'click'];
    wakeEvents.forEach((ev) => window.addEventListener(ev, wake, { passive: true }));

    const detach = () => {
      window.removeEventListener('pointerdown', onPointerDown);
      wakeEvents.forEach((ev) => window.removeEventListener(ev, wake));
      this.listenersAttached = false;
    };
    this.cleanupFns.push(detach);
    return detach;
  }

  destroy() {
    if (this.schedulerTimer) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    this.cleanupFns.forEach((fn) => fn());
    this.cleanupFns = [];
    this.started = false;
  }
}

export const soundEngine = new SoundEngine();
export { SoundEngine, TARGET_SELECTOR };
