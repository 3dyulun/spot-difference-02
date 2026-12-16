// Code-drawn vector painters for the six everyday twin pictures. No image
// assets anywhere: every scene is shapes on canvas, painted twice, the right
// twin applying the active difference set so each listed difference is
// genuinely rendered. Hidden-tier differences live inside dense everyday
// patterns: tile grids, jar rows, price tags, book spines, keyboard keys.
import { makeRng } from './random.js';

function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [at, col] of stops) g.addColorStop(at, col);
  return g;
}
function circle(c, x, y, r, fill) { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
function ellipse(c, x, y, rx, ry, fill, rot = 0) {
  c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 7); c.fill();
}
function rect(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
function rrect(c, x, y, w, h, r, fill) {
  c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill();
}
function poly(c, pts, fill) {
  c.fillStyle = fill; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fill();
}
function line(c, x0, y0, x1, y1, col, w) {
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
}
function ringStroke(c, x, y, r, col, w) {
  c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
}
function cloud(c, x, y, s, col) {
  ellipse(c, x, y, 42 * s, 17 * s, col); ellipse(c, x - 30 * s, y + 5 * s, 30 * s, 13 * s, col);
  ellipse(c, x + 32 * s, y + 5 * s, 32 * s, 14 * s, col); ellipse(c, x + 2 * s, y - 11 * s, 28 * s, 15 * s, col);
}
function bird(c, x, y, s, col) {
  c.strokeStyle = col; c.lineWidth = 3.4 * s; c.lineCap = 'round';
  c.beginPath(); c.arc(x - 11 * s, y, 11 * s, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
  c.beginPath(); c.arc(x + 11 * s, y, 11 * s, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
}
function star(c, x, y, r, fill) {
  c.fillStyle = fill; c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
    if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
  }
  c.closePath(); c.fill();
}
function text(c, str, x, y, font, col, align = 'center') {
  c.font = font; c.fillStyle = col; c.textAlign = align; c.textBaseline = 'middle';
  c.fillText(str, x, y);
}
function catFigure(c, x, y, s, col, collar = true) {
  ellipse(c, x, y, 24 * s, 15 * s, col);
  circle(c, x + 19 * s, y - 13 * s, 12 * s, col);
  poly(c, [[x + 10 * s, y - 22 * s], [x + 14 * s, y - 34 * s], [x + 19 * s, y - 23 * s]], col);
  poly(c, [[x + 21 * s, y - 23 * s], [x + 27 * s, y - 34 * s], [x + 30 * s, y - 21 * s]], col);
  c.strokeStyle = col; c.lineWidth = 6 * s; c.lineCap = 'round';
  c.beginPath(); c.arc(x - 25 * s, y - 8 * s, 15 * s, 0.4, 2.4); c.stroke();
  circle(c, x + 23 * s, y - 14 * s, 2 * s, '#241a2e');
  if (collar) {
    c.strokeStyle = '#ffd166'; c.lineWidth = 4 * s;
    c.beginPath(); c.arc(x + 16 * s, y - 6 * s, 9 * s, 0.5, 2.4); c.stroke();
    circle(c, x + 21 * s, y + 3 * s, 3.4 * s, '#ffb43a');
  }
}
function wallClock(c, x, y, r, altMinute) {
  circle(c, x, y, r, '#fff6e8'); ringStroke(c, x, y, r, '#8a5a44', 5);
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    circle(c, x + Math.cos(a) * (r - 7), y + Math.sin(a) * (r - 7), 2, '#8a5a44');
  }
  line(c, x, y, x - r * 0.42, y - r * 0.5, '#2b1d33', 4);
  if (altMinute) line(c, x, y, x + r * 0.62, y + r * 0.18, '#2b1d33', 3.4);
  else line(c, x, y, x + r * 0.66, y - r * 0.2, '#2b1d33', 3.4);
  circle(c, x, y, 3.4, '#c94f5e');
}
function jar(c, x, y, w, h, col, lid, stripe = true) {
  rrect(c, x - w / 2, y - h / 2, w, h, 5, col);
  rect(c, x - w / 2 - 2, y - h / 2 - 8, w + 4, 10, lid);
  rrect(c, x - w / 2 + 4, y - 10, w - 8, 22, 3, 'rgba(255,246,232,0.92)');
  if (stripe) line(c, x - w / 2 + 7, y + 1, x + w / 2 - 7, y + 1, '#c94f5e', 3.4);
  line(c, x - w / 2 + 5, y - h / 2 + 8, x - w / 2 + 5, y + h / 2 - 8, 'rgba(255,255,255,0.45)', 3);
}
function bottle(c, x, y, h, col, cap, stripe = true) {
  rrect(c, x - 11, y - h / 2 + 14, 22, h - 14, 6, col);
  rect(c, x - 5, y - h / 2, 10, 16, col);
  rect(c, x - 7, y - h / 2 - 6, 14, 9, cap);
  rrect(c, x - 8, y - 6, 16, 24, 3, 'rgba(255,246,232,0.92)');
  if (stripe) line(c, x - 6, y + 6, x + 6, y + 6, '#1fb6a6', 3);
}
function mug(c, x, y, col, stripe = true) {
  rrect(c, x - 17, y - 16, 34, 32, 6, col);
  c.strokeStyle = col; c.lineWidth = 6;
  c.beginPath(); c.arc(x + 21, y, 10, -1.2, 1.2); c.stroke();
  ellipse(c, x, y - 16, 17, 5, '#6b4630');
  if (stripe) line(c, x - 17, y + 4, x + 17, y + 4, 'rgba(255,246,232,0.9)', 4);
}
function plantPot(c, x, y, s, missingLeaf = false) {
  poly(c, [[x - 16 * s, y], [x + 16 * s, y], [x + 12 * s, y + 24 * s], [x - 12 * s, y + 24 * s]], '#c96a3a');
  rect(c, x - 18 * s, y - 6 * s, 36 * s, 9 * s, '#b85c38');
  const leaves = [[-20, -26, -0.7], [-9, -36, -0.3], [4, -40, 0.1], [16, -32, 0.5], [24, -20, 0.9], [-26, -12, -1.1]];
  leaves.forEach(([dx, dy, rot], i) => {
    if (missingLeaf && i === 2) return;
    ellipse(c, x + dx * s, y + dy * s, 13 * s, 6 * s, i % 2 ? '#2e9e6b' : '#37b878', rot);
  });
}
function flowerHead(c, x, y, r, petal, skipPetal = -1) {
  for (let i = 0; i < 6; i++) {
    if (i === skipPetal) continue;
    const a = i * Math.PI / 3;
    circle(c, x + Math.cos(a) * r * 0.75, y + Math.sin(a) * r * 0.75, r * 0.55, petal);
  }
  circle(c, x, y, r * 0.42, '#ffd166');
}
function glow(c, x, y, r, strength) {
  const g = c.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, 'rgba(255,209,102,' + strength + ')');
  g.addColorStop(1, 'rgba(255,209,102,0)');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
}
function speckle(c, rng, n, x0, y0, w, h, cols, rMax) {
  for (let i = 0; i < n; i++) circle(c, x0 + rng() * w, y0 + rng() * h, 1 + rng() * rMax, cols[i % cols.length]);
}
function vignette(c) {
  const g = c.createRadialGradient(304, 250, 270, 304, 256, 480);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(36,20,40,0.16)');
  c.fillStyle = g; c.fillRect(0, 0, 608, 512);
}

