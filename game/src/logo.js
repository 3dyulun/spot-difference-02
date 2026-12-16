// The Twinlight mark, and what it means. Two lamps are the two versions
// of every room: the left burns as the room truly was, the right as the
// room pretends to be. Where their light overlaps, the Hidden Lie,
// is where the lie hides between the two truths, and a hairline crack
// runs through it. The arch over them is an eyelid, lashed, inside the
// almond outline of the player's hunting eye. Twelve fragments are the
// twelve rooms, and the twelve studs on the medallion ring light one by
// one as each room's lies are brought home. One detail in the mark
// itself is lying: the right lamp's glint is a hollow ring where the
// left lamp carries a solid spark. Spot it, and the mark has taught you
// the game. Clearing a room sets that room's fragment into the board;
// locked fragments wait as faint dashed outlines, unlocked ones burn
// like set jewels in cream, bronze and gold, and when all twelve are
// home the mark glows, rays turn behind it and a shine sweeps across.
//
// Fragment order follows the scene catalogue, so the first rooms a
// player clears light the left lamp and the arch, and the last rooms
// set the cores, the stems and the plinth.

export const FRAGMENT_NAMES = [
  'The Left Lid', 'The First Truth', 'The Altered Twin', 'The Hidden Lie',
  'The Right Lid', 'The True Ring', 'The Shifted Ring', 'The Hunting Star',
  'The True Heart', 'The False Heart', 'The Twin Pillars', 'The Threshold',
];

const GOLD = '#e3b34e';
const PALE = '#ffe9b0';
const CREAM = '#f7ecd7';
const BRONZE = '#b07d3c';
const DARK = '#5a3a14';
const LOCK_STROKE = 'rgba(227,179,78,0.34)';
const LOCK_FILL = 'rgba(247,236,215,0.045)';

// A slender four-point sparkle, concave sides, centred on cx,cy.
function sparkle(cx, cy, r, attrs) {
  cx = Number(cx); cy = Number(cy);
  const q = r * 0.16;
  return `<path d="M${cx} ${cy - r} Q${cx + q} ${cy - q} ${cx + r} ${cy} ` +
    `Q${cx + q} ${cy + q} ${cx} ${cy + r} Q${cx - q} ${cy + q} ${cx - r} ${cy} ` +
    `Q${cx - q} ${cy - q} ${cx} ${cy - r} Z" ${attrs}/>`;
}

// A small faceted diamond gem centred on cx,cy.
function gem(cx, cy, r, attrs) {
  cx = Number(cx); cy = Number(cy);
  return `<polygon points="${cx},${cy - r} ${cx + r * 0.72},${cy} ${cx},${cy + r} ${cx - r * 0.72},${cy}" ${attrs}/>`;
}

// Art-deco tick marks around a circle, like the minute track of a watch.
function ticks(cx, cy, r1, r2, count, attrs) {
  const lines = [];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    lines.push(`<line x1="${(cx + Math.cos(a) * r1).toFixed(1)}" y1="${(cy + Math.sin(a) * r1).toFixed(1)}" ` +
      `x2="${(cx + Math.cos(a) * r2).toFixed(1)}" y2="${(cy + Math.sin(a) * r2).toFixed(1)}"/>`);
  }
  return `<g ${attrs}>${lines.join('')}</g>`;
}

