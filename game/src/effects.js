// Painting the differences onto the right-hand twin.
//
// The left panel shows the photograph untouched. The right panel starts as
// the same photograph, then each recorded difference is painted over a small
// circular patch: a hue swing, a clone-stamp from a neighbouring patch, a
// soft blur disc, a mirrored patch, a brightness step, a saturation swing,
// or a small added shape in a warm palette that sits plausibly in the scene.
// Hidden-tier differences use the same tools at lower strength, plus a
// deceptive bench of their own: a patch nudged a few pixels sideways, the
// same patch shrunk in place, its two halves swapped, a whisper of colour
// temperature, or a change of grain. They read as part of the room until
// you stare straight at them, and even then they argue back.

import { PHOTO_W, PHOTO_H } from './scenes.js';

const SHAPE_COLOURS = ['#b5522f', '#c98a2d', '#7a4a2b', '#a63d40', '#d9b26a', '#5d6e8c'];

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

// Feathered circular clip so a patch melts into the photograph at its rim
// instead of ending in a hard stamp edge.
function clipDisc(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
}

function featherRim(ctx, source, x, y, r) {
  // Redraw a thin ring of the original photo with a soft alpha so the seam
  // between patch and photograph never shows as a circle.
  const ring = makeCanvas(r * 2 + 8, r * 2 + 8);
  const rctx = ring.getContext('2d');
  rctx.drawImage(source, x - r - 4, y - r - 4, r * 2 + 8, r * 2 + 8, 0, 0, r * 2 + 8, r * 2 + 8);
  const grad = rctx.createRadialGradient(r + 4, r + 4, r * 0.72, r + 4, r + 4, r + 4);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(0,0,0,1)');
  rctx.globalCompositeOperation = 'destination-in';
  rctx.fillStyle = grad;
  rctx.fillRect(0, 0, ring.width, ring.height);
  ctx.drawImage(ring, x - r - 4, y - r - 4);
}

// Per-pixel patch tools. strength is 1 for a plain difference and lower for
// a hidden one, so the same code paints both tiers.
function pixelPatch(ctx, diff, strength, transform) {
  const { x, y, r } = diff;
  const x0 = Math.max(0, Math.round(x - r));
  const y0 = Math.max(0, Math.round(y - r));
  const w = Math.min(PHOTO_W - x0, Math.round(r * 2));
  const h = Math.min(PHOTO_H - y0, Math.round(r * 2));
  const img = ctx.getImageData(x0, y0, w, h);
  const px = img.data;
  for (let row = 0; row < h; row++) {
    for (let col = 0; col < w; col++) {
      const dx = x0 + col - x;
      const dy = y0 + row - y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > r) continue;
      // Feather: full strength in the middle, easing out at the rim.
      const feather = Math.min(1, Math.max(0, (r - dist) / (r * 0.35)));
      const a = strength * feather;
      const i = (row * w + col) * 4;
      const [nr, ng, nb] = transform(px[i], px[i + 1], px[i + 2]);
      px[i] = px[i] + (nr - px[i]) * a;
      px[i + 1] = px[i + 1] + (ng - px[i + 1]) * a;
      px[i + 2] = px[i + 2] + (nb - px[i + 2]) * a;
    }
  }
  ctx.putImageData(img, x0, y0);
}

const clamp255 = (v) => Math.max(0, Math.min(255, v));

const PIXEL_TOOLS = {
  // Swing the hue by rotating the colour channels part-way round, which
  // turns reds amber and ambers olive without leaving the warm palette.
  hue: (r, g, b) => [clamp255(r * 0.35 + g * 0.55 + b * 0.2), clamp255(g * 0.4 + b * 0.5 + r * 0.15), clamp255(b * 0.45 + r * 0.6)],
  bright: (r, g, b) => [clamp255(r * 1.45 + 18), clamp255(g * 1.42 + 16), clamp255(b * 1.35 + 12)],
  dark: (r, g, b) => [r * 0.52, g * 0.52, b * 0.58],
  // Saturation pushed hard with a warm cast, so even a grey patch of wall
  // takes on a faint amber blush instead of staying grey.
  sat: (r, g, b) => {
    const grey = 0.299 * r + 0.587 * g + 0.114 * b;
    return [
      clamp255(grey + (r - grey) * 2.8 + 26),
      clamp255(grey + (g - grey) * 2.8 + 4),
      clamp255(grey + (b - grey) * 2.8 - 30),
    ];
  },
  // Colour temperature nudged warm, the way lamplight falls on one bottle
  // and not its neighbour. Barely a change, until you compare twins.
  tint: (r, g, b) => [clamp255(r * 1.28 + 22), clamp255(g * 1.04 + 4), clamp255(b * 0.62 - 18)],
  // Grain: a deterministic per-pixel shimmer that roughens a smooth patch
  // or smooths a rough one, a texture change with no colour change.
  grain: (r, g, b) => {
    const n = ((r * 31 + g * 17 + b * 13) % 41) - 20;
    return [clamp255(r + n * 2.6), clamp255(g + n * 2.6), clamp255(b + n * 2.6)];
  },
};