// ---- Scene 1: Kitchen Counter ----------------------------------------------
function paintKitchen(c, alt) {
  const rng = makeRng(1101);
  rect(c, 0, 0, 608, 512, grad(c, 0, 0, 0, 512, [[0, '#fff1dc'], [0.6, '#ffe3c2'], [1, '#f2c99a']]));
  // window with morning sky
  rrect(c, 52, 48, 176, 168, 8, '#8a5a44');
  rect(c, 62, 58, 156, 148, grad(c, 0, 58, 0, 206, [[0, '#bfe3ff'], [1, '#ffe9bd']]));
  circle(c, 104, 102, 24, '#ffd98a');
  cloud(c, 168, 92, 0.5, 'rgba(255,255,255,0.95)'); cloud(c, 112, 150, 0.42, 'rgba(255,255,255,0.85)');
  bird(c, 176, 140, 0.55, '#7a6a8a');
  line(c, 140, 58, 140, 206, '#8a5a44', 6); line(c, 62, 132, 218, 132, '#8a5a44', 6);
  rect(c, 44, 212, 192, 12, '#a9714f');
  plantPot(c, 150, 196, 0.85, alt.has('plant'));
  plantPot(c, 84, 200, 0.62, false);
  wallClock(c, 272, 92, 34, alt.has('clock'));
  // note board: shopping lists held by a grid of magnets, one magnet gone
  rrect(c, 252, 168, 88, 108, 6, '#7a8a99');
  rrect(c, 258, 174, 76, 96, 4, '#e8f0f2');
  for (const [nx, ny] of [[266, 182], [296, 182], [266, 218], [296, 218]]) {
    rrect(c, nx, ny, 26, 32, 2, '#fff6e8');
    line(c, nx + 4, ny + 10, nx + 22, ny + 10, 'rgba(90,90,120,0.6)', 2);
    line(c, nx + 4, ny + 18, nx + 19, ny + 18, 'rgba(90,90,120,0.6)', 2);
    line(c, nx + 4, ny + 26, nx + 22, ny + 26, 'rgba(90,90,120,0.6)', 2);
  }
  for (const [mx, my] of [[268, 184], [292, 184], [316, 184], [268, 216], [292, 216], [316, 216], [268, 248], [292, 248], [316, 248]]) {
    if (mx === 292 && my === 216 && alt.has('magnet')) continue;
    circle(c, mx, my, 5, ['#ff5d73', '#ffb43a', '#1fb6a6'][(mx + my) % 3]);
  }
  // spice shelf: six jars in a row, one label stripe missing
  rect(c, 340, 178, 256, 10, '#a9714f');
  const spiceCols = ['#e86a3a', '#f2b53a', '#c94f5e', '#7ab648', '#e8d8a0', '#b85c38'];
  [360, 400, 440, 480, 520, 560].forEach((jx, i) => {
    jar(c, jx, 148, 30, 50, spiceCols[i], '#6b4630', !(jx === 480 && alt.has('jarlabel')));
  });
  // tiled backsplash: a whole grid, one tile a shade darker
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 16; col++) {
      const tx = col * 38, ty = 252 + row * 26;
      let fill = (row + col) % 2 ? '#b7e0d2' : '#a3d4c4';
      if (col === 14 && row === 1 && alt.has('tile')) fill = '#8fc4b2';
      rect(c, tx + 1, ty + 1, 36, 24, fill);
    }
  }
  // hanging rail of utensils over the tiles
  line(c, 348, 240, 596, 240, '#6b4630', 5);
  for (const ux of [380, 430, 480, 530]) circle(c, ux, 240, 4, '#6b4630');
  line(c, 380, 240, 380, 282, '#8a8a99', 5); ellipse(c, 380, 296, 13, 16, '#b8bcc8');
  if (!alt.has('utensil')) {
    line(c, 430, 240, 430, 276, '#8a5a44', 5);
    rrect(c, 416, 276, 28, 34, 6, '#e86a3a');
    line(c, 424, 284, 424, 302, 'rgba(255,246,232,0.7)', 3);
    line(c, 436, 284, 436, 302, 'rgba(255,246,232,0.7)', 3);
  }
  line(c, 480, 240, 480, 268, '#8a8a99', 5);
  for (const dx of [-11, -4, 4, 11]) {
    c.strokeStyle = '#b8bcc8'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(480, 268); c.quadraticCurveTo(480 + dx * 1.6, 292, 480 + dx, 312); c.stroke();
  }
  line(c, 530, 240, 522, 300, '#8a8a99', 4); line(c, 530, 240, 538, 300, '#8a8a99', 4);
  ellipse(c, 521, 306, 7, 11, '#b8bcc8'); ellipse(c, 539, 306, 7, 11, '#b8bcc8');
  // stove, pot and steam
  rect(c, 52, 344, 152, 14, '#4a4a5a');
  for (const bx of [84, 128, 172]) ringStroke(c, bx, 351, 13, '#2b2b38', 4);
  rrect(c, 92, 300, 72, 46, 8, '#c94f5e');
  rect(c, 88, 292, 80, 12, '#8f3542'); circle(c, 128, 288, 7, '#ffd166');
  line(c, 92, 316, 76, 316, '#8f3542', 6); line(c, 164, 316, 180, 316, '#8f3542', 6);
  cloud(c, 128, 268, 0.42, 'rgba(255,255,255,0.85)');
  if (!alt.has('steam')) cloud(c, 140, 240, 0.32, 'rgba(255,255,255,0.7)');
  // kettle
  ellipse(c, 232, 332, 30, 24, '#1fb6a6');
  poly(c, [[258, 322], [282, 306], [264, 338]], '#178a7d');
  c.strokeStyle = '#178a7d'; c.lineWidth = 6;
  c.beginPath(); c.arc(232, 318, 22, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
  circle(c, 232, 306, 6, '#2b1d33');
  // counter top and cabinets with a grid of drawer knobs
  rect(c, 0, 356, 608, 18, '#b07a4a'); rect(c, 0, 356, 608, 5, '#c98d54');
  rect(c, 0, 374, 608, 138, '#7a9e8a');
  for (const dx of [24, 216, 408]) {
    for (const dy of [382, 450]) {
      rrect(c, dx, dy, 176, 54, 6, '#8ab09a');
      const kx = dx + 88, ky = dy + 27;
      circle(c, kx, ky, 8, kx === 496 && dy === 382 && alt.has('knob') ? '#a8874e' : '#ffd166');
      ringStroke(c, kx, ky, 8, 'rgba(60,80,60,0.5)', 2);
    }
  }
  // tea towel over the counter edge, one stripe missing
  rrect(c, 62, 360, 44, 74, 5, '#fff6e8');
  line(c, 62, 382, 106, 382, '#ff5d73', 5);
  if (!alt.has('towel')) line(c, 62, 398, 106, 398, '#ff5d73', 5);
  line(c, 62, 414, 106, 414, '#1fb6a6', 5);
  // bread board and loaf, one groove missing
  rrect(c, 292, 356, 96, 14, 6, '#d9a05f');
  ellipse(c, 340, 348, 44, 24, '#e8a558');
  ellipse(c, 340, 340, 40, 18, '#f2bc78');
  for (const gx of [318, 338, 358]) {
    if (gx === 338 && alt.has('bread')) continue;
    line(c, gx - 7, 330, gx + 5, 344, 'rgba(160,95,40,0.75)', 4);
  }
  line(c, 398, 362, 428, 350, '#b8bcc8', 5); line(c, 428, 350, 442, 344, '#6b4630', 6);
  // fruit bowl: one apple turns green among the reds
  ellipse(c, 452, 366, 58, 16, '#4a6a8a');
  poly(c, [[400, 358], [504, 358], [486, 378], [418, 378]], '#5d84a8');
  [[424, '#e14b5a'], [452, '#ff8c42'], [480, alt.has('apple') ? '#9ec94f' : '#e14b5a']].forEach(([ax, col]) => {
    circle(c, ax, 344, 17, col);
    line(c, ax, 330, ax + 3, 320, '#6b4630', 3.4);
    ellipse(c, ax + 9, 324, 8, 4, '#37b878', -0.5);
  });
  circle(c, 452, 330, 15, '#ffd166');
  mug(c, 545, 362, '#ff5d73', !alt.has('mug'));
  speckle(c, rng, 36, 0, 380, 608, 126, ['rgba(255,255,255,0.18)'], 2);
  vignette(c);
}

