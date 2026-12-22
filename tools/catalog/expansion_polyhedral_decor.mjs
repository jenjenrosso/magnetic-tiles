import {
  X, Y, Z, add, sub, mul, sq, tri, cleanSteps,
  H_EQ_2D, H_EQ_PYR, H_TALL_PYR, L_TALL, C, PAL,
} from './geom.mjs';

const H_CUPOLA = 1 / Math.SQRT2;           // 0.70710678 — exact Square Cupola (J4) height
const A_OCT = 0.5 + H_CUPOLA;              // 1.20710678 — exact regular octagon apothem
const R_OCT = Math.hypot(A_OCT, 0.5);      // 1.30656296 — exact regular octagon circumradius
const H_OCT_TALL = Math.sqrt(L_TALL * L_TALL - R_OCT * R_OCT); // 1.333168 — exact 8-tall-triangle pyramid height

const R_PENT = 0.5 / Math.sin(Math.PI / 5); // 0.85065081 — exact regular pentagon circumradius
const H_PENT_EQ = Math.sqrt(1 - R_PENT * R_PENT); // 0.52573111
const H_PENT_TALL = Math.sqrt(L_TALL * L_TALL - R_PENT * R_PENT); // 1.661581
const H_ANTI4 = Math.pow(2, -0.25);        // 0.84089642 — exact square antiprism height
const H_J3 = Math.sqrt(2 / 3);             // 0.81649658 — exact Triangular Cupola (J3) height

// Regular octagon vertices at height y in XZ plane:
// Even edges (0-1, 2-3, 4-5, 6-7) are CARDINAL (E, N, W, S); odd edges (1-2, 3-4, 5-6, 7-0) are DIAGONAL (NE, NW, SW, SE).
function octRing(y) {
  return [
    [ A_OCT, y,  0.5], // 0
    [ A_OCT, y, -0.5], // 1  (0->1: East cardinal)
    [ 0.5,   y, -A_OCT], // 2 (1->2: NE diagonal)
    [-0.5,   y, -A_OCT], // 3 (2->3: North cardinal)
    [-A_OCT, y, -0.5], // 4 (3->4: NW diagonal)
    [-A_OCT, y,  0.5], // 5 (4->5: West cardinal)
    [-0.5,   y,  A_OCT], // 6 (5->6: SW diagonal)
    [ 0.5,   y,  A_OCT], // 7 (6->7: South cardinal, 7->0: SE diagonal)
  ];
}

// Cardinal 1x1 square vertices at height y: corners at (+-0.5, y, +-0.5)
function sqCardinal(y) {
  return [
    [ 0.5, y,  0.5], // 0 (SE)
    [ 0.5, y, -0.5], // 1 (NE)
    [-0.5, y, -0.5], // 2 (NW)
    [-0.5, y,  0.5], // 3 (SW)
  ];
}

// 45-degree rotated (gyro) 1x1 square vertices at height y: corners on cardinal axes at radius H_CUPOLA
function sqGyro(y) {
  return [
    [ H_CUPOLA, y,  0],        // 0 (E)
    [ 0,        y, -H_CUPOLA], // 1 (N)
    [-H_CUPOLA, y,  0],        // 2 (W)
    [ 0,        y,  H_CUPOLA], // 3 (S)
  ];
}

// Unit quad directly from 4 exact vertices
const quad = (p0, p1, p2, p3, color) => ({
  type: 'kare',
  pts: [p0, p1, p2, p3].map((p) => p.map((v) => Math.round(v * 10000) / 10000)),
  color,
});

// Vertical octagonal prism ring from y to y+1 (8 squares), optionally skipping indices in skipSet
function octPrismRing(y, cols, skipSet = new Set()) {
  const bot = octRing(y);
  const top = octRing(y + 1);
  const tiles = [];
  for (let i = 0; i < 8; i++) {
    if (skipSet.has(i)) continue;
    const nxt = (i + 1) % 8;
    tiles.push(quad(bot[i], bot[nxt], top[nxt], top[i], cols[i % cols.length]));
  }
  return tiles;
}

// Cardinal Square Cupola connecting octagon at yOct to cardinal 1x1 square at ySq (|ySq - yOct| === H_CUPOLA)
function cardinalCupola(yOct, ySq, sqCols, triCols) {
  const O = octRing(yOct);
  const T = sqCardinal(ySq);
  const tiles = [];
  // 4 cardinal tilted squares: (0,1,T1,T0), (2,3,T2,T1), (4,5,T3,T2), (6,7,T0,T3)
  const sqPairs = [
    [0, 1, 1, 0],
    [2, 3, 2, 1],
    [4, 5, 3, 2],
    [6, 7, 0, 3],
  ];
  sqPairs.forEach(([oi0, oi1, ti1, ti0], idx) => {
    tiles.push(quad(O[oi0], O[oi1], T[ti1], T[ti0], sqCols[idx % sqCols.length]));
  });
  // 4 diagonal equilateral triangles: (1,2,T1), (3,4,T2), (5,6,T3), (7,0,T0)
  const triSets = [
    [1, 2, 1],
    [3, 4, 2],
    [5, 6, 3],
    [7, 0, 0],
  ];
  triSets.forEach(([oi0, oi1, ti], idx) => {
    tiles.push(tri('eskenar', O[oi0], O[oi1], T[ti], triCols[idx % triCols.length]));
  });
  return tiles;
}

// Gyro (45°-rotated) Square Cupola connecting octagon at yOct to rotated 1x1 square at ySq (|ySq - yOct| === H_CUPOLA)
function gyroCupola(yOct, ySq, sqCols, triCols) {
  const O = octRing(yOct);
  const B = sqGyro(ySq);
  const tiles = [];
  // 4 diagonal tilted squares: (1,2,B1,B0), (3,4,B2,B1), (5,6,B3,B2), (7,0,B0,B3)
  const sqPairs = [
    [1, 2, 1, 0],
    [3, 4, 2, 1],
    [5, 6, 3, 2],
    [7, 0, 0, 3],
  ];
  sqPairs.forEach(([oi0, oi1, bi1, bi0], idx) => {
    tiles.push(quad(O[oi0], O[oi1], B[bi1], B[bi0], sqCols[idx % sqCols.length]));
  });
  // 4 cardinal equilateral triangles: (0,1,B0), (2,3,B1), (4,5,B2), (6,7,B3)
  const triSets = [
    [0, 1, 0],
    [2, 3, 1],
    [4, 5, 2],
    [6, 7, 3],
  ];
  triSets.forEach(([oi0, oi1, bi], idx) => {
    tiles.push(tri('eskenar', O[oi0], O[oi1], B[bi], triCols[idx % triCols.length]));
  });
  return tiles;
}

