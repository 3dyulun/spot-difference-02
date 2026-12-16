// Sparkle bursts, score popups and wrong-click X marks, all in panel space per side.
export const particles = [];
export const popups = [];
export const wrongMarks = [];
const SPARK_COLS = ['#ffd166', '#ff5d73', '#ff8a3d', '#fff6e8', '#c98a3d'];
export function burstAt(x, y, side, count = 26) {
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + Math.random() * 0.4;
    const sp = 60 + Math.random() * 170;
    particles.push({
      x, y, side, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 46,
      life: 0, maxLife: 0.55 + Math.random() * 0.4,
      r: 2.4 + Math.random() * 3.6, col: SPARK_COLS[i % SPARK_COLS.length],
    });
  }
}
export function popupAt(x, y, side, text, col = '#ffd166') {
  popups.push({ x, y, side, text, col, life: 0, maxLife: 1.25 });
}
export function wrongAt(x, y, side) {
  wrongMarks.push({ x, y, side, life: 0, maxLife: 0.85 });
}
export function clearEffects() {
  particles.length = 0; popups.length = 0; wrongMarks.length = 0;
}
export function updateEffects(dt) {
  for (const list of [particles, popups, wrongMarks]) {
    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i];
      p.life += dt;
      if (p.vx !== undefined) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; }
      if (p.life >= p.maxLife) list.splice(i, 1);
    }
  }
}
export function drawEffects(ctx, panelX, panelY) {
  for (const p of particles) {
    const fade = 1 - p.life / p.maxLife;
    ctx.globalAlpha = Math.max(0, fade);
    ctx.fillStyle = p.col;
    ctx.beginPath();
    ctx.arc(panelX(p.side) + p.x, panelY + p.y, p.r * (0.5 + fade * 0.7), 0, 7);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const m of wrongMarks) {
    const fade = 1 - m.life / m.maxLife;
    const shake = Math.sin(m.life * 46) * 5 * fade;
    const x = panelX(m.side) + m.x + shake, y = panelY + m.y;
    ctx.globalAlpha = Math.max(0, fade);
    ctx.strokeStyle = '#ff3355'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 17, y - 17); ctx.lineTo(x + 17, y + 17);
    ctx.moveTo(x + 17, y - 17); ctx.lineTo(x - 17, y + 17);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  ctx.textAlign = 'center';
  for (const p of popups) {
    const t = p.life / p.maxLife;
    ctx.font = '900 27px system-ui, sans-serif';
    const half = ctx.measureText(p.text).width / 2 + 8;
    const x = Math.min(panelX(p.side) + 608 - half, Math.max(panelX(p.side) + half, panelX(p.side) + p.x));
    const y = Math.max(panelY + 26, panelY + p.y - 34 - t * 46);
    ctx.globalAlpha = t < 0.75 ? 1 : 1 - (t - 0.75) / 0.25;
    ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(43,29,51,0.85)';
    ctx.strokeText(p.text, x, y);
    ctx.fillStyle = p.col;
    ctx.fillText(p.text, x, y);
  }
  ctx.globalAlpha = 1;
}