// ---- Scene 2: Street Market -------------------------------------------------
function paintMarket(c, alt) {
  const rng = makeRng(2202);
  rect(c, 0, 0, 608, 512, grad(c, 0, 0, 0, 512, [[0, '#ffe9bd'], [0.55, '#ffd9a0'], [1, '#e8a85c']]));
  // buildings behind the stall
  for (const [bx, bw, bh, col] of [[0, 120, 210, '#e8b48a'], [452, 156, 190, '#dfa878'], [130, 90, 150, '#f0c49a']]) {
    rect(c, bx, 300 - bh, bw, bh, col);
    for (let wy = 300 - bh + 22; wy < 272; wy += 42) {
      for (let wx = bx + 16; wx < bx + bw - 18; wx += 36) rect(c, wx, wy, 20, 26, 'rgba(90,70,90,0.55)');
    }
  }
  // striped awning: sixteen stripes, one a shade darker
  for (let i = 0; i < 16; i++) {
    const sx = 8 + i * 37;
    let fill = i % 2 ? '#fff1dc' : '#e14b5a';
    if (i === 12 && alt.has('awning')) fill = '#c9404f';
    poly(c, [[sx, 132], [sx + 37, 132], [sx + 30, 40], [sx + 7, 40]], fill);
    circle(c, sx + 18, 134, 18, fill);
  }
  rect(c, 0, 28, 608, 16, '#8a5a44');
  line(c, 30, 132, 30, 356, '#6b4630', 9); line(c, 578, 132, 578, 356, '#6b4630', 9);
  // hanging price tags in a row, one blank; sign in the middle
  for (const tx of [80, 140, 200, 388, 448, 508]) {
    line(c, tx, 140, tx, 150, 'rgba(90,55,30,0.7)', 2.4);
    rrect(c, tx - 17, 148, 34, 26, 4, '#fff6e8');
    circle(c, tx, 154, 3, '#c94f5e');
    if (!(tx === 388 && alt.has('pricetag'))) {
      line(c, tx - 10, 162, tx + 10, 162, 'rgba(90,70,50,0.75)', 3);
      line(c, tx - 7, 169, tx + 7, 169, 'rgba(90,70,50,0.55)', 2.6);
    }
  }
  rrect(c, 228, 136, 152, 46, 8, '#7a4a3a');
  if (!alt.has('sign')) star(c, 248, 159, 11, '#ffd166');
  text(c, 'MARKET', 316, 160, '900 27px Georgia, serif', '#fff6e8');
  // lanterns either side, one dimmer
  for (const [lx, dim] of [[96, alt.has('lantern')], [512, false]]) {
    line(c, lx, 150, lx, 178, '#6b4630', 3.4);
    ellipse(c, lx, 198, 19, 23, dim ? '#e8b48a' : '#ffb43a');
    for (const dx of [-11, 0, 11]) line(c, lx + dx, 178, lx + dx, 218, 'rgba(160,80,30,0.55)', 2.4);
    glow(c, lx, 198, dim ? 34 : 58, dim ? 0.14 : 0.4);
  }
  // side shelves: preserve jars left, bottles right in a row
  rect(c, 24, 306, 104, 9, '#a9714f');
  [44, 64, 92].forEach((jx, i) => {
    jar(c, jx, 282, 26, 42, ['#e86a3a', '#c94f5e', '#f2b53a'][i],
      jx === 64 && alt.has('jar') ? '#c9a87a' : '#6b4630', true);
  });
  rect(c, 484, 306, 112, 9, '#a9714f');
  [508, 548, 580].forEach((bx, i) => {
    bottle(c, bx, 280, 52, ['#7ab648', '#1fb6a6', '#e8a558'][i], '#c94f5e',
      !(bx === 548 && alt.has('bottlelabel')));
  });
  // weighing scale in the middle, needle creeps
  line(c, 304, 356, 304, 300, '#8a8a99', 8);
  ellipse(c, 304, 252, 44, 12, '#b8bcc8');
  circle(c, 286, 240, 13, '#e14b5a'); circle(c, 310, 236, 13, '#ff8c42'); circle(c, 326, 244, 11, '#e14b5a');
  circle(c, 304, 300, 31, '#fff6e8'); ringStroke(c, 304, 300, 31, '#8a8a99', 5);
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * 0.75 + i * Math.PI / 6;
    circle(c, 304 + Math.cos(a) * 23, 300 + Math.sin(a) * 23, 2, '#8a8a99');
  }
  if (alt.has('scale')) line(c, 304, 300, 322, 286, '#c94f5e', 4);
  else line(c, 304, 300, 316, 282, '#c94f5e', 4);
  circle(c, 304, 300, 4, '#2b1d33');
  rrect(c, 268, 344, 72, 14, 5, '#8a8a99');
  // stall counter and crates of produce
  rect(c, 16, 356, 576, 156, '#a9714f');
  rect(c, 16, 356, 576, 14, '#c98d54');
  for (let i = 0; i < 8; i++) line(c, 16, 386 + i * 16, 592, 386 + i * 16, 'rgba(90,55,30,0.35)', 2.6);
  // orange crate: a grid of oranges, one green
  rrect(c, 36, 364, 192, 62, 5, '#c98d54');
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 6; col++) {
      const ox = 62 + col * 30, oy = 384 + row * 26;
      const green = col === 4 && row === 0 && alt.has('orange');
      circle(c, ox, oy, 14, green ? '#9ec94f' : (row + col) % 2 ? '#ff8c42' : '#f27a2e');
      ellipse(c, ox + 5, oy - 13, 6, 3.4, '#37b878', -0.5);
    }
  }
  line(c, 36, 396, 228, 396, 'rgba(90,55,30,0.55)', 4);
  // cabbage crate, one leaf line missing
  rrect(c, 330, 364, 150, 62, 5, '#b87f42');
  [[362, 388], [402, 384], [442, 388], [382, 408], [422, 408]].forEach(([cx, cy], i) => {
    circle(c, cx, cy, 19, i % 2 ? '#9ec94f' : '#7ab648');
    c.strokeStyle = 'rgba(70,120,40,0.65)'; c.lineWidth = 2.6;
    c.beginPath(); c.arc(cx, cy, 12, 0.4, 2.6); c.stroke();
    if (!(cx === 442 && alt.has('cabbage'))) {
      c.beginPath(); c.arc(cx, cy, 6, 2.8, 5.2); c.stroke();
    }
  });
  // flower bucket, one flower missing
  poly(c, [[488, 398], [540, 398], [532, 438], [496, 438]], '#4a6a8a');
  for (const [fx, fy, col] of [[496, 378, '#ff8fab'], [514, 366, '#ffb43a'], [532, 378, '#ff5d73'], [505, 392, '#c97ad8'], [524, 392, '#ff8fab']]) {
    if (fx === 532 && alt.has('flower')) continue;
    line(c, fx, fy + 8, 514, 400, '#2e7a52', 3);
    flowerHead(c, fx, fy, 11, col);
  }
  // lower crate with slats, one slat segment darker
  rrect(c, 36, 434, 192, 66, 5, '#bd8148');
  for (const sy of [448, 464, 480]) line(c, 40, sy, 224, sy, 'rgba(90,55,30,0.55)', 5);
  if (alt.has('crateslat')) rect(c, 100, 447, 64, 10, 'rgba(120,70,35,0.85)');
  for (const vx of [52, 132, 212]) line(c, vx, 434, vx, 500, 'rgba(90,55,30,0.45)', 5);
  circle(c, 84, 472, 12, '#e14b5a'); circle(c, 180, 472, 12, '#ff8c42');
  // woven basket, one weave stripe missing
  poly(c, [[386, 438], [518, 438], [500, 500], [404, 500]], '#d9a05f');
  for (const wy of [452, 468, 484]) {
    if (wy === 452 && alt.has('basket')) continue;
    line(c, 392, wy, 512, wy, 'rgba(140,90,40,0.65)', 4);
  }
  for (let i = 0; i < 6; i++) line(c, 404 + i * 20, 438, 412 + i * 17, 500, 'rgba(140,90,40,0.45)', 3.4);
  circle(c, 424, 432, 14, '#f2b53a'); circle(c, 452, 426, 15, '#e14b5a'); circle(c, 480, 432, 14, '#9ec94f');
  speckle(c, rng, 30, 16, 440, 576, 66, ['rgba(255,240,210,0.35)'], 2.2);
  vignette(c);
}