// One fragment per room, each a little group of layered vector detail so
// an unlocked piece reads as a set jewel and a locked one as its dashed
// ghost. Gradients are namespaced by uid because the board, the brand
// mark and the overlay each carry their own copy.
function piece(index, on, uid) {
  const cls = `class="frag${on ? ' on' : ' off'}" data-frag="${index}"`;
  const lock = `fill="${LOCK_FILL}" stroke="${LOCK_STROKE}" stroke-width="2" stroke-dasharray="4 5"`;
  const lockLine = `fill="none" stroke="${LOCK_STROKE}" stroke-width="2.5" stroke-dasharray="3 6" stroke-linecap="round"`;
  switch (index) {
    case 0:
    case 4: { // The Left Lid and Right Lid, the hunting eye's lashed arch
      const s = index === 0 ? 1 : -1; // mirror about x=120
      const X = (x) => 120 + s * (x - 120);
      const arch = (r, inset) =>
        `M${X(120 - r)} 208 V112 A${r} ${r} 0 0 ${s === 1 ? 1 : 0} ${X(120)} ${112 - r + inset}`;
      if (!on) {
        return `<g ${cls}><path d="${arch(78, 0)}" ${lockLine}/>` +
          `<path d="${arch(67, 0)}" fill="none" stroke="${LOCK_STROKE}" stroke-width="1.6" stroke-dasharray="3 6" opacity="0.7"/></g>`;
      }
      const studs = [[44.7, 91.8], [64.8, 56.8], [99.8, 36.7]]
        .map(([x, y]) => gem(X(x).toFixed(1), y, 4.6,
          `fill="url(#jewel-${uid})" stroke="${PALE}" stroke-width="0.8"`)).join('');
      // Eyelashes along the lid, three to a side, fanning outward.
      const lashes = [212, 232, 252].map((deg) => {
        const a = (deg / 180) * Math.PI;
        const x1 = 120 + Math.cos(a) * 84, y1 = 112 + Math.sin(a) * 84;
        const x2 = 120 + Math.cos(a) * 94, y2 = 112 + Math.sin(a) * 94;
        return `<line x1="${X(x1).toFixed(1)}" y1="${y1.toFixed(1)}" x2="${X(x2).toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${GOLD}" stroke-width="2.4" stroke-linecap="round" opacity="0.85"/>`;
      }).join('');
      return `<g ${cls}>
        <path d="${arch(78, 0)}" fill="none" stroke="url(#bronze-${uid})" stroke-width="10" stroke-linecap="round"/>
        <path d="${arch(78, 0)}" fill="none" stroke="${CREAM}" stroke-width="1.6" opacity="0.5" stroke-linecap="round"/>
        <path d="${arch(72, 0)}" fill="none" stroke="${GOLD}" stroke-width="1.4" stroke-dasharray="2 5" opacity="0.75"/>
        <path d="${arch(67, 0)}" fill="none" stroke="url(#bronze-${uid})" stroke-width="2.6" opacity="0.9"/>
        ${studs}${lashes}
        <rect x="${X(42) - 9}" y="146" width="18" height="7" rx="3.5" fill="url(#bronze-${uid})" stroke="${PALE}" stroke-width="0.7" stroke-opacity="0.6"/>
        <rect x="${X(42) - 9}" y="194" width="18" height="7" rx="3.5" fill="url(#bronze-${uid})" stroke="${PALE}" stroke-width="0.7" stroke-opacity="0.6"/>
      </g>`;
    }
    case 1:
    case 2: { // The First Truth and the Altered Twin, the two versions of the room
      const cx = index === 1 ? 92 : 148;
      const grad = index === 1 ? `lampL-${uid}` : `lampR-${uid}`;
      if (!on) {
        return `<g ${cls}><circle cx="${cx}" cy="118" r="40" ${lock}/>` +
          `<circle cx="${cx}" cy="118" r="32" fill="none" stroke="${LOCK_STROKE}" stroke-width="1.4" stroke-dasharray="3 6" opacity="0.65"/></g>`;
      }
      const hx = index === 1 ? cx - 14 : cx + 14;
      return `<g ${cls}>
        <circle cx="${cx}" cy="118" r="47" fill="url(#haloGlow-${uid})"/>
        <circle cx="${cx}" cy="118" r="40" fill="url(#${grad})" stroke="${PALE}" stroke-width="1.6" stroke-opacity="0.7"/>
        <circle cx="${cx}" cy="118" r="34.5" fill="none" stroke="${CREAM}" stroke-width="1.1" opacity="0.4"/>
        <circle cx="${cx}" cy="118" r="34.5" fill="none" stroke="${GOLD}" stroke-width="2.4" stroke-dasharray="1.5 7.2" opacity="0.55"/>
        <path d="M${cx - 27} 141 A34 34 0 0 0 ${cx + 27} 141" fill="none" stroke="${CREAM}" stroke-width="2" opacity="0.35" stroke-linecap="round"/>
        <ellipse cx="${hx}" cy="101" rx="13" ry="7.5" fill="#fffaf0" opacity="0.55" transform="rotate(${index === 1 ? -32 : 32} ${hx} 101)"/>
        ${index === 1
          ? sparkle(cx - 30, 92, 6, `fill="${CREAM}" opacity="0.85"`)
          : `<circle cx="${cx + 30}" cy="92" r="4.6" fill="none" stroke="${CREAM}" stroke-width="1.7" opacity="0.85"/>`}
      </g>`;
    }
    case 3: { // The Hidden Lie, the cracked lens where the two truths overlap
      const lens = 'M120 89.4 A40 40 0 0 1 120 146.6 A40 40 0 0 1 120 89.4 Z';
      if (!on) return `<g ${cls}><path d="${lens}" ${lock}/></g>`;
      return `<g ${cls} filter="url(#softGlow-${uid})">
        <path d="${lens}" fill="url(#lens-${uid})" stroke="${CREAM}" stroke-width="1.4" stroke-opacity="0.85"/>
        <path d="M120 102.5 A32 32 0 0 1 120 133.5 A32 32 0 0 1 120 102.5 Z" fill="#fffaf0" opacity="0.5"/>
        <path d="M120 94 L116.5 106 L122.5 117 L117.5 129 L120 142" fill="none" stroke="${DARK}" stroke-width="1.7" stroke-linejoin="round" opacity="0.65"/>
        ${gem(120, 118, 6.5, `fill="url(#jewel-${uid})" stroke="${CREAM}" stroke-width="0.9"`)}
        ${sparkle(120, 99, 5.5, `fill="#fffaf0" opacity="0.95"`)}
      </g>`;
    }
    case 5:
    case 6: { // The True Ring and the Shifted Ring, deco rings in each lamp
      const cx = index === 5 ? 92 : 148;
      if (!on) {
        return `<g ${cls}><circle cx="${cx}" cy="118" r="26" fill="none" stroke="${LOCK_STROKE}" stroke-width="2" stroke-dasharray="4 5"/></g>`;
      }
      const beads = [[0, -26], [26, 0], [0, 26], [-26, 0]]
        .map(([dx, dy]) => `<circle cx="${cx + dx}" cy="${118 + dy}" r="2.4" fill="${CREAM}" stroke="${BRONZE}" stroke-width="0.8"/>`).join('');
      return `<g ${cls}>
        <circle cx="${cx}" cy="118" r="26" fill="none" stroke="${DARK}" stroke-width="5.5" opacity="0.3"/>
        ${ticks(cx, 118, 28.5, 32, 24, `stroke="${BRONZE}" stroke-width="1.6" opacity="0.65"`)}
        <circle cx="${cx}" cy="118" r="26" fill="none" stroke="${GOLD}" stroke-width="2" stroke-dasharray="3.4 4.6" opacity="0.9"/>
        <circle cx="${cx}" cy="118" r="21" fill="none" stroke="${CREAM}" stroke-width="1" opacity="0.5"/>
        ${beads}
      </g>`;
    }
    case 7: { // The Hunting Star, the seeker's spark over the lamps
      if (!on) {
        return `<g ${cls}>${sparkle(120, 66, 26, lock)}` +
          `<circle cx="120" cy="66" r="31" fill="none" stroke="${LOCK_STROKE}" stroke-width="1.4" stroke-dasharray="3 6" opacity="0.6"/></g>`;
      }
      return `<g ${cls} filter="url(#softGlow-${uid})">
        <circle cx="120" cy="66" r="33" fill="url(#haloGlow-${uid})"/>
        <circle cx="120" cy="66" r="30" fill="none" stroke="${GOLD}" stroke-width="1.3" stroke-dasharray="2 5" opacity="0.6"/>
        ${ticks(120, 66, 30, 35, 8, `stroke="${GOLD}" stroke-width="1.8" stroke-linecap="round" opacity="0.7"`)}
        ${sparkle(120, 66, 29, `fill="url(#jewel-${uid})" stroke="${CREAM}" stroke-width="1.2"`)}
        ${sparkle(120, 66, 16, `fill="${CREAM}" opacity="0.92"`)}
        <circle cx="120" cy="66" r="3" fill="#fffaf0"/>
        ${sparkle(86, 54, 7, `fill="${GOLD}" opacity="0.9"`)}
        ${sparkle(154, 54, 7, `fill="${GOLD}" opacity="0.9"`)}
      </g>`;
    }
    case 8:
    case 9: { // The True Heart and the False Heart, faceted jewel cores
      const cx = index === 8 ? 92 : 148;
      if (!on) return `<g ${cls}><circle cx="${cx}" cy="118" r="9" ${lock}/></g>`;
      return `<g ${cls} filter="url(#softGlow-${uid})">
        <circle cx="${cx}" cy="118" r="16" fill="url(#haloGlow-${uid})"/>
        <circle cx="${cx}" cy="118" r="10.5" fill="url(#coreBed-${uid})" stroke="${GOLD}" stroke-width="1.6"/>
        <circle cx="${cx}" cy="118" r="10.5" fill="none" stroke="${CREAM}" stroke-width="2.6" stroke-dasharray="1.4 5.1" opacity="0.7"/>
        ${gem(cx, 118, 7.6, `fill="url(#jewel-${uid})" stroke="${CREAM}" stroke-width="0.9"`)}
        <circle cx="${cx - 2}" cy="114.5" r="1.9" fill="#fffaf0"/>
      </g>`;
    }
    case 10: { // The Twin Pillars, turned and fluted columns with collars
      if (!on) {
        return `<g ${cls}><path d="M92 160 V200 M148 160 V200" ${lockLine}/></g>`;
      }
      const column = (cx) => `
        <rect x="${cx - 5}" y="156" width="10" height="46" rx="5" fill="url(#bronze-${uid})"/>
        <line x1="${cx - 2}" y1="165" x2="${cx - 2}" y2="193" stroke="${DARK}" stroke-width="1.3" opacity="0.4"/>
        <line x1="${cx + 2}" y1="165" x2="${cx + 2}" y2="193" stroke="${CREAM}" stroke-width="1.1" opacity="0.45"/>
        <rect x="${cx - 9.5}" y="158" width="19" height="6.5" rx="3.25" fill="url(#plinth-${uid})" stroke="${PALE}" stroke-width="0.7" stroke-opacity="0.6"/>
        <rect x="${cx - 9.5}" y="190" width="19" height="6.5" rx="3.25" fill="url(#plinth-${uid})" stroke="${PALE}" stroke-width="0.7" stroke-opacity="0.6"/>
        <circle cx="${cx}" cy="177" r="3.4" fill="${CREAM}" stroke="${BRONZE}" stroke-width="1"/>`;
      return `<g ${cls}>${column(92)}${column(148)}</g>`;
    }
    case 11: { // The Threshold, the stepped and engraved pedestal
      if (!on) {
        return `<g ${cls}><rect x="46" y="200" width="148" height="10" rx="5" ${lock}/>` +
          `<rect x="60" y="213" width="120" height="8" rx="4" ${lock}/></g>`;
      }
      const engraved = [70, 95, 145, 170]
        .map((x) => gem(x, 205, 3.4, `fill="${CREAM}" opacity="0.75"`)).join('');
      const laurel = [84, 102, 138, 156]
        .map((x, i) => `<ellipse cx="${x}" cy="216.5" rx="6" ry="2.2" fill="${GOLD}" opacity="0.65" transform="rotate(${i % 2 ? 24 : -24} ${x} 216.5)"/>`).join('');
      return `<g ${cls}>
        <circle cx="50" cy="216" r="5.5" fill="none" stroke="${GOLD}" stroke-width="2" opacity="0.8"/>
        <circle cx="190" cy="216" r="5.5" fill="none" stroke="${GOLD}" stroke-width="2" opacity="0.8"/>
        <rect x="46" y="200" width="148" height="10" rx="5" fill="url(#plinth-${uid})" stroke="${PALE}" stroke-width="0.9" stroke-opacity="0.65"/>
        <rect x="58" y="212" width="124" height="9" rx="4.5" fill="url(#coreBed-${uid})" stroke="${GOLD}" stroke-width="1" stroke-opacity="0.7"/>
        <rect x="74" y="223" width="92" height="6" rx="3" fill="url(#plinth-${uid})"/>
        ${engraved}${laurel}
        ${gem(120, 205, 5.2, `fill="url(#jewel-${uid})" stroke="${CREAM}" stroke-width="0.9"`)}
        ${gem(120, 216.5, 4, `fill="${CREAM}" opacity="0.9"`)}
      </g>`;
    }
    default:
      return '';
  }
}

