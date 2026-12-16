// Twinlight Atelier — game orchestration.
//
// Two panels show the same photograph; the right one carries the painted
// differences from effects.js. Clicking either panel at a difference rings
// it on both twins. Three modes share one engine:
//   Classic  each room has its own clock (two minutes for gentle rooms,
//            thirty seconds for hard ones) and a wrong click burns time
//            and a heart.
//   Blitz    one seventy-five-second clock rolls across rooms, score carries.
//   Zen      no clock, no penalty, just looking.
// Six finds in a row without a miss lights the FEVER and doubles points
// until the next miss puts it out. Hints are scarce in v3: two in the
// pocket, one earned back every seven finds, and the pulse lands further
// from the truth than it used to. Every room also holds one fragment of
// the Twinlight mark; clearing the room sets it into the board, and the
// collection persists in localStorage between visits.

import { SCENES, PHOTO_W, PHOTO_H, classicSeconds, wrongClickPenalty, sceneById, totalDifferences } from './scenes.js';
import { buildAlteredTwin, pristineCanvas, differenceVisibility } from './effects.js';
import { AtelierAudio } from './audio.js';
import { FRAGMENT_NAMES, logoSvg } from './logo.js';

const $ = (id) => document.getElementById(id);
const BLITZ_SECONDS = 75;
const FEVER_AT = 6;
const MAX_HINTS = 2;
const MAX_HEARTS = 3;
const FRAGMENT_KEY = 'twinlight-fragments-v1';

const audio = new AtelierAudio();
const imageCache = new Map();

const state = {
  mode: 'classic',
  scene: SCENES[0],
  image: null,
  twin: null,
  found: new Set(),
  score: 0,
  streak: 0,
  fever: false,
  hearts: MAX_HEARTS,
  hints: MAX_HINTS,
  findsSinceHint: 0,
  misses: 0,
  hintsUsed: 0,
  timeLeft: classicSeconds(SCENES[0]),
  timeTotal: classicSeconds(SCENES[0]),
  playing: false,
  frozen: false,
  completed: new Map(), // scene id -> stars earned
  fragments: loadFragments(), // fragment indices set into the mark
  blitzScenes: 0,
  hintAt: null, // {x, y, started}
  missMarks: [], // {x, y, started}
  sparkles: [], // {x, y, vx, vy, started, life}
  zoom: 1,
  panX: 0,
  panY: 0,
  lastTickSecond: -1,
};

function loadImage(src) {
  if (!imageCache.has(src)) {
    imageCache.set(src, new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    }));
  }
  return imageCache.get(src);
}

const remaining = () => state.scene.diffs.length - state.found.size;
const starsText = (n, of = 4) => '★'.repeat(n) + '☆'.repeat(Math.max(0, of - n));

function toast(message, fever = false) {
  const el = $('toast');
  el.textContent = message;
  el.className = 'toast show' + (fever ? ' fever-toast' : '');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { el.className = 'toast'; }, 2100);
}

// ------------------------------------------------------------- the mark