// ---- Scene 3: Cosy Living Room ----------------------------------------------
function paintLiving(c, alt) {
  const rng = makeRng(3303);
  rect(c, 0, 0, 608, 512, grad(c, 0, 0, 0, 512, [[0, '#f7e3c8'], [0.62, '#f0d0aa'], [1, '#c98d5f']]));
  rect(c, 0, 402, 608, 110, '#b07a4a');
  for (let i = 0; i < 7; i++) line(c, 0, 416 + i * 15, 608, 416 + i * 15, 'rgba(90,55,30,0.4)', 2.6);
  // window with dotted curtains, one dot missing in the pattern
  rrect(c, 36, 52, 140, 252, 8, '#8a5a44');
  rect(c, 46, 62, 120, 232, grad(c, 0, 62, 0, 294, [[0, '#ffe3b3'], [1, '#ffb98a']]));
  circle(c, 128, 112, 22, '#ffd98a');
  cloud(c, 92, 160, 0.45, 'rgba(255,255,255,0.9)');
  for (const cx of [36, 140]) {
    poly(c, [[cx, 52], [cx + 36, 52], [cx + 28, 304], [cx, 304]], '#c94f5e');
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < 2; col++) {
        const dx = cx + 12 + col * 16, dy = 86 + row * 32;
        if (cx === 36 && dx === 64 && dy === 150 && alt.has('curtaindot')) continue;
        circle(c, dx, dy, 3.6, 'rgba(255,246,232,0.85)');
      }
    }
  }
  rect(c, 30, 44, 152, 10, '#6b4630');
  // big picture: a little landscape, its sun can vanish
  rrect(c, 232, 70, 136, 100, 6, '#8a5a44');
  rect(c, 240, 78, 120, 84, grad(c, 0, 78, 0, 162, [[0, '#bfe3ff'], [1, '#ffe9bd']]));
  if (!alt.has('picture')) circle(c, 278, 104, 15, '#ffb43a');
  poly(c, [[240, 162], [292, 116], [330, 162]], '#7ab648');
  poly(c, [[296, 162], [338, 124], [360, 162]], '#5d9e4a');
  wallClock(c, 392, 96, 28, alt.has('clock'));
  // small picture with a star
  rrect(c, 364, 142, 56, 56, 5, '#8a5a44');
  rect(c, 370, 148, 44, 44, '#27305e');
  if (!alt.has('frame')) star(c, 392, 170, 13, '#ffd166');
  circle(c, 380, 158, 2.4, '#fff'); circle(c, 404, 182, 2.4, '#fff');
  // bookshelf: rows of books, one spine stripe missing
  rrect(c, 470, 116, 126, 292, 6, '#8a5a44');
  const bookCols = ['#c94f5e', '#1fb6a6', '#ffb43a', '#4a6a8a', '#7ab648', '#c97ad8', '#e86a3a'];
  [190, 262, 334].forEach((shelfY, row) => {
    let bx = 482;
    let i = 0;
    while (bx < 578) {
      const bw = 15 + ((row * 7 + i * 5) % 9);
      const bh = 44 + ((row * 3 + i * 7) % 10);
      rect(c, bx, shelfY - bh, bw, bh, bookCols[(row + i) % bookCols.length]);
      const isTarget = row === 0 && bx === 500;
      if (!(isTarget && alt.has('bookspine'))) {
        line(c, bx + 3, shelfY - 14, bx + bw - 3, shelfY - 14, 'rgba(255,246,232,0.85)', 3);
      }
      bx += bw + 3; i++;
    }
    rect(c, 476, shelfY, 114, 8, '#6e4630');
  });
  plantPot(c, 532, 368, 0.8, false);
  rect(c, 476, 398, 114, 8, '#6e4630');
  // floor lamp between sofa and shelf, glow turned down
  line(c, 440, 420, 440, 300, '#6b4630', 6);
  ellipse(c, 440, 424, 20, 6, '#6b4630');
  poly(c, [[414, 300], [466, 300], [454, 252], [426, 252]], alt.has('lamp') ? '#e8c9a0' : '#ffd9a0');
  glow(c, 440, 286, alt.has('lamp') ? 38 : 72, alt.has('lamp') ? 0.13 : 0.38);
  // sofa with cushions, throw and cat
  rrect(c, 128, 282, 304, 96, 22, '#2e7f8a');
  rrect(c, 112, 322, 44, 98, 18, '#2a7280');
  rrect(c, 404, 322, 44, 98, 18, '#2a7280');
  rrect(c, 150, 356, 128, 52, 14, '#35919e');
  rrect(c, 282, 356, 128, 52, 14, '#35919e');
  rect(c, 128, 408, 304, 16, '#256a75');
  for (const lx of [148, 412]) rect(c, lx, 424, 10, 18, '#6b4630');
  // cushion with buttons, one missing
  rrect(c, 204, 308, 68, 68, 14, '#ffb43a');
  for (const [bx, by] of [[222, 326], [254, 326], [222, 358], [254, 358]]) circle(c, bx, by, 4, '#c47f1a');
  if (!alt.has('cushion')) circle(c, 238, 342, 5, '#c47f1a');
  rrect(c, 292, 312, 60, 60, 14, '#ff8fab');
  circle(c, 322, 342, 5, '#d95f7d');
  // throw blanket over the seat, one stripe missing
  poly(c, [[306, 356], [368, 356], [360, 424], [314, 424]], '#e14b5a');
  line(c, 308, 376, 366, 376, 'rgba(255,246,232,0.9)', 5);
  if (!alt.has('throw')) line(c, 311, 396, 363, 396, 'rgba(255,246,232,0.9)', 5);
  line(c, 314, 414, 361, 414, '#ffd166', 5);
  catFigure(c, 170, 368, 1.05, '#3a2c40', !alt.has('cat'));
  // floor plant
  plantPot(c, 64, 396, 1.35, alt.has('plant'));
  // rug with a row of diamonds, one darker
  ellipse(c, 304, 472, 238, 38, '#c94f5e');
  ellipse(c, 304, 472, 214, 30, '#d95f6e');
  [100, 180, 260, 340, 420, 500].forEach((dx, i) => {
    const fill = dx === 180 && alt.has('rugdot') ? '#b87a52' : '#ffd166';
    poly(c, [[dx, 462], [dx + 15, 478], [dx, 494], [dx - 15, 478]], fill);
  });
  // coffee table: mug, book, and a remote whose button grid loses one
  rrect(c, 208, 424, 204, 16, 7, '#8a5a44');
  for (const lx of [226, 386]) rect(c, lx, 440, 9, 34, '#6e4630');
  mug(c, 286, 438, '#1fb6a6', !alt.has('mug'));
  rrect(c, 224, 430, 44, 12, 3, '#4a6a8a');
  rect(c, 224, 430, 44, 4, '#ffd166');
  rrect(c, 338, 424, 36, 30, 8, '#2b2b38');
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const bx = 346 + col * 10, by = 431 + row * 8;
      if (row === 1 && col === 1 && alt.has('remote')) continue;
      circle(c, bx, by, 3, row === 0 && col === 0 ? '#ff5d73' : '#c8ccd8');
    }
  }
  speckle(c, rng, 26, 0, 410, 608, 96, ['rgba(255,240,210,0.3)'], 2);
  vignette(c);
}