// The medallion setting: the almond outline of the hunting eye, a double
// ring whose twelve studs light as each room's lies come home, plus faint
// filigree scrolls in the lower corners.
function setting(unlocked) {
  const studs = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const x = (120 + Math.cos(a) * 111).toFixed(1);
    const y = (120 + Math.sin(a) * 111).toFixed(1);
    studs.push(unlocked.has(i)
      ? `<circle cx="${x}" cy="${y}" r="2.6" fill="${PALE}" stroke="${BRONZE}" stroke-width="0.8"/>`
      : `<circle cx="${x}" cy="${y}" r="1.8" fill="rgba(227,179,78,0.28)"/>`);
  }
  const scroll = (s) => {
    const X = (x) => 120 + s * (x - 120);
    return `<path d="M${X(30)} 196 q${s * -8} -14 ${s * 4} -20 q${s * 10} -5 ${s * 11} 4 q${s * 1} 8 ${s * -6} 8" ` +
      `fill="none" stroke="${GOLD}" stroke-width="1.6" opacity="0.4" stroke-linecap="round"/>`;
  };
  return `<path d="M26 118 Q120 34 214 118 Q120 202 26 118 Z" fill="none" stroke="${GOLD}" stroke-width="1.5" stroke-dasharray="2 5" opacity="0.3"/>
    <circle cx="120" cy="120" r="114" fill="none" stroke="${BRONZE}" stroke-width="1.6" opacity="0.55"/>
    <circle cx="120" cy="120" r="107" fill="none" stroke="${GOLD}" stroke-width="2.6" stroke-dasharray="1.2 6.4" opacity="0.4"/>
    ${scroll(1)}${scroll(-1)}${studs.join('')}`;
}

