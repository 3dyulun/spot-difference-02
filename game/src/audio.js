// Soft WebAudio sound for the atelier: no audio files, everything is
// synthesised. A warm ambient chord sits under the game, finds chime up a
// little pentatonic ladder as the combo grows, and a miss lands as a low
// wooden knock. The mute toggle silences the master gain.

const LADDER = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

export class AtelierAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.ambientNodes = [];
  }

  // Browsers only allow audio after a gesture, so the context is built
  // lazily on the first click or key press.
  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return true;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.5;
    this.master.connect(this.ctx.destination);
    this.startAmbient();
    return true;
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master) {
      this.master.gain.linearRampToValueAtTime(muted ? 0 : 0.5, this.ctx.currentTime + 0.15);
    }
  }

  // A slow-breathing F major add9 pad, quiet enough to think over.
  startAmbient() {
    const notes = [174.61, 261.63, 349.23, 392.0];
    for (const freq of notes) {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const gain = this.ctx.createGain();
      gain.gain.value = 0.016;
      const lfo = this.ctx.createOscillator();
      lfo.frequency.value = 0.07 + Math.random() * 0.05;
      const lfoGain = this.ctx.createGain();
      lfoGain.gain.value = 0.008;
      lfo.connect(lfoGain);
      lfoGain.connect(gain.gain);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start();
      lfo.start();
      this.ambientNodes.push(osc, lfo);
    }
  }

  tone(freq, { type = 'sine', dur = 0.35, vol = 0.18, delay = 0 } = {}) {
    if (!this.ensure()) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  // Each find climbs one rung of the ladder, so a long streak literally
  // sounds higher. Fever adds a bright octave shimmer on top.
  find(streak, fever) {
    const rung = LADDER[Math.min(streak, LADDER.length - 1)];
    this.tone(rung, { dur: 0.4, vol: 0.2 });
    this.tone(rung * 2, { dur: 0.25, vol: 0.06, delay: 0.02 });
    if (fever) this.tone(rung * 3, { type: 'triangle', dur: 0.5, vol: 0.08, delay: 0.05 });
  }

  miss() {
    this.tone(130.81, { type: 'triangle', dur: 0.22, vol: 0.22 });
    this.tone(98.0, { type: 'sine', dur: 0.3, vol: 0.18, delay: 0.03 });
  }

  hint() {
    this.tone(1567.98, { dur: 0.5, vol: 0.1 });
    this.tone(2093.0, { dur: 0.6, vol: 0.07, delay: 0.12 });
  }

  feverIgnite() {
    [659.25, 783.99, 987.77, 1318.51].forEach((f, i) => {
      this.tone(f, { type: 'triangle', dur: 0.45, vol: 0.14, delay: i * 0.07 });
    });
  }

  sceneComplete(stars) {
    const base = [523.25, 659.25, 783.99, 1046.5];
    base.slice(0, 2 + stars).forEach((f, i) => {
      this.tone(f, { dur: 0.7, vol: 0.16, delay: i * 0.11 });
    });
  }

  // A fragment setting into the mark: a soft bell and its shadow.
  fragment() {
    this.tone(1046.5, { type: 'triangle', dur: 0.9, vol: 0.16 });
    this.tone(1567.98, { dur: 0.8, vol: 0.09, delay: 0.09 });
    this.tone(523.25, { dur: 1.1, vol: 0.08, delay: 0.05 });
  }

  // The mark made whole: the full ladder, then a held shimmer.
  markComplete() {
    [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((f, i) => {
      this.tone(f, { type: 'triangle', dur: 1.0, vol: 0.15, delay: i * 0.13 });
    });
    this.tone(2093.0, { dur: 1.6, vol: 0.07, delay: 0.8 });
  }

  sceneFailed() {
    [392.0, 329.63, 261.63].forEach((f, i) => {
      this.tone(f, { type: 'triangle', dur: 0.5, vol: 0.14, delay: i * 0.16 });
    });
  }

  tick() {
    this.tone(1174.66, { dur: 0.08, vol: 0.07 });
  }
}