// ---- Scene 4: Café Table -----------------------------------------------------
function paintCafe(c, alt) {
  const rng = makeRng(4404);
  rect(c, 0, 0, 608, 512, grad(c, 0, 0, 0, 512, [[0, '#f2dfc4'], [0.6, '#e8cba4'], [1, '#b07a4a']]));
  rect(c, 0, 430, 608, 82, '#9c6a3e');
  for (let i = 0; i < 6; i++) line(c, 0, 442 + i * 13, 608, 442 + i * 13, 'rgba(90,55,30,0.4)', 2.4);
  // pendant lamps in a row, one dimmer
  [152, 304, 456].forEach((px) => {
    const dim = px === 456 && alt.has('pendant');
    line(c, px, 0, px, 62, '#4a3a30', 4);
    poly(c, [[px - 30, 96], [px + 30, 96], [px + 14, 60], [px - 14, 60]], dim ? '#8a7a68' : '#2e7f8a');
    circle(c, px, 100, 9, dim ? '#d9c9a8' : '#ffd166');
    glow(c, px, 104, dim ? 36 : 70, dim ? 0.12 : 0.38);
  });
  // menu board, one star missing beside an item
  rrect(c, 48, 76, 160, 150, 8, '#33413a');
  rrect(c, 56, 84, 144, 134, 5, '#3d4f45');
  text(c, 'MENU', 128, 104, '900 24px Georgia, serif', '#ffe9b8');
  for (let i = 0; i < 4; i++) {
    const my = 132 + i * 24;
    line(c, 74, my, 140, my, 'rgba(255,246,232,0.85)', 4);
    line(c, 156, my, 182, my, 'rgba(255,209,102,0.9)', 4);
    if (i === 1 && !alt.has('menu')) star(c, 128, my - 12, 8, '#ffd166');
  }
  // window behind the table with a bird outside
  rrect(c, 248, 64, 168, 156, 8, '#8a5a44');
  rect(c, 258, 74, 148, 136, grad(c, 0, 74, 0, 210, [[0, '#bfe3ff'], [1, '#ffe9bd']]));
  circle(c, 372, 104, 18, '#ffd98a');
  cloud(c, 306, 104, 0.45, 'rgba(255,255,255,0.95)');
  if (!alt.has('windowbird')) bird(c, 330, 140, 0.8, '#5d6a8a');
  bird(c, 282, 168, 0.55, '#5d6a8a');
  line(c, 332, 74, 332, 210, '#8a5a44', 6); line(c, 258, 142, 406, 142, '#8a5a44', 6);
  plantPot(c, 292, 196, 0.62, false);
  // shelf of cups, one stripe missing
  rect(c, 448, 216, 148, 9, '#a9714f');
  [476, 512, 548, 580].forEach((cx, i) => {
    mug(c, cx, 196, ['#ff8fab', '#1fb6a6', '#ffb43a', '#4a6a8a'][i],
      !(cx === 548 && alt.has('cupstripe')));
  });
  rect(c, 448, 292, 148, 9, '#a9714f');
  [472, 508, 544, 578].forEach((jx, i) => {
    jar(c, jx, 264, 28, 46, ['#e8d8a0', '#c94f5e', '#7ab648', '#e86a3a'][i], '#6b4630', true);
  });
  // chair at the left of the table, cushion button missing
  rrect(c, 58, 330, 76, 96, 16, '#2e7f8a');
  rrect(c, 58, 410, 92, 22, 10, '#35919e');
  for (const lx of [70, 132]) rect(c, lx, 432, 9, 52, '#6b4630');
  for (const [bx, by] of [[80, 356], [112, 356], [80, 392], [112, 392]]) circle(c, bx, by, 4, '#256a75');
  if (!alt.has('chair')) circle(c, 96, 374, 5, '#256a75');
  // the table itself
  ellipse(c, 330, 420, 238, 74, '#a9714f');
  ellipse(c, 330, 412, 238, 74, '#c98d54');
  ellipse(c, 330, 412, 210, 62, '#d9a05f');
  rect(c, 318, 470, 24, 42, '#6e4630');
  // croissant on a plate, one groove missing
  ellipse(c, 196, 396, 52, 16, '#fff6e8');
  ellipse(c, 196, 382, 40, 19, '#e8a558');
  for (const gx of [174, 196, 218]) {
    if (gx === 196 && alt.has('croissant')) continue;
    c.strokeStyle = 'rgba(160,95,40,0.8)'; c.lineWidth = 4;
    c.beginPath(); c.arc(gx, 382, 13, -1.1, 1.1); c.stroke();
  }
  // teapot with steam
  ellipse(c, 304, 368, 46, 34, '#c94f5e');
  poly(c, [[346, 356], [380, 338], [356, 376]], '#a83a48');
  c.strokeStyle = '#a83a48'; c.lineWidth = 8;
  c.beginPath(); c.arc(262, 366, 20, Math.PI * 0.55, Math.PI * 1.5); c.stroke();
  ellipse(c, 304, 338, 24, 10, '#e14b5a'); circle(c, 304, 330, 7, '#ffd166');
  cloud(c, 304, 308, 0.4, 'rgba(255,255,255,0.85)');
  if (!alt.has('teapot')) cloud(c, 320, 284, 0.3, 'rgba(255,255,255,0.7)');
  ellipse(c, 304, 404, 52, 10, 'rgba(90,55,30,0.25)');
  // vase of flowers, one petal missing
  poly(c, [[380, 356], [404, 356], [398, 402], [386, 402]], '#1fb6a6');
  for (const [fx, fy, col] of [[372, 308, '#ff8fab'], [392, 292, '#ffb43a'], [412, 308, '#ff5d73']]) {
    line(c, fx, fy + 10, 392, 358, '#2e7a52', 3.4);
    flowerHead(c, fx, fy, 14, col, fx === 392 && alt.has('flower') ? 1 : -1);
  }
  // cake stand: cherry on top, a row of macarons below, one missing
  line(c, 452, 404, 452, 438, '#8a8a99', 7);
  ellipse(c, 452, 442, 34, 8, '#b8bcc8');
  ellipse(c, 452, 398, 62, 13, '#fff6e8');
  const macCols = ['#ff8fab', '#9ec94f', '#c97ad8', '#ffb43a', '#7fc4d8'];
  [412, 432, 452, 472, 492].forEach((mx, i) => {
    if (mx === 452 && alt.has('macaron')) return;
    ellipse(c, mx, 382, 11, 8, macCols[i]);
    line(c, mx - 11, 382, mx + 11, 382, 'rgba(255,246,232,0.9)', 3);
  });
  ellipse(c, 452, 362, 44, 10, '#fff6e8');
  rrect(c, 424, 330, 56, 30, 8, '#f7ead2');
  rect(c, 424, 330, 56, 10, '#ff8fab');
  if (!alt.has('cherry')) { circle(c, 452, 324, 9, '#c9183a'); line(c, 452, 316, 458, 306, '#2e7a52', 3); }
  // sugar bowl with a stack of cubes, one cube missing
  ellipse(c, 176, 452, 34, 14, '#4a6a8a');
  poly(c, [[148, 444], [204, 444], [194, 464], [158, 464]], '#5d84a8');
  for (const [sx, sy] of [[162, 438], [178, 438], [194, 438], [170, 426], [186, 426]]) {
    if (sx === 178 && sy === 438 && alt.has('sugar')) continue;
    rrect(c, sx - 8, sy - 8, 16, 16, 3, '#fff6e8');
    ringStroke(c, sx, sy, 8, 'rgba(160,140,120,0.5)', 1.6);
  }
  // cup, saucer and spoon
  ellipse(c, 252, 458, 36, 10, '#fff6e8');
  mug(c, 244, 442, '#ffb43a', true);
  if (!alt.has('spoon')) {
    line(c, 262, 462, 288, 446, '#b8bcc8', 4);
    ellipse(c, 292, 443, 8, 5, '#c8ccd8', -0.6);
  }
  // morning newspaper, one line missing
  c.save(); c.translate(452, 452); c.rotate(-0.06);
  rrect(c, -62, -30, 124, 60, 4, '#f7f0e0');
  rect(c, -62, -30, 124, 14, '#33415e');
  text(c, 'DAILY', 0, -22, '900 13px Georgia, serif', '#fff6e8');
  for (let i = 0; i < 4; i++) {
    if (i === 1 && alt.has('paper')) continue;
    line(c, -52, -6 + i * 10, 6, -6 + i * 10, 'rgba(90,90,110,0.65)', 3);
    line(c, 16, -6 + i * 10, 52, -6 + i * 10, 'rgba(90,90,110,0.5)', 3);
  }
  c.restore();
  speckle(c, rng, 24, 0, 436, 608, 70, ['rgba(255,240,210,0.3)'], 2);
  vignette(c);
}

