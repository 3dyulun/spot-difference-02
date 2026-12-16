// Twinlight Atelier scene catalogue, v3 the hard cut.
// Every difference is a tuple: [x, y, radius, effect, hidden]
// Coordinates live in the photo's own 1216 x 1024 space, so a click maps
// straight from panel pixels to photo pixels with one scale factor.
// Effects are painted onto the right-hand twin at load time by effects.js.
// Well over half of each scene is hidden tier now: smaller radii, lower
// strength, and deceptive tools that nudge, shrink, swap, tint or grain a
// patch instead of repainting it, so it reads as part of the room.

export const PHOTO_W = 1216;
export const PHOTO_H = 1024;

const D = (x, y, r, kind, hidden = 0) => ({ x, y, r, kind, hidden: hidden === 1 });

export const SCENES = [
  {
    id: 'kitchen', name: 'Morning Kitchen', photo: 'photos/kitchen.jpg', stars: 1,
    blurb: 'Warm light, copper pans, one quiet breakfast table.',
    diffs: [
      D(922, 854, 38, 'hue'), D(868, 685, 26, 'shift', 1), D(1031, 581, 35, 'mirror'),
      D(99, 921, 34, 'shape'), D(382, 467, 30, 'clone'), D(849, 172, 23, 'sat', 1),
      D(369, 665, 22, 'tint', 1), D(539, 178, 22, 'grain', 1), D(212, 165, 25, 'shrink', 1),
      D(717, 563, 24, 'swap', 1),
    ],
  },
  {
    id: 'bathroom', name: 'Porcelain Bath', photo: 'photos/bathroom.jpg', stars: 1,
    blurb: 'Steam, brass taps and a row of amber bottles.',
    diffs: [
      D(105, 760, 25, 'sat', 1), D(709, 219, 22, 'blur', 1), D(1016, 681, 23, 'swap', 1),
      D(220, 382, 24, 'shrink', 1), D(585, 730, 31, 'hue'), D(426, 444, 35, 'mirror'),
      D(481, 257, 32, 'bright'), D(799, 744, 22, 'tint', 1), D(954, 99, 31, 'dark'),
      D(331, 598, 21, 'grain', 1),
    ],
  },
  {
    id: 'market', name: 'Lantern Market', photo: 'photos/market.jpg', stars: 2,
    blurb: 'Stalls, crates and strings of paper lanterns.',
    diffs: [
      D(732, 419, 25, 'blur', 1), D(937, 526, 33, 'bright'), D(900, 713, 24, 'tint', 1),
      D(392, 625, 21, 'sat', 1), D(354, 392, 33, 'shape'), D(117, 419, 31, 'hue'),
      D(445, 145, 26, 'swap', 1), D(217, 691, 27, 'grain', 1), D(749, 833, 38, 'mirror'),
      D(130, 130, 22, 'hue', 1), D(940, 179, 23, 'clone', 1), D(555, 927, 31, 'clone'),
    ],
  },
  {
    id: 'living', name: 'Reading Room', photo: 'photos/living.jpg', stars: 2,
    blurb: 'A sofa, a lamp and shelves that never quite end.',
    diffs: [
      D(876, 785, 35, 'hue'), D(182, 758, 26, 'tint', 1), D(1004, 115, 34, 'dark'),
      D(523, 348, 32, 'shape'), D(696, 554, 23, 'hue', 1), D(425, 638, 27, 'mirror', 1),
      D(362, 127, 36, 'mirror'), D(1064, 881, 21, 'blur', 1), D(979, 380, 23, 'grain', 1),
      D(662, 154, 37, 'bright'), D(236, 387, 24, 'clone', 1), D(633, 771, 22, 'sat', 1),
    ],
  },
  {
    id: 'bakery', name: 'Golden Bakery', photo: 'photos/bakery.jpg', stars: 2,
    blurb: 'Croissants under glass and flour in the air.',
    diffs: [
      D(859, 389, 26, 'shift', 1), D(167, 480, 35, 'bright'), D(820, 624, 31, 'shape'),
      D(221, 817, 38, 'mirror'), D(1045, 412, 35, 'clone'), D(969, 921, 33, 'dark'),
      D(411, 884, 22, 'mirror', 1), D(644, 656, 23, 'grain', 1), D(523, 266, 26, 'sat', 1),
      D(308, 145, 27, 'blur', 1), D(708, 137, 27, 'hue', 1), D(1006, 584, 23, 'clone', 1),
    ],
  },
  {
    id: 'cafe', name: 'Corner Cafe', photo: 'photos/cafe.jpg', stars: 3,
    blurb: 'Espresso cups, marble tables, chalkboard menus.',
    diffs: [
      D(303, 274, 34, 'shape'), D(1039, 247, 22, 'sat', 1), D(1034, 864, 28, 'mirror'),
      D(535, 148, 22, 'hue', 1), D(679, 345, 25, 'blur', 1), D(544, 840, 32, 'clone'),
      D(215, 106, 33, 'hue'), D(526, 576, 22, 'shrink', 1), D(861, 804, 23, 'swap', 1),
      D(942, 622, 24, 'mirror', 1), D(349, 445, 23, 'shift', 1), D(109, 254, 28, 'dark'),
      D(370, 736, 21, 'clone', 1),
    ],
  },
  {
    id: 'desk', name: 'The Writing Desk', photo: 'photos/desk.jpg', stars: 3,
    blurb: 'Letters, brass lamps and a very patient typewriter.',
    diffs: [
      D(961, 934, 33, 'bright'), D(533, 532, 24, 'shift', 1), D(333, 301, 34, 'clone'),
      D(331, 113, 33, 'mirror'), D(232, 530, 22, 'clone', 1), D(931, 378, 32, 'hue'),
      D(106, 248, 22, 'mirror', 1), D(1103, 486, 28, 'dark'), D(556, 892, 20, 'tint', 1),
      D(355, 773, 24, 'hue', 1), D(679, 756, 24, 'blur', 1), D(951, 742, 19, 'shrink', 1),
      D(501, 217, 22, 'swap', 1),
    ],
  },
  {
    id: 'bookshop', name: 'Old Bookshop', photo: 'photos/bookshop.jpg', stars: 3,
    blurb: 'Ladders, dust motes and ten thousand spines.',
    diffs: [
      D(845, 142, 30, 'clone'), D(578, 581, 27, 'shape'), D(667, 796, 23, 'hue', 1),
      D(743, 340, 21, 'tint', 1), D(894, 602, 19, 'swap', 1), D(116, 837, 19, 'clone', 1),
      D(112, 582, 30, 'dark'), D(591, 176, 19, 'shift', 1), D(887, 884, 23, 'shrink', 1),
      D(252, 336, 21, 'grain', 1), D(1102, 639, 31, 'hue'), D(424, 446, 21, 'mirror', 1),
      D(394, 700, 33, 'bright'),
    ],
  },
  {
    id: 'greenhouse', name: 'Glass Greenhouse', photo: 'photos/greenhouse.jpg', stars: 3,
    blurb: 'Ferns, terracotta and light through old panes.',
    diffs: [
      D(914, 339, 25, 'shift', 1), D(496, 640, 24, 'shrink', 1), D(1116, 879, 33, 'mirror'),
      D(562, 107, 21, 'clone', 1), D(741, 191, 30, 'shape'), D(999, 541, 21, 'mirror', 1),
      D(259, 623, 32, 'hue'), D(122, 272, 20, 'tint', 1), D(123, 794, 20, 'swap', 1),
      D(890, 810, 32, 'clone'), D(266, 112, 21, 'sat', 1), D(452, 442, 31, 'dark'),
      D(733, 477, 22, 'grain', 1),
    ],
  },
  {
    id: 'barber', name: 'Barber Chair', photo: 'photos/barber.jpg', stars: 3,
    blurb: 'Mirrors, tonics and a striped pole outside.',
    diffs: [
      D(112, 428, 22, 'shrink', 1), D(1031, 913, 34, 'mirror'), D(279, 93, 21, 'grain', 1),
      D(1052, 704, 19, 'swap', 1), D(950, 354, 34, 'hue'), D(586, 628, 34, 'dark'),
      D(763, 223, 31, 'bright'), D(725, 900, 21, 'tint', 1), D(91, 777, 23, 'shift', 1),
      D(285, 769, 30, 'clone'), D(478, 298, 19, 'mirror', 1), D(738, 412, 24, 'blur', 1),
      D(843, 702, 23, 'sat', 1),
    ],
  },
  {
    id: 'supermarket', name: 'Night Supermarket', photo: 'photos/supermarket.jpg', stars: 4,
    blurb: 'Aisle after aisle of labels, tins and bright shelves.',
    diffs: [
      D(164, 684, 21, 'grain', 1), D(593, 531, 24, 'blur', 1), D(163, 932, 24, 'swap', 1),
      D(814, 930, 34, 'dark'), D(353, 770, 28, 'bright'), D(1035, 273, 19, 'tint', 1),
      D(770, 312, 27, 'shape'), D(576, 736, 33, 'hue'), D(978, 608, 22, 'shrink', 1),
      D(1113, 778, 25, 'shift', 1), D(774, 523, 33, 'mirror'), D(340, 561, 27, 'clone'),
      D(418, 364, 22, 'hue', 1), D(210, 290, 24, 'clone', 1), D(756, 745, 22, 'sat', 1),
    ],
  },
  {
    id: 'toyshop', name: 'Toy Shop Window', photo: 'photos/toyshop.jpg', stars: 4,
    blurb: 'Wooden trains, plush bears and painted tin rockets.',
    diffs: [
      D(428, 328, 23, 'tint', 1), D(527, 601, 20, 'blur', 1), D(893, 631, 21, 'sat', 1),
      D(651, 298, 30, 'hue'), D(293, 92, 34, 'mirror'), D(717, 909, 19, 'mirror', 1),
      D(596, 114, 34, 'shape'), D(845, 187, 30, 'dark'), D(232, 591, 25, 'grain', 1),
      D(1083, 784, 25, 'clone', 1), D(582, 772, 20, 'swap', 1), D(877, 406, 19, 'shrink', 1),
      D(709, 632, 30, 'bright'), D(92, 332, 33, 'clone'), D(890, 818, 23, 'hue', 1),
    ],
  },
];

// Classic-mode clock: gentle scenes get two minutes, the hard ones thirty
// seconds flat. A wrong click burns a slice of whatever clock is running,
// and in v3 the slice is thicker.
export function classicSeconds(scene) {
  return scene.stars >= 3 ? 30 : 120;
}

export function wrongClickPenalty(scene) {
  return scene.stars >= 3 ? 6 : 15;
}

export function sceneById(id) {
  return SCENES.find((s) => s.id === id) || SCENES[0];
}

export function totalDifferences() {
  return SCENES.reduce((sum, s) => sum + s.diffs.length, 0);
}

export function hiddenDifferences() {
  return SCENES.reduce((sum, s) => sum + s.diffs.filter((d) => d.hidden).length, 0);
}