function loadFragments() {
  try {
    const raw = localStorage.getItem(FRAGMENT_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return new Set(list.filter((i) => Number.isInteger(i) && i >= 0 && i < SCENES.length));
  } catch {
    return new Set();
  }
}

function saveFragments() {
  try {
    localStorage.setItem(FRAGMENT_KEY, JSON.stringify([...state.fragments].sort((a, b) => a - b)));
  } catch { /* private mode: the mark simply will not persist */ }
}

const markWhole = () => state.fragments.size >= SCENES.length;

// Redraw the brand mark, the collection board and the fragment grid.
function renderMark(justUnlocked = -1) {
  const whole = markWhole();
  $('brand-logo').innerHTML = logoSvg(state.fragments, { complete: whole, uid: 'brand' });
  $('board-logo').innerHTML =
    logoSvg(state.fragments, { justUnlocked, complete: whole, uid: 'board' });
  $('board-logo-wrap').classList.toggle('whole', whole);
  $('mark-progress').textContent = whole
    ? 'All twelve fragments set. The twin lamps burn whole.'
    : `${state.fragments.size} of ${SCENES.length} fragments set`;
  $('frag-grid').innerHTML = SCENES.map((scene, i) => {
    const on = state.fragments.has(i);
    return `<div class="frag-chip${on ? ' on' : ''}">` +
      `<span class="chip-mark">${on ? '✦' : '◇'}</span>${FRAGMENT_NAMES[i]} ` +
      `<span class="chip-room">${scene.name}</span></div>`;
  }).join('');
}

// Clearing a room sets its fragment. Returns what the overlay should say.
function unlockFragment(scene) {
  const index = SCENES.indexOf(scene);
  const isNew = !state.fragments.has(index);
  if (isNew) {
    state.fragments.add(index);
    saveFragments();
  }
  renderMark(isNew ? index : -1);
  return { index, isNew, whole: markWhole(), justWhole: isNew && markWhole() };
}

// ---------------------------------------------------------------- scenes

async function startScene(scene, { keepClock = false, keepScore = false } = {}) {
  state.scene = scene;
  state.image = await loadImage(scene.photo);
  state.twin = buildAlteredTwin(state.image, scene);
  state.found = new Set();
  state.streak = 0;
  state.fever = false;
  state.hearts = MAX_HEARTS;
  state.misses = 0;
  state.hintsUsed = 0;
  state.hintAt = null;
  state.missMarks = [];
  state.sparkles = [];
  state.zoom = 1;
  state.panX = 0;
  state.panY = 0;
  if (!keepScore) state.score = 0;
  if (!keepClock) {
    if (state.mode === 'classic') {
      state.timeLeft = classicSeconds(scene);
      state.timeTotal = state.timeLeft;
    } else if (state.mode === 'blitz') {
      state.timeLeft = BLITZ_SECONDS;
      state.timeTotal = BLITZ_SECONDS;
      state.blitzScenes = 0;
    } else {
      state.timeLeft = Infinity;
      state.timeTotal = Infinity;
    }
  }
  state.playing = true;
  $('overlay').classList.remove('show');
  applyZoom();
  refreshHud();
  markActiveCard();
}

function nextScene() {
  const i = SCENES.indexOf(state.scene);
  return SCENES[(i + 1) % SCENES.length];
}

function setMode(mode) {
  state.mode = mode;
  document.querySelectorAll('#mode-pills button').forEach((b) => {
    b.classList.toggle('active', b.dataset.mode === mode);
  });
  state.hints = MAX_HINTS;
  state.findsSinceHint = 0;
  return startScene(state.scene);
}

// ---------------------------------------------------------------- scoring

function pointsFor(diff) {
  let pts = diff.hidden ? 200 : 100;
  if (state.fever) pts *= 2;
  return pts;
}

function completionStars() {
  if (state.misses === 0 && state.hintsUsed === 0) return 3;
  if (state.misses <= 2 && state.hintsUsed <= 1) return 2;
  return 1;
}

function registerFind(index) {
  const diff = state.scene.diffs[index];
  state.found.add(index);
  state.streak += 1;
  const wasFever = state.fever;
  if (state.streak >= FEVER_AT && !state.fever) {
    state.fever = true;
    audio.feverIgnite();
    toast('FEVER — points doubled until a miss', true);
  }
  const pts = pointsFor(diff);
  state.score += pts;
  audio.find(state.streak - 1, state.fever);
  spawnSparkles(diff.x, diff.y, state.fever);
  state.findsSinceHint += 1;
  if (state.findsSinceHint >= 7) {
    state.findsSinceHint = 0;
    if (state.hints < MAX_HINTS) {
      state.hints += 1;
      if (!wasFever) toast('A hint returns to your pocket');
    }
  }
  if (remaining() === 0) sceneComplete();
  refreshHud();
}

function registerMiss(x, y) {
  state.misses += 1;
  state.streak = 0;
  if (state.fever) {
    state.fever = false;
    toast('The fever goes out');
  }
  state.missMarks.push({ x, y, started: performance.now() });
  audio.miss();
  for (const id of ['panel-left', 'panel-right']) {
    const panel = $(id);
    panel.classList.remove('shake');
    void panel.offsetWidth;
    panel.classList.add('shake');
  }
  if (state.mode !== 'zen') {
    const penalty = state.mode === 'blitz' ? 6 : wrongClickPenalty(state.scene);
    state.timeLeft = Math.max(0, state.timeLeft - penalty);
    state.hearts -= 1;
    toast(`Wrong spot — minus ${penalty} seconds`);
    if (state.hearts <= 0) {
      sceneFailed('Three hearts gone. The room keeps its secrets this time.');
      return;
    }
    if (state.timeLeft <= 0) {
      sceneFailed('The clock ran out with differences still hidden.');
      return;
    }
  }
  refreshHud();
}

// A click in photo coordinates, from either panel. Returns what happened,
// which the autotest leans on.
function clickPhoto(x, y) {
  if (!state.playing) return 'idle';
  let best = -1;
  let bestDist = Infinity;
  state.scene.diffs.forEach((diff, i) => {
    if (state.found.has(i)) return;
    const dist = Math.hypot(diff.x - x, diff.y - y);
    if (dist <= diff.r + 8 && dist < bestDist) {
      best = i;
      bestDist = dist;
    }
  });
  if (best >= 0) {
    registerFind(best);
    return 'found';
  }
  registerMiss(x, y);
  return 'miss';
}

function useHint() {
  if (!state.playing || state.hints <= 0 || remaining() === 0) return false;
  const unfound = state.scene.diffs.filter((_, i) => !state.found.has(i));
  const pick = unfound[Math.floor(Math.random() * unfound.length)];
  // Pulse near the difference, never dead centre: the last look is yours.
  const angle = Math.random() * Math.PI * 2;
  state.hintAt = {
    x: pick.x + Math.cos(angle) * pick.r * 1.15,
    y: pick.y + Math.sin(angle) * pick.r * 1.15,
    started: performance.now(),
  };
  state.hints -= 1;
  state.hintsUsed += 1;
  audio.hint();
  refreshHud();
  return true;
}

function sceneComplete() {
  state.playing = false;
  const stars = completionStars();
  const prev = state.completed.get(state.scene.id) || 0;
  state.completed.set(state.scene.id, Math.max(prev, stars));
  let bonus = 0;
  if (state.mode === 'classic') {
    bonus = Math.round(state.timeLeft) * (state.scene.stars >= 3 ? 20 : 5);
    state.score += bonus;
  }
  audio.sceneComplete(stars);
  const frag = unlockFragment(state.scene);
  if (frag.justWhole) audio.markComplete();
  else if (frag.isNew) audio.fragment();
  buildStrip();
  if (state.mode === 'blitz') {
    state.blitzScenes += 1;
    toast(frag.justWhole
      ? 'The mark is whole — Keeper of the Twinlight'
      : frag.isNew
        ? `Fragment set: ${FRAGMENT_NAMES[frag.index]} (${state.fragments.size} of 12)`
        : `Room cleared — the blitz clock rolls on (${state.blitzScenes} done)`, frag.justWhole);
    const carry = { keepClock: true, keepScore: true };
    startScene(nextScene(), carry);
    return;
  }
  showOverlay({
    title: frag.justWhole ? 'The mark is whole' : 'Scene complete',
    stars,
    score: `Score ${state.score}${bonus ? ` · time bonus +${bonus}` : ''}`,
    text: `${state.scene.name} gives up all ${state.scene.diffs.length} differences. ` +
      `${state.misses} wrong click${state.misses === 1 ? '' : 's'}, ${state.hintsUsed} hint${state.hintsUsed === 1 ? '' : 's'} used. ` +
      `Rooms finished: ${state.completed.size} of ${SCENES.length}.`,
    nextLabel: 'Next scene',
    fragment: frag,
  });
  refreshHud();
}

function sceneFailed(reason) {
  state.playing = false;
  audio.sceneFailed();
  if (state.mode === 'blitz') {
    showOverlay({
      title: 'Blitz over',
      stars: 0,
      score: `Final score ${state.score}`,
      text: `${reason} You cleared ${state.blitzScenes} room${state.blitzScenes === 1 ? '' : 's'} on one clock.`,
      nextLabel: 'Blitz again',
    });
  } else {
    showOverlay({
      title: 'Out of light',
      stars: 0,
      score: `Score ${state.score} · ${remaining()} still hidden`,
      text: reason,
      nextLabel: 'Try another room',
    });
  }
  refreshHud();
}

function showOverlay({ title, stars, score, text, nextLabel, fragment = null }) {
  $('overlay-title').textContent = title;
  const wrap = $('overlay-logo-wrap');
  if (fragment) {
    wrap.style.display = '';
    $('overlay-logo').innerHTML = logoSvg(state.fragments, {
      justUnlocked: fragment.isNew ? fragment.index : -1,
      complete: fragment.whole,
      uid: 'overlay',
    });
    wrap.classList.toggle('whole', fragment.whole);
    $('overlay-fragment').textContent = fragment.justWhole
      ? `The last fragment sets: ${FRAGMENT_NAMES[fragment.index]}. Twelve of twelve.`
      : fragment.isNew
        ? `Fragment set: ${FRAGMENT_NAMES[fragment.index]} — ${state.fragments.size} of 12 in the mark.`
        : `${FRAGMENT_NAMES[fragment.index]} already burns in the mark — ${state.fragments.size} of 12 set.`;
    $('overlay-badge').classList.toggle('show', fragment.whole);
  } else {
    wrap.style.display = 'none';
    $('overlay-fragment').textContent = '';
    $('overlay-badge').classList.remove('show');
  }
  $('overlay-stars').innerHTML =
    '★'.repeat(stars) + '<span class="dim">' + '★'.repeat(3 - stars) + '</span>';
  $('overlay-score').textContent = score;
  $('overlay-text').textContent = text;
  $('btn-next').textContent = nextLabel;
  $('overlay').classList.add('show');
}

// ---------------------------------------------------------------- drawing

function spawnSparkles(x, y, fever) {
  const n = fever ? 26 : 14;
  for (let i = 0; i < n; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 40 + Math.random() * 130;
    state.sparkles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 40,
      started: performance.now(),
      life: 650 + Math.random() * 450,
      size: 3 + Math.random() * 5,
    });
  }
}