// ---- Scene 5: Cluttered Desk -------------------------------------------------
function paintDesk(c, alt) {
  const rng = makeRng(5505);
  rect(c, 0, 0, 608, 512, grad(c, 0, 0, 0, 512, [[0, '#e8eef2'], [0.6, '#d8e2ea'], [1, '#a8b8c8']]));
  // calendar: a grid of date dots, one missing
  rrect(c, 56, 92, 84, 116, 6, '#fff6e8');
  rect(c, 56, 92, 84, 26, '#c94f5e');
  text(c, 'DEC', 98, 106, '900 17px system-ui, sans-serif', '#fff6e8');
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 5; col++) {
      const dx = 72 + col * 13, dy = 136 + row * 16;
      if (col === 2 && row === 1 && alt.has('calendar')) continue;
      circle(c, dx, dy, 3.6, row === 2 && col === 3 ? '#c94f5e' : 'rgba(90,100,120,0.65)');
    }
  }
  wallClock(c, 304, 72, 26, alt.has('clock'));
  // pinboard: sticky notes in a grid, pins on top, one pin and one note line gone
  rrect(c, 420, 84, 176, 152, 8, '#c98d54');
  rrect(c, 428, 92, 160, 136, 5, '#e0aa6e');
  const noteCols = ['#ffe98a', '#ffb3c2', '#a8e6cf', '#ffd9a0', '#b8d8f8', '#ffe98a', '#ffb3c2', '#a8e6cf', '#ffd9a0'];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const nx = 438 + col * 52, ny = 102 + row * 44;
      rrect(c, nx, ny, 42, 36, 3, noteCols[row * 3 + col]);
      for (let li = 0; li < 3; li++) {
        if (row === 2 && col === 0 && li === 1 && alt.has('sticky')) continue;
        line(c, nx + 6, ny + 12 + li * 8, nx + 34, ny + 12 + li * 8, 'rgba(90,80,60,0.6)', 2.4);
      }
      const px = nx + 21, py = ny + 5;
      if (!(row === 0 && col === 1 && alt.has('pin'))) circle(c, px, py, 4.4, '#c9183a');
    }
  }
  // monitor with a grid of desktop icons, one darker
  rrect(c, 192, 112, 224, 168, 10, '#2b2b38');
  rect(c, 202, 122, 204, 148, grad(c, 0, 122, 0, 270, [[0, '#3a6a9e'], [1, '#7ab8d8']]));
  const iconCols = ['#ffb43a', '#ff8fab', '#7ab648', '#c97ad8', '#ffd166', '#1fb6a6', '#e86a3a', '#4a6a8a', '#ff5d73', '#9ec94f', '#f2b53a', '#7fc4d8'];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 4; col++) {
      const ix = 228 + col * 24, iy = 150 + row * 46;
      let fill = iconCols[row * 4 + col];
      if (col === 1 && row === 1 && alt.has('icon')) fill = '#b85c7a';
      rrect(c, ix - 9, iy - 9, 18, 18, 4, fill);
      line(c, ix - 7, iy + 14, ix + 7, iy + 14, 'rgba(255,255,255,0.85)', 2.6);
    }
  }
  rrect(c, 322, 140, 72, 92, 5, 'rgba(255,246,232,0.94)');
  for (let i = 0; i < 6; i++) line(c, 330, 154 + i * 12, 386 - (i % 3) * 14, 154 + i * 12, 'rgba(90,100,120,0.65)', 3);
  rect(c, 202, 254, 204, 16, 'rgba(36,26,46,0.75)');
  for (let i = 0; i < 5; i++) circle(c, 216 + i * 18, 262, 5, iconCols[i]);
  poly(c, [[288, 280], [320, 280], [332, 312], [276, 312]], '#3a3a4a');
  rect(c, 258, 310, 92, 10, '#2b2b38');
  // desk surface
  rect(c, 0, 356, 608, 156, '#a9714f');
  rect(c, 0, 356, 608, 8, '#c98d54');
  for (let i = 0; i < 6; i++) line(c, 0, 382 + i * 22, 608, 382 + i * 22, 'rgba(90,55,30,0.35)', 2.4);
  // desk lamp, glow turned down
  ellipse(c, 84, 356, 26, 8, '#33415e');
  line(c, 84, 352, 70, 296, '#33415e', 7); line(c, 70, 296, 104, 272, '#33415e', 7);
  poly(c, [[84, 262], [126, 282], [104, 308], [72, 288]], alt.has('lamp') ? '#7a8a9e' : '#ffb43a');
  glow(c, 104, 292, alt.has('lamp') ? 40 : 78, alt.has('lamp') ? 0.12 : 0.36);
  plantPot(c, 176, 338, 0.8, alt.has('plant'));
  mug(c, 176, 386, '#c94f5e', !alt.has('mug'));
  // loose papers, one line missing
  c.save(); c.translate(176, 462); c.rotate(0.05);
  rrect(c, -52, -30, 104, 60, 4, '#fff6e8');
  for (let i = 0; i < 5; i++) {
    if (i === 2 && alt.has('paper')) continue;
    line(c, -42, -18 + i * 11, 42 - (i % 2) * 18, -18 + i * 11, 'rgba(90,100,120,0.65)', 3);
  }
  c.restore();
  // keyboard: a grid of keys, one darker
  rrect(c, 216, 414, 180, 62, 10, '#3a3a4a');
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 10; col++) {
      const kx = 230 + col * 17, ky = 426 + row * 13;
      let fill = '#e8e4da';
      if (row === 1 && col === 4 && alt.has('key')) fill = '#b8b0a0';
      rrect(c, kx - 7, ky - 5, 14, 10, 2.5, fill);
    }
  }
  // mouse with a wheel line
  ellipse(c, 420, 462, 20, 26, '#4a4a5a');
  if (!alt.has('mouse')) line(c, 420, 442, 420, 456, '#c8ccd8', 3.4);
  // book stack, one spine stripe missing
  rrect(c, 416, 428, 76, 20, 4, '#4a6a8a');
  rrect(c, 422, 408, 68, 20, 4, '#c94f5e');
  if (!alt.has('book')) line(c, 428, 418, 484, 418, 'rgba(255,246,232,0.9)', 3.4);
  rrect(c, 430, 390, 56, 18, 4, '#7ab648');
  // pencil cup: a fan of pencils, one shorter
  const pencils = [[500, 322, '#ffb43a'], [512, 312, '#ff5d73'], [520, 318, '#1fb6a6'], [532, 310, '#4a6a8a'], [544, 324, '#c97ad8']];
  pencils.forEach(([px, top, col]) => {
    const ty = px === 520 && alt.has('pencil') ? top + 22 : top;
    line(c, px, 392, px + (px - 522) * 0.24, ty, col, 6);
    poly(c, [[px + (px - 522) * 0.24 - 4, ty], [px + (px - 522) * 0.24 + 4, ty], [px + (px - 522) * 0.24, ty - 10]], '#f2d8b0');
  });
  poly(c, [[496, 388], [548, 388], [542, 440], [502, 440]], '#e86a3a');
  line(c, 498, 404, 546, 404, 'rgba(255,246,232,0.85)', 4);
  // headphones resting on the desk, one stripe missing
  c.strokeStyle = '#2b2b38'; c.lineWidth = 9; c.lineCap = 'round';
  c.beginPath(); c.arc(470, 462, 30, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
  rrect(c, 432, 448, 20, 34, 9, '#3a3a4a');
  rrect(c, 488, 448, 20, 34, 9, '#3a3a4a');
  if (!alt.has('headphones')) line(c, 492, 456, 504, 456, '#ffd166', 4);
  line(c, 436, 456, 448, 456, '#ffd166', 4);
  speckle(c, rng, 22, 0, 440, 608, 66, ['rgba(255,240,210,0.3)'], 2);
  vignette(c);
}

