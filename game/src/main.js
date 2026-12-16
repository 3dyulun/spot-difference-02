// Twinlight Atelier boot: canvas sizing, the frame loop, screenshot staging
// via ?shot=1..4 and the ?autotest=1 logic check. Scene photos preload
// first so the twins are photorealistic from the first frame; if a photo
// fails, that scene falls back to the code-drawn painter.
import { VIEW_W, VIEW_H } from './config.js';
import { SCENES } from './scenes.js';
import { preloadPhotos, makePhotoPanel, photosLoadedCount } from './photo.js';
import { state, startScene, tick, statusLine } from './world.js';
import { drawGame } from './render.js';
import { attachInput, handleTap, handleKey } from './input.js';
import { stageShot, runAutopilot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
function resizeCanvas() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.width = Math.round(VIEW_W * scale * (window.devicePixelRatio || 1));
  canvas.height = Math.round(VIEW_H * scale * (window.devicePixelRatio || 1));
  canvas.style.width = Math.round(VIEW_W * scale) + 'px';
  canvas.style.height = Math.round(VIEW_H * scale) + 'px';
  canvas.style.left = Math.round((window.innerWidth - VIEW_W * scale) / 2) + 'px';
  canvas.style.top = Math.round((window.innerHeight - VIEW_H * scale) / 2) + 'px';
  canvas.style.position = 'fixed';
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();
attachInput(canvas);

const params = new URLSearchParams(window.location.search);
const shot = Number.parseInt(params.get('shot') || '0', 10);
const sceneParam = Number.parseInt(params.get('scene') || '0', 10);
startScene(0, 20261215);
state.frozen = true;
status.textContent = 'Loading scene photos…';

let booted = false;
function boot() {
  if (booted) return;
  booted = true;
  if (shot >= 1 && shot <= 4) stageShot(shot);
  else if (sceneParam >= 1 && sceneParam <= SCENES.length) { startScene(sceneParam - 1, 20261215); state.frozen = true; }
  else startScene(0);
  if (params.get('autotest') === '1') {
    const failures = runAutopilot();
    const verdict = failures.length === 0
      ? 'AUTOTEST PASS all scenes winnable, wrong click, hint, win and lose verified, ' +
        photosLoadedCount() + ' of ' + SCENES.length + ' scene photos loaded'
      : 'AUTOTEST FAIL ' + failures.join('; ');
    console.log(verdict);
    status.textContent = verdict;
    document.title = verdict;
    startScene(0, 20261215);
    state.frozen = true;
  }
  if (params.get('verify') === '1') {
    // Maker's pixel check: every difference, applied alone, must change real
    // pixels inside its click radius. Served over http so canvas reads work.
    const report = [];
    for (const scene of SCENES) {
      const base = makePhotoPanel(scene, new Set());
      const bctx = base.getContext('2d');
      const baseData = bctx.getImageData(0, 0, base.width, base.height).data;
      for (const d of scene.diffs) {
        const variant = makePhotoPanel(scene, new Set([d.id]));
        const vctx = variant.getContext('2d');
        const vData = vctx.getImageData(0, 0, variant.width, variant.height).data;
        let changed = 0;
        let changedInRadius = 0;
        for (let y = 0; y < base.height; y++) {
          for (let x = 0; x < base.width; x++) {
            const i = (y * base.width + x) * 4;
            const delta = Math.abs(baseData[i] - vData[i]) +
              Math.abs(baseData[i + 1] - vData[i + 1]) +
              Math.abs(baseData[i + 2] - vData[i + 2]);
            if (delta > 24) {
              changed += 1;
              if (Math.hypot(x - d.x, y - d.y) <= d.r) changedInRadius += 1;
            }
          }
        }
        report.push(scene.id + '/' + d.id + (d.hidden ? ' hidden' : '') +
          ' changed=' + changed + ' inRadius=' + changedInRadius);
      }
    }
    const verdict = 'VERIFY ' + report.join(' | ');
    console.log(verdict);
    status.textContent = verdict;
    document.title = 'VERIFY DONE ' + report.length + ' differences';
    window.TwinlightVerify = report;
  }
}
preloadPhotos(SCENES).then(boot);
// Never hang on a stuck photo: illustration fallback after 5 seconds.
setTimeout(boot, 5000);

let lastMs = performance.now();
let statusClock = 0;
function frame(nowMs) {
  const dt = Math.min(0.05, (nowMs - lastMs) / 1000);
  lastMs = nowMs;
  tick(dt);
  ctx.setTransform(canvas.width / VIEW_W, 0, 0, canvas.height / VIEW_H, 0, 0);
  drawGame(ctx);
  statusClock += dt;
  if (statusClock > 1) {
    statusClock = 0;
    if (booted && !params.get('autotest') && !params.get('verify')) status.textContent = statusLine();
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
// A small handle for the maker's own checks; the game needs nothing external.
window.Twinlight = { state, startScene, stageShot, runAutopilot, handleTap, handleKey };
