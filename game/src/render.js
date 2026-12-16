// All drawing: warm atelier frame, HUD with the remaining counter, the twin
// panels with found rings, scene picker strip, magnifier lens and overlays.
import { VIEW_W, VIEW_H, PANEL, STRIP, MODES, stripCard, BUTTONS, PALETTE, panelX, formatClock, classicSecondsFor } from './config.js';
import { SCENES } from './scenes.js';
import { paintScene } from './art.js';
import { makePhotoPanel, photoReady } from './photo.js';
import { state, remainingCount, foundCount, hintActive } from './world.js';
import { drawEffects } from './particles.js';
import { isMuted } from './audio.js';

export const pointer = { x: -999, y: -999, inside: false };
export const lens = { zoom: 1.9 };
let panelCacheKey = '';
let panelCanvases = [null, null];
const miniCache = new Map();

function refreshPanelCache() {
  const key = state.sceneIndex + ':' + (photoReady(state.scene) ? 'photo' : 'art') +
    ':' + state.active.map((d) => d.id).sort().join(',');
  if (key === panelCacheKey) return;
  panelCacheKey = key;
  const activeIds = new Set(state.active.map((d) => d.id));
  panelCanvases = [makePhotoPanel(state.scene, new Set()), makePhotoPanel(state.scene, activeIds)];
}
function miniCanvas(scene) {
  const key = scene.id + ':' + (photoReady(scene) ? 'photo' : 'art');
  if (!miniCache.has(key)) miniCache.set(key, makePhotoPanel(scene, new Set()));
  return miniCache.get(key);
}
function rrect(c, x, y, w, h, r, fill) {
  c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill();
}
function text(c, str, x, y, font, col, align = 'left') {
  c.font = font; c.fillStyle = col; c.textAlign = align; c.textBaseline = 'middle';
  c.fillText(str, x, y);
}
function drawBackdrop(c) {
  const g = c.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#3a241c'); g.addColorStop(0.55, '#2c1a12'); g.addColorStop(1, '#241611');
  c.fillStyle = g; c.fillRect(0, 0, VIEW_W, VIEW_H);
  c.fillStyle = 'rgba(255,180,58,0.10)';
  for (let i = 0; i < 26; i++) {
    c.beginPath();
    c.arc((i * 173) % VIEW_W, (i * 97) % VIEW_H, 2.2, 0, 7);
    c.fill();
  }
}
function drawButton(c, btn, label, accent) {
  rrect(c, btn.x, btn.y, btn.w, btn.h, 12, accent ? PALETTE.gold : 'rgba(255,246,232,0.13)');
  c.strokeStyle = accent ? '#c47f1a' : 'rgba(255,246,232,0.35)';
  c.lineWidth = 2; c.beginPath(); c.roundRect(btn.x, btn.y, btn.w, btn.h, 12); c.stroke();
  text(c, label, btn.x + btn.w / 2, btn.y + btn.h / 2 + 1,
    '900 ' + (btn.w > 80 ? 19 : btn.w > 56 ? 14 : 15) + 'px system-ui, sans-serif',
    accent ? '#4a2c08' : PALETTE.cream, 'center');
}
function drawHud(c) {
  text(c, 'Twinlight Atelier', 18, 30, '900 25px Georgia, serif', PALETTE.cream);
  text(c, 'SPOT THE DIFFERENCE', 19, 56, '800 12px system-ui, sans-serif', PALETTE.gold);
  text(c, 'Scene ' + (state.sceneIndex + 1) + ' / ' + SCENES.length, 256, 27,
    '800 15px system-ui, sans-serif', PALETTE.gold);
  text(c, state.scene.name, 256, 52, '900 19px system-ui, sans-serif', PALETTE.cream);
  // The big counter the whole hunt hangs on: found, total, and how many remain.
  const left = remainingCount();
  rrect(c, 452, 8, 224, 60, 16, left === 0 ? PALETTE.bronze : PALETTE.coral);
  c.strokeStyle = 'rgba(255,246,232,0.65)'; c.lineWidth = 2.5;
  c.beginPath(); c.roundRect(452, 8, 224, 60, 16); c.stroke();
  text(c, 'FOUND ' + foundCount() + ' / ' + state.active.length, 564, 29,
    '900 27px system-ui, sans-serif', '#ffffff', 'center');
  text(c, left === 0 ? 'ALL FOUND' : left + ' TO GO', 564, 55,
    '900 16px system-ui, sans-serif', '#ffe9ec', 'center');
  // Score and streak
  text(c, 'SCORE', 694, 24, '800 12px system-ui, sans-serif', 'rgba(255,246,232,0.6)');
  text(c, String(state.score), 694, 50, '900 24px system-ui, sans-serif', PALETTE.cream);
  text(c, state.fever ? 'FEVER x' + state.streak
      : state.streak >= 2 ? 'COMBO x' + state.streak : 'streak ' + state.streak,
    772, 50, '900 17px system-ui, sans-serif',
    state.fever ? PALETTE.ember : state.streak >= 2 ? PALETTE.gold : 'rgba(255,246,232,0.55)');
  text(c, 'combo', 772, 24, '800 12px system-ui, sans-serif', 'rgba(255,246,232,0.6)');
  for (let i = 0; i < 3; i++) {
    const hx = 884 + i * 28, hy = 32;
    c.fillStyle = i < state.lives ? '#ff5d73' : 'rgba(255,246,232,0.22)';
    c.beginPath();
    c.moveTo(hx, hy + 11);
    c.bezierCurveTo(hx - 15, hy - 3, hx - 7, hy - 15, hx, hy - 6);
    c.bezierCurveTo(hx + 7, hy - 15, hx + 15, hy - 3, hx, hy + 11);
    c.fill();
  }
  text(c, 'hearts', 912, 58, '700 12px system-ui, sans-serif', 'rgba(255,246,232,0.6)', 'center');
  // Timer with a draining bar: time pressure readable at a glance.
  const clockLeft = state.mode === 'blitz' ? state.blitzLeft : state.timeLeft;
  const clockTotal = state.mode === 'blitz' ? 90 : state.timeLimit;
  const frac = state.mode === 'zen' ? 1 : Math.max(0, clockLeft / clockTotal);
  const urgent = state.mode !== 'zen' && state.phase === 'playing' &&
    clockLeft <= (state.mode === 'blitz' ? 30 : 10);
  const pulse = urgent ? 0.75 + Math.sin(state.clock * 7) * 0.25 : 1;
  rrect(c, 256, 68, 180, 7, 4, 'rgba(255,246,232,0.16)');
  if (frac > 0) rrect(c, 256, 68, 180 * frac, 7, 4, urgent ? '#ff3355' : PALETTE.bronze);
  c.globalAlpha = pulse;
  text(c, state.mode === 'zen' ? 'ZEN' : formatClock(clockLeft), 1028, 32,
    '900 28px system-ui, sans-serif', urgent ? '#ff8095' : PALETTE.cream, 'right');
  c.globalAlpha = 1;
  text(c, state.mode === 'blitz' ? 'blitz clock' : state.mode === 'zen' ? 'no clock'
      : 'of ' + formatClock(state.timeLimit) + ' hunt',
    1028, 58, '700 12px system-ui, sans-serif', 'rgba(255,246,232,0.6)', 'right');
  drawButton(c, BUTTONS.hint, 'HINT ' + state.hints, state.hints > 0);
  drawButton(c, BUTTONS.pause, state.phase === 'paused' ? '>' : 'II', false);
  drawButton(c, BUTTONS.mute, isMuted() ? 'MUTED' : 'SOUND', false);
}
function drawFoundRings(c) {
  for (const d of state.active) {
    if (!state.found.has(d.id)) continue;
    const age = state.clock - (state.foundAt.get(d.id) ?? state.clock);
    const pop = age < 0.32 ? 1 + Math.sin((age / 0.32) * Math.PI) * 0.45 : 1;
    const r = Math.max(26, d.r * 0.82) * pop;
    for (const side of [0, 1]) {
      const x = panelX(side) + d.x, y = PANEL.y + d.y;
      c.strokeStyle = 'rgba(46,29,22,0.75)'; c.lineWidth = 9;
      c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
      c.strokeStyle = '#ffd166'; c.lineWidth = 5.5;
      c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
      c.fillStyle = '#b5762a';
      c.beginPath(); c.arc(x + r * 0.72, y - r * 0.72, 12, 0, 7); c.fill();
      c.strokeStyle = '#ffffff'; c.lineWidth = 3.4; c.lineCap = 'round';
      c.beginPath();
      c.moveTo(x + r * 0.72 - 5.5, y - r * 0.72);
      c.lineTo(x + r * 0.72 - 1.5, y - r * 0.72 + 4.5);
      c.lineTo(x + r * 0.72 + 6, y - r * 0.72 - 5);
      c.stroke();
    }
  }
}
function drawHintPulse(c) {
  const target = hintActive();
  if (!target) return;
  const phase = (state.clock % 0.9) / 0.9;
  for (const side of [0, 1]) {
    const x = panelX(side) + target.x, y = PANEL.y + target.y;
    for (let i = 0; i < 2; i++) {
      const t = (phase + i * 0.5) % 1;
      c.globalAlpha = 0.95 * (1 - t);
      c.strokeStyle = '#ffb43a'; c.lineWidth = 6 - t * 2.5;
      c.beginPath(); c.arc(x, y, 20 + t * 52, 0, 7); c.stroke();
    }
    c.globalAlpha = 0.95;
    c.strokeStyle = '#ffb43a'; c.lineWidth = 4;
    c.setLineDash([8, 7]);
    c.beginPath(); c.arc(x, y, Math.max(28, target.r * 0.85), state.clock * 2, state.clock * 2 + 7); c.stroke();
    c.setLineDash([]);
    c.globalAlpha = 1;
  }
}
function drawPanels(c) {
  refreshPanelCache();
  for (const side of [0, 1]) {
    const x = panelX(side);
    c.save();
    c.shadowColor = 'rgba(0,0,0,0.5)'; c.shadowBlur = 22; c.shadowOffsetY = 8;
    rrect(c, x - 5, PANEL.y - 5, PANEL.w + 10, PANEL.h + 10, 18, '#f7ead2');
    c.restore();
    c.save();
    c.beginPath(); c.roundRect(x, PANEL.y, PANEL.w, PANEL.h, 13); c.clip();
    c.drawImage(panelCanvases[side], x, PANEL.y);
    c.restore();
    rrect(c, x + 12, PANEL.y + 12, side === 0 ? 104 : 118, 30, 15, 'rgba(36,22,17,0.72)');
    text(c, side === 0 ? 'ORIGINAL' : 'THE TWIN', x + 12 + (side === 0 ? 52 : 59), PANEL.y + 28,
      '900 15px system-ui, sans-serif', '#fff6e8', 'center');
  }
  // centre divider badge with the remaining count again, between the twins
  const left = remainingCount();
  c.fillStyle = PALETTE.gold;
  c.beginPath(); c.arc(640, PANEL.y + PANEL.h / 2, 31, 0, 7); c.fill();
  c.strokeStyle = '#fff6e8'; c.lineWidth = 3.5; c.stroke();
  text(c, String(left), 640, PANEL.y + PANEL.h / 2 - 8, '900 30px system-ui, sans-serif', '#4a2c08', 'center');
  text(c, 'LEFT', 640, PANEL.y + PANEL.h / 2 + 16, '900 11px system-ui, sans-serif', '#4a2c08', 'center');
  drawHintPulse(c);
  drawFoundRings(c);
  drawEffects(c, panelX, PANEL.y);
}
function drawLens(c) {
  if (!pointer.inside || state.phase !== 'playing') return;
  const side = pointer.x < 640 ? 0 : 1;
  const lx = pointer.x - panelX(side), ly = pointer.y - PANEL.y;
  if (lx < 0 || lx > PANEL.w || ly < 0 || ly > PANEL.h) return;
  const R = 64, zoom = lens.zoom;
  const cx = pointer.x, cy = pointer.y - 86;
  c.save();
  c.beginPath(); c.arc(cx, cy, R, 0, 7); c.clip();
  c.drawImage(panelCanvases[side],
    lx - R / zoom, ly - R / zoom, (R * 2) / zoom, (R * 2) / zoom,
    cx - R, cy - R, R * 2, R * 2);
  c.restore();
  c.strokeStyle = PALETTE.gold; c.lineWidth = 5;
  c.beginPath(); c.arc(cx, cy, R, 0, 7); c.stroke();
  c.strokeStyle = 'rgba(255,246,232,0.9)'; c.lineWidth = 2;
  c.beginPath(); c.arc(cx, cy, R - 5, 0, 7); c.stroke();
  line2(c, cx, cy + R, pointer.x, pointer.y - 6);
  c.fillStyle = PALETTE.coral;
  c.beginPath(); c.arc(pointer.x, pointer.y, 4.5, 0, 7); c.fill();
}
function line2(c, x0, y0, x1, y1) {
  c.strokeStyle = 'rgba(255,180,58,0.85)'; c.lineWidth = 4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
}
function drawSceneStrip(c) {
  SCENES.forEach((scene, i) => {
    const card = stripCard(i);
    const selected = i === state.sceneIndex;
    rrect(c, card.x, card.y, card.w, card.h, 12,
      selected ? '#f7ead2' : 'rgba(255,246,232,0.10)');
    if (selected) {
      c.strokeStyle = PALETTE.gold; c.lineWidth = 3.5;
      c.beginPath(); c.roundRect(card.x, card.y, card.w, card.h, 12); c.stroke();
    }
    c.save();
    c.beginPath(); c.roundRect(card.x + 6, card.y + 6, 60, card.h - 12, 8); c.clip();
    c.drawImage(miniCanvas(scene), card.x + 6, card.y + 6, 60, card.h - 12);
    c.restore();
    text(c, (i + 1) + '. ' + scene.name, card.x + 74, card.y + 20,
      '900 12px system-ui, sans-serif', selected ? '#3a241c' : PALETTE.cream);
    text(c, scene.play + ' finds · ' + formatClock(classicSecondsFor(scene)),
      card.x + 74, card.y + 40,
      '700 11px system-ui, sans-serif', selected ? '#8a5a3a' : 'rgba(255,246,232,0.65)');
    for (let d = 0; d < 4; d++) {
      c.fillStyle = d < scene.difficulty ? PALETTE.coral : 'rgba(180,150,130,0.4)';
      c.beginPath(); c.arc(card.x + card.w - 44 + d * 12, card.y + 40, 4.2, 0, 7); c.fill();
    }
    if (state.completed.has(i)) {
      c.fillStyle = '#b5762a';
      c.beginPath(); c.arc(card.x + card.w - 16, card.y + 16, 11, 0, 7); c.fill();
      text(c, '★', card.x + card.w - 16, card.y + 17, '900 13px system-ui, sans-serif', '#ffffff', 'center');
    }
  });
}
function drawModePills(c) {
  for (const m of MODES) {
    const active = state.mode === m.id;
    rrect(c, m.x, m.y, m.w, m.h, 20, active ? PALETTE.gold : 'rgba(255,246,232,0.10)');
    c.strokeStyle = active ? '#c47f1a' : 'rgba(255,246,232,0.3)';
    c.lineWidth = 2; c.beginPath(); c.roundRect(m.x, m.y, m.w, m.h, 20); c.stroke();
    text(c, m.label, m.x + m.w / 2, m.y + m.h / 2 + 1, '900 15px system-ui, sans-serif',
      active ? '#4a2c08' : PALETTE.cream, 'center');
  }
  if (state.mode === 'blitz') {
    text(c, 'blitz total ' + (state.blitzScore + state.score), 368, 761,
      '800 15px system-ui, sans-serif', PALETTE.gold);
  }
}
function drawMessageAndControls(c) {
  if (state.clock < state.messageUntil && state.message) {
    c.font = '800 19px system-ui, sans-serif';
    const w = c.measureText(state.message).width + 44;
    rrect(c, 640 - w / 2, PANEL.y + PANEL.h - 46, w, 38, 19, 'rgba(36,22,17,0.82)');
    text(c, state.message, 640, PANEL.y + PANEL.h - 26,
      '800 19px system-ui, sans-serif', '#ffe9b8', 'center');
  }
  text(c, 'Click either picture to ring a difference   ·   H hint   ·   P pause   ·   R restart   ·   scroll zooms lens   ·   M mute',
    880, 750, '700 14px system-ui, sans-serif', 'rgba(255,246,232,0.78)', 'center');
  text(c, 'Classic clock: under 3 stars gets 2:00, 3 stars and up gets 0:30. Combo x5 turns FEVER. Every five finds earns a hint back.',
    880, 774, '600 13px system-ui, sans-serif', 'rgba(255,246,232,0.5)', 'center');
}
function drawOverlay(c) {
  if (state.phase === 'playing') return;
  c.fillStyle = 'rgba(28,16,11,0.45)';
  c.fillRect(0, PANEL.y, VIEW_W, PANEL.h);
  const card = { x: 415, y: 196, w: 450, h: 330 };
  c.save();
  c.shadowColor = 'rgba(0,0,0,0.55)'; c.shadowBlur = 30; c.shadowOffsetY = 12;
  rrect(c, card.x, card.y, card.w, card.h, 24, '#fff6e8');
  c.restore();
  c.strokeStyle = PALETTE.gold; c.lineWidth = 4;
  c.beginPath(); c.roundRect(card.x, card.y, card.w, card.h, 24); c.stroke();
  if (state.phase === 'won') {
    text(c, 'SCENE COMPLETE', 640, card.y + 52, '900 36px Georgia, serif', '#3a241c', 'center');
    text(c, state.scene.name + ' — all ' + state.active.length + ' differences found',
      640, card.y + 90, '700 18px system-ui, sans-serif', '#8a5a3a', 'center');
    for (let i = 0; i < 3; i++) {
      text(c, '★', 640 + (i - 1) * 62, card.y + 142, '900 54px system-ui, sans-serif',
        i < state.stars ? PALETTE.gold : 'rgba(160,140,160,0.35)', 'center');
    }
    text(c, 'Score ' + state.score + '   ·   bonus +' + state.winBonus +
      (state.mistakes === 0 ? ' (clean hunt)' : ''),
      640, card.y + 196, '800 19px system-ui, sans-serif', '#3a241c', 'center');
    text(c, 'Best combo x' + Math.max(1, state.bestStreak) + '   ·   ' +
      formatClock(state.timeLeft) + ' to spare   ·   total ' + state.totalScore,
      640, card.y + 228, '700 16px system-ui, sans-serif', '#8a5a3a', 'center');
    drawButton(c, BUTTONS.next, state.sceneIndex === SCENES.length - 1 ? 'PLAY AGAIN' : 'NEXT SCENE', true);
  } else if (state.phase === 'lost') {
    text(c, state.loseReason || 'Out of time', 640, card.y + 58, '900 38px Georgia, serif', '#c94f5e', 'center');
    text(c, remainingCount() + ' differences were still hiding in ' + state.scene.name,
      640, card.y + 102, '700 18px system-ui, sans-serif', '#8a5a3a', 'center');
    text(c, 'Found ' + foundCount() + ' / ' + state.active.length + '   ·   Score ' + state.score,
      640, card.y + 152, '800 20px system-ui, sans-serif', '#3a241c', 'center');
    text(c, 'A fresh shuffle hides a new set — try again',
      640, card.y + 196, '700 16px system-ui, sans-serif', '#8a5a3a', 'center');
    drawButton(c, BUTTONS.retry, 'TRY AGAIN', true);
  } else if (state.phase === 'paused') {
    text(c, 'PAUSED', 640, card.y + 70, '900 40px Georgia, serif', '#3a241c', 'center');
    text(c, remainingCount() + ' to go in ' + state.scene.name + ' — the clock is held',
      640, card.y + 118, '700 18px system-ui, sans-serif', '#8a5a3a', 'center');
    drawButton(c, BUTTONS.resume, 'RESUME', true);
  }
}
export function drawGame(c) {
  drawBackdrop(c);
  drawPanels(c);
  drawHud(c);
  drawSceneStrip(c);
  drawModePills(c);
  drawMessageAndControls(c);
  drawLens(c);
  drawOverlay(c);
}
export { paintScene };