// ---- Scene 6: Supermarket Shelf ----------------------------------------------
function paintSupermarket(c, alt) {
  const rng = makeRng(6606);
  rect(c, 0, 0, 608, 512, grad(c, 0, 0, 0, 512, [[0, '#eef4f2'], [0.7, '#d8e6e0'], [1, '#b8c8c0']]));
  // hanging aisle sign, its star can vanish
  line(c, 240, 0, 240, 34, '#8a8a99', 4); line(c, 368, 0, 368, 34, '#8a8a99', 4);
  rrect(c, 196, 34, 216, 56, 10, '#1f7a6b');
  if (!alt.has('sign')) star(c, 232, 62, 14, '#ffd166');
  text(c, 'AISLE 3', 320, 63, '900 30px system-ui, sans-serif', '#fff6e8');
  // shelf uprights and boards
  rect(c, 24, 104, 560, 340, '#c8d4d0');
  rect(c, 24, 104, 560, 340, 'rgba(255,255,255,0.25)');
  for (const sy of [204, 284, 364, 444]) {
    rect(c, 24, sy, 560, 12, '#8a9a96');
    rect(c, 24, sy, 560, 4, '#a8bab4');
  }
  rect(c, 24, 104, 12, 340, '#8a9a96'); rect(c, 572, 104, 12, 340, '#8a9a96');
  // row 1: cereal boxes, a row of cans, jars
  [60, 96, 132].forEach((bx, i) => {
    rrect(c, bx - 17, 124, 34, 80, 4, ['#ffb43a', '#ff8fab', '#7fc4d8'][i]);
    circle(c, bx, 152, 11, 'rgba(255,246,232,0.9)');
    if (i === 1 && !alt.has('cereal')) star(c, bx, 182, 9, '#c94f5e');
    line(c, bx - 11, 196, bx + 11, 196, 'rgba(90,60,30,0.6)', 3);
  });
  // cereal star sits on the middle box; scene coordinate follows it below
  for (let i = 0; i < 6; i++) {
    const cx = 180 + i * 34;
    rrect(c, cx - 14, 140, 28, 64, 5, ['#e14b5a', '#f2b53a', '#7ab648', '#4a6a8a', '#e86a3a', '#c97ad8'][i]);
    ellipse(c, cx, 140, 14, 5, '#c8ccd8');
    rrect(c, cx - 11, 162, 22, 26, 3, 'rgba(255,246,232,0.92)');
    if (!(i === 0 && alt.has('canlabel'))) line(c, cx - 8, 176, cx + 8, 176, '#c94f5e', 3.4);
  }
  [420, 460, 500, 540].forEach((jx, i) => {
    jar(c, jx, 172, 32, 56, ['#e8d8a0', '#c94f5e', '#f2b53a', '#7ab648'][i],
      jx === 540 && alt.has('jar') ? '#c9a87a' : '#6b4630', true);
  });
  // row 2: milk cartons, a row of bottles, boxes
  [60, 96, 132].forEach((mx, i) => {
    poly(c, [[mx - 16, 232], [mx, 216], [mx + 16, 232]], '#c8dde8');
    rrect(c, mx - 16, 232, 32, 52, 3, '#fff6e8');
    if (!(i === 0 && alt.has('milk'))) line(c, mx - 16, 256, mx + 16, 256, '#4a8ab8', 6);
    circle(c, mx, 272, 7, '#ffb43a');
  });
  for (let i = 0; i < 7; i++) {
    const bx = 348 + i * 24;
    bottle(c, bx, 252, 58, ['#7ab648', '#e8a558', '#1fb6a6', '#c94f5e', '#f2b53a', '#7fc4d8', '#9ec94f'][i],
      bx === 420 && alt.has('bottlecap') ? '#e8b8c2' : '#c9183a', true);
  }
  [180, 216, 252, 288].forEach((bx, i) => {
    rrect(c, bx - 16, 228, 32, 56, 4, ['#c97ad8', '#ffb43a', '#7ab648', '#ff8fab'][i]);
    circle(c, bx, 250, 9, 'rgba(255,246,232,0.9)');
    line(c, bx - 10, 272, bx + 10, 272, 'rgba(90,60,30,0.6)', 3);
  });
  [540].forEach((bx) => {
    rrect(c, bx - 20, 224, 40, 60, 4, '#4a6a8a');
    star(c, bx, 248, 11, '#ffd166');
  });
  // row 3: jars, dotted boxes in a row, a stack of tins
  [60, 96, 132].forEach((jx, i) => {
    jar(c, jx, 332, 30, 54, ['#e86a3a', '#7ab648', '#c94f5e'][i], '#6b4630', true);
  });
  for (let i = 0; i < 6; i++) {
    const bx = 228 + i * 36;
    rrect(c, bx - 16, 300, 32, 64, 4, ['#f2b53a', '#7fc4d8', '#ff8fab', '#9ec94f', '#ffb43a', '#c97ad8'][i]);
    for (const dy of [318, 336, 352]) {
      if (i === 2 && dy === 336 && alt.has('boxdot')) continue;
      circle(c, bx, dy, 5, 'rgba(255,246,232,0.92)');
    }
  }
  // tin stack: three tins, the top one missing on the twin
  rrect(c, 512, 344, 56, 20, 5, '#b8bcc8');
  rrect(c, 512, 324, 56, 20, 5, '#c8ccd8');
  if (!alt.has('tin')) rrect(c, 512, 304, 56, 20, 5, '#b8bcc8');
  line(c, 512, 334, 568, 334, '#c94f5e', 4);
  // price tags along the shelf edge, one blank
  for (let i = 0; i < 9; i++) {
    const tx = 68 + i * 53;
    rrect(c, tx - 18, 368, 36, 20, 3, '#ffe98a');
    if (!(i === 8 && alt.has('pricetag'))) {
      line(c, tx - 11, 376, tx + 11, 376, 'rgba(90,70,30,0.8)', 3);
      line(c, tx - 7, 383, tx + 7, 383, 'rgba(90,70,30,0.6)', 2.6);
    }
  }
  // row 4: flower bucket, bananas, bread
  poly(c, [[40, 408], [88, 408], [80, 444], [48, 444]], '#4a6a8a');
  for (const [fx, fy, col] of [[48, 388, '#ff8fab'], [64, 378, '#ffb43a'], [80, 388, '#ff5d73']]) {
    if (fx === 64 && alt.has('flower')) continue;
    line(c, fx, fy + 8, 64, 410, '#2e7a52', 3);
    flowerHead(c, fx, fy, 11, col);
  }
  rrect(c, 116, 404, 128, 40, 5, '#c98d54');
  for (let i = 0; i < 4; i++) {
    if (i === 2 && alt.has('banana')) continue;
    const bx = 140 + i * 30;
    c.strokeStyle = '#ffd166'; c.lineWidth = 9; c.lineCap = 'round';
    c.beginPath(); c.arc(bx, 398, 20, Math.PI * 0.15, Math.PI * 0.95); c.stroke();
    c.strokeStyle = 'rgba(190,140,40,0.7)'; c.lineWidth = 3;
    c.beginPath(); c.arc(bx, 398, 20, Math.PI * 0.3, Math.PI * 0.8); c.stroke();
  }
  ellipse(c, 304, 424, 46, 22, '#e8a558');
  ellipse(c, 304, 416, 42, 17, '#f2bc78');
  for (const gx of [282, 304, 326]) {
    if (gx === 304 && alt.has('bread')) continue;
    line(c, gx - 7, 406, gx + 5, 420, 'rgba(160,95,40,0.75)', 4);
  }
  rrect(c, 368, 398, 44, 46, 4, '#7fc4d8');
  line(c, 368, 416, 412, 416, 'rgba(255,246,232,0.9)', 5);
  // floor tiles, one darker
  rect(c, 0, 456, 608, 56, '#d8e2de');
  for (let col = 0; col < 10; col++) {
    const tx = col * 62;
    let fill = col % 2 ? '#cdd9d4' : '#e2eae6';
    if (col === 1 && alt.has('floortile')) fill = '#b4c4be';
    rect(c, tx + 1, 457, 60, 54, fill);
  }
  line(c, 0, 456, 608, 456, 'rgba(90,110,104,0.6)', 3);
  // shopping bag on the floor, stripe missing
  poly(c, [[330, 428], [382, 428], [388, 492], [324, 492]], '#ff8fab');
  c.strokeStyle = '#d95f7d'; c.lineWidth = 5;
  c.beginPath(); c.arc(356, 428, 16, Math.PI, 0); c.stroke();
  if (!alt.has('bag')) line(c, 328, 452, 384, 452, 'rgba(255,246,232,0.92)', 6);
  star(c, 356, 472, 11, '#fff6e8');
  // trolley in the foreground, one item missing from the basket
  poly(c, [[424, 404], [556, 404], [540, 472], [440, 472]], 'rgba(190,205,215,0.55)');
  for (let i = 0; i < 6; i++) line(c, 436 + i * 22, 404, 448 + i * 18, 472, 'rgba(110,130,145,0.85)', 3.4);
  for (const wy of [420, 438, 456]) line(c, 428, wy, 552, wy, 'rgba(110,130,145,0.85)', 3.4);
  line(c, 424, 404, 556, 404, '#7a8a96', 7);
  line(c, 556, 404, 584, 388, '#7a8a96', 7);
  line(c, 440, 472, 452, 496, '#7a8a96', 6); line(c, 540, 472, 528, 496, '#7a8a96', 6);
  circle(c, 452, 500, 9, '#4a4a5a'); circle(c, 528, 500, 9, '#4a4a5a');
  rrect(c, 452, 414, 34, 44, 4, '#ffb43a');
  if (!alt.has('cartitem')) bottle(c, 512, 436, 52, '#7ab648', '#c94f5e', true);
  circle(c, 490, 420, 13, '#e14b5a');
  speckle(c, rng, 20, 0, 462, 300, 44, ['rgba(120,140,134,0.4)'], 2);
  vignette(c);
}