// Vertical 1x1 square tube aligned with cardinal square at height y to y+1
function cardinalTube(y, cols) {
  const b = sqCardinal(y);
  const t = sqCardinal(y + 1);
  return [0, 1, 2, 3].map((i) => {
    const nxt = (i + 1) % 4;
    return quad(b[i], b[nxt], t[nxt], t[i], cols[i % cols.length]);
  });
}

// Vertical 1x1 square tube aligned with 45°-rotated gyro square at height y to y+1
function gyroTube(y, cols) {
  const b = sqGyro(y);
  const t = sqGyro(y + 1);
  return [0, 1, 2, 3].map((i) => {
    const nxt = (i + 1) % 4;
    return quad(b[i], b[nxt], t[nxt], t[i], cols[i % cols.length]);
  });
}

// 4-triangle pyramid cap on cardinal 1x1 square at height y
function cardinalCap(y, h, type, cols) {
  const b = sqCardinal(y);
  const apex = [0, y + h, 0];
  return [0, 1, 2, 3].map((i) => tri(type, b[i], b[(i + 1) % 4], apex, cols[i % cols.length]));
}

// 8-tall-triangle pyramid cap on regular octagon at height y
function octTallPyramid(y, cols) {
  const O = octRing(y);
  const apex = [0, y + H_OCT_TALL, 0];
  return O.map((p, i) => tri('uzun', p, O[(i + 1) % 8], apex, cols[i % cols.length]));
}

// Regular n-gon ring in XZ plane at height y, radius R, starting angle a0
function polyRing(n, R, y, a0 = 0) {
  return Array.from({ length: n }, (_, k) => {
    const a = a0 + (2 * Math.PI * k) / n;
    return [R * Math.cos(a), y, R * Math.sin(a)];
  });
}

// Exact Triangular Cupola (J3) connecting regular hexagon (R=1, a0=0) at yHex to equilateral triangle (R=1/sqrt(3), a0=pi/3) at yTri
function triCupolaJ3(yHex, yTri, sqCols, triCols) {
  const H = polyRing(6, 1, yHex, 0);
  const R3 = 1 / Math.sqrt(3);
  // Top triangle vertices at angles 30°, 150°, 270° align with hex edges (0-1 at 30°, 2-3 at 150°, 4-5 at 270°)!
  // Wait: let's check! Hex edge 0->1 has midpoint at angle 30°. Its two vertices are 0° and 60°.
  // Top edge parallel to 0->1 needs endpoints at angles -30° (330°) and +90°!
  // Let's check distance from H[0]=(1,0) to T_a at angle 30°? No:
  // Midpoint of H[0]H[1] is at (cos30 * sqrt(3)/2, sin30 * sqrt(3)/2) = (3/4, sqrt(3)/4).
  // Vector from H[0] to H[1] is (-0.5, sqrt(3)/2).
  // Shift midpoint inward toward origin by 1/sqrt(3): new midpoint is at radius sqrt(3)/2 - 1/sqrt(3) = 1/(2*sqrt(3)) = R3/2.
  // The two endpoints of that shifted unit edge are at radius R3 = 1/sqrt(3) at angles 30° - 60° = -30° and 30° + 60° = +90°!!
  // Wait: the 3 vertices of the equilateral triangle at angles -30° (330°), +90°, +210°!
  const T = polyRing(3, R3, yTri, -Math.PI / 6);
  // Let's check:
  // T[0] is at -30°, T[1] is at +90°, T[2] is at +210°.
  // Edge T[0]->T[1] has midpoint at +30° -> parallel to H[0]->H[1]!
  //   Check |H[0] - T[0]| = |(1, 0) - (R3*cos(-30), R3*sin(-30))| = |(1 - 0.5, 0 + 1/(2sqrt3))| = sqrt(0.25 + 1/12) = sqrt(1/3).
  //   With |yTri - yHex| = sqrt(2/3), 3D dist = sqrt(1/3 + 2/3) = 1.0000!! EXACT!!
  // Edge T[1]->T[2] has midpoint at +150° -> parallel to H[2]->H[3]!
  // Edge T[2]->T[0] has midpoint at +270° -> parallel to H[4]->H[5]!
  // And the 3 alternating equilateral triangles are:
  //   (H[1], H[2], T[1]), (H[3], H[4], T[2]), (H[5], H[0], T[0])!
  return [
    quad(H[0], H[1], T[1], T[0], sqCols[0 % sqCols.length]),
    quad(H[2], H[3], T[2], T[1], sqCols[1 % sqCols.length]),
    quad(H[4], H[5], T[0], T[2], sqCols[2 % sqCols.length]),
    tri('eskenar', H[1], H[2], T[1], triCols[0 % triCols.length]),
    tri('eskenar', H[3], H[4], T[2], triCols[1 % triCols.length]),
    tri('eskenar', H[5], H[0], T[0], triCols[2 % triCols.length]),
  ];
}

// Exact Square Antiprism connecting cardinal square at yBot to gyro (45°-rotated) square at yTop (|yTop - yBot| = H_ANTI4)
function squareAntiprism(yBot, yTop, cols) {
  const C0 = sqCardinal(yBot); // 0:SE(45°), 1:NE(-45°), 2:NW(-135°), 3:SW(135°)
  const G0 = sqGyro(yTop);     // 0:E(0°),   1:N(-90°),  2:W(180°),   3:S(90°)
  // Notice angular order: C0[0](45°), G0[0](0°), C0[1](-45°), G0[1](-90°), C0[2](-135°), G0[2](180°), C0[3](135°), G0[3](90°)
  const tiles = [];
  for (let i = 0; i < 4; i++) {
    const nxt = (i + 1) % 4;
    // Upright triangle on C0 edge (i -> nxt) with apex G0[i]
    tiles.push(tri('eskenar', C0[i], C0[nxt], G0[i], cols[(2 * i) % cols.length]));
    // Inverted triangle on G0 edge (i -> nxt) with apex C0[nxt]
    tiles.push(tri('eskenar', G0[i], G0[nxt], C0[nxt], cols[(2 * i + 1) % cols.length]));
  }
  return tiles;
}

