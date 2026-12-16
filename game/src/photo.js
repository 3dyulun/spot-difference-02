// Photorealistic twin panels. Each scene ships one local photo; the left
// panel is the photo as-is and the right twin applies the active difference
// set as small programmatic canvas edits at recorded coordinates, so every
// click target is exact and every difference is a real rendered change.
// If a photo fails to load, the code-drawn painters in art.js take over.
import { makePanelCanvas as makeIllustratedPanel } from './art.js';

export const PANEL_W = 608;
export const PANEL_H = 512;

const photos = new Map(); // scene id -> { img, ok }
let loadPromise = null;

export function preloadPhotos(scenes) {
  if (loadPromise) return loadPromise;
  loadPromise = Promise.all(scenes.map((scene) => new Promise((resolve) => {
    if (!scene.photo) { resolve(false); return; }
    const img = new Image();
    const done = (ok) => { photos.set(scene.id, { img, ok }); resolve(ok); };
    img.onload = () => done(img.naturalWidth > 0);
    img.onerror = () => done(false);
    img.src = scene.photo;
  })));
  return loadPromise;
}
export function photoReady(scene) {
  const entry = photos.get(scene.id);
  return !!(entry && entry.ok);
}
export function photosLoadedCount() {
  let n = 0;
  for (const entry of photos.values()) if (entry.ok) n += 1;
  return n;
}

// One feathered elliptical patch of the photo, transformed by `filter` or
// replaced by a cloned patch from (dx, dy) away. Feathering keeps the edit
// edge invisible at a glance; the centre carries the full change.
function patchEdit(ctx, img, d) {
  const e = d.edit || {};
  const w = e.w || 56;
  const h = e.h || 44;
  const x0 = d.x - w / 2;
  const y0 = d.y - h / 2;
  const patch = document.createElement('canvas');
  patch.width = Math.max(2, Math.round(w));
  patch.height = Math.max(2, Math.round(h));
  const p = patch.getContext('2d');
  const sx = img.naturalWidth / PANEL_W;
  const sy = img.naturalHeight / PANEL_H;
  if (e.type === 'clone' || e.type === 'shift') {
    const dx = e.dx || 0;
    const dy = e.dy || 0;
    p.drawImage(img, (x0 + dx) * sx, (y0 + dy) * sy, w * sx, h * sy, 0, 0, w, h);
    if (e.type === 'shift') {
      // Original object redrawn a few pixels over, so it sits subtly wrong.
      p.save();
      p.beginPath();
      p.ellipse(w / 2, h / 2, w * 0.34, h * 0.34, 0, 0, 7);
      p.clip();
      p.drawImage(img, x0 * sx, y0 * sy, w * sx, h * sy, e.shiftX || 7, e.shiftY || 0, w, h);
      p.restore();
    }
  } else {
    if (e.type === 'hue') p.filter = 'hue-rotate(' + (e.deg || 55) + 'deg) saturate(' + (e.sat || 1.15) + ')';
    else if (e.type === 'desat') p.filter = 'saturate(' + (e.sat ?? 0.25) + ')';
    else if (e.type === 'blur') p.filter = 'blur(' + (e.px || 3) + 'px)';
    else if (e.type === 'dim') p.filter = 'brightness(' + (e.amt ?? 0.72) + ')';
    else if (e.type === 'brighten') p.filter = 'brightness(' + (e.amt ?? 1.28) + ')';
    else if (e.type === 'contrast') p.filter = 'contrast(' + (e.amt ?? 0.72) + ') brightness(1.06)';
    p.drawImage(img, x0 * sx, y0 * sy, w * sx, h * sy, 0, 0, w, h);
    p.filter = 'none';
    if (e.tint) {
      p.globalCompositeOperation = 'source-atop';
      p.fillStyle = e.tint;
      p.fillRect(0, 0, w, h);
      p.globalCompositeOperation = 'source-over';
    }
  }
  // Feather the patch edge with a radial gradient mask.
  p.globalCompositeOperation = 'destination-in';
  const g = p.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.12, w / 2, h / 2, Math.max(w, h) * 0.52);
  g.addColorStop(0, 'rgba(0,0,0,1)');
  g.addColorStop(0.72, 'rgba(0,0,0,1)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  p.fillStyle = g;
  p.save();
  p.translate(w / 2, h / 2);
  p.scale(1, h / w);
  p.translate(-w / 2, -h / 2);
  p.fillRect(0, -h, w, h * 3);
  p.restore();
  p.globalCompositeOperation = 'source-over';
  ctx.drawImage(patch, x0, y0);
}

export function makePhotoPanel(scene, activeIds) {
  const entry = photos.get(scene.id);
  if (!entry || !entry.ok) return makeIllustratedPanel(scene, activeIds);
  const canvas = document.createElement('canvas');
  canvas.width = PANEL_W;
  canvas.height = PANEL_H;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(entry.img, 0, 0, PANEL_W, PANEL_H);
  for (const d of scene.diffs) {
    if (activeIds.has(d.id)) patchEdit(ctx, entry.img, d);
  }
  return canvas;
}