// A whisper of warm tint over a structural patch. Clone and mirror patches
// can land on a flat wall or tabletop where the copied pixels happen to
// match the originals; the tint guarantees the difference is really there
// to be found, while staying faint enough to pass as lamplight.
function warmTint(ctx, diff) {
  const { x, y, r } = diff;
  const grad = ctx.createRadialGradient(x, y, r * 0.1, x, y, r);
  const peak = diff.hidden ? 0.22 : 0.3;
  grad.addColorStop(0, `rgba(214,138,54,${peak})`);
  grad.addColorStop(1, 'rgba(214,138,54,0)');
  ctx.save();
  clipDisc(ctx, x, y, r);
  ctx.fillStyle = grad;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

// Clone stamp: copy a patch from a fixed offset away, the way a retoucher
// would paint over a small object with the wall behind it.
function clonePatch(ctx, source, diff) {
  const { x, y, r } = diff;
  const ox = x > PHOTO_W / 2 ? -r * 3.2 : r * 3.2;
  const oy = y > PHOTO_H / 2 ? -r * 2.4 : r * 2.4;
  ctx.save();
  clipDisc(ctx, x, y, r);
  ctx.drawImage(source, x + ox - r, y + oy - r, r * 2, r * 2, x - r, y - r, r * 2, r * 2);
  ctx.restore();
  warmTint(ctx, diff);
  featherRim(ctx, source, x, y, r);
}

// Mirror the patch left-to-right in place: edges still meet, but every
// detail inside runs the wrong way.
function mirrorPatch(ctx, source, diff) {
  const { x, y, r } = diff;
  ctx.save();
  clipDisc(ctx, x, y, r);
  ctx.translate(x, y);
  ctx.scale(-1, 1);
  ctx.drawImage(source, x - r, y - r, r * 2, r * 2, -r, -r, r * 2, r * 2);
  ctx.restore();
  warmTint(ctx, diff);
  featherRim(ctx, source, x, y, r);
}

// Blur disc: shrink the patch to a few pixels and stretch it back, which
// smears fine detail away while keeping the local colours.
function blurPatch(ctx, source, diff) {
  const { x, y, r } = diff;
  const tiny = makeCanvas(6, 6);
  tiny.getContext('2d').drawImage(source, x - r, y - r, r * 2, r * 2, 0, 0, 6, 6);
  ctx.save();
  clipDisc(ctx, x, y, r);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(tiny, x - r, y - r, r * 2, r * 2);
  ctx.restore();
  warmTint(ctx, diff);
  featherRim(ctx, source, x, y, r);
}

// An added object: a small painted shape with a soft shadow, sized to the
// difference radius and coloured from the atelier palette. The shape cycles
// by position so neighbouring scenes do not repeat the same prop.
function shapePatch(ctx, diff) {
  const { x, y, r } = diff;
  const s = r * (diff.hidden ? 0.44 : 0.58);
  const colour = SHAPE_COLOURS[Math.abs(Math.round(x + y)) % SHAPE_COLOURS.length];
  const kind = Math.abs(Math.round(x * 3 + y)) % 4;
  ctx.save();
  ctx.shadowColor = 'rgba(30,16,6,0.55)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 5;
  ctx.fillStyle = colour;
  ctx.strokeStyle = diff.hidden ? 'rgba(255,240,214,0.25)' : 'rgba(255,240,214,0.7)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  if (kind === 0) {
    ctx.arc(x, y, s * 0.72, 0, Math.PI * 2);
  } else if (kind === 1) {
    // Five-point star, like a tin ornament hung in a shop window.
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 === 0 ? s : s * 0.45;
      const px = x + Math.cos(ang) * rad;
      const py = y + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  } else if (kind === 2) {
    ctx.roundRect(x - s * 0.8, y - s * 0.55, s * 1.6, s * 1.1, 8);
  } else {
    // Leaf or petal: two arcs meeting at the tips.
    ctx.moveTo(x, y - s);
    ctx.quadraticCurveTo(x + s, y, x, y + s);
    ctx.quadraticCurveTo(x - s, y, x, y - s);
  }
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

// Shift: the patch redrawn a few pixels off its true seat, so an object's
// edge sits wrong against its shadow. The eye slides over it twice.
function shiftPatch(ctx, source, diff) {
  const { x, y, r } = diff;
  const dx = Math.round(r * 0.42) * (x % 2 === 0 ? 1 : -1);
  const dy = Math.round(r * 0.3) * (y % 2 === 0 ? -1 : 1);
  ctx.save();
  clipDisc(ctx, x, y, r);
  ctx.drawImage(source, x - r, y - r, r * 2, r * 2, x - r + dx, y - r + dy, r * 2, r * 2);
  ctx.restore();
  warmTint(ctx, diff);
  featherRim(ctx, source, x, y, r);
}

// Shrink: the patch scaled down in place, an object quietly smaller than
// its twin, with the room showing around its edges.
function shrinkPatch(ctx, source, diff) {
  const { x, y, r } = diff;
  const k = 0.8;
  ctx.save();
  clipDisc(ctx, x, y, r);
  ctx.drawImage(source, x - r, y - r, r * 2, r * 2, x - r * k, y - r * k, r * 2 * k, r * 2 * k);
  ctx.restore();
  warmTint(ctx, diff);
  featherRim(ctx, source, x, y, r);
}

// Swap: the patch's left and right halves trade places. Every colour is
// still the room's own, just standing on the wrong side.
function swapPatch(ctx, source, diff) {
  const { x, y, r } = diff;
  ctx.save();
  clipDisc(ctx, x, y, r);
  ctx.drawImage(source, x, y - r, r, r * 2, x - r, y - r, r, r * 2);
  ctx.drawImage(source, x - r, y - r, r, r * 2, x, y - r, r, r * 2);
  ctx.restore();
  warmTint(ctx, diff);
  featherRim(ctx, source, x, y, r);
}

export function paintDifference(ctx, source, diff) {
  const strength = diff.hidden ? 0.72 : 0.95;
  if (PIXEL_TOOLS[diff.kind]) {
    pixelPatch(ctx, diff, strength, PIXEL_TOOLS[diff.kind]);
  } else if (diff.kind === 'clone') {
    clonePatch(ctx, source, diff);
  } else if (diff.kind === 'mirror') {
    mirrorPatch(ctx, source, diff);
  } else if (diff.kind === 'shift') {
    shiftPatch(ctx, source, diff);
  } else if (diff.kind === 'shrink') {
    shrinkPatch(ctx, source, diff);
  } else if (diff.kind === 'swap') {
    swapPatch(ctx, source, diff);
  } else if (diff.kind === 'blur') {
    blurPatch(ctx, source, diff);
  } else {
    shapePatch(ctx, diff);
  }
}

// Build the altered twin for a scene: the photograph with every difference
// painted in. The untouched photograph stays the source for clone and
// mirror patches, so patches never sample an already-painted neighbour.
export function buildAlteredTwin(image, scene) {
  const twin = makeCanvas(PHOTO_W, PHOTO_H);
  const ctx = twin.getContext('2d');
  ctx.drawImage(image, 0, 0, PHOTO_W, PHOTO_H);
  const pristine = makeCanvas(PHOTO_W, PHOTO_H);
  pristine.getContext('2d').drawImage(image, 0, 0, PHOTO_W, PHOTO_H);
  for (const diff of scene.diffs) paintDifference(ctx, pristine, diff);
  return twin;
}

// Mean absolute pixel change inside a difference's click radius, comparing
// the altered twin against the pristine photograph. The autotest uses this
// to prove every recorded difference really changes the picture.
export function differenceVisibility(pristine, twin, diff) {
  const r = Math.round(diff.r);
  const x0 = Math.max(0, Math.round(diff.x - r));
  const y0 = Math.max(0, Math.round(diff.y - r));
  const w = Math.min(PHOTO_W - x0, r * 2);
  const h = Math.min(PHOTO_H - y0, r * 2);
  const a = pristine.getContext('2d').getImageData(x0, y0, w, h).data;
  const b = twin.getContext('2d').getImageData(x0, y0, w, h).data;
  let changed = 0;
  let total = 0;
  let sum = 0;
  for (let row = 0; row < h; row++) {
    for (let col = 0; col < w; col++) {
      const dx = x0 + col - diff.x;
      const dy = y0 + row - diff.y;
      if (dx * dx + dy * dy > r * r) continue;
      const i = (row * w + col) * 4;
      const delta = Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);
      sum += delta / 3;
      if (delta > 24) changed++;
      total++;
    }
  }
  return { meanDelta: total ? sum / total : 0, changedShare: total ? changed / total : 0 };
}

export function pristineCanvas(image) {
  const c = makeCanvas(PHOTO_W, PHOTO_H);
  c.getContext('2d').drawImage(image, 0, 0, PHOTO_W, PHOTO_H);
  return c;
}
