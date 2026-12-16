// Mouse, touch and keyboard input: panel clicks mark differences, the strip
// picks scenes, pills pick Classic, Blitz or Zen, scroll zooms the lens.
import { VIEW_W, VIEW_H, PANEL, MODES, stripCard, BUTTONS, panelX } from './config.js';
import { SCENES } from './scenes.js';
import { state, markAt, useHint, startScene, restartScene, nextScene, togglePause, setMode } from './world.js';
import { pointer, lens } from './render.js';
import { toggleMute, playClick, unlockAudio, startAmbience } from './audio.js';

function toView(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}
function inside(p, r) { return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h; }
export function handleTap(p) {
  if (inside(p, BUTTONS.hint)) { useHint(); return 'hint'; }
  if (inside(p, BUTTONS.pause)) { togglePause(); playClick(); return 'pause'; }
  if (inside(p, BUTTONS.mute)) { toggleMute(); playClick(); return 'mute'; }
  if (state.phase === 'won' && inside(p, BUTTONS.next)) { nextScene(); playClick(); return 'next'; }
  if (state.phase === 'lost' && inside(p, BUTTONS.retry)) { restartScene(); playClick(); return 'retry'; }
  if (state.phase === 'paused' && inside(p, BUTTONS.resume)) { togglePause(); playClick(); return 'resume'; }
  for (const m of MODES) {
    if (inside(p, m)) { setMode(m.id); playClick(); return 'mode'; }
  }
  for (let i = 0; i < SCENES.length; i++) {
    if (inside(p, stripCard(i))) { startScene(i); playClick(); return 'scene'; }
  }
  for (const side of [0, 1]) {
    const lx = p.x - panelX(side), ly = p.y - PANEL.y;
    if (lx >= 0 && lx <= PANEL.w && ly >= 0 && ly <= PANEL.h) {
      return markAt(lx, ly, side).result;
    }
  }
  return 'none';
}
export function handleKey(key) {
  const k = key.toLowerCase();
  if (k === 'h') { useHint(); return 'hint'; }
  if (k === 'p' || k === ' ') { togglePause(); return 'pause'; }
  if (k === 'r') { restartScene(); return 'restart'; }
  if (k === 'm') { toggleMute(); return 'mute'; }
  if (k === 'b') {
    const order = ['classic', 'blitz', 'zen'];
    setMode(order[(order.indexOf(state.mode) + 1) % order.length]);
    return 'mode';
  }
  if (k === 'enter' && state.phase === 'won') { nextScene(); return 'next'; }
  if (k === 'enter' && state.phase === 'lost') { restartScene(); return 'retry'; }
  const n = Number.parseInt(k, 10);
  if (n >= 1 && n <= SCENES.length) { startScene(n - 1); return 'scene'; }
  return 'none';
}
export function attachInput(canvas) {
  canvas.addEventListener('pointermove', (event) => {
    const p = toView(canvas, event);
    pointer.x = p.x; pointer.y = p.y; pointer.inside = true;
  });
  canvas.addEventListener('pointerleave', () => { pointer.inside = false; });
  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    unlockAudio();
    startAmbience();
    handleTap(toView(canvas, event));
  });
  canvas.addEventListener('wheel', (event) => {
    event.preventDefault();
    lens.zoom = Math.min(3.4, Math.max(1.3, lens.zoom - Math.sign(event.deltaY) * 0.25));
  }, { passive: false });
  window.addEventListener('keydown', (event) => {
    unlockAudio();
    if (event.repeat) return;
    if ([' ', 'ArrowUp', 'ArrowDown'].includes(event.key)) event.preventDefault();
    handleKey(event.key);
  });
}
