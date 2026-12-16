// Twinlight Atelier layout and tuning constants, shared by render, input and shots.
export const VIEW_W = 1280;
export const VIEW_H = 800;
// The two twin pictures: large, side by side, filling most of the frame.
export const PANEL = { leftX: 14, rightX: 658, y: 86, w: 608, h: 512 };
export const HUD_H = 76;
// Twelve scene cards in two rows of six under the twins.
export const STRIP = { y: 606, cardW: 200, cardH: 58, gap: 8, x: 14, rowGap: 6, perRow: 6 };
export function stripCard(i) {
  const col = i % STRIP.perRow;
  const row = Math.floor(i / STRIP.perRow);
  return {
    x: STRIP.x + col * (STRIP.cardW + STRIP.gap),
    y: STRIP.y + row * (STRIP.cardH + STRIP.rowGap),
    w: STRIP.cardW, h: STRIP.cardH,
  };
}
// Mode pills along the bottom edge: Classic, Blitz and Zen.
export const MODES = [
  { id: 'classic', label: 'CLASSIC', x: 14, y: 740, w: 118, h: 40 },
  { id: 'blitz', label: 'BLITZ 90s', x: 140, y: 740, w: 118, h: 40 },
  { id: 'zen', label: 'ZEN', x: 266, y: 740, w: 88, h: 40 },
];
export const BUTTONS = {
  hint: { x: 1042, y: 14, w: 98, h: 48, label: 'HINT' },
  pause: { x: 1148, y: 14, w: 44, h: 48, label: 'II' },
  mute: { x: 1200, y: 14, w: 66, h: 48, label: 'SOUND' },
  next: { x: 545, y: 470, w: 190, h: 52, label: 'NEXT SCENE' },
  retry: { x: 545, y: 470, w: 190, h: 52, label: 'TRY AGAIN' },
  resume: { x: 545, y: 430, w: 190, h: 52, label: 'RESUME' },
};
export const TUNING = {
  lives: 3,
  hints: 2,
  maxHints: 3,
  hintEveryFinds: 5,     // a hint is earned back every five finds
  wrongTimePenalty: 12,      // Classic, scenes under 3 stars (2:00 clock)
  wrongTimePenaltyHard: 5,   // Classic, 3 stars and up (0:30 clock)
  classicSecondsEasy: 120,   // Classic limit below 3 stars: two minutes
  classicSecondsHard: 30,    // Classic limit at 3 stars and up: half a minute
  hardDifficulty: 3,
  wrongScorePenalty: 40,
  hintScoreCost: 150,
  findScore: 150,
  streakStep: 25,
  feverAt: 5,            // combo of five or more doubles find points
  blitzSeconds: 90,      // one shared clock across scenes in Blitz
  blitzBonusPerFind: 25, // extra points per find in Blitz
  noMistakeBonus: 500,
  timeBonusPerSecond: 5,       // per second to spare on a 2:00 scene
  timeBonusPerSecondHard: 20,  // per second to spare on a 0:30 scene
};
// Warm atelier palette: deep brown-black, cream and bronze. No green lead.
export const PALETTE = {
  ink: '#2e1d16', cream: '#fff6e8', gold: '#ffb43a', bronze: '#c98a3d',
  coral: '#ff5d73', plum: '#3a241c', plumDeep: '#241611', paper: '#f7ead2',
  ember: '#ff8a3d', sage: '#a8b08a',
};
export function panelX(side) { return side === 0 ? PANEL.leftX : PANEL.rightX; }
// Classic clock rule: 3 stars and up gets half a minute, under 3 stars
// gets two minutes. Blitz keeps its shared clock, Zen stays untimed.
export function isHardScene(scene) { return scene.difficulty >= TUNING.hardDifficulty; }
export function classicSecondsFor(scene) {
  return isHardScene(scene) ? TUNING.classicSecondsHard : TUNING.classicSecondsEasy;
}
export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}
