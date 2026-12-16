// Twinlight Atelier scene catalogue, v4 the fair cut.
// Every difference is a tuple: [x, y, radius, effect, hidden]
// Coordinates live in the photo's own 1216 x 1024 space, so a click maps
// straight from panel pixels to photo pixels with one scale factor.
// Effects are painted onto the right-hand twin at load time by effects.js.
// About a third of each scene is hidden tier: smaller radii, lower
// strength, and deceptive tools that nudge, shrink, swap, tint or grain a
// patch instead of repainting it, so it reads as part of the room. The
// rest read clearly, so a careful eye is rewarded, not punished.

export const PHOTO_W = 1216;
export const PHOTO_H = 1024;

const D = (x, y, r, kind, hidden = 0) => ({ x, y, r, kind, hidden: hidden === 1 });

export const SCENES = [
  {
    id: 'kitchen', name: 'Morning Kitchen', photo: 'photos/kitchen.jpg', stars: 1,
    blurb: 'Warm light, copper pans, one quiet breakfast table.',
    diffs: [
      D(922, 854, 40, 'hue'), D(868, 685, 29, 'shift', 1), D(1031, 581, 37, 'mirror'),
      D(99, 921, 36, 'shape'), D(382, 467, 32, 'clone'), D(849, 172, 30, 'sat'),
      D(369, 665, 25, 'tint', 1), D(539, 178, 29, 'grain'), D(212, 165, 28, 'shrink', 1),
      D(717, 563, 31, 'swap'),
    ],
  },
  {
    id: 'bathroom', name: 'Porcelain Bath', photo: 'photos/bathroom.jpg', stars: 1,
    blurb: 'Steam, brass taps and a row of amber bottles.',
    diffs: [
      D(105, 760, 28, 'sat', 1), D(709, 219, 29, 'blur'), D(1016, 681, 26, 'swap', 1),
      D(220, 382, 31, 'shrink'), D(585, 730, 33, 'hue'), D(426, 444, 37, 'mirror'),
      D(481, 257, 34, 'bright'), D(799, 744, 25, 'tint', 1), D(954, 99, 33, 'dark'),
      D(331, 598, 28, 'grain'),
    ],
  },
  {
    id: 'market', name: 'Lantern Market', photo: 'photos/market.jpg', stars: 2,
    blurb: 'Stalls, crates and strings of paper lanterns.',
    diffs: [
      D(732, 419, 28, 'blur', 1), D(937, 526, 35, 'bright'), D(900, 713, 31, 'tint'),
      D(392, 625, 24, 'sat', 1), D(354, 392, 35, 'shape'), D(117, 419, 33, 'hue'),
      D(445, 145, 33, 'swap'), D(217, 691, 30, 'grain', 1), D(749, 833, 40, 'mirror'),
      D(130, 130, 29, 'hue'), D(940, 179, 26, 'clone', 1), D(555, 927, 33, 'clone'),
    ],
  },
  {
    id: 'living', name: 'Reading Room', photo: 'photos/living.jpg', stars: 2,
    blurb: 'A sofa, a lamp and shelves that never quite end.',
    diffs: [
      D(876, 785, 37, 'hue'), D(182, 758, 33, 'tint'), D(1004, 115, 36, 'dark'),
      D(523, 348, 34, 'shape'), D(696, 554, 26, 'hue', 1), D(425, 638, 34, 'mirror'),
      D(362, 127, 38, 'mirror'), D(1064, 881, 24, 'blur', 1), D(979, 380, 30, 'grain'),
      D(662, 154, 39, 'bright'), D(236, 387, 27, 'clone', 1), D(633, 771, 29, 'sat'),
    ],
  },
  {
    id: 'bakery', name: 'Golden Bakery', photo: 'photos/bakery.jpg', stars: 2,
    blurb: 'Croissants under glass and flour in the air.',
    diffs: [
      D(859, 389, 29, 'shift', 1), D(167, 480, 37, 'bright'), D(820, 624, 33, 'shape'),
      D(221, 817, 40, 'mirror'), D(1045, 412, 37, 'clone'), D(969, 921, 35, 'dark'),
      D(411, 884, 29, 'mirror'), D(644, 656, 26, 'grain', 1), D(523, 266, 33, 'sat'),
      D(308, 145, 30, 'blur', 1), D(708, 137, 34, 'hue'), D(1006, 584, 26, 'clone', 1),
    ],
  },
  {
    id: 'cafe', name: 'Corner Cafe', photo: 'photos/cafe.jpg', stars: 3,
    blurb: 'Espresso cups, marble tables, chalkboard menus.',
    diffs: [
      D(303, 274, 36, 'shape'), D(1039, 247, 29, 'sat'), D(1034, 864, 30, 'mirror'),
      D(535, 148, 25, 'hue', 1), D(679, 345, 32, 'blur'), D(544, 840, 34, 'clone'),
      D(215, 106, 35, 'hue'), D(526, 576, 25, 'shrink', 1), D(861, 804, 30, 'swap'),
      D(942, 622, 27, 'mirror', 1), D(349, 445, 30, 'shift'), D(109, 254, 30, 'dark'),
      D(370, 736, 24, 'clone', 1),
    ],
  },
  {
    id: 'desk', name: 'The Writing Desk', photo: 'photos/desk.jpg', stars: 3,
    blurb: 'Letters, brass lamps and a very patient typewriter.',
    diffs: [
      D(961, 934, 35, 'bright'), D(533, 532, 31, 'shift'), D(333, 301, 36, 'clone'),
      D(331, 113, 35, 'mirror'), D(232, 530, 25, 'clone', 1), D(931, 378, 34, 'hue'),
      D(106, 248, 29, 'mirror'), D(1103, 486, 30, 'dark'), D(556, 892, 23, 'tint', 1),
      D(355, 773, 31, 'hue'), D(679, 756, 27, 'blur', 1), D(951, 742, 26, 'shrink'),
      D(501, 217, 25, 'swap', 1),
    ],
  },
  {
    id: 'bookshop', name: 'Old Bookshop', photo: 'photos/bookshop.jpg', stars: 3,
    blurb: 'Ladders, dust motes and ten thousand spines.',
    diffs: [
      D(845, 142, 32, 'clone'), D(578, 581, 29, 'shape'), D(667, 796, 30, 'hue'),
      D(743, 340, 24, 'tint', 1), D(894, 602, 26, 'swap'), D(116, 837, 22, 'clone', 1),
      D(112, 582, 32, 'dark'), D(591, 176, 26, 'shift'), D(887, 884, 26, 'shrink', 1),
      D(252, 336, 28, 'grain'), D(1102, 639, 33, 'hue'), D(424, 446, 24, 'mirror', 1),
      D(394, 700, 35, 'bright'),
    ],
  },
  {
    id: 'greenhouse', name: 'Glass Greenhouse', photo: 'photos/greenhouse.jpg', stars: 3,
    blurb: 'Ferns, terracotta and light through old panes.',
    diffs: [
      D(914, 339, 32, 'shift'), D(496, 640, 27, 'shrink', 1), D(1116, 879, 35, 'mirror'),
      D(562, 107, 28, 'clone'), D(741, 191, 32, 'shape'), D(999, 541, 24, 'mirror', 1),
      D(259, 623, 34, 'hue'), D(122, 272, 27, 'tint'), D(123, 794, 23, 'swap', 1),
      D(890, 810, 34, 'clone'), D(266, 112, 28, 'sat'), D(452, 442, 33, 'dark'),
      D(733, 477, 25, 'grain', 1),
    ],
  },
  {
    id: 'barber', name: 'Barber Chair', photo: 'photos/barber.jpg', stars: 3,
    blurb: 'Mirrors, tonics and a striped pole outside.',
    diffs: [
      D(112, 428, 29, 'shrink'), D(1031, 913, 36, 'mirror'), D(279, 93, 24, 'grain', 1),
      D(1052, 704, 26, 'swap'), D(950, 354, 36, 'hue'), D(586, 628, 36, 'dark'),
      D(763, 223, 33, 'bright'), D(725, 900, 24, 'tint', 1), D(91, 777, 30, 'shift'),
      D(285, 769, 32, 'clone'), D(478, 298, 22, 'mirror', 1), D(738, 412, 31, 'blur'),
      D(843, 702, 26, 'sat', 1),
    ],
  },
  {
    id: 'supermarket', name: 'Night Supermarket', photo: 'photos/supermarket.jpg', stars: 4,
    blurb: 'Aisle after aisle of labels, tins and bright shelves.',
    diffs: [
      D(164, 684, 28, 'grain'), D(593, 531, 27, 'blur', 1), D(163, 932, 31, 'swap'),
      D(814, 930, 36, 'dark'), D(353, 770, 30, 'bright'), D(1035, 273, 22, 'tint', 1),
      D(770, 312, 29, 'shape'), D(576, 736, 35, 'hue'), D(978, 608, 29, 'shrink'),
      D(1113, 778, 28, 'shift', 1), D(774, 523, 35, 'mirror'), D(340, 561, 29, 'clone'),
      D(418, 364, 29, 'hue'), D(210, 290, 27, 'clone', 1), D(756, 745, 29, 'sat'),
    ],
  },
  {
    id: 'toyshop', name: 'Toy Shop Window', photo: 'photos/toyshop.jpg', stars: 4,
    blurb: 'Wooden trains, plush bears and painted tin rockets.',
    diffs: [
      D(428, 328, 26, 'tint', 1), D(527, 601, 27, 'blur'), D(893, 631, 24, 'sat', 1),
      D(651, 298, 32, 'hue'), D(293, 92, 36, 'mirror'), D(717, 909, 26, 'mirror'),
      D(596, 114, 36, 'shape'), D(845, 187, 32, 'dark'), D(232, 591, 28, 'grain', 1),
      D(1083, 784, 32, 'clone'), D(582, 772, 23, 'swap', 1), D(877, 406, 26, 'shrink'),
      D(709, 632, 32, 'bright'), D(92, 332, 35, 'clone'), D(890, 818, 26, 'hue', 1),
    ],
  },
];

// Classic-mode clock: gentle scenes get two minutes, the hard ones thirty
// seconds flat. A wrong click burns a small slice of whatever clock is
// running, enough to matter, never enough to end a good hunt.
export function classicSeconds(scene) {
  return scene.stars >= 3 ? 30 : 120;
}

export function wrongClickPenalty(scene) {
  return scene.stars >= 3 ? 3 : 8;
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
