// WebAudio synth sounds only: chimes, buzzes and a small win fanfare. No audio files.
let ctx = null;
let muted = false;
let unlocked = false;
export function unlockAudio() { unlocked = true; ensureAudio(); }
export function isMuted() { return muted; }
export function toggleMute() { muted = !muted; return muted; }
function ensureAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, at, dur, type, gain) {
  if (muted || !unlocked || !ensureAudio()) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  const t = ctx.currentTime + at;
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp); amp.connect(ctx.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}
export function playFind(streak) {
  const base = 660 + Math.min(streak, 6) * 60;
  tone(base, 0, 0.16, 'sine', 0.16);
  tone(base * 1.335, 0.07, 0.18, 'sine', 0.15);
  tone(base * 2, 0.14, 0.24, 'triangle', 0.12);
}
export function playWrong() {
  tone(180, 0, 0.22, 'sawtooth', 0.07);
  tone(138, 0.05, 0.26, 'sawtooth', 0.06);
}
export function playHint() {
  tone(1180, 0, 0.14, 'sine', 0.10);
  tone(1560, 0.09, 0.2, 'sine', 0.09);
}
export function playClick() { tone(520, 0, 0.07, 'triangle', 0.08); }
export function playTick() { tone(980, 0, 0.06, 'square', 0.035); }
export function playWin() {
  [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.11, 0.34, 'triangle', 0.14));
}
export function playFever() {
  [880, 1108, 1318, 1760].forEach((f, i) => tone(f, i * 0.06, 0.22, 'triangle', 0.12));
}
// A soft atelier ambience: slow warm chords under the hunt, started on the
// first user gesture and silenced with the mute button.
let ambienceTimer = null;
export function startAmbience() {
  if (ambienceTimer || !ensureAudio()) return;
  const chords = [[261, 329, 392], [220, 261, 329], [174, 220, 261], [196, 246, 293]];
  let step = 0;
  const play = () => {
    if (!muted) chords[step % chords.length].forEach((f) => tone(f, 0, 3.8, 'sine', 0.022));
    step += 1;
  };
  play();
  ambienceTimer = setInterval(play, 4000);
}
export function playLose() {
  [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.3, 'triangle', 0.11));
}