// Radiant rays and sparkles that only appear once the mark is whole:
// two counter-turning fans, long and short, with stars between them.
function rays() {
  const fan = (count, r1, r2, offset) => {
    const lines = [];
    for (let i = 0; i < count; i++) {
      const a = ((i + offset) / count) * Math.PI * 2;
      lines.push(`<line x1="${(120 + Math.cos(a) * r1).toFixed(1)}" y1="${(120 + Math.sin(a) * r1).toFixed(1)}" ` +
        `x2="${(120 + Math.cos(a) * r2).toFixed(1)}" y2="${(120 + Math.sin(a) * r2).toFixed(1)}"/>`);
    }
    return lines.join('');
  };
  const stars = [18, 74, 128, 196, 252, 318].map((deg, i) => {
    const a = (deg / 180) * Math.PI;
    return sparkle((120 + Math.cos(a) * 99).toFixed(1), (120 + Math.sin(a) * 99).toFixed(1),
      i % 2 ? 5 : 7, `fill="${CREAM}" opacity="0.9"`);
  }).join('');
  return `<g class="logo-rays" stroke="${GOLD}" stroke-width="3.2" stroke-linecap="round" opacity="0.6">${fan(12, 96, 113, 0)}</g>
    <g class="logo-rays rev" stroke="${PALE}" stroke-width="2" stroke-linecap="round" opacity="0.45">${fan(12, 100, 110, 0.5)}</g>
    <g class="logo-sparkles">${stars}</g>`;
}