function drawPanel(canvas, isTwin, now) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, PHOTO_W, PHOTO_H);
  if (!state.image) return;
  if (isTwin && state.twin) ctx.drawImage(state.twin, 0, 0);
  else ctx.drawImage(state.image, 0, 0, PHOTO_W, PHOTO_H);

  // Found rings on both twins: bronze ring, cream keyline, soft glow.
  for (const i of state.found) {
    const diff = state.scene.diffs[i];
    ctx.save();
    ctx.shadowColor = 'rgba(227,179,78,0.9)';
    ctx.shadowBlur = 16;
    ctx.strokeStyle = '#e3b34e';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, diff.r + 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(247,236,215,0.95)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, diff.r + 13, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Hint pulse: expanding rings that fade, recentred on the hint point.
  if (state.hintAt) {
    const age = (now - state.hintAt.started) / 1000;
    if (age > 2.6) {
      state.hintAt = null;
    } else {
      for (let k = 0; k < 3; k++) {
        const phase = (age * 0.9 + k / 3) % 1;
        ctx.save();
        ctx.globalAlpha = (1 - phase) * 0.85;
        ctx.strokeStyle = '#ffd98a';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(state.hintAt.x, state.hintAt.y, 18 + phase * 95, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.save();
      ctx.fillStyle = '#ffe9b0';
      ctx.beginPath();
      ctx.arc(state.hintAt.x, state.hintAt.y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Miss marks: a rust cross that fades where the wrong click landed.
  state.missMarks = state.missMarks.filter((m) => now - m.started < 900);
  for (const mark of state.missMarks) {
    const fade = 1 - (now - mark.started) / 900;
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.strokeStyle = '#e0703c';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    const s = 20;
    ctx.beginPath();
    ctx.moveTo(mark.x - s, mark.y - s);
    ctx.lineTo(mark.x + s, mark.y + s);
    ctx.moveTo(mark.x + s, mark.y - s);
    ctx.lineTo(mark.x - s, mark.y + s);
    ctx.stroke();
    ctx.restore();
  }

  // Sparkles drift and settle after a find.
  state.sparkles = state.sparkles.filter((p) => now - p.started < p.life);
  for (const p of state.sparkles) {
    const t = (now - p.started) / 1000;
    const fade = 1 - (now - p.started) / p.life;
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.fillStyle = '#ffe9b0';
    ctx.beginPath();
    ctx.arc(p.x + p.vx * t, p.y + p.vy * t + 90 * t * t, p.size * fade + 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// ---------------------------------------------------------------- HUD

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return '∞';
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function refreshHud() {
  $('hud-scene').textContent = state.scene.name;
  $('hud-stars').textContent = starsText(state.scene.stars);
  $('hud-remaining').textContent = remaining();
  $('hud-score').textContent = state.score;
  $('hud-time').textContent = formatTime(state.timeLeft);
  $('hud-time-label').textContent =
    state.mode === 'zen' ? 'No clock here' :
    state.mode === 'blitz' ? 'Blitz clock' :
    state.scene.stars >= 3 ? 'Thirty second room' : 'Two minute room';
  $('stat-time').classList.toggle('urgent',
    Number.isFinite(state.timeLeft) && state.timeLeft <= 10 && state.playing);
  const fill = $('timer-fill');
  if (Number.isFinite(state.timeTotal) && state.timeTotal > 0) {
    fill.style.width = `${Math.max(0, Math.min(100, (state.timeLeft / state.timeTotal) * 100))}%`;
    fill.classList.toggle('low', state.timeLeft / state.timeTotal < 0.25);
  } else {
    fill.style.width = '100%';
    fill.classList.remove('low');
  }
  $('hud-hearts').innerHTML =
    '♥'.repeat(Math.max(0, state.hearts)) +
    '<span class="lost">' + '♥'.repeat(Math.max(0, MAX_HEARTS - state.hearts)) + '</span>';
  const combo = $('hud-combo');
  combo.classList.toggle('fever', state.fever);
  $('combo-text').textContent = state.fever
    ? 'FEVER ×2'
    : state.streak > 0 ? `Combo ×${state.streak}` : 'Combo';
  $('combo-pips').innerHTML = Array.from({ length: FEVER_AT }, (_, i) =>
    `<span class="pip${i < Math.min(state.streak, FEVER_AT) ? ' on' : ''}"></span>`).join('');
  $('hint-count').textContent = state.hints;
  $('btn-hint').disabled = state.hints <= 0 || !state.playing;
  const doneCount = [...state.completed.values()].reduce((a, b) => a + b, 0);
  $('overall-progress').textContent =
    `${state.completed.size} of ${SCENES.length} rooms finished · ${doneCount} stars · ` +
    `${state.fragments.size} of 12 mark fragments · ${totalDifferences()} differences in the house`;
}

function buildStrip() {
  const strip = $('scene-strip');
  strip.innerHTML = '';
  const sorted = [...SCENES].sort((a, b) => a.stars - b.stars);
  for (const scene of sorted) {
    const card = document.createElement('button');
    card.className = 'scene-card';
    card.dataset.scene = scene.id;
    const done = state.completed.get(scene.id);
    const fragOn = state.fragments.has(SCENES.indexOf(scene));
    card.innerHTML =
      `<img src="${scene.photo}" alt="">` +
      `<div class="card-name">${scene.name}</div>` +
      `<div class="card-meta"><span class="card-stars">${starsText(scene.stars)}</span>` +
      `<span class="card-done" title="${fragOn ? 'Fragment set' : 'Fragment waiting'}">${fragOn ? '✦ fragment' : '◇ fragment'}</span></div>` +
      `<div class="card-meta"><span class="card-time">${classicSeconds(scene)}s · ${scene.diffs.length} hidden</span>` +
      (done ? `<span class="card-done">${'★'.repeat(done)}</span>` : '') +
      '</div>';
    card.title = scene.blurb;
    card.addEventListener('click', () => {
      audio.ensure();
      if (state.mode === 'blitz') state.hints = MAX_HINTS;
      startScene(scene);
    });
    strip.appendChild(card);
  }
  markActiveCard();
}

function markActiveCard() {
  document.querySelectorAll('.scene-card').forEach((card) => {
    card.classList.toggle('active', card.dataset.scene === state.scene.id);
  });
}

// ---------------------------------------------------------------- input

function applyZoom() {
  const transform = `translate(${state.panX}px, ${state.panY}px) scale(${state.zoom})`;
  $('zoom-left').style.transform = transform;
  $('zoom-right').style.transform = transform;
  for (const id of ['panel-left', 'panel-right']) {
    $(id).classList.toggle('zoomed', state.zoom > 1.01);
  }
}

function clampPan(panel) {
  const rect = panel.getBoundingClientRect();
  const minX = rect.width - rect.width * state.zoom;
  const minY = rect.height - rect.height * state.zoom;
  state.panX = Math.max(minX, Math.min(0, state.panX));
  state.panY = Math.max(minY, Math.min(0, state.panY));
}

function setZoom(next, panel, centreX, centreY) {
  const rect = panel.getBoundingClientRect();
  const cx = centreX ?? rect.width / 2;
  const cy = centreY ?? rect.height / 2;
  const clamped = Math.max(1, Math.min(3.4, next));
  // Keep the photo point under the cursor pinned while the scale changes.
  const photoX = (cx - state.panX) / state.zoom;
  const photoY = (cy - state.panY) / state.zoom;
  state.zoom = clamped;
  state.panX = cx - photoX * state.zoom;
  state.panY = cy - photoY * state.zoom;
  clampPan(panel);
  applyZoom();
}

function panelToPhoto(panel, clientX, clientY) {
  const rect = panel.getBoundingClientRect();
  const localX = (clientX - rect.left - state.panX) / state.zoom;
  const localY = (clientY - rect.top - state.panY) / state.zoom;
  return {
    x: (localX / rect.width) * PHOTO_W,
    y: (localY / rect.height) * PHOTO_H,
  };
}

function wirePanel(panel) {
  let drag = null;
  panel.addEventListener('pointerdown', (event) => {
    audio.ensure();
    drag = { x: event.clientX, y: event.clientY, panX: state.panX, panY: state.panY, moved: false };
    panel.setPointerCapture(event.pointerId);
  });
  panel.addEventListener('pointermove', (event) => {
    if (!drag) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (Math.hypot(dx, dy) > 6) drag.moved = true;
    if (drag.moved && state.zoom > 1.01) {
      state.panX = drag.panX + dx;
      state.panY = drag.panY + dy;
      clampPan(panel);
      panel.classList.add('dragging');
      applyZoom();
    }
  });
  panel.addEventListener('pointerup', (event) => {
    panel.classList.remove('dragging');
    if (drag && !drag.moved) {
      const point = panelToPhoto(panel, event.clientX, event.clientY);
      if (point.x >= 0 && point.x <= PHOTO_W && point.y >= 0 && point.y <= PHOTO_H) {
        clickPhoto(point.x, point.y);
      }
    }
    drag = null;
  });
  panel.addEventListener('wheel', (event) => {
    event.preventDefault();
    const rect = panel.getBoundingClientRect();
    const factor = event.deltaY < 0 ? 1.18 : 1 / 1.18;
    setZoom(state.zoom * factor, panel, event.clientX - rect.left, event.clientY - rect.top);
  }, { passive: false });
}

// ---------------------------------------------------------------- loop

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state.playing && !state.frozen && Number.isFinite(state.timeLeft)) {
    state.timeLeft -= dt;
    const whole = Math.ceil(state.timeLeft);
    if (whole <= 5 && whole >= 1 && whole !== state.lastTickSecond) {
      state.lastTickSecond = whole;
      audio.tick();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      sceneFailed(state.mode === 'blitz'
        ? 'Seventy-five seconds gone.'
        : 'The clock ran out with differences still hidden.');
    }
    refreshHud();
  }
  drawPanel($('canvas-left'), false, now);
  drawPanel($('canvas-right'), true, now);
  requestAnimationFrame(frame);
}

// ---------------------------------------------------------------- staging
// Query parameters stage frozen scenes for screenshots and the autotest:
//   ?shot=cover|blitz|logo|complete   a composed still of the game
//   ?autotest=1                        plays the game against itself

async function stageShot(kind) {
  state.frozen = true;
  if (kind === 'cover') {
    state.fragments = new Set([0, 1, 2, 3, 4, 5, 6]);
    renderMark();
    await startScene(sceneById('toyshop'));
    state.score = 2860;
    state.timeLeft = 17;
    [0, 2, 4, 6, 8, 10].forEach((i) => state.found.add(i));
    state.streak = 6;
    state.fever = true;
    toast('FEVER ×2 — nine still hiding in the toy shop, 17 seconds left', true);
  } else if (kind === 'blitz') {
    state.fragments = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    renderMark();
    state.mode = 'blitz';
    document.querySelectorAll('#mode-pills button').forEach((b) =>
      b.classList.toggle('active', b.dataset.mode === 'blitz'));
    await startScene(sceneById('supermarket'));
    state.score = 3420;
    state.timeLeft = 29;
    state.blitzScenes = 2;
    [0, 2, 5, 7, 9, 11].forEach((i) => state.found.add(i));
    state.streak = 6;
    state.fever = true;
    toast('FEVER — points doubled until a miss', true);
  } else if (kind === 'logo') {
    // Seven fragments home, the eighth just set and still glowing.
    state.fragments = new Set([0, 1, 2, 3, 4, 5, 6, 7]);
    renderMark(7);
    state.completed.set('kitchen', 3);
    state.completed.set('bathroom', 3);
    state.completed.set('market', 2);
    state.completed.set('living', 3);
    state.completed.set('bakery', 2);
    state.completed.set('cafe', 3);
    state.completed.set('desk', 2);
    state.completed.set('bookshop', 3);
    buildStrip();
    await startScene(sceneById('bookshop'));
    state.score = 1980;
    state.timeLeft = 14;
    [0, 2, 4, 6, 8, 10].forEach((i) => state.found.add(i));
    state.streak = 6;
    state.fever = true;
    toast('Fragment set: The Hunting Star — 8 of 12 in the mark', true);
    // Compose the still on the board itself, rooms strip below it.
    document.querySelector('header').style.display = 'none';
    document.querySelector('.hud').style.display = 'none';
    document.querySelector('.timer-track').style.display = 'none';
    $('stage').style.display = 'none';
    window.scrollTo(0, 0);
  } else if (kind === 'complete') {
    // The twelfth fragment sets and the mark burns whole.
    state.fragments = new Set(SCENES.map((_, i) => i));
    renderMark(11);
    await startScene(sceneById('toyshop'));
    state.scene.diffs.forEach((_, i) => state.found.add(i));
    state.score = 5210;
    state.timeLeft = 9;
    SCENES.forEach((s) => state.completed.set(s.id, 3));
    buildStrip();
    showOverlay({
      title: 'The mark is whole',
      stars: 3,
      score: 'Score 5210 · time bonus +180',
      text: 'Toy Shop Window gives up all 15 differences. 0 wrong clicks, 0 hints used. Rooms finished: 12 of 12.',
      nextLabel: 'Next scene',
      fragment: { index: 11, isNew: true, whole: true, justWhole: true },
    });
    state.playing = false;
  }
  refreshHud();
}

async function runAutotest() {
  const box = $('autotest');
  box.style.display = 'block';
  // Fragment checks run against a clean board; the player's own
  // collection is restored before the autotest finishes.
  const savedFragments = new Set(state.fragments);
  state.fragments = new Set();
  renderMark();
  const lines = [];
  let passed = 0;
  let total = 0;
  const check = (name, ok, detail = '') => {
    total += 1;
    if (ok) passed += 1;
    lines.push(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`);
    box.textContent = lines.join('\n');
  };

  // Every recorded difference must visibly change the twin's pixels.
  let weakest = Infinity;
  let weakestWhere = '';
  for (const scene of SCENES) {
    const img = await loadImage(scene.photo);
    const twin = buildAlteredTwin(img, scene);
    const pristine = pristineCanvas(img);
    scene.diffs.forEach((diff, i) => {
      const vis = differenceVisibility(pristine, twin, diff);
      const strength = Math.min(vis.meanDelta, vis.changedShare * 60);
      if (strength < weakest) {
        weakest = strength;
        weakestWhere = `${scene.id}#${i} ${diff.kind} mean ${vis.meanDelta.toFixed(1)} changed ${(vis.changedShare * 100).toFixed(0)}%`;
      }
    });
  }
  check('pixel verify all 12 scenes', weakest > 3, `weakest ${weakestWhere}`);

  await setMode('classic');
  await startScene(sceneById('kitchen'));
  check('classic gentle clock is 120s', state.timeLeft === 120, `${state.timeLeft}s`);
  const d0 = state.scene.diffs[0];
  check('click on difference finds it', clickPhoto(d0.x, d0.y) === 'found' && remaining() === 9);
  const before = state.timeLeft;
  check('wrong click burns 15s and a heart',
    clickPhoto(600, 60) === 'miss' && Math.abs(before - state.timeLeft - 15) < 0.01 && state.hearts === 2);
  check('hint spends one of two and pulses', useHint() && state.hints === 1 && state.hintAt !== null);

  await startScene(sceneById('cafe'));
  check('classic hard clock is 30s', state.timeLeft === 30);
  for (let i = 0; i < 6; i++) {
    const d = state.scene.diffs[i];
    clickPhoto(d.x, d.y);
  }
  check('six in a row lights fever', state.fever === true && state.streak === 6);
  const scoreAtFever = state.score;
  const d5 = state.scene.diffs[6];
  clickPhoto(d5.x, d5.y);
  check('fever doubles points', state.score - scoreAtFever >= 200, `+${state.score - scoreAtFever}`);
  clickPhoto(600, 60);
  check('miss extinguishes fever and burns 6s', state.fever === false && state.timeLeft === 24);

  await startScene(sceneById('kitchen'));
  state.scene.diffs.forEach((d) => clickPhoto(d.x, d.y));
  check('clearing a room completes it', state.playing === false && state.completed.has('kitchen'));
  check('clearing a room sets its fragment and persists it',
    state.fragments.has(0) &&
    JSON.parse(localStorage.getItem(FRAGMENT_KEY) || '[]').includes(0) &&
    $('overlay-fragment').textContent.includes(FRAGMENT_NAMES[0]),
    $('overlay-fragment').textContent);
  check('board renders twelve fragments with locked outlines',
    document.querySelectorAll('#board-logo .frag').length === 12 &&
    document.querySelectorAll('#board-logo .frag.off').length === 11 &&
    document.querySelectorAll('#frag-grid .frag-chip').length === 12);
  SCENES.slice(1).forEach((scene) => unlockFragment(scene));
  check('all twelve fragments make the mark whole',
    markWhole() && $('board-logo-wrap').classList.contains('whole') &&
    document.querySelector('#board-logo .logo-rays') !== null &&
    $('mark-progress').textContent.includes('All twelve')); 

  await startScene(sceneById('bathroom'));
  state.timeLeft = 0.01;
  await new Promise((r) => setTimeout(r, 220));
  check('clock reaching zero fails the room', state.playing === false);

  await setMode('blitz');
  await startScene(sceneById('market'));
  check('blitz clock is 75s', state.timeLeft === 75);
  state.timeLeft = 51;
  const carryScore = state.score;
  state.scene.diffs.forEach((d) => clickPhoto(d.x, d.y));
  await new Promise((r) => setTimeout(r, 60));
  check('blitz rolls to next room keeping clock and score',
    state.scene.id !== 'market' && Math.abs(state.timeLeft - 51) < 1 && state.score > carryScore,
    `now ${state.scene.id} ${state.timeLeft.toFixed(1)}s score ${state.score}`);

  await setMode('zen');
  await startScene(sceneById('living'));
  const zenHearts = state.hearts;
  clickPhoto(600, 60);
  check('zen has no clock and no penalty',
    !Number.isFinite(state.timeLeft) && state.hearts === zenHearts);

  setZoom(2.2, $('panel-left'));
  check('zoom engages', state.zoom > 2);
  setZoom(1, $('panel-left'));
  check('zoom resets', state.zoom === 1 && state.panX === 0 && state.panY === 0);

  state.fragments = savedFragments;
  saveFragments();
  renderMark();
  buildStrip();
  lines.push(`AUTOTEST ${passed === total ? 'PASS' : 'FAIL'} ${passed}/${total}`);
  box.textContent = lines.join('\n');
  document.title = `AUTOTEST ${passed}/${total}`;
}

// ---------------------------------------------------------------- boot

function wireChrome() {
  document.querySelectorAll('#mode-pills button').forEach((button) => {
    button.addEventListener('click', () => {
      audio.ensure();
      state.hints = MAX_HINTS;
      setMode(button.dataset.mode);
    });
  });
  $('btn-hint').addEventListener('click', () => { audio.ensure(); useHint(); });
  $('btn-zoom-in').addEventListener('click', () => setZoom(state.zoom * 1.3, $('panel-left')));
  $('btn-zoom-out').addEventListener('click', () => setZoom(state.zoom / 1.3, $('panel-left')));
  $('btn-mute').addEventListener('click', () => {
    audio.ensure();
    audio.setMuted(!audio.muted);
    $('btn-mute').textContent = audio.muted ? 'Sound off' : 'Sound on';
  });
  $('btn-replay').addEventListener('click', () => startScene(state.scene));
  $('btn-next').addEventListener('click', () => startScene(nextScene()));
  $('btn-reset-mark').addEventListener('click', () => {
    state.fragments = new Set();
    saveFragments();
    renderMark();
    buildStrip();
    toast('The fragments scatter. Twelve rooms hold them again.');
  });
  document.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key === 'h') { audio.ensure(); useHint(); }
    else if (key === '+' || key === '=') setZoom(state.zoom * 1.3, $('panel-left'));
    else if (key === '-') setZoom(state.zoom / 1.3, $('panel-left'));
    else if (key === '0') setZoom(1, $('panel-left'));
    else if (key === 'm') $('btn-mute').click();
    else if (key.startsWith('arrow')) {
      event.preventDefault();
      const step = 46;
      if (key === 'arrowleft') state.panX += step;
      if (key === 'arrowright') state.panX -= step;
      if (key === 'arrowup') state.panY += step;
      if (key === 'arrowdown') state.panY -= step;
      clampPan($('panel-left'));
      applyZoom();
    }
  });
}

async function boot() {
  renderMark();
  buildStrip();
  wireChrome();
  wirePanel($('panel-left'));
  wirePanel($('panel-right'));
  const params = new URLSearchParams(location.search);
  await startScene(SCENES[0]);
  requestAnimationFrame(frame);
  if (params.has('shot')) await stageShot(params.get('shot'));
  if (params.has('autotest')) await runAutotest();
}

window.Twinlight = { state, clickPhoto, useHint, setMode, startScene, unlockFragment, SCENES };
boot();
