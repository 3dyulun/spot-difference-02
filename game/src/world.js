// Game state and rules: the hunt itself, in Classic, Blitz and Zen modes.
// Marking, hints, timer, lives, streaks, fever combos,
// score, win and lose. Rendering and input read this state; they never own it.
import { TUNING, classicSecondsFor, isHardScene, formatClock } from './config.js';
import { SCENES, sceneByIndex, hiddenPerRun } from './scenes.js';
import { shuffledCopy } from './random.js';
import { makeRng, pickSubset } from './random.js';
import { burstAt, popupAt, wrongAt, clearEffects, updateEffects } from './particles.js';
import { playFind, playWrong, playHint, playWin, playLose, playTick, playFever } from './audio.js';

export const state = {
  sceneIndex: 0,
  scene: SCENES[0],
  active: [],            // difference objects in play this run
  found: new Set(),      // ids already ringed
  foundAt: new Map(),    // id -> seconds clock, for the ring pop animation
  phase: 'playing',      // playing | won | lost | paused
  score: 0,
  totalScore: 0,
  timeLeft: 0,
  timeLimit: 0,
  lives: TUNING.lives,
  hints: TUNING.hints,
  streak: 0,
  bestStreak: 0,
  mistakes: 0,
  hintsUsed: 0,
  clock: 0,              // seconds since this scene started, drives animations
  hintTarget: null,
  hintUntil: 0,
  message: '',
  messageUntil: 0,
  stars: 0,
  winBonus: 0,
  completed: new Set(),
  mode: 'classic',       // classic | blitz | zen
  findsThisRun: 0,       // finds since the last earned hint
  blitzLeft: 0,          // shared Blitz clock across scenes
  blitzScore: 0,         // running Blitz total
  fever: false,
  frozen: false,         // screenshot staging: timer held, animations still run
  seed: 1,
  lastTickSecond: -1,
};
export function remainingCount() { return state.active.length - state.found.size; }
export function foundCount() { return state.found.size; }
function say(text, seconds = 2.6) {
  state.message = text;
  state.messageUntil = state.clock + seconds;
}
export function startScene(index, seed) {
  state.sceneIndex = ((index % SCENES.length) + SCENES.length) % SCENES.length;
  state.scene = sceneByIndex(state.sceneIndex);
  state.seed = seed === undefined ? (Date.now() % 1000000000) : seed;
  const rng = makeRng(state.seed + state.sceneIndex * 7919);
  // Stratified hunt: roughly a third of every run is the hidden tier, the
  // rest deceptive-but-findable, shuffled together so order gives nothing away.
  const hiddenPool = state.scene.diffs.filter((d) => d.hidden);
  const plainPool = state.scene.diffs.filter((d) => !d.hidden);
  const hiddenCount = Math.min(hiddenPerRun(state.scene), hiddenPool.length);
  state.active = shuffledCopy(
    pickSubset(hiddenPool, hiddenCount, rng)
      .concat(pickSubset(plainPool, state.scene.play - hiddenCount, rng)), rng);
  state.found = new Set();
  state.foundAt = new Map();
  state.phase = 'playing';
  state.score = 0;
  state.timeLimit = classicSecondsFor(state.scene);
  state.timeLeft = state.timeLimit;
  state.lives = TUNING.lives;
  state.hints = TUNING.hints;
  state.findsThisRun = 0;
  state.fever = false;
  state.streak = 0;
  state.bestStreak = 0;
  state.mistakes = 0;
  state.hintsUsed = 0;
  state.clock = 0;
  state.hintTarget = null;
  state.hintUntil = 0;
  state.stars = 0;
  state.winBonus = 0;
  state.lastTickSecond = -1;
  clearEffects();
  say(state.mode === 'blitz'
    ? 'Blitz: find as many as you can before the shared clock runs out'
    : state.mode === 'zen'
      ? 'Zen hunt: no clock, no hearts, just your eyes'
      : 'Find ' + state.active.length + ' differences in ' + formatClock(state.timeLimit) +
        (isHardScene(state.scene) ? ' — half a minute, no dawdling' : ' — a third are deeply hidden'), 3.4);
  return state.scene;
}
export function setMode(mode) {
  state.mode = mode;
  if (mode === 'blitz') { state.blitzLeft = TUNING.blitzSeconds; state.blitzScore = 0; }
  return startScene(state.sceneIndex);
}
export function restartScene() {
  if (state.mode === 'blitz') { state.blitzLeft = TUNING.blitzSeconds; state.blitzScore = 0; }
  return startScene(state.sceneIndex);
}
export function nextScene() { return startScene(state.sceneIndex + 1); }
export function togglePause() {
  if (state.phase === 'playing') state.phase = 'paused';
  else if (state.phase === 'paused') state.phase = 'playing';
  return state.phase;
}
// The one marking path: mouse, touch, keyboard autopilot and screenshot
// staging all land here, in panel-local coordinates on either twin.
export function markAt(x, y, side) {
  if (state.phase !== 'playing') return { result: 'ignored' };
  let best = null;
  let bestDist = Infinity;
  for (const d of state.active) {
    if (state.found.has(d.id)) continue;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r && dist < bestDist) { best = d; bestDist = dist; }
  }
  if (best) {
    state.found.add(best.id);
    state.foundAt.set(best.id, state.clock);
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const wasFever = state.fever;
    state.fever = state.streak >= TUNING.feverAt;
    if (state.fever && !wasFever) playFever();
    let gained = TUNING.findScore + (state.streak - 1) * TUNING.streakStep + (best.hidden ? 100 : 0);
    if (state.fever) gained *= 2;
    if (state.mode === 'blitz') gained += TUNING.blitzBonusPerFind;
    state.score += gained;
    state.findsThisRun += 1;
    if (state.findsThisRun >= TUNING.hintEveryFinds && state.hints < TUNING.maxHints) {
      state.findsThisRun = 0;
      state.hints += 1;
      say('Hint earned back — ' + state.hints + ' in hand', 2.2);
    }
    if (state.hintTarget && state.hintTarget.id === best.id) state.hintTarget = null;
    burstAt(best.x, best.y, 0);
    burstAt(best.x, best.y, 1);
    popupAt(best.x, best.y, side,
      (best.hidden ? 'HIDDEN +' : '+') + gained +
      (state.fever ? '  FEVER x' + state.streak : state.streak >= 3 ? '  COMBO x' + state.streak : ''),
      state.fever ? '#ff8a3d' : '#ffd166');
    playFind(state.streak);
    const left = remainingCount();
    if (left === 0) winScene();
    else say(left === 1 ? 'One more to go — you can do it' : left + ' to go — keep hunting');
    return { result: 'found', diff: best, gained, remaining: left };
  }
  // A click on an already-ringed difference is free; anywhere else costs.
  for (const d of state.active) {
    if (state.found.has(d.id) && Math.hypot(x - d.x, y - d.y) <= d.r) {
      say('Already found: ' + d.label);
      return { result: 'already', diff: d };
    }
  }
  state.mistakes += 1;
  state.streak = 0;
  state.fever = false;
  wrongAt(x, y, side);
  playWrong();
  if (state.mode === 'zen') {
    popupAt(x, y, side, 'not there', '#ffb8a8');
    say('Not there — take your time');
    return { result: 'wrong', lives: state.lives };
  }
  state.lives -= 1;
  state.score = Math.max(0, state.score - TUNING.wrongScorePenalty);
  const timePenalty = state.mode === 'blitz' ? 6
    : isHardScene(state.scene) ? TUNING.wrongTimePenaltyHard : TUNING.wrongTimePenalty;
  if (state.mode === 'blitz') state.blitzLeft = Math.max(0, state.blitzLeft - timePenalty);
  else state.timeLeft = Math.max(0, state.timeLeft - timePenalty);
  popupAt(x, y, side,
    '-' + timePenalty + 's  -' + TUNING.wrongScorePenalty, '#ff8095');
  if (state.lives <= 0) loseScene('Out of hearts');
  else if (state.mode !== 'blitz' && state.timeLeft <= 0) loseScene('Out of time');
  else if (state.mode === 'blitz' && state.blitzLeft <= 0) loseScene('Blitz clock done');
  else say('Not there — ' + state.lives + (state.lives === 1 ? ' heart' : ' hearts') + ' left');
  return { result: 'wrong', lives: state.lives };
}
export function useHint() {
  if (state.phase !== 'playing') return null;
  const left = state.active.filter((d) => !state.found.has(d.id));
  if (!left.length) return null;
  if (state.hints <= 0) { say('No hints left — trust your eyes'); return null; }
  state.hints -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - TUNING.hintScoreCost);
  // Hints hunt the hidden tier first: that is what they are for now.
  state.hintTarget = left.find((d) => d.hidden) || left[0];
  state.hintUntil = state.clock + 2.8;
  playHint();
  say('Hint: look where the rings pulse');
  return state.hintTarget;
}
function winScene() {
  state.completed.add(state.sceneIndex);
  if (state.mode === 'blitz') {
    state.blitzScore += state.score;
    const cleared = state.scene.name;
    startScene(state.sceneIndex + 1);
    say(cleared + ' cleared — next twin, clock still running', 3);
    playWin();
    return;
  }
  state.phase = 'won';
  const timeBonus = state.mode === 'zen' ? 0
    : Math.ceil(state.timeLeft) *
      (isHardScene(state.scene) ? TUNING.timeBonusPerSecondHard : TUNING.timeBonusPerSecond);
  const cleanBonus = state.mistakes === 0 ? TUNING.noMistakeBonus : 0;
  state.winBonus = timeBonus + cleanBonus;
  state.score += state.winBonus;
  state.totalScore += state.score;
  state.stars = 1 + (state.mistakes <= 1 ? 1 : 0) + (state.hintsUsed === 0 && state.mistakes === 0 ? 1 : 0);
  say('Scene complete — every difference found', 6);
  playWin();
}
function loseScene(reason) {
  state.phase = 'lost';
  state.loseReason = reason;
  say(reason + ' — ' + remainingCount() + ' still hiding', 6);
  playLose();
}
export function tick(dt) {
  state.clock += dt;
  updateEffects(dt);
  if (state.phase !== 'playing' || state.frozen) return;
  if (state.mode === 'zen') return;
  if (state.mode === 'blitz') {
    state.blitzLeft -= dt;
    const bw = Math.ceil(state.blitzLeft);
    if (bw <= 10 && bw >= 1 && bw !== state.lastTickSecond) {
      state.lastTickSecond = bw;
      playTick();
    }
    if (state.blitzLeft <= 0) {
      state.blitzLeft = 0;
      state.blitzScore += state.score;
      loseScene('Blitz clock done');
    }
    return;
  }
  state.timeLeft -= dt;
  const whole = Math.ceil(state.timeLeft);
  if (whole <= 10 && whole >= 1 && whole !== state.lastTickSecond) {
    state.lastTickSecond = whole;
    playTick();
  }
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    loseScene('Out of time');
  }
}
export function hintActive() {
  return state.hintTarget && state.clock < state.hintUntil ? state.hintTarget : null;
}
export function statusLine() {
  return state.scene.name + ': found ' + foundCount() + ' of ' + state.active.length +
    ', ' + remainingCount() + ' to go, score ' + state.score;
}
