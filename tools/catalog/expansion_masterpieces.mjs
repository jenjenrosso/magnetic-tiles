import {
  X, Y, Z, add, sub, mul, sq, tri, tube, cleanSteps,
  H_EQ_2D, H_EQ_PYR, H_TALL_2D, H_TALL_PYR, C, PAL,
} from './geom.mjs';

const box = (x, y, z, cols, top = true, bottom = false) => {
  const tiles = [...tube(x, y, z, cols)];
  if (bottom) tiles.push(sq([x, y, z], X, Z, Array.isArray(cols) ? cols[0] : cols));
  if (top) tiles.push(sq([x, y + 1, z], X, Z, Array.isArray(cols) ? cols[2 % cols.length] : cols));
  return tiles;
};

const pyrCapY = (x, y, z, h, type, col) => {
  const p0 = [x, y, z], p1 = [x + 1, y, z], p2 = [x + 1, y, z + 1], p3 = [x, y, z + 1];
  const apex = [x + 0.5, y + h, z + 0.5];
  return [
    tri(type, p0, p1, apex, col),
    tri(type, p1, p2, apex, col),
    tri(type, p2, p3, apex, col),
    tri(type, p3, p0, apex, col),
  ];
};

// Horizontal 4-triangle nose cone extending along dirX (-1 or +1) from vertical square face at x
const coneX = (x, y, z, dirX, h, type, col) => {
  const p0 = [x, y, z], p1 = [x, y + 1, z], p2 = [x, y + 1, z + 1], p3 = [x, y, z + 1];
  const apex = [x + dirX * h, y + 0.5, z + 0.5];
  return [
    tri(type, p0, p1, apex, col),
    tri(type, p1, p2, apex, col),
    tri(type, p2, p3, apex, col),
    tri(type, p3, p0, apex, col),
  ];
};

// Oriented 1x1x1 cube given origin o and 3 orthonormal unit vectors u, v, w
const orientedCube = (o, u, v, w, cols, openU0 = false, openU1 = false) => {
  const c = Array.isArray(cols) ? cols : [cols, cols, cols, cols];
  const tiles = [
    sq(o, u, v, c[0]),                      // w = 0
    sq(add(o, w), u, v, c[1]),              // w = 1
    sq(o, u, w, c[2 % c.length]),           // v = 0
    sq(add(o, v), u, w, c[3 % c.length]),   // v = 1
  ];
  if (!openU0) tiles.push(sq(o, v, w, c[0]));
  if (!openU1) tiles.push(sq(add(o, u), v, w, c[1]));
  return tiles;
};

// Oriented 4-triangle pyramid cap on square face (o, v, w) pointing along unit vector dir
const orientedCone = (o, v, w, dir, h, type, col) => {
  const p0 = o;
  const p1 = add(o, v);
  const p2 = add(add(o, v), w);
  const p3 = add(o, w);
  const center = add(add(o, mul(v, 0.5)), mul(w, 0.5));
  const apex = add(center, mul(dir, h));
  return [
    tri(type, p0, p1, apex, col),
    tri(type, p1, p2, apex, col),
    tri(type, p2, p3, apex, col),
    tri(type, p3, p0, apex, col),
  ];
};

// True 6-equilateral-triangle hexagonal 3D prism in XY plane (depth 1 along Z from z0 to z0+1)
// Vertex 0 is at angle 0°, so bottom edge is between k=4 (240°) and k=5 (300°) -> horizontal at y = cy - H_EQ_2D!
function hexPrismXY(cx, cy, z0, faceCols, rimCols) {
  const cFront = [cx, cy, z0];
  const cBack = [cx, cy, z0 + 1];
  const frontV = [];
  const backV = [];
  for (let k = 0; k < 6; k++) {
    const a = (k * Math.PI) / 3;
    frontV.push([cx + Math.cos(a), cy + Math.sin(a), z0]);
    backV.push([cx + Math.cos(a), cy + Math.sin(a), z0 + 1]);
  }
  const tiles = [];
  for (let k = 0; k < 6; k++) {
    const nxt = (k + 1) % 6;
    const fc = faceCols[k % faceCols.length];
    const rc = rimCols[k % rimCols.length];
    tiles.push(tri('eskenar', cFront, frontV[k], frontV[nxt], fc));
    tiles.push(tri('eskenar', cBack, backV[k], backV[nxt], fc));
    tiles.push(sq(frontV[k], sub(frontV[nxt], frontV[k]), Z, rc));
  }
  return { tiles, frontV, backV };
}

const carBase = (x, z, col) => [
  sq([x, 0, z], X, Z, col),
  sq([x + 1, 0, z], X, Z, col),
];

const mk = (id, nameTr, nameEn, category, level, tipTr, tipEn, steps) => ({
  id, nameTr, nameEn, category, level, is2D: false, tipTr, tipEn, steps: cleanSteps(steps),
});