const PAINTERS = {
  kitchen: paintKitchen, market: paintMarket, living: paintLiving,
  cafe: paintCafe, desk: paintDesk, supermarket: paintSupermarket,
};
// Fallback for scenes whose photo failed to load: warm shelves of jars and
// boxes, seeded by scene id, so the twins still read as a cluttered room.
function paintGeneric(ctx, scene) {
  let seed = 7;
  for (const ch of scene.id) seed = (seed * 31 + ch.charCodeAt(0)) % 100000;
  const rng = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#5a4030'); g.addColorStop(1, '#3a281c');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 608, 512);
  const cols = ['#c98a3d', '#ff8a3d', '#e8dcc4', '#a85a3a', '#7a8a5a', '#c94f5e'];
  for (let row = 0; row < 4; row++) {
    const y = 70 + row * 112;
    ctx.fillStyle = '#2c1a12'; ctx.fillRect(16, y + 78, 576, 10);
    let x = 28;
    while (x < 540) {
      const w = 30 + rng() * 42, h = 44 + rng() * 34;
      ctx.fillStyle = cols[Math.floor(rng() * cols.length)];
      ctx.beginPath(); ctx.roundRect(x, y + 78 - h, w, h, 5); ctx.fill();
      x += w + 10 + rng() * 16;
    }
  }
  vignette(ctx);
}
// Paint one twin picture into a 608x512 context. `activeIds` is the set of
// differences applied to this panel (empty for the left, original picture).
export function paintScene(ctx, scene, activeIds) {
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, 608, 512); ctx.clip();
  if (PAINTERS[scene.id]) PAINTERS[scene.id](ctx, activeIds);
  else paintGeneric(ctx, scene);
  ctx.restore();
}
export function makePanelCanvas(scene, activeIds) {
  const cv = document.createElement('canvas');
  cv.width = 608; cv.height = 512;
  paintScene(cv.getContext('2d'), scene, activeIds);
  return cv;
}