// unlocked: Set of fragment indices. justUnlocked: index to animate in,
// or -1. complete: all twelve home, rays and glow on.
export function logoSvg(unlocked, { justUnlocked = -1, complete = false, uid = 'a' } = {}) {
  const order = [0, 4, 10, 1, 2, 3, 5, 6, 8, 9, 7, 11];
  const pieces = order.map((i) => {
    let svg = piece(i, unlocked.has(i), uid);
    if (i === justUnlocked) svg = svg.replace('class="frag on"', 'class="frag on just"');
    return svg;
  }).join('');
  return `<svg class="logo-svg${complete ? ' complete' : ''}" viewBox="0 0 240 240" role="img" aria-label="The Twinlight mark, ${unlocked.size} of 12 fragments set">
    <defs>
      <radialGradient id="disc-${uid}" cx="50%" cy="42%" r="72%">
        <stop offset="0%" stop-color="rgba(227,179,78,0.20)"/>
        <stop offset="58%" stop-color="rgba(176,125,60,0.08)"/>
        <stop offset="100%" stop-color="rgba(29,18,10,0)"/>
      </radialGradient>
      <radialGradient id="haloGlow-${uid}" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="rgba(255,233,176,0.55)"/>
        <stop offset="62%" stop-color="rgba(227,179,78,0.22)"/>
        <stop offset="100%" stop-color="rgba(227,179,78,0)"/>
      </radialGradient>
      <radialGradient id="lampL-${uid}" cx="36%" cy="30%" r="84%">
        <stop offset="0%" stop-color="#fff6dc"/><stop offset="34%" stop-color="${PALE}"/>
        <stop offset="68%" stop-color="${GOLD}"/><stop offset="100%" stop-color="#7c4d16"/>
      </radialGradient>
      <radialGradient id="lampR-${uid}" cx="64%" cy="30%" r="84%">
        <stop offset="0%" stop-color="#fffaf0"/><stop offset="36%" stop-color="#f3d68f"/>
        <stop offset="70%" stop-color="#d9a84a"/><stop offset="100%" stop-color="${BRONZE}"/>
      </radialGradient>
      <linearGradient id="lens-${uid}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#fffdf4"/><stop offset="52%" stop-color="#ffe9b0"/>
        <stop offset="100%" stop-color="#e9b95c"/>
      </linearGradient>
      <linearGradient id="bronze-${uid}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#8a5a1d"/><stop offset="38%" stop-color="${GOLD}"/>
        <stop offset="62%" stop-color="#c98f3d"/><stop offset="100%" stop-color="#6e4413"/>
      </linearGradient>
      <linearGradient id="plinth-${uid}" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#7c4d16"/><stop offset="28%" stop-color="${GOLD}"/>
        <stop offset="52%" stop-color="#ffe9b0"/><stop offset="76%" stop-color="${BRONZE}"/>
        <stop offset="100%" stop-color="#7c4d16"/>
      </linearGradient>
      <radialGradient id="jewel-${uid}" cx="38%" cy="30%" r="85%">
        <stop offset="0%" stop-color="#fffdf4"/><stop offset="42%" stop-color="#ffd98a"/>
        <stop offset="100%" stop-color="#a96f24"/>
      </radialGradient>
      <radialGradient id="coreBed-${uid}" cx="50%" cy="38%" r="80%">
        <stop offset="0%" stop-color="#6e4413"/><stop offset="100%" stop-color="#33200c"/>
      </radialGradient>
      <filter id="softGlow-${uid}" x="-70%" y="-70%" width="240%" height="240%">
        <feGaussianBlur stdDeviation="3.2" result="blur"/>
        <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
    </defs>
    <circle cx="120" cy="120" r="115" fill="url(#disc-${uid})"/>
    ${complete ? rays() : ''}
    ${setting(unlocked)}
    ${pieces}
  </svg>`;
}