export const EXPANSION_MASTERPIECES = [
  // 1. WA0051 / WA0061: Wheeled Blue-Yellow Fighter Jet (1 Magly Car Base)
  mk(
    'mc_mp_jet_blue', 'Tekerlekli Savaş Jeti (Mavi)', 'Wheeled Fighter Jet (Blue)', 'arac', 3,
    '1 yeşil araba tabanı üzerine mavi gövde, önde 4 uzun üçgenden sivri jet burnu, yanlarda geniş delta kanatlar ve arkada ikiz kuyruk dikmesi tak.',
    'Build the blue fuselage on 1 green car base, add a 4-tall-triangle horizontal nose cone, wide delta wings, and twin tail fins.',
    [
      { tr: 'Manyetik Araba Tabanı', en: 'Magnetic Car Base', tiles: carBase(0, 0, C.g) },
      {
        tr: 'Jet Gövdesi',
        en: 'Jet Fuselage',
        tiles: [...box(0, 0, 0, [C.b, C.b, C.b, C.b], true, false), ...box(1, 0, 0, [C.b, C.p, C.b, C.p], true, false)],
      },
      {
        tr: 'Sivri Jet Burnu (4 Uzun Üçgen)',
        en: 'Pointed Nose Cone',
        tiles: coneX(0, 0, 0, -1, H_TALL_PYR, 'uzun', C.b),
      },
      {
        tr: 'Delta Kanatlar & İkiz Kuyruk',
        en: 'Delta Wings & Twin Tail',
        tiles: [
          // Left wing (z = -1) & Right wing (z = +1) at y = 1
          sq([1, 1, -1], X, Z, C.b),
          sq([1, 1, 1], X, Z, C.b),
          // Front leading-edge right triangles on wings
          tri('dik', [1, 1, 0], [0, 1, 0], [1, 1, -1], C.y),
          tri('dik', [1, 1, 1], [0, 1, 1], [1, 1, 2], C.y),
          // Wingtip equilateral triangles
          tri('eskenar', [1, 1, -1], [2, 1, -1], [1.5, 1, -1 - H_EQ_2D], C.y),
          tri('eskenar', [1, 1, 2], [2, 1, 2], [1.5, 1, 2 + H_EQ_2D], C.y),
          // Twin upright purple tail fins at rear
          tri('eskenar', [1, 1, 0], [2, 1, 0], [1.5, 1 + H_EQ_2D, 0], C.p),
          tri('eskenar', [1, 1, 1], [2, 1, 1], [1.5, 1 + H_EQ_2D, 1], C.p),
        ],
      },
    ]
  ),

  // 2. WA0060 / WA0062: Wheeled Green-Yellow Interceptor Jet (1 Magly Car Base)
  mk(
    'mc_mp_jet_green', 'Tekerlekli Yeşil Avcı Jeti', 'Wheeled Interceptor Jet (Green)', 'arac', 3,
    '1 araba tabanı üzerine sarı uzun üçgen jet burnu, geniş yeşil delta kanatlar ve dikey ikiz kuyruk ekle.',
    'Attach a yellow 4-tall-triangle nose cone, wide green delta wings, and twin vertical tail fins on 1 car base.',
    [
      { tr: 'Manyetik Araba Tabanı', en: 'Magnetic Car Base', tiles: carBase(0, 0, C.y) },
      {
        tr: 'Gövde Bloğu',
        en: 'Fuselage Core',
        tiles: [...box(0, 0, 0, [C.p, C.g, C.p, C.g], true, false), ...box(1, 0, 0, [C.g, C.p, C.g, C.p], true, false)],
      },
      {
        tr: 'Sarı Sivri Burun Konisi',
        en: 'Yellow Nose Cone',
        tiles: coneX(0, 0, 0, -1, H_TALL_PYR, 'uzun', C.y),
      },
      {
        tr: 'Geniş Yeşil Kanatlar & Kuyruk',
        en: 'Green Wings & Tail',
        tiles: [
          sq([0, 1, -1], X, Z, C.g),
          sq([0, 1, 1], X, Z, C.g),
          tri('eskenar', [0, 1, -1], [1, 1, -1], [0.5, 1, -1 - H_EQ_2D], C.g),
          tri('eskenar', [0, 1, 2], [1, 1, 2], [0.5, 1, 2 + H_EQ_2D], C.g),
          tri('dik', [1, 1, 0], [2, 1, 0], [1, 1, -1], C.g),
          tri('dik', [1, 1, 1], [2, 1, 1], [1, 1, 2], C.g),
          // Twin upright green tail fins
          tri('eskenar', [1, 1, 0], [2, 1, 0], [1.5, 1 + H_EQ_2D, 0], C.g),
          tri('eskenar', [1, 1, 1], [2, 1, 1], [1.5, 1 + H_EQ_2D, 1], C.g),
        ],
      },
    ]
  ),

  // 3. WA0063: Wheeled Angled Rocket Launcher Truck (2 Magly Car Bases, 60° tilted rocket!)
  (() => {
    // 60° equilateral triangular prism sitting on x=[2..3], y=1, z=[0..1]:
    // Bottom edge (2,1,z) -> (3,1,z), apex at (2.5, 1 + H_EQ_2D, z).
    // Right slanted face goes from (3,1,z) up-left to (2.5, 1 + H_EQ_2D, z)!
    // Unit vector along slope u = (-0.5, +H_EQ_2D, 0), outward normal n = (+H_EQ_2D, +0.5, 0) -> wait:
    // Rocket tilts UP-LEFT toward the cab (like WA0063)!
    // Along left slanted face: from (2,1,z) to (2.5, 1+H_EQ_2D, z) -> vector (+0.5, +H_EQ_2D, 0).
    // Let's launch the rocket along u = (-0.5, +H_EQ_2D, 0) (pointing up-left over the cab!)
    // Actually, normal to the right slanted face (3,1)->(2.5,1+H_EQ_2D) is (+H_EQ_2D, +0.5, 0) (up-right).
    // Normal to the left slanted face (2,1)->(2.5,1+H_EQ_2D) is (-H_EQ_2D, +0.5, 0) (up-left — exact match to WA0063!!).
    const uLeft = [-H_EQ_2D, 0.5, 0];     // rocket axis pointing UP-LEFT at 30°!
    const vSlope = [0.5, H_EQ_2D, 0];     // along the left face of the yellow wedge
    const o0 = [3, 1, 0];
    const o1 = add(o0, uLeft);
    const o2 = add(o1, uLeft);
    return mk(
      'mc_mp_rocket_launcher', 'Tekerlekli Eğik Roket Fırlatıcı', 'Wheeled Tilted Rocket Launcher', 'arac', 3,
      '2 araba tabanını uç uca bağla; arka mavi şasi üstüne sarı eşkenar üçgen takoz koyup 30° eğimli yeşil roket gövdesini ve kırmızı sivri başlığı ekle.',
      'Link 2 car bases: build the front yellow cab, mount a yellow equilateral wedge on the rear blue car, and snap a 30°-tilted green rocket with a red tall-triangle nose cone.',
      [
        { tr: 'İki Manyetik Araba Tabanı', en: 'Twin Magnetic Car Bases', tiles: [...carBase(0, 0, C.r), ...carBase(2, 0, C.b)] },
        {
          tr: 'Ön Kabin & Arka Mavi Şasi',
          en: 'Front Cab & Rear Base',
          tiles: [
            ...box(0, 0, 0, [C.y, C.y, C.y, C.y], false, false),
            ...box(1, 0, 0, [C.y, C.o, C.y, C.o], true, false),
            ...box(0, 1, 0, [C.g, C.o, C.g, C.o], true, false),
            ...box(2, 0, 0, [C.b, C.t, C.b, C.t], true, false),
            ...box(3, 0, 0, [C.b, C.t, C.b, C.t], true, false),
          ],
        },
        {
          tr: 'Sarı Eğim Takozu (Eşkenar Prizma)',
          en: 'Yellow Angle Wedge',
          tiles: [
            tri('eskenar', [3, 1, 0], [4, 1, 0], [3.5, 1 + H_EQ_2D, 0], C.y),
            tri('eskenar', [3, 1, 1], [4, 1, 1], [3.5, 1 + H_EQ_2D, 1], C.y),
            sq([3.5, 1 + H_EQ_2D, 0], [0.5, -H_EQ_2D, 0], Z, C.y),
          ],
        },
        {
          tr: 'Eğik Yeşil Roket & Kırmızı Başlık',
          en: 'Tilted Rocket & Red Nose',
          tiles: [
            ...orientedCube(o0, uLeft, vSlope, Z, [C.g, C.g, C.g, C.g], true, true),
            ...orientedCube(o1, uLeft, vSlope, Z, [C.g, C.t, C.g, C.t], true, true),
            ...orientedCone(o2, vSlope, Z, uLeft, H_TALL_PYR, 'uzun', C.r),
          ],
        },
      ]
    );
  })(),

  // 4. WA0058: Wheeled Bulldozer / Front Scoop Loader (1 Magly Car Base)
  mk(
    'mc_mp_scoop_loader', 'Tekerlekli Kepçeli Buldozer', 'Wheeled Scoop Bulldozer', 'arac', 3,
    '1 araba tabanı üzerine eşkenar üçgen desteklerle yüksek turuncu kabin, öne ise geniş açık kepçe kovası kur.',
    'Mount a raised orange cab on 1 car base with triangle side panels and a wide open front scoop.',
    [
      { tr: 'Manyetik Araba Tabanı', en: 'Magnetic Car Base', tiles: carBase(0, 0, C.r) },
      {
        tr: 'Üçgen Yan Destekli Gövde',
        en: 'Triangle-Braced Body',
        tiles: [
          ...box(0, 0, 0, [C.p, C.g, C.p, C.g], true, false),
          ...box(1, 0, 0, [C.y, C.o, C.y, C.o], true, false),
          ...box(1, 1, 0, [C.o, C.r, C.o, C.r], true, false),
        ],
      },
      {
        tr: 'Ön Kepçe Kovası',
        en: 'Front Scoop Bucket',
        tiles: [
          // Open low scoop extending forward at x = -1
          sq([-1, 0, 0], X, Z, C.g),
          sq([-1, 0, -1], X, Z, C.b),
          sq([-1, 0, 1], X, Z, C.o),
          // Side bucket walls (right triangles)
          tri('dik', [0, 0, -1], [-1, 0, -1], [0, 1, -1], C.o),
          tri('dik', [0, 0, 2], [-1, 0, 2], [0, 1, 2], C.o),
          // Rear bucket backplate
          sq([0, 0, -1], Z, Y, C.p),
          sq([0, 0, 1], Z, Y, C.p),
        ],
      },
    ]
  ),

  // 5. WA0044: Wheeled Tractor & Open Cargo Trailer (2 Magly Car Bases)
  mk(
    'mc_mp_tractor_trailer', 'Tekerlekli Kamyon & Açık Römork', 'Wheeled Truck & Open Trailer', 'arac', 2,
    '1. araba tabanında kısa motor kaputu ve sürücü kabini; 2. araba tabanında üstü açık yük römorku kur.',
    'Short hood and driver cab on the first car base, coupled with an open cargo trailer on the second.',
    [
      { tr: 'İki Manyetik Araba Tabanı', en: 'Twin Magnetic Car Bases', tiles: [...carBase(0, 0, C.b), ...carBase(2, 0, C.r)] },
      {
        tr: 'Ön Kamyon Kabini',
        en: 'Front Truck Cab',
        tiles: [
          ...box(0, 0, 0, [C.k, C.p, C.k, C.p], true, false),
          ...box(1, 0, 0, [C.p, C.g, C.p, C.g], false, false),
          ...box(1, 1, 0, [C.p, C.g, C.p, C.g], true, false),
        ],
      },
      {
        tr: 'Açık Kasalı Yük Römorku',
        en: 'Open Cargo Trailer',
        tiles: [
          ...box(2, 0, 0, [C.k, C.t, C.k, C.t], false, false),
          ...box(3, 0, 0, [C.k, C.t, C.k, C.t], false, false),
        ],
      },
    ]
  ),

  // 6. WA0047 / WA0048 / WA0050: Symmetric Pirate Ship with Slanted Bow/Stern & Flagged Sail
  mk(
    'mp_pirate_ship', 'Bayraklı 3D Korsan Gemisi', '3D Pirate Ship with Flag', 'arac', 3,
    'Ortada 2 mavi küp, hem önde hem arkada dik üçgenlerden eğimli pruva-pupa, üstte kamara, kırmızı uzun piramit yelken ve tepe bayrağı kur.',
    'Build 2 blue hull cubes with symmetric right-triangle slanted bow and stern, yellow cabin, red tall-triangle sail, and top flag.',
    [
      {
        tr: 'Gemi Gövdesi & Eğimli Pruva/Pupa',
        en: 'Hull & Slanted Bow/Stern',
        tiles: [
          ...box(1, 0, 0, [C.b, C.b, C.b, C.b], true, true),
          ...box(2, 0, 0, [C.b, C.b, C.b, C.b], true, true),
          // Slanted bow (x = 0..1)
          sq([0, 1, 0], X, Z, C.p),
          tri('dik', [1, 1, 0], [0, 1, 0], [1, 0, 0], C.p),
          tri('dik', [1, 1, 1], [0, 1, 1], [1, 0, 1], C.p),
          // Slanted stern (x = 3..4)
          sq([3, 1, 0], X, Z, C.p),
          tri('dik', [3, 1, 0], [4, 1, 0], [3, 0, 0], C.p),
          tri('dik', [3, 1, 1], [4, 1, 1], [3, 0, 1], C.p),
        ],
      },
      {
        tr: 'Kaptan Kamarası',
        en: 'Captain Cabin',
        tiles: box(2, 1, 0, [C.y, C.p, C.y, C.p], true, false),
      },
      {
        tr: 'Kırmızı Yelken Piramidi & Bayrak',
        en: 'Red Sail Spire & Flag',
        tiles: [
          ...pyrCapY(2, 2, 0, H_TALL_PYR, 'uzun', C.r),
          // Flag triangle snapping onto the right sloping edge of the red spire? Better: equilateral flag on the cabin roof edge!
          tri('eskenar', [1, 1, 0], [2, 1, 0], [1.5, 1 + H_EQ_2D, 0], C.y),
        ],
      },
    ]
  ),

  // 7. WA0041: Hexagonal-Head 3D Cat
  (() => {
    const cy = 2 + H_EQ_2D;
    const hex = hexPrismXY(0.5, cy, 0, [C.g, C.t, C.g, C.t, C.g, C.t], [C.p, C.g, C.g, C.g, C.g, C.g]);
    // Ears on top-left (k=2->1) and top-right (k=1->0) edges of hexagon!
    const earL_a = hex.frontV[2], earL_b = hex.frontV[3];
    const earR_a = hex.frontV[0], earR_b = hex.frontV[1];
    // Outward equilateral ear on edge (v1 -> v2) at z=0:
    const eqOut = (a, b, col) => {
      const m = mul(add(a, b), 0.5);
      const d = sub(b, a);
      // outward normal in XY for CCW edge is (d.y, -d.x, 0)
      const n = [d[1], -d[0], 0];
      return tri('eskenar', a, b, add(m, mul(n, H_EQ_2D)), col);
    };
    return mk(
      'mp_hex_cat_3d', 'Altıgen Kafalı 3D Kedi', 'Hex-Head 3D Cat', 'hayvan', 3,
      'İki yeşil bacak üstüne 3 sarı küplük gövde ve dik kırmızı kuyruk ekle; öne 6 eşkenar üçgenli altıgen kedi kafası ve sarı kulaklar tak.',
      'Build 2 green legs, a 3-cube yellow body with upright red tail, and a 6-equilateral-triangle hexagonal cat head with yellow ears.',
      [
        {
          tr: 'Yeşil Bacaklar',
          en: 'Green Legs',
          tiles: [...box(0, 0, 0, [C.g, C.g, C.g, C.g], false, true), ...box(2, 0, 0, [C.g, C.g, C.g, C.g], false, true)],
        },
        {
          tr: 'Sarı Gövde & Kırmızı Kuyruk',
          en: 'Yellow Body & Tail',
          tiles: [
            ...box(0, 1, 0, [C.y, C.y, C.y, C.y], true, true),
            ...box(1, 1, 0, [C.y, C.y, C.y, C.y], true, true),
            ...box(2, 1, 0, [C.y, C.y, C.y, C.y], true, true),
            sq([3, 2, 0], Z, Y, C.r), // upright red tail
          ],
        },
        {
          tr: 'Altıgen Kedi Kafası & Kulaklar',
          en: 'Hexagonal Head & Ears',
          tiles: [
            ...hex.tiles,
            eqOut(earR_a, earR_b, C.y),
            eqOut(earL_a, earL_b, C.y),
          ],
        },
      ]
    );
  })(),

  // 8. WA0045 / WA0054: Hexagonal-Body 3D Parrot / Rooster
  (() => {
    const cy = 1 + H_EQ_2D;
    const hex = hexPrismXY(1.5, cy, 0, [C.r, C.o, C.r, C.o, C.r, C.o], [C.r, C.r, C.r, C.r, C.r, C.r]);
    // Head cube snapped onto top-left slanted hex edge (k=2 to k=3):
    const v2 = hex.frontV[2], v3 = hex.frontV[3];
    const e23 = sub(v3, v2); // length 1 along edge
    const out23 = [e23[1], -e23[0], 0]; // outward unit normal (pointing up-left!)
    const headBase = v2;
    const beakBase = add(headBase, out23);
    // Tail cone snapped onto top-right slanted hex edge (k=0 to k=1):
    const v0 = hex.frontV[0], v1 = hex.frontV[1];
    const e01 = sub(v1, v0);
    const out01 = [e01[1], -e01[0], 0]; // outward unit normal (pointing up-right!)
    return mk(
      'mp_hex_parrot_3d', 'Altıgen Gövdeli 3D Papağan', 'Hex-Body 3D Parrot', 'hayvan', 3,
      'Küp ayak üzerine 6 eşkenar üçgenli kırmızı altıgen gövde kur; öne eğik kafa, yeşil üçgen gaga ve arkaya uzun kuyruk konisi tak.',
      'Stack a 6-equilateral-triangle red hexagonal body on a foot cube, with a tilted head, green beak, and long tail cone.',
      [
        { tr: 'Ayak Tabanı', en: 'Foot Base', tiles: box(1, 0, 0, [C.r, C.r, C.r, C.r], true, true) },
        { tr: 'Altıgen Kuş Gövdesi', en: 'Hexagonal Bird Body', tiles: hex.tiles },
        {
          tr: 'Eğik Kafa, Gaga & Uzun Kuyruk',
          en: 'Tilted Head, Beak & Tail',
          tiles: [
            ...orientedCube(headBase, out23, e23, Z, [C.r, C.r, C.r, C.r], true, false),
            ...orientedCone(beakBase, e23, Z, out23, H_EQ_PYR, 'eskenar', C.g),
            ...orientedCone(v0, e01, Z, out01, H_TALL_PYR, 'uzun', C.r),
          ],
        },
      ]
    );
  })(),

  // 9. WA0053: Standing 3D Giant Flower with Hexagonal Center & 6 Square Petals
  (() => {
    const cy = 3 + H_EQ_2D;
    const hex = hexPrismXY(0.5, cy, 0, [C.t, C.b, C.t, C.b, C.t, C.b], [C.g, C.g, C.g, C.g, C.g, C.g]);
    const petalCols = [C.b, C.p, C.r, C.y, C.o, C.k];
    const petalTiles = [];
    for (let k = 0; k < 6; k++) {
      if (k === 4) continue; // bottom edge connects to the green stem!
      const a = hex.frontV[k], b = hex.frontV[(k + 1) % 6];
      const e = sub(b, a);
      const out = [e[1], -e[0], 0];
      petalTiles.push(...orientedCube(a, out, e, Z, petalCols[k], true, false));
    }
    return mk(
      'mp_hex_flower_3d', '3D Ayakta Dev Çiçek', 'Standing 3D Giant Flower', 'hayvan', 3,
      '3 katlı yeşil sap ve tabanda iki yanda uzun üçgen yapraklar kur; üste 6 eşkenar üçgenli altıgen merkez ve 5 renkli taç yaprak küpü tak.',
      'Build a 3-cube green stem with tall-triangle base leaves, topped by a hexagonal center and 5 radial colorful petal cubes.',
      [
        {
          tr: 'Yeşil Sap & Taban Yaprakları',
          en: 'Green Stem & Base Leaves',
          tiles: [
            ...box(0, 0, 0, [C.g, C.t, C.g, C.t], false, true),
            ...box(0, 1, 0, [C.g, C.t, C.g, C.t], false, false),
            ...box(0, 2, 0, [C.g, C.y, C.g, C.y], true, false),
            ...coneX(0, 0, 0, -1, H_TALL_PYR, 'uzun', C.r),
            ...coneX(1, 0, 0, 1, H_TALL_PYR, 'uzun', C.r),
          ],
        },
        { tr: 'Altıgen Çiçek Merkezi', en: 'Hexagonal Flower Core', tiles: hex.tiles },
        { tr: 'Renkli Taç Yapraklar', en: 'Colorful Petal Cubes', tiles: petalTiles },
      ]
    );
  })(),

  // 10. WA0043 (top-left): Hexagonal-Shell 3D Snail
  (() => {
    const cy = 1 + H_EQ_2D;
    const hex = hexPrismXY(0.5, cy, 0, [C.r, C.y, C.g, C.b, C.p, C.o], [C.g, C.y, C.p, C.o, C.y, C.g]);
    return mk(
      'mp_hex_snail_3d', 'Altıgen Kabuklu 3D Salyangoz', 'Hex-Shell 3D Snail', 'hayvan', 3,
      'Renkli 6 eşkenar üçgenli altıgen kabuğu kur, önüne mavi salyangoz başı ve iki sarı üçgen anten ekle.',
      'Build a colorful hexagonal 3D shell with a blue neck/head and twin yellow antennae in front.',
      [
        {
          tr: 'Salyangoz Gövdesi & Baş',
          en: 'Snail Body & Head',
          tiles: [
            ...box(0, 0, 0, [C.y, C.o, C.y, C.o], true, true),
            ...box(1, 0, 0, [C.b, C.t, C.b, C.t], true, true),
            ...box(2, 0, 0, [C.b, C.t, C.b, C.t], true, true),
            ...box(2, 1, 0, [C.b, C.t, C.b, C.t], true, false),
            tri('eskenar', [2, 2, 0], [3, 2, 0], [2.5, 2 + H_EQ_2D, 0], C.y),
            tri('eskenar', [2, 2, 1], [3, 2, 1], [2.5, 2 + H_EQ_2D, 1], C.y),
          ],
        },
        { tr: 'Altıgen Renkli Kabuk', en: 'Colorful Hex Shell', tiles: hex.tiles },
      ]
    );
  })(),

  // 11. WA0039 / WA0043 (bottom-right): Standing 3D V-Wing Butterfly
  (() => {
    // Central inverted equilateral prism with bottom hinge at (0, 0, z),
    // top-left vertex at (-0.5, H_EQ_2D, z), top-right vertex at (+0.5, H_EQ_2D, z).
    // Right wing snaps flush onto right slanted face (0,0)->(0.5, H_EQ_2D) and flares outward along uR = (+H_EQ_2D, -0.5, 0) -> wait, let's flare UP-RIGHT!
    // Use upright equilateral prism on y=0: (-0.5, 0) -> (+0.5, 0) -> apex (0, H_EQ_2D)!
    // Wait: on upright prism, right slanted face goes from (0.5, 0) up-left to (0, H_EQ_2D), outward normal = (+H_EQ_2D, +0.5, 0) (30° UP-RIGHT!).
    // Left slanted face goes from (-0.5, 0) up-right to (0, H_EQ_2D), outward normal = (-H_EQ_2D, +0.5, 0) (30° UP-LEFT!).
    // Both wings flare cleanly UP-OUTWARD with ZERO intersection!!
    const aL = [-0.5, 0, 0], aR = [0.5, 0, 0], apex = [0, H_EQ_2D, 0];
    const eR = sub(apex, aR);           // (-0.5, +H_EQ_2D, 0), length 1
    const uR = [H_EQ_2D, 0.5, 0];       // outward normal of right face (30° up-right!)
    const eL = sub(apex, aL);           // (+0.5, +H_EQ_2D, 0), length 1
    const uL = [-H_EQ_2D, 0.5, 0];      // outward normal of left face (30° up-left!)
    return mk(
      'mp_butterfly_v3d', '3D Ayakta Duran Kelebek', 'Standing 3D V-Wing Butterfly', 'hayvan', 3,
      'Merkezdeki üçgen menteşeden iki yana 30° açıyla yükselen iki büyük 3D kelebek kanadı kur.',
      'Build two symmetrical 3D wings flaring upward at 30° from a central triangular prism hinge.',
      [
        {
          tr: 'Merkez Gövde Prizması',
          en: 'Center Prism Hinge',
          tiles: [
            tri('eskenar', aL, aR, apex, C.y),
            tri('eskenar', add(aL, Z), add(aR, Z), add(apex, Z), C.y),
            sq(aL, X, Z, C.y),
          ],
        },
        {
          tr: 'Sağ 3D Kanat',
          en: 'Right 3D Wing',
          tiles: [
            ...orientedCube(aR, uR, eR, Z, [C.g, C.b, C.o, C.o], true, true),
            ...orientedCone(add(aR, uR), eR, Z, uR, H_TALL_PYR, 'uzun', C.b),
          ],
        },
        {
          tr: 'Sol 3D Kanat',
          en: 'Left 3D Wing',
          tiles: [
            ...orientedCube(aL, uL, eL, Z, [C.g, C.b, C.o, C.o], true, true),
            ...orientedCone(add(aL, uL), eL, Z, uL, H_TALL_PYR, 'uzun', C.b),
          ],
        },
      ]
    );
  })(),

  // 12. WA0046: 3D Spiky Stegosaurus Dinosaur
  mk(
    'mp_stegosaurus_3d', 'Sırt Plakalı 3D Stegosaurus', '3D Spiky Stegosaurus', 'hayvan', 3,
    'İki sağlam ayak küpü üstüne üçgen prizmalı sırt, sırt boyunca mor-mavi eşkenar diken plakaları, küçük kafa ve sivri kuyruk ekle.',
    'Build 2 leg cubes supporting an arched back lined with upright equilateral dorsal plates, head cube, and pointed tail.',
    [
      {
        tr: 'Dinozor Ayakları',
        en: 'Dino Legs',
        tiles: [...box(1, 0, 0, [C.p, C.y, C.p, C.y], false, true), ...box(3, 0, 0, [C.o, C.r, C.o, C.r], false, true)],
      },
      {
        tr: 'Gövde & Kafa',
        en: 'Body & Head',
        tiles: [
          ...box(1, 1, 0, [C.b, C.r, C.b, C.r], true, true),
          ...box(2, 1, 0, [C.r, C.b, C.r, C.b], true, true),
          ...box(3, 1, 0, [C.p, C.t, C.p, C.t], true, true),
          ...box(4, 1, 0, [C.y, C.g, C.y, C.g], true, true),
        ],
      },
      {
        tr: 'Sırt Diken Plakaları & Kuyruk',
        en: 'Dorsal Plates & Tail',
        tiles: [
          ...pyrCapY(1, 2, 0, H_EQ_PYR, 'eskenar', C.p),
          ...pyrCapY(2, 2, 0, H_TALL_PYR, 'uzun', C.b),
          ...pyrCapY(3, 2, 0, H_EQ_PYR, 'eskenar', C.p),
          ...coneX(1, 1, 0, -1, H_TALL_PYR, 'uzun', C.r),
        ],
      },
    ]
  ),

  // 13. WA0059: Standing 3D Penguin with Wings, Feet & Beak
  mk(
    'mp_penguin_standing', '3D Ayakta Penguen', 'Standing 3D Penguin', 'hayvan', 2,
    'Ortada 2 katlı sarı karın, yanlarda turkuaz gövde + mor kanat üçgenleri, altta turuncu ayaklar ve tepede yeşil şapka kur.',
    'Stack a 2-story yellow belly flanked by turquoise sides, purple wings, orange feet, and a green cap.',
    [
      {
        tr: 'Sarı Karın & Mor Baş',
        en: 'Yellow Belly & Head',
        tiles: [
          ...box(1, 0, 0, [C.y, C.t, C.y, C.t], false, true),
          ...box(1, 1, 0, [C.y, C.t, C.y, C.t], false, false),
          ...box(1, 2, 0, [C.p, C.p, C.p, C.p], true, false),
        ],
      },
      {
        tr: 'Kanatlar, Ayaklar & Şapka',
        en: 'Wings, Feet & Hat',
        tiles: [
          // Side turquoise flanks & purple flared wings
          tri('eskenar', [1, 0, 0], [1, 1, 0], [1 - H_EQ_2D, 0.5, 0], C.o),
          tri('eskenar', [2, 0, 0], [2, 1, 0], [2 + H_EQ_2D, 0.5, 0], C.o),
          tri('eskenar', [1, 1, 0], [1, 2, 0], [1 - H_EQ_2D, 1.5, 0], C.p),
          tri('eskenar', [2, 1, 0], [2, 2, 0], [2 + H_EQ_2D, 1.5, 0], C.p),
          // Green hat pyramid
          ...pyrCapY(1, 3, 0, H_EQ_PYR, 'eskenar', C.g),
        ],
      },
    ]
  ),

  // 14. WA0055: Twin-Minaret Mosque with Balconies (Şerefe) & Central Dome
  mk(
    'mp_twin_minaret_mosque', 'Çift Minareli Şerefeli Cami', 'Twin-Minaret Mosque', 'mimari', 3,
    'İki yanda 4 katlı şerefeli uzun külahlı minareler, ortada iki katlı kubbeli ana salon ve açılır çift kapı kur.',
    'Build two 4-story minarets with protruding square balconies and tall spires framing a central domed hall.',
    [
      {
        tr: 'Ana Salon & Minare Tabanları',
        en: 'Main Hall & Minaret Bases',
        tiles: [
          ...box(0, 0, 0, [C.g, C.t, C.g, C.t], false, true),
          ...box(1, 0, 0, [C.r, C.o, C.r, C.o], false, true),
          ...box(2, 0, 0, [C.r, C.o, C.r, C.o], false, true),
          ...box(3, 0, 0, [C.p, C.b, C.p, C.b], false, true),
          // Open double doors in front
          sq([1, 0, 1], Z, Y, C.g),
          sq([3, 0, 1], Z, Y, C.g),
        ],
      },
      {
        tr: 'Üst Kubbe Katı & Minare Gövdeleri',
        en: 'Dome Tier & Minaret Shafts',
        tiles: [
          ...box(1, 1, 0, [C.y, C.o, C.y, C.o], true, false),
          ...box(2, 1, 0, [C.y, C.o, C.y, C.o], true, false),
          ...box(0, 1, 0, [C.g, C.t, C.g, C.t], false, false),
          ...box(0, 2, 0, [C.g, C.t, C.g, C.t], false, false),
          ...box(0, 3, 0, [C.g, C.t, C.g, C.t], true, false),
          ...box(3, 1, 0, [C.p, C.b, C.p, C.b], false, false),
          ...box(3, 2, 0, [C.p, C.b, C.p, C.b], false, false),
          ...box(3, 3, 0, [C.p, C.b, C.p, C.b], true, false),
          // Protruding balcony squares (şerefe)
          sq([-1, 3, 0], X, Z, C.g),
          sq([4, 3, 0], X, Z, C.r),
        ],
      },
      {
        tr: 'Kubbe & Uzun Minare Külahları',
        en: 'Dome & Minaret Spires',
        tiles: [
          ...pyrCapY(0, 4, 0, H_TALL_PYR, 'uzun', C.b),
          ...pyrCapY(3, 4, 0, H_TALL_PYR, 'uzun', C.r),
          ...pyrCapY(1, 2, 0, H_EQ_PYR, 'eskenar', C.y),
          ...pyrCapY(2, 2, 0, H_EQ_PYR, 'eskenar', C.y),
        ],
      },
    ]
  ),

  // 15. WA0049: 4-Way Layered 3D Christmas Tree
  mk(
    'mp_xmas_tree_4way', '4 Yönlü 3D Yılbaşı Ağacı', '4-Way 3D Christmas Tree', 'oyun', 3,
    'Turuncu gövde küpü üzerine 4 yöne artı şeklinde açılan yeşil-sarı dallar ve tepede uzun üçgen yıldız çam ucu kur.',
    'Build a 4-way cross-layered green and yellow 3D holiday tree over an orange trunk cube.',
    [
      { tr: 'Turuncu Ağaç Gövdesi', en: 'Orange Trunk', tiles: box(1, 0, 1, [C.o, C.y, C.o, C.y], true, true) },
      {
        tr: 'Alt & Orta Dallar (4 Yön)',
        en: '4-Way Branches',
        tiles: [
          ...box(1, 1, 1, [C.g, C.g, C.g, C.g], false, false),
          ...box(1, 2, 1, [C.g, C.r, C.g, C.r], true, false),
          // 4 radiating vertical branch fins + equilateral tips
          sq([0, 1, 1], X, Y, C.y),
          sq([2, 1, 1], X, Y, C.y),
          sq([1, 1, 0], Z, Y, C.y),
          sq([1, 1, 2], Z, Y, C.y),
          tri('eskenar', [0, 1, 1], [0, 2, 1], [-H_EQ_2D, 1.5, 1], C.g),
          tri('eskenar', [3, 1, 1], [3, 2, 1], [3 + H_EQ_2D, 1.5, 1], C.g),
          tri('eskenar', [1, 1, 0], [1, 2, 0], [1, 1.5, -H_EQ_2D], C.g),
          tri('eskenar', [1, 1, 3], [1, 2, 3], [1, 1.5, 3 + H_EQ_2D], C.g),
        ],
      },
      { tr: 'Tepe Çam Piramidi', en: 'Tree Top Spire', tiles: pyrCapY(1, 3, 1, H_TALL_PYR, 'uzun', C.g) },
    ]
  ),

  // 16. WA0057: Angled-Boom 3D Excavator (Tracked excavator with 30° rising boom & bucket!)
  (() => {
    const aL = [2, 2, 0], aR = [3, 2, 0], apex = [2.5, 2 + H_EQ_2D, 0];
    const eR = sub(apex, aR);           // (-0.5, +H_EQ_2D, 0), length 1
    const uBoom = [H_EQ_2D, 0.5, 0];    // 30° up-right boom direction (clears everything!)
    return mk(
      'mp_excavator_boom', 'Açılı Bomlu Dev Ekskavatör', 'Angled-Boom Giant Excavator', 'arac', 3,
      'İki sarı palet tabanı üstüne yeşil gövde, sarı sürücü kabini ve 30° açılı yükselen kepçe bomu ile kazıcı kova kur.',
      'Twin yellow tracks, green body, yellow operator cab, 30°-angled rising boom arm, and digging bucket.',
      [
        {
          tr: 'Sarı Palet Tabanları',
          en: 'Yellow Track Bases',
          tiles: [...box(0, 0, 0, [C.y, C.o, C.y, C.o], false, true), ...box(2, 0, 0, [C.y, C.o, C.y, C.o], false, true)],
        },
        {
          tr: 'Yeşil Gövde & Sarı Kabin',
          en: 'Green Body & Yellow Cab',
          tiles: [
            ...box(0, 1, 0, [C.g, C.g, C.g, C.g], true, true),
            ...box(1, 1, 0, [C.g, C.t, C.g, C.t], false, true),
            ...box(2, 1, 0, [C.g, C.g, C.g, C.g], true, true),
            ...box(1, 2, 0, [C.y, C.o, C.y, C.o], true, false),
          ],
        },
        {
          tr: 'Eğimli Kepçe Bomu & Kova',
          en: 'Angled Boom & Bucket',
          tiles: [
            tri('eskenar', aL, aR, apex, C.r),
            tri('eskenar', add(aL, Z), add(aR, Z), add(apex, Z), C.r),
            sq(aL, sub(apex, aL), Z, C.r),
            ...orientedCube(aR, uBoom, eR, Z, [C.r, C.o, C.r, C.o], true, true),
            ...orientedCube(add(aR, uBoom), uBoom, eR, Z, [C.g, C.p, C.g, C.p], true, true),
            ...orientedCone(add(aR, mul(uBoom, 2)), eR, Z, uBoom, H_EQ_PYR, 'eskenar', C.p),
          ],
        },
      ]
    );
  })(),

  // 17. WA0052: Pyramid Toy Car Display Garage with Pockets
  mk(
    'mp_car_garage_pyramid', 'Piramit Araba Garajı', 'Pyramid Toy Car Garage', 'oyun', 3,
    'Geniş renkli arka duvarı basamaklı piramit şeklinde kurup öne küçük oyuncak arabalar için park cepleri ekle.',
    'Build a stepped pyramid display wall with protruding parking pockets for mini toy cars.',
    [
      {
        tr: 'Alt Park Zemini & Arka Duvar',
        en: 'Base Floor & Back Wall',
        tiles: [
          sq([0, 0, 0], X, Z, C.b), sq([1, 0, 0], X, Z, C.t), sq([2, 0, 0], X, Z, C.g), sq([3, 0, 0], X, Z, C.b),
          // Vertical back wall 4-3-2-1 pyramid
          sq([0, 0, 0], X, Y, C.b), sq([1, 0, 0], X, Y, C.g), sq([2, 0, 0], X, Y, C.b), sq([3, 0, 0], X, Y, C.g),
          sq([0, 1, 0], X, Y, C.r), sq([1, 1, 0], X, Y, C.p), sq([2, 1, 0], X, Y, C.r), sq([3, 1, 0], X, Y, C.p),
          sq([1, 2, 0], X, Y, C.o), sq([2, 2, 0], X, Y, C.g),
          // Slanted side edge triangles
          tri('dik', [1, 2, 0], [0, 2, 0], [1, 3, 0], C.p),
          tri('dik', [3, 2, 0], [4, 2, 0], [3, 3, 0], C.p),
          tri('eskenar', [1, 3, 0], [2, 3, 0], [1.5, 3 + H_EQ_2D, 0], C.t),
          tri('eskenar', [2, 3, 0], [3, 3, 0], [2.5, 3 + H_EQ_2D, 0], C.t),
        ],
      },
      {
        tr: 'Oyuncak Araba Park Cepleri',
        en: 'Mini Car Parking Pockets',
        tiles: [
          // Pocket 1 at (0, 1)
          sq([0, 1, 0], X, Z, C.y),
          tri('dik', [0, 1, 0], [0, 1, 1], [0, 2, 0], C.o),
          tri('dik', [1, 1, 0], [1, 1, 1], [1, 2, 0], C.o),
          // Pocket 2 at (3, 1)
          sq([3, 1, 0], X, Z, C.y),
          tri('dik', [3, 1, 0], [3, 1, 1], [3, 2, 0], C.o),
          tri('dik', [4, 1, 0], [4, 1, 1], [4, 2, 0], C.o),
          // Pocket 3 at (1, 2)
          sq([1, 2, 0], X, Z, C.y),
          tri('dik', [1, 2, 0], [1, 2, 1], [1, 3, 0], C.y),
          tri('dik', [2, 2, 0], [2, 2, 1], [2, 3, 0], C.y),
        ],
      },
    ]
  ),

  // 18. WA0056: Elevated Loop Car Track with Bridge & Ramp
  mk(
    'mp_bridge_car_track', 'Köprülü Araba Yarış Pisti', 'Elevated Bridge Car Track', 'oyun', 3,
    'Kenar korkuluklu kare yol şeridi, orta üst geçit köprüsü ve alt tünelden oluşan yarış pisti kur.',
    'Build a walled square racetrack with an elevated overpass bridge and underpass tunnel.',
    [
      {
        tr: 'Alt Pist & Tünel Ayakları',
        en: 'Lower Track & Bridge Piers',
        tiles: [
          sq([0, 0, 0], X, Z, C.y), sq([1, 0, 0], X, Z, C.g), sq([2, 0, 0], X, Z, C.y), sq([3, 0, 0], X, Z, C.g),
          sq([0, 0, 1], X, Z, C.y), sq([3, 0, 1], X, Z, C.o),
          sq([0, 0, 2], X, Z, C.g), sq([1, 0, 2], X, Z, C.r), sq([2, 0, 2], X, Z, C.y), sq([3, 0, 2], X, Z, C.o),
          // Side guardrails
          sq([0, 0, 0], Z, Y, C.g), sq([0, 0, 1], Z, Y, C.g), sq([0, 0, 2], Z, Y, C.g),
          sq([4, 0, 0], Z, Y, C.p), sq([4, 0, 1], Z, Y, C.p), sq([4, 0, 2], Z, Y, C.p),
        ],
      },
      {
        tr: 'Üst Geçit Köprüsü',
        en: 'Elevated Overpass Bridge',
        tiles: [
          ...box(1, 0, 0, [C.p, C.b, C.p, C.b], true, false),
          ...box(1, 0, 2, [C.p, C.b, C.p, C.b], true, false),
          // Elevated bridge deck spanning z=0..2 at x=1, y=1
          sq([1, 1, 1], X, Z, C.p),
          sq([1, 1, 1], Z, Y, C.b),
          sq([2, 1, 1], Z, Y, C.b),
        ],
      },
    ]
  ),
];
