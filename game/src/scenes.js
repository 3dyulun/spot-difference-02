// Twinlight Atelier scene catalogue.
// Every difference is a tuple: [x, y, radius, effect, hidden]
// Coordinates live in the photo's own 1216 x 1024 space, so a click maps
// straight from panel pixels to photo pixels with one scale factor.
// Effects are painted onto the right-hand twin at load time by effects.js.
// Roughly a third of each scene is flagged hidden: smaller, subtler, worth more.

export const PHOTO_W = 1216;
export const PHOTO_H = 1024;

const D = (x, y, r, kind, hidden = 0) => ({ x, y, r, kind, hidden: hidden === 1 });

export const SCENES = [
  {
    id: 'kitchen', name: 'Morning Kitchen', photo: 'photos/kitchen.jpg', stars: 1,
    blurb: 'Warm light, copper pans, one quiet breakfast table.',
    diffs: [
      D(180, 210, 42, 'hue'), D(430, 150, 36, 'clone'), D(700, 240, 44, 'shape'),
      D(980, 180, 34, 'bright', 1), D(300, 480, 40, 'mirror'), D(620, 520, 32, 'blur', 1),
      D(900, 560, 42, 'dark'), D(520, 800, 38, 'shape'),
    ],
  },
  {
    id: 'bathroom', name: 'Porcelain Bath', photo: 'photos/bathroom.jpg', stars: 1,
    blurb: 'Steam, brass taps and a row of amber bottles.',
    diffs: [
      D(220, 180, 40, 'bright'), D(560, 140, 34, 'shape', 1), D(880, 230, 44, 'clone'),
      D(150, 520, 36, 'hue'), D(480, 470, 30, 'sat', 1), D(820, 540, 40, 'mirror'),
      D(340, 820, 42, 'dark'), D(760, 840, 36, 'blur'),
    ],
  },
  {
    id: 'market', name: 'Lantern Market', photo: 'photos/market.jpg', stars: 2,
    blurb: 'Stalls, crates and strings of paper lanterns.',
    diffs: [
      D(160, 170, 38, 'shape'), D(420, 130, 30, 'hue', 1), D(720, 200, 42, 'clone'),
      D(1020, 160, 34, 'bright'), D(260, 450, 40, 'mirror'), D(580, 420, 30, 'blur', 1),
      D(900, 480, 38, 'dark'), D(180, 790, 36, 'sat'), D(640, 760, 32, 'shape', 1),
    ],
  },
  {
    id: 'living', name: 'Reading Room', photo: 'photos/living.jpg', stars: 2,
    blurb: 'A sofa, a lamp and shelves that never quite end.',
    diffs: [
      D(200, 200, 40, 'clone'), D(520, 160, 32, 'shape', 1), D(860, 210, 42, 'hue'),
      D(1080, 420, 34, 'dark'), D(320, 520, 38, 'bright'), D(660, 500, 30, 'mirror', 1),
      D(940, 700, 40, 'shape'), D(240, 850, 36, 'blur'), D(600, 830, 32, 'sat', 1),
    ],
  },
  {
    id: 'bakery', name: 'Golden Bakery', photo: 'photos/bakery.jpg', stars: 2,
    blurb: 'Croissants under glass and flour in the air.',
    diffs: [
      D(170, 230, 38, 'bright'), D(450, 170, 32, 'shape', 1), D(760, 150, 40, 'clone'),
      D(1040, 260, 34, 'hue'), D(300, 500, 42, 'dark'), D(620, 470, 30, 'blur', 1),
      D(920, 540, 38, 'mirror'), D(220, 820, 36, 'shape'), D(700, 800, 32, 'sat', 1),
      D(1020, 830, 38, 'clone'),
    ],
  },
  {
    id: 'cafe', name: 'Corner Cafe', photo: 'photos/cafe.jpg', stars: 3,
    blurb: 'Espresso cups, marble tables, chalkboard menus.',
    diffs: [
      D(150, 180, 36, 'clone'), D(400, 140, 28, 'shape', 1), D(680, 190, 38, 'hue'),
      D(990, 150, 32, 'bright', 1), D(240, 460, 38, 'mirror'), D(540, 430, 28, 'blur', 1),
      D(850, 470, 36, 'dark'), D(1100, 640, 34, 'shape'), D(330, 780, 38, 'sat'),
      D(720, 810, 30, 'clone', 1),
    ],
  },
  {
    id: 'desk', name: 'The Writing Desk', photo: 'photos/desk.jpg', stars: 3,
    blurb: 'Letters, brass lamps and a very patient typewriter.',
    diffs: [
      D(190, 160, 36, 'shape'), D(470, 210, 28, 'hue', 1), D(790, 140, 38, 'clone'),
      D(1050, 300, 32, 'dark', 1), D(280, 500, 38, 'bright'), D(610, 460, 28, 'mirror', 1),
      D(900, 560, 36, 'blur'), D(180, 830, 34, 'sat'), D(560, 800, 38, 'shape'),
      D(960, 850, 30, 'hue', 1),
    ],
  },
  {
    id: 'bookshop', name: 'Old Bookshop', photo: 'photos/bookshop.jpg', stars: 3,
    blurb: 'Ladders, dust motes and ten thousand spines.',
    diffs: [
      D(140, 200, 36, 'hue'), D(380, 150, 28, 'clone', 1), D(640, 220, 38, 'shape'),
      D(930, 170, 32, 'dark', 1), D(230, 500, 38, 'mirror'), D(520, 470, 28, 'sat', 1),
      D(820, 520, 36, 'bright'), D(1080, 720, 34, 'blur'), D(350, 820, 38, 'clone'),
      D(740, 840, 30, 'shape', 1), D(1020, 900, 34, 'hue'),
    ],
  },
  {
    id: 'greenhouse', name: 'Glass Greenhouse', photo: 'photos/greenhouse.jpg', stars: 3,
    blurb: 'Ferns, terracotta and light through old panes.',
    diffs: [
      D(180, 170, 36, 'bright'), D(440, 230, 28, 'shape', 1), D(720, 150, 38, 'mirror'),
      D(1010, 220, 32, 'hue', 1), D(260, 480, 38, 'clone'), D(580, 440, 28, 'blur', 1),
      D(880, 500, 36, 'dark'), D(160, 800, 34, 'shape'), D(520, 790, 38, 'sat'),
      D(900, 830, 30, 'clone', 1),
    ],
  },
  {
    id: 'barber', name: 'Barber Chair', photo: 'photos/barber.jpg', stars: 3,
    blurb: 'Mirrors, tonics and a striped pole outside.',
    diffs: [
      D(160, 210, 36, 'mirror'), D(420, 160, 28, 'bright', 1), D(700, 200, 38, 'shape'),
      D(1000, 170, 32, 'clone', 1), D(250, 520, 38, 'hue'), D(560, 480, 28, 'dark', 1),
      D(860, 540, 36, 'blur'), D(200, 850, 34, 'clone'), D(620, 820, 38, 'shape'),
      D(980, 860, 30, 'sat', 1),
    ],
  },
  {
    id: 'supermarket', name: 'Night Supermarket', photo: 'photos/supermarket.jpg', stars: 4,
    blurb: 'Aisle after aisle of labels, tins and bright shelves.',
    diffs: [
      D(130, 160, 34, 'clone'), D(350, 220, 26, 'shape', 1), D(580, 150, 36, 'hue'),
      D(820, 210, 28, 'bright', 1), D(1060, 160, 34, 'mirror'), D(200, 470, 36, 'dark'),
      D(470, 440, 26, 'blur', 1), D(730, 490, 34, 'shape'), D(1000, 460, 28, 'sat', 1),
      D(300, 800, 36, 'clone'), D(640, 780, 28, 'hue', 1), D(960, 830, 34, 'bright'),
    ],
  },
  {
    id: 'toyshop', name: 'Toy Shop Window', photo: 'photos/toyshop.jpg', stars: 4,
    blurb: 'Wooden trains, plush bears and painted tin rockets.',
    diffs: [
      D(150, 190, 34, 'shape'), D(380, 140, 26, 'hue', 1), D(620, 200, 36, 'clone'),
      D(860, 150, 28, 'dark', 1), D(1080, 260, 34, 'bright'), D(220, 500, 36, 'mirror'),
      D(500, 460, 26, 'sat', 1), D(780, 520, 34, 'shape'), D(1040, 620, 28, 'blur', 1),
      D(320, 830, 36, 'clone'), D(680, 800, 28, 'shape', 1), D(1000, 870, 34, 'hue'),
    ],
  },
];

// Classic-mode clock: gentle scenes get two minutes, the hard ones thirty
// seconds flat. A wrong click burns a slice of whatever clock is running.
export function classicSeconds(scene) {
  return scene.stars >= 3 ? 30 : 120;
}

export function wrongClickPenalty(scene) {
  return scene.stars >= 3 ? 5 : 12;
}

export function sceneById(id) {
  return SCENES.find((s) => s.id === id) || SCENES[0];
}

export function totalDifferences() {
  return SCENES.reduce((sum, s) => sum + s.diffs.length, 0);
}
