import { WORLDS } from './config.js';

export class AudioEngine {
  constructor(getSave, getGameState) {
    this.getSave = getSave;
    this.getGameState = getGameState;
    this.ctx = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.seqTimer = null;
    this.stepIdx = 0;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.musicGain = this.ctx.createGain();
    this.sfxGain = this.ctx.createGain();
    this.musicGain.connect(this.ctx.destination);
    this.sfxGain.connect(this.ctx.destination);
    this.applyVolumes();
  }

  applyVolumes() {
    if (!this.ctx) return;
    const s = this.getSave().settings;
    const m = s.muted ? 0 : s.musicVol;
    const fx = s.muted ? 0 : s.sfxVol;
    this.musicGain.gain.setTargetAtTime(m * 0.35, this.ctx.currentTime, 0.03);
    this.sfxGain.gain.setTargetAtTime(fx * 0.55, this.ctx.currentTime, 0.03);
  }

  tone(freq, dur, type = 'sine', vol = 0.3, dest = 'sfx', slideTo = null) {
    if (!this.ctx || this.getSave().settings.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g);
    g.connect(dest === 'music' ? this.musicGain : this.sfxGain);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  playClick() { this.init(); this.tone(680, 0.06, 'triangle', 0.25); }
  playLane() { this.tone(320, 0.07, 'sine', 0.18, 'sfx', 480); }
  playStep() { this.tone(95, 0.05, 'triangle', 0.12, 'sfx', 55); }
  playJump() { this.tone(240, 0.22, 'sine', 0.28, 'sfx', 640); }
  playSlide() { this.tone(340, 0.2, 'sawtooth', 0.14, 'sfx', 110); }
  playCoin(combo = 0) {
    const f = 880 + Math.min(combo, 12) * 35;
    this.tone(f, 0.09, 'sine', 0.25);
    setTimeout(() => this.tone(f * 1.5, 0.12, 'triangle', 0.2), 45);
  }
  playPowerup() {
    [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, 0.14, 'triangle', 0.26), i * 55));
  }
  playTrainHorn() {
    this.tone(185, 0.38, 'sawtooth', 0.16);
    this.tone(233, 0.38, 'sawtooth', 0.14);
  }
  playCrash() {
    this.tone(140, 0.35, 'sawtooth', 0.45, 'sfx', 38);
    this.tone(90, 0.4, 'square', 0.35, 'sfx', 28);
  }
  playShieldBreak() { this.tone(720, 0.22, 'square', 0.3, 'sfx', 180); }
  playLevelComplete() {
    [523, 659, 784, 1046, 1318].forEach((f, i) => setTimeout(() => this.tone(f, 0.22, 'triangle', 0.32), i * 95));
  }

  startMusic(worldId) {
    this.init();
    this.stopMusic();
    const w = WORLDS[worldId - 1] || WORLDS[0];
    const stepMs = (60 / w.music.bpm / 2) * 1000;
    const pattern = [0, 2, 1, 3, 0, 4, 2, 1];
    this.seqTimer = setInterval(() => {
      if (!this.ctx || this.getSave().settings.muted || this.getGameState() !== 'PLAYING') return;
      const s = w.music.scale;
      const noteIdx = pattern[this.stepIdx % pattern.length];
      const midi = w.music.root + s[noteIdx % s.length];
      const freq = 440 * Math.pow(2, (midi - 69) / 12);
      this.tone(freq, 0.16, w.music.wave, 0.22, 'music');
      if (this.stepIdx % 2 === 0) {
        const bassFreq = 440 * Math.pow(2, (w.music.root - 24 - 69) / 12);
        this.tone(bassFreq, 0.18, 'triangle', 0.28, 'music');
      }
      this.stepIdx++;
    }, stepMs);
  }

  stopMusic() {
    if (this.seqTimer) { clearInterval(this.seqTimer); this.seqTimer = null; }
  }
}