const mk = (id, nameTr, nameEn, category, level, tipTr, tipEn, steps) => ({
  id, nameTr, nameEn, category, level, is2D: false, tipTr, tipEn, steps: cleanSteps(steps),
});

export const EXPANSION_POLYHEDRAL_DECOR = [
  // 1. THE ICONIC VIRAL RED-YELLOW CRYSTAL FLOWER VASE (Tall 2-tier Gyro Octagonal Vase — 37 pieces, fits 72-piece set!)
  mk(
    'pd_crystal_vase_tall', 'Kristal Çiçek Vazosu (Kırmızı-Sarı)', 'Crystal Flower Vase (Red & Gold)', 'geometri', 3,
    'Alt kare taban üzerine 45° çapraz sarı kareler ve kırmızı üçgenlerle alt kubbeyi kur, 2 katlı kırmızı-sarı sekizgen gövdeyi yükselt, üst kubbeyi kapatıp açık çiçek boynunu ekle.',
    'Start from a rotated square base with a yellow-and-red lower cupola, stack a 2-tier striped octagonal body, close the upper cupola shoulder, and add the open flower neck.',
    [
      {
        tr: 'Taban & Alt Çapraz Kubbe',
        en: 'Base & Lower Tapered Cupola',
        tiles: [
          quad(...sqGyro(0), C.y),
          ...gyroCupola(H_CUPOLA, 0, [C.y], [C.r]),
        ],
      },
      {
        tr: '1. Sekizgen Gövde Katı',
        en: 'Octagonal Body Tier 1',
        tiles: octPrismRing(H_CUPOLA, [C.r, C.y, C.r, C.y, C.r, C.y, C.r, C.y]),
      },
      {
        tr: '2. Sekizgen Gövde Katı',
        en: 'Octagonal Body Tier 2',
        tiles: octPrismRing(H_CUPOLA + 1, [C.r, C.y, C.r, C.y, C.r, C.y, C.r, C.y]),
      },
      {
        tr: 'Üst Omuz Kubbesi',
        en: 'Upper Shoulder Cupola',
        tiles: cardinalCupola(H_CUPOLA + 2, 2 * H_CUPOLA + 2, [C.r], [C.o]),
      },
      {
        tr: 'Açık Çiçek Boynu',
        en: 'Open Flower Neck',
        tiles: cardinalTube(2 * H_CUPOLA + 2, [C.r]),
      },
    ]
  ),

  // 2. Classic Compact Crystal Flower Vase (1-tier middle — 29 pieces, fits 72-piece set!)
  mk(
    'pd_crystal_vase_classic', 'Klasik Kristal Vazo', 'Classic Crystal Vase', 'geometri', 3,
    '29 parçalık şık kırmızı-sarı kristal vazo! İçine gerçek veya yapay çiçek yerleştirip masa üstünde sergileyebilirsin.',
    'An iconic 29-piece red-and-gold crystal flower vase you can display with real or faux blooms.',
    [
      {
        tr: 'Taban & Alt Kubbe',
        en: 'Base & Lower Cupola',
        tiles: [
          quad(...sqGyro(0), C.y),
          ...gyroCupola(H_CUPOLA, 0, [C.y], [C.r]),
        ],
      },
      {
        tr: 'Sekizgen Orta Gövde',
        en: 'Octagonal Middle Ring',
        tiles: octPrismRing(H_CUPOLA, [C.r, C.y, C.r, C.y, C.r, C.y, C.r, C.y]),
      },
      {
        tr: 'Üst Kubbe & Çiçek Boynu',
        en: 'Upper Cupola & Flower Neck',
        tiles: [
          ...cardinalCupola(H_CUPOLA + 1, 2 * H_CUPOLA + 1, [C.r], [C.o]),
          ...cardinalTube(2 * H_CUPOLA + 1, [C.r]),
        ],
      },
    ]
  ),

  // 3. Rainbow Flared-Crown Crystal Vase (33 pieces, fits 72-piece set!)
  (() => {
    const yTop = 2 * H_CUPOLA + 2;
    const neckTop = sqCardinal(yTop);
    // 4 horizontal outward equilateral petals around the open neck rim!
    const petals = [
      tri('eskenar', neckTop[0], neckTop[1], [0.5 + H_EQ_2D, yTop, 0], C.k),
      tri('eskenar', neckTop[1], neckTop[2], [0, yTop, -0.5 - H_EQ_2D], C.y),
      tri('eskenar', neckTop[2], neckTop[3], [-0.5 - H_EQ_2D, yTop, 0], C.t),
      tri('eskenar', neckTop[3], neckTop[0], [0, yTop, 0.5 + H_EQ_2D], C.p),
    ];
    return mk(
      'pd_crystal_vase_rainbow', 'Gökkuşağı Taçlı Kristal Vazo', 'Rainbow Crown Crystal Vase', 'oyun', 3,
      'Renkli sekizgen gövde ve üstte çiçek yaprağı gibi açılan 4 üçgen yakalıklı gökkuşağı vazo kur.',
      'Build a rainbow octagonal vase crowned with 4 outward-flaring triangle petals around the neck.',
      [
        {
          tr: 'Taban & Alt Kubbe',
          en: 'Base & Lower Cupola',
          tiles: [quad(...sqGyro(0), C.p), ...gyroCupola(H_CUPOLA, 0, [C.b, C.t, C.p, C.k], [C.y, C.o, C.r, C.g])],
        },
        {
          tr: 'Gökkuşağı Sekizgen Gövde',
          en: 'Rainbow Octagonal Ring',
          tiles: octPrismRing(H_CUPOLA, [C.r, C.o, C.y, C.g, C.t, C.b, C.p, C.k]),
        },
        {
          tr: 'Üst Omuz, Boyun & Çiçek Tacı',
          en: 'Upper Shoulder, Neck & Crown',
          tiles: [
            ...cardinalCupola(H_CUPOLA + 1, 2 * H_CUPOLA + 1, [C.p, C.b, C.t, C.k], [C.y, C.o, C.r, C.g]),
            ...cardinalTube(2 * H_CUPOLA + 1, [C.k, C.p, C.b, C.t]),
            ...petals,
          ],
        },
      ]
    );
  })(),

  // 4. 3D Crystal Glowing Lightbulb — True Rhombicuboctahedron matching the Magny Ideas Logo! (30 pieces, fits 72-piece set!)
  mk(
    'pd_crystal_bulb', '3D Kristal Fikir Ampulü (Magny Logo)', '3D Crystal Lightbulb (Magny Logo)', 'egitim', 3,
    'Magny Ideas logosunun gerçek 3D hali! Altta mavi duy küpü, üstte 26 yüzlü rengârenk parlayan kristal ampul kubbesi kur.',
    'The true 3D buildable version of the Magny Ideas logo: a blue socket cube supporting a glowing 26-face crystal bulb.',
    [
      {
        tr: 'Ampul Duy Tabanı',
        en: 'Bulb Socket Base',
        tiles: [quad(...sqCardinal(0), C.b), ...cardinalTube(0, [C.b, C.t, C.b, C.t])],
      },
      {
        tr: 'Alt Ampul Kubbesi',
        en: 'Lower Bulb Cupola',
        tiles: cardinalCupola(1 + H_CUPOLA, 1, [C.b, C.y, C.r, C.g], [C.p, C.o, C.t, C.k]),
      },
      {
        tr: 'Parlayan Renkli Orta Halka',
        en: 'Glowing Center Ring',
        tiles: octPrismRing(1 + H_CUPOLA, [C.y, C.g, C.t, C.b, C.p, C.k, C.r, C.o]),
      },
      {
        tr: 'Üst Kubbe & Tepe Kapağı',
        en: 'Upper Dome & Top Cap',
        tiles: [
          ...cardinalCupola(2 + H_CUPOLA, 2 + 2 * H_CUPOLA, [C.r, C.y, C.b, C.g], [C.o, C.k, C.p, C.t]),
          quad(...sqCardinal(2 + 2 * H_CUPOLA), C.y),
        ],
      },
    ]
  ),

  // 5. 3D Crystal Hot Air Balloon — True Rhombicuboctahedron dome over open basket! (31 pieces, fits 72-piece set!)
  mk(
    'pd_crystal_balloon', '3D Kristal Sıcak Hava Balonu', '3D Crystal Hot Air Balloon', 'arac', 3,
    'Altta açık turuncu yolcu sepeti ve üstünde gerçek 26 yüzlü küresel kristal balon kubbesi kur.',
    'Open orange passenger basket lifting a true spherical 26-face crystal hot air balloon dome.',
    [
      {
        tr: 'Yolcu Sepeti',
        en: 'Passenger Basket',
        tiles: [quad(...sqCardinal(0), C.o), ...cardinalTube(0, [C.o, C.y, C.o, C.y])],
      },
      {
        tr: 'Alt Balon Kubbesi',
        en: 'Lower Balloon Cupola',
        tiles: cardinalCupola(1 + H_CUPOLA, 1, [C.r, C.b, C.g, C.y], [C.o, C.p, C.t, C.k]),
      },
      {
        tr: 'Renkli Balon Gövdesi',
        en: 'Colorful Balloon Belt',
        tiles: octPrismRing(1 + H_CUPOLA, [C.r, C.o, C.y, C.g, C.t, C.b, C.p, C.k]),
      },
      {
        tr: 'Üst Balon Kubbesi',
        en: 'Upper Balloon Dome',
        tiles: [
          ...cardinalCupola(2 + H_CUPOLA, 2 + 2 * H_CUPOLA, [C.r, C.b, C.g, C.y], [C.p, C.k, C.o, C.t]),
          quad(...sqCardinal(2 + 2 * H_CUPOLA), C.r),
        ],
      },
    ]
  ),

  // 6. 3D Royal Goblet / Championship Trophy Cup (25 pieces, fits 72-piece set!)
  mk(
    'pd_royal_goblet', '3D Şampiyonluk Kupası / Kadeh', '3D Royal Trophy Goblet', 'oyun', 3,
    'Alt kaide ve ince sap üstüne sekizgene açılan kristal kadeh çanağı kur; içine küçük sürprizler koyabilirsin.',
    'Stand a narrow gold stem on a base and flare it outward via a crystal cupola into an open octagonal trophy cup.',
    [
      {
        tr: 'Kupa Kaidesi & Sapı',
        en: 'Trophy Pedestal & Stem',
        tiles: [
          quad(...sqCardinal(0), C.o),
          ...cardinalTube(0, [C.y, C.o, C.y, C.o]),
        ],
      },
      {
        tr: 'Açılan Kristal Kadeh Tabanı',
        en: 'Flaring Cupola Bowl Base',
        tiles: cardinalCupola(1 + H_CUPOLA, 1, [C.y, C.o, C.y, C.o], [C.r, C.r, C.r, C.r]),
      },
      {
        tr: 'Sekizgen Kupa Ağzı',
        en: 'Octagonal Cup Rim',
        tiles: octPrismRing(1 + H_CUPOLA, [C.y, C.o, C.y, C.o, C.y, C.o, C.y, C.o]),
      },
    ]
  ),

  // 7. 3D Crystal Hourglass (32 pieces, fits 72-piece set!)
  mk(
    'pd_crystal_hourglass', '3D Kristal Kum Saati', '3D Crystal Hourglass', 'egitim', 3,
    'Sekizgen alt halka daralarak 1x1 ince bele iner, ardından tekrar sekizgen üst hazneye açılır.',
    'Octagonal base narrows through a cupola to a 1x1 waist, then flares back out into an upper octagonal chamber.',
    [
      {
        tr: 'Alt Sekizgen Hazne',
        en: 'Lower Octagonal Base',
        tiles: octPrismRing(0, [C.b, C.t, C.b, C.t, C.b, C.t, C.b, C.t]),
      },
      {
        tr: 'Daralan Alt Kubbe (Bel)',
        en: 'Tapering Lower Cupola',
        tiles: cardinalCupola(1, 1 + H_CUPOLA, [C.t, C.b, C.t, C.b], [C.y, C.y, C.y, C.y]),
      },
      {
        tr: 'Açılan Üst Kubbe',
        en: 'Flaring Upper Cupola',
        tiles: cardinalCupola(1 + 2 * H_CUPOLA, 1 + H_CUPOLA, [C.o, C.y, C.o, C.y], [C.r, C.r, C.r, C.r]),
      },
      {
        tr: 'Üst Sekizgen Hazne',
        en: 'Upper Octagonal Rim',
        tiles: octPrismRing(1 + 2 * H_CUPOLA, [C.y, C.o, C.y, C.o, C.y, C.o, C.y, C.o]),
      },
    ]
  ),

  // 8. Octagonal Crystal Fruit / Candy Bowl (25 pieces, fits 72-piece set!)
  (() => {
    const yRim = H_CUPOLA + 1;
    const O = octRing(yRim);
    const petals = O.map((p, i) => {
      const nxt = O[(i + 1) % 8];
      const mid = mul(add(p, nxt), 0.5);
      // Outward unit normal in XZ plane
      const lenM = Math.hypot(mid[0], mid[2]);
      const out = [mid[0] / lenM, 0, mid[2] / lenM];
      return tri('eskenar', p, nxt, add(mid, mul(out, H_EQ_2D)), PAL[i % PAL.length]);
    });
    return mk(
      'pd_crystal_bowl', 'Sekizgen Kristal Meyve Kasesi', 'Octagonal Crystal Fruit Bowl', 'oyun', 2,
      'Düz tabandan açılan kristal kase ve ağzını çevreleyen 8 renkli taç yaprak üçgeni kur.',
      'Flare an octagonal crystal bowl from a flat square base and rim it with 8 colorful triangle petals.',
      [
        {
          tr: 'Kase Tabanı & Alt Kubbe',
          en: 'Bowl Base & Lower Cupola',
          tiles: [quad(...sqCardinal(0), C.t), ...cardinalCupola(H_CUPOLA, 0, [C.t, C.g, C.t, C.g], [C.y, C.o, C.y, C.o])],
        },
        {
          tr: 'Sekizgen Kase Duvarı',
          en: 'Octagonal Bowl Wall',
          tiles: octPrismRing(H_CUPOLA, [C.b, C.t, C.g, C.y, C.o, C.r, C.k, C.p]),
        },
        {
          tr: '8 Yapraklı Çiçek Kenarı',
          en: '8-Petal Rim Crown',
          tiles: petals,
        },
      ]
    );
  })(),

  // 9. 3D Crystal Igloo with Entrance Tunnel (24 pieces — fits 36-piece set!!)
  mk(
    'pd_crystal_igloo', '3D Tünel Girişli Kristal İglo', '3D Crystal Igloo with Porch', 'mimari', 2,
    'Sekizgen kubbe duvarının bir yüzünü kapı için boş bırak ve önüne 1x1 giriş tüneli ekle!',
    'Leave one octagonal wall open as a doorway, add a 1x1 snow entrance tunnel, and close the crystal dome.',
    [
      {
        tr: 'Sekizgen İglo Duvarı (Açık Kapılı)',
        en: 'Octagonal Wall with Doorway',
        tiles: octPrismRing(0, [C.b, C.t, C.b, C.t, C.b, C.t, C.b, C.t], new Set([0])),
      },
      {
        tr: 'Giriş Tüneli',
        en: 'Entrance Tunnel Porch',
        tiles: [
          // Attached cleanly to the open East doorway edge O[0]=(A_OCT,0,0.5) -> O[1]=(A_OCT,0,-0.5) extending +1 along +X!
          quad([A_OCT, 0,  0.5], [A_OCT + 1, 0,  0.5], [A_OCT + 1, 1,  0.5], [A_OCT, 1,  0.5], C.t),
          quad([A_OCT, 0, -0.5], [A_OCT + 1, 0, -0.5], [A_OCT + 1, 1, -0.5], [A_OCT, 1, -0.5], C.t),
          quad([A_OCT, 1,  0.5], [A_OCT + 1, 1,  0.5], [A_OCT + 1, 1, -0.5], [A_OCT, 1, -0.5], C.b),
        ],
      },
      {
        tr: 'Kristal Kubbe & Tepe Camı',
        en: 'Crystal Dome & Skylight',
        tiles: [
          ...cardinalCupola(1, 1 + H_CUPOLA, [C.b, C.t, C.b, C.t], [C.p, C.t, C.p, C.t]),
          quad(...sqCardinal(1 + H_CUPOLA), C.t),
        ],
      },
    ]
  ),

  // 10. 3D Tall Stained-Glass Crystal Lantern with Spire (37 pieces, fits 72-piece set!)
  mk(
    'pd_crystal_lantern_tall', '3D Uzun Kristal Masa Feneri', '3D Tall Crystal Table Lantern', 'mimari', 3,
    'İçine pilli LED mum koyabileceğin 2 katlı vitray sekizgen fener ve tepesinde 4 uzun üçgen kubbe külahı!',
    'A glowing 2-tier stained-glass octagonal lantern crowned with a tall 4-triangle spire.',
    [
      {
        tr: 'Fener Tabanı & Alt Kubbe',
        en: 'Lantern Base & Lower Cupola',
        tiles: [quad(...sqGyro(0), C.p), ...gyroCupola(H_CUPOLA, 0, [C.p, C.b, C.p, C.b], [C.y, C.o, C.y, C.o])],
      },
      {
        tr: '2 Katlı Vitray Gövde',
        en: '2-Tier Stained-Glass Body',
        tiles: [
          ...octPrismRing(H_CUPOLA, [C.r, C.y, C.b, C.g, C.p, C.o, C.t, C.k]),
          ...octPrismRing(H_CUPOLA + 1, [C.y, C.b, C.g, C.p, C.o, C.t, C.k, C.r]),
        ],
      },
      {
        tr: 'Üst Kubbe & Sivri Külah',
        en: 'Upper Dome & Tall Spire',
        tiles: [
          ...cardinalCupola(H_CUPOLA + 2, 2 * H_CUPOLA + 2, [C.p, C.b, C.p, C.b], [C.y, C.o, C.y, C.o]),
          ...cardinalCap(2 * H_CUPOLA + 2, H_TALL_PYR, 'uzun', [C.y, C.o, C.y, C.o]),
        ],
      },
    ]
  ),

  // 11. Giant Octagonal Crystal Diamond (uses exact 8 tall triangles! 25 pieces, fits 72-piece set!)
  mk(
    'pd_oct_diamond', '3D Dev Kristal Mücevher', '3D Giant Crystal Diamond', 'geometri', 3,
    'Alt kubbe tabanı üzerine sekizgen kemer ve 8 uzun üçgenden dev kristal elmas ucu kur.',
    'Crown an octagonal prism belt with an exact 8-tall-triangle towering crystal diamond spire.',
    [
      {
        tr: 'Alt Taban & Kubbe',
        en: 'Lower Base & Cupola',
        tiles: [quad(...sqCardinal(0), C.t), ...cardinalCupola(H_CUPOLA, 0, [C.b, C.t, C.b, C.t], [C.p, C.p, C.p, C.p])],
      },
      {
        tr: 'Sekizgen Elmas Kemeri',
        en: 'Octagonal Gem Belt',
        tiles: octPrismRing(H_CUPOLA, [C.t, C.b, C.p, C.k, C.t, C.b, C.p, C.k]),
      },
      {
        tr: '8 Uzun Üçgenli Elmas Zirvesi',
        en: '8-Tall-Triangle Spire',
        tiles: octTallPyramid(H_CUPOLA + 1, [C.t, C.b, C.t, C.b, C.t, C.b, C.t, C.b]),
      },
    ]
  ),

  // 12. Giant Octagonal Space Rocket (uses 8 tall triangles + 4 right-triangle fins! 28 pieces, fits 72-piece set!)
  (() => {
    const O0 = octRing(0);
    const O1 = octRing(1);
    // 4 right-triangle stabilizing fins extending radially outward on the 4 cardinal vertical edges!
    const fins = [
      tri('dik', [A_OCT, 0,  0.5], [A_OCT, 1,  0.5], [A_OCT + 1, 0,  0.5], C.r),
      tri('dik', [0.5, 0, -A_OCT], [0.5, 1, -A_OCT], [0.5, 0, -A_OCT - 1], C.r),
      tri('dik', [-A_OCT, 0, -0.5], [-A_OCT, 1, -0.5], [-A_OCT - 1, 0, -0.5], C.r),
      tri('dik', [-0.5, 0,  A_OCT], [-0.5, 1,  A_OCT], [-0.5, 0,  A_OCT + 1], C.r),
    ];
    return mk(
      'pd_oct_rocket', 'Sekizgen Dev Uzay Roketi', 'Giant Octagonal Space Rocket', 'arac', 3,
      '2 katlı sekizgen dev roket gövdesini 8 uzun üçgenli sivri burun ve 4 dik üçgen kanatçıkla tamamla.',
      'Build a 2-tier octagonal rocket fuselage topped with an 8-tall-triangle nosecone and 4 tail fins.',
      [
        {
          tr: 'Alt Gövde & 4 Kanatçık',
          en: 'Lower Stage & 4 Fins',
          tiles: [...octPrismRing(0, [C.b, C.t, C.b, C.t, C.b, C.t, C.b, C.t]), ...fins],
        },
        {
          tr: 'Üst Gövde Katı',
          en: 'Upper Stage',
          tiles: octPrismRing(1, [C.y, C.b, C.y, C.b, C.y, C.b, C.y, C.b]),
        },
        {
          tr: '8 Uzun Üçgenli Roket Burnu',
          en: '8-Tall-Triangle Nosecone',
          tiles: octTallPyramid(2, [C.r, C.o, C.r, C.o, C.r, C.o, C.r, C.o]),
        },
      ]
    );
  })(),

  // 13. Octagonal Striped Lighthouse (32 pieces, fits 72-piece set!)
  mk(
    'pd_oct_lighthouse', 'Sekizgen Dev Deniz Feneri', 'Octagonal Striped Lighthouse', 'mimari', 3,
    '3 katlı kırmızı-sarı çizgili sekizgen fener kulesini 8 uzun üçgenli sivri çatı ile taçlandır.',
    'Stack a 3-story red-and-yellow striped octagonal tower crowned by an 8-tall-triangle beacon roof.',
    [
      { tr: '1. Kat (Kırmızı)', en: 'Level 1 (Red)', tiles: octPrismRing(0, [C.r, C.o, C.r, C.o, C.r, C.o, C.r, C.o]) },
      { tr: '2. Kat (Sarı)', en: 'Level 2 (Yellow)', tiles: octPrismRing(1, [C.y, C.y, C.y, C.y, C.y, C.y, C.y, C.y]) },
      { tr: '3. Kat (Kırmızı)', en: 'Level 3 (Red)', tiles: octPrismRing(2, [C.r, C.o, C.r, C.o, C.r, C.o, C.r, C.o]) },
      { tr: '8 Uzun Üçgenli Fener Çatısı', en: '8-Triangle Beacon Roof', tiles: octTallPyramid(3, [C.b, C.t, C.b, C.t, C.b, C.t, C.b, C.t]) },
    ]
  ),

  // 14. Octagonal Big Top Circus Tent (15 pieces, fits 72-piece set!)
  mk(
    'pd_oct_circus', 'Sekizgen Büyük Sirk Çadırı', 'Octagonal Big Top Circus Tent', 'oyun', 2,
    '7 karelik sekizgen çadır duvarında 1 giriş kapısı bırak ve 8 uzun üçgenle renkli sirk kubbesi kur.',
    'Leave 1 square open as the circus tent entrance and crown it with an 8-tall-triangle striped roof.',
    [
      {
        tr: 'Açık Kapılı Sirk Duvarı',
        en: 'Open-Entry Tent Wall',
        tiles: octPrismRing(0, [C.r, C.y, C.b, C.y, C.r, C.y, C.b, C.y], new Set([0])),
      },
      {
        tr: 'Çizgili Sirk Çadırı Çatısı',
        en: 'Striped Big Top Roof',
        tiles: octTallPyramid(1, [C.r, C.y, C.r, C.y, C.r, C.y, C.r, C.y]),
      },
    ]
  ),

  // 15. Hexagonal Crystal Flower Vase (uses exact Triangular Cupola J3! 27 pieces, fits 72-piece set!)
  (() => {
    const H0 = polyRing(6, 1, 0, 0);
    const H1 = polyRing(6, 1, 1, 0);
    const H2 = polyRing(6, 1, 2, 0);
    const R3 = 1 / Math.sqrt(3);
    const Tbot = polyRing(3, R3, 2 + H_J3, -Math.PI / 6);
    const Ttop = polyRing(3, R3, 3 + H_J3, -Math.PI / 6);
    return mk(
      'pd_hex_vase', 'Altıgen Kristal Çiçek Vazosu', 'Hexagonal Crystal Flower Vase', 'geometri', 3,
      '6 eşkenar üçgenden altıgen taban, 2 katlı altıgen gövde, üçgen kubbe omuz ve 3 yüzlü çiçek boynu kur.',
      'Build a 6-triangle hexagonal base, 2-tier hexagonal body, triangular cupola shoulder, and 3-sided flower neck.',
      [
        {
          tr: 'Altıgen Taban',
          en: 'Hexagonal Base',
          tiles: H0.map((p, i) => tri('eskenar', [0, 0, 0], p, H0[(i + 1) % 6], i % 2 === 0 ? C.t : C.b)),
        },
        {
          tr: '2 Katlı Altıgen Gövde',
          en: '2-Tier Hexagonal Body',
          tiles: [
            ...H0.map((p, i) => quad(p, H0[(i + 1) % 6], H1[(i + 1) % 6], H1[i], i % 2 === 0 ? C.b : C.t)),
            ...H1.map((p, i) => quad(p, H1[(i + 1) % 6], H2[(i + 1) % 6], H2[i], i % 2 === 0 ? C.p : C.b)),
          ],
        },
        {
          tr: 'Üçgen Omuz Kubbesi & Çiçek Boynu',
          en: 'Cupola Shoulder & Flower Neck',
          tiles: [
            ...triCupolaJ3(2, 2 + H_J3, [C.p, C.k, C.p], [C.t, C.b, C.t]),
            ...[0, 1, 2].map((i) => quad(Tbot[i], Tbot[(i + 1) % 3], Ttop[(i + 1) % 3], Ttop[i], C.k)),
          ],
        },
      ]
    );
  })(),

  // 16. Exact 14-Face Cuboctahedron / Crystal Jewel (6 squares + 8 eskenar = 14 pieces — fits 36-piece set!)
  (() => {
    const R3 = 1 / Math.sqrt(3);
    const Tbot = polyRing(3, R3, 0, -Math.PI / 6);
    const Ttop = polyRing(3, R3, 2 * H_J3, -Math.PI / 6);
    return mk(
      'pd_cuboctahedron', '14 Yüzlü Küboktahedron', '14-Face Cuboctahedron', 'geometri', 2,
      'Sadece 6 kare ve 8 eşkenar üçgenle mükemmel simetrik 14 yüzlü Arşimet katı cismi kur!',
      'Build a perfectly symmetrical 14-face Archimedean solid with just 6 squares and 8 equilateral triangles.',
      [
        {
          tr: 'Alt Üçgen & Alt Kubbe',
          en: 'Bottom Triangle & Lower Half',
          tiles: [
            tri('eskenar', Tbot[0], Tbot[1], Tbot[2], C.y),
            ...triCupolaJ3(H_J3, 0, [C.b, C.t, C.p], [C.r, C.o, C.g]),
          ],
        },
        {
          tr: 'Üst Kubbe & Tepe Üçgeni',
          en: 'Upper Half & Top Triangle',
          tiles: [
            ...triCupolaJ3(H_J3, 2 * H_J3, [C.p, C.b, C.t], [C.g, C.r, C.o]),
            tri('eskenar', Ttop[0], Ttop[1], Ttop[2], C.y),
          ],
        },
      ]
    );
  })(),

  // 17. Twisted Modern Antiprism Vase (9 squares + 12 eskenar = 21 pieces — fits 72-piece set!)
  (() => {
    const yTop = H_ANTI4 + 1;
    const Gtop = sqGyro(yTop);
    // 4 horizontal outward equilateral petals around the 45°-rotated neck rim!
    const petals = Gtop.map((p, i) => {
      const nxt = Gtop[(i + 1) % 4];
      const mid = mul(add(p, nxt), 0.5);
      const lenM = Math.hypot(mid[0], mid[2]);
      const out = [mid[0] / lenM, 0, mid[2] / lenM];
      return tri('eskenar', p, nxt, add(mid, mul(out, H_EQ_2D)), [C.k, C.y, C.t, C.o][i]);
    });
    return mk(
      'pd_twisted_vase', 'Burgulu Modern Vazo (Antiprizma)', 'Twisted Antiprism Vase', 'geometri', 3,
      'Düz kare taban üzerine 45° bükülmüş 8 eşkenar üçgenli antiprizma gövde, çapraz boyun ve 4 taç yaprak kur.',
      'Twist an 8-triangle square antiprism 45° over a square base and add a rotated neck with 4 rim petals.',
      [
        {
          tr: 'Taban & Burgulu Üçgen Gövde',
          en: 'Base & Twisted Antiprism',
          tiles: [
            quad(...sqCardinal(0), C.p),
            ...squareAntiprism(0, H_ANTI4, [C.p, C.k, C.b, C.t, C.p, C.k, C.b, C.t]),
          ],
        },
        {
          tr: 'Çapraz Çiçek Boynu & Yapraklar',
          en: 'Rotated Neck & Petals',
          tiles: [
            ...gyroTube(H_ANTI4, [C.k, C.p, C.k, C.p]),
            ...petals,
          ],
        },
      ]
    );
  })(),

  // 18. Double-Twisted Crystal Spire Tower (1 square + 16 eskenar + 4 uzun = 21 pieces — fits 72-piece set!)
  mk(
    'pd_twisted_tower', 'Çift Burgulu Kristal Kule', 'Double-Twisted Crystal Spire', 'mimari', 3,
    'İki kat üst üste 45° bükülen 16 eşkenar üçgenli sarmal kuleyi 4 uzun üçgenle taçlandır.',
    'Stack two 45°-twisted square antiprisms (16 triangles) and crown with a 4-tall-triangle spire.',
    [
      {
        tr: '1. Burgulu Kat',
        en: 'Twisted Tier 1',
        tiles: [
          quad(...sqCardinal(0), C.b),
          ...squareAntiprism(0, H_ANTI4, [C.b, C.t, C.g, C.y, C.b, C.t, C.g, C.y]),
        ],
      },
      {
        tr: '2. Burgulu Kat & Sivri Tepe',
        en: 'Twisted Tier 2 & Spire',
        tiles: [
          ...squareAntiprism(2 * H_ANTI4, H_ANTI4, [C.p, C.k, C.r, C.o, C.p, C.k, C.r, C.o]),
          ...cardinalCap(2 * H_ANTI4, H_TALL_PYR, 'uzun', [C.y, C.o, C.r, C.p]),
        ],
      },
    ]
  ),

  // 19. Pentagonal Fairy Pavilion (9 squares + 5 uzun = 14 pieces — fits 72-piece set!)
  (() => {
    const P0 = polyRing(5, R_PENT, 0, 0);
    const P1 = polyRing(5, R_PENT, 1, 0);
    const P2 = polyRing(5, R_PENT, 2, 0);
    const apex = [0, 2 + H_PENT_TALL, 0];
    return mk(
      'pd_pent_pavilion', 'Beşgen Peri Köşkü', 'Pentagonal Fairy Pavilion', 'mimari', 2,
      'Beşgen planlı iki katlı açık kapılı köşkü 5 uzun üçgenli masalsı kule çatısıyla kapat.',
      'Build a 2-story open-door pentagonal pavilion crowned by a 5-tall-triangle fairy roof.',
      [
        {
          tr: '1. Kat (Açık Kapılı Beşgen)',
          en: 'Ground Floor with Doorway',
          tiles: P0.slice(1).map((_, idx) => {
            const i = idx + 1;
            const nxt = (i + 1) % 5;
            return quad(P0[i], P0[nxt], P1[nxt], P1[i], [C.k, C.p, C.t, C.y][idx]);
          }),
        },
        {
          tr: '2. Kat & Beşgen Sivri Çatı',
          en: 'Upper Tier & 5-Triangle Spire',
          tiles: [
            ...P1.map((p, i) => quad(p, P1[(i + 1) % 5], P2[(i + 1) % 5], P2[i], [C.p, C.k, C.b, C.t, C.y][i])),
            ...P2.map((p, i) => tri('uzun', p, P2[(i + 1) % 5], apex, [C.r, C.k, C.p, C.k, C.r][i])),
          ],
        },
      ]
    );
  })(),

  // 20. Exact 10-Face Pentagonal Bipyramid Star Gem (J13 — 10 eskenar, fits 72-piece set!)
  (() => {
    const P = polyRing(5, R_PENT, H_PENT_EQ, 0);
    const botApex = [0, 0, 0];
    const topApex = [0, 2 * H_PENT_EQ, 0];
    return mk(
      'pd_pent_bipyramid', '10 Yüzlü Beşgen Yıldız Elmas', '10-Face Pentagonal Star Gem', 'geometri', 2,
      '5 eşkenar üçgenden alt piramit ve 5 eşkenar üçgenden üst piramidi birleştirerek yıldız elmas kur.',
      'Snap two 5-triangle pentagonal pyramids base-to-base to form a gleaming 10-face star gem.',
      [
        {
          tr: 'Alt Beşgen Piramit',
          en: 'Lower Pentagonal Pyramid',
          tiles: P.map((p, i) => tri('eskenar', p, P[(i + 1) % 5], botApex, [C.b, C.t, C.p, C.k, C.b][i])),
        },
        {
          tr: 'Üst Beşgen Piramit',
          en: 'Upper Pentagonal Pyramid',
          tiles: P.map((p, i) => tri('eskenar', p, P[(i + 1) % 5], topApex, [C.y, C.o, C.r, C.k, C.p][i])),
        },
      ]
    );
  })(),

  // 21. Exact 20-Face Regular Icosahedron (Platonic Solid! 20 eskenar — fits 108-piece set!)
  (() => {
    const y1 = H_PENT_EQ;
    const y2 = y1 + R_PENT; // Exact mathematical identity: pentagonal antiprism height === R_PENT!
    const P = polyRing(5, R_PENT, y1, 0);
    const Q = polyRing(5, R_PENT, y2, Math.PI / 5);
    const botApex = [0, 0, 0];
    const topApex = [0, y2 + H_PENT_EQ, 0];
    const band = [];
    for (let i = 0; i < 5; i++) {
      const nxt = (i + 1) % 5;
      band.push(tri('eskenar', P[i], P[nxt], Q[i], PAL[(2 * i) % PAL.length]));
      band.push(tri('eskenar', Q[i], Q[nxt], P[nxt], PAL[(2 * i + 1) % PAL.length]));
    }
    return mk(
      'pd_icosahedron', '20 Yüzlü İkosahedron (Kristal Küre)', '20-Face Regular Icosahedron', 'geometri', 3,
      '5 Platonik cisimden en büyüğü! 20 eşkenar üçgeni alt 5 + orta 10 + üst 5 şeklinde birleştirerek mükemmel kristal küre kur.',
      'Construct the largest Platonic solid from 20 equilateral triangles: 5 bottom, 10 middle band, and 5 top.',
      [
        {
          tr: 'Alt 5 Üçgen Kase',
          en: 'Bottom 5-Triangle Cup',
          tiles: P.map((p, i) => tri('eskenar', p, P[(i + 1) % 5], botApex, [C.b, C.t, C.g, C.y, C.o][i])),
        },
        {
          tr: 'Orta 10 Üçgen Kemer',
          en: 'Middle 10-Triangle Band',
          tiles: band,
        },
        {
          tr: 'Üst 5 Üçgen Kubbe',
          en: 'Top 5-Triangle Cap',
          tiles: Q.map((q, i) => tri('eskenar', q, Q[(i + 1) % 5], topApex, [C.r, C.k, C.p, C.b, C.t][i])),
        },
      ]
    );
  })(),

  // 22. Practical Hexagonal Desk Pen Holder (6 eskenar + 12 squares = 18 pieces — fits 36-piece set!)
  (() => {
    const H0 = polyRing(6, 1, 0, 0);
    const H1 = polyRing(6, 1, 1, 0);
    const H2 = polyRing(6, 1, 2, 0);
    return mk(
      'pd_hex_pen_holder', 'Altıgen Masa Kalemliği', 'Hexagonal Desk Pen Holder', 'egitim', 1,
      '6 eşkenar üçgen taban ve 2 katlı altıgen duvarla boya kalemlerin için gerçekten kullanabileceğin sağlam masa kalemliği kur!',
      'Build a sturdy 2-tier hexagonal organizer you can really use on your desk for colored pencils and markers.',
      [
        {
          tr: 'Altıgen Taban',
          en: 'Hexagonal Base',
          tiles: H0.map((p, i) => tri('eskenar', [0, 0, 0], p, H0[(i + 1) % 6], PAL[i % PAL.length])),
        },
        {
          tr: '1. Kat Kalemlik Duvarı',
          en: 'Lower Wall Tier',
          tiles: H0.map((p, i) => quad(p, H0[(i + 1) % 6], H1[(i + 1) % 6], H1[i], PAL[i % PAL.length])),
        },
        {
          tr: '2. Kat Kalemlik Duvarı',
          en: 'Upper Wall Tier',
          tiles: H1.map((p, i) => quad(p, H1[(i + 1) % 6], H2[(i + 1) % 6], H2[i], PAL[(i + 2) % PAL.length])),
        },
      ]
    );
  })(),
];
