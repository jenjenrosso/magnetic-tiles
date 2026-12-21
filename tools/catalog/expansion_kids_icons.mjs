import { X, Y, Z, sq, tri, tube, cleanSteps, H_EQ_2D, H_EQ_PYR, H_TALL_2D, H_TALL_PYR, C, PAL } from './geom.mjs';

const box = (x, y, z, cols, top = true, bottom = false) => {
  const tiles = [...tube(x, y, z, cols)];
  if (bottom) tiles.push(sq([x, y, z], X, Z, Array.isArray(cols) ? cols[0] : cols));
  if (top) tiles.push(sq([x, y + 1, z], X, Z, Array.isArray(cols) ? cols[2 % cols.length] : cols));
  return tiles;
};

const pyrCap = (x, y, z, h, type, col) => {
  const p0 = [x, y, z];
  const p1 = [x + 1, y, z];
  const p2 = [x + 1, y, z + 1];
  const p3 = [x, y, z + 1];
  const apex = [x + 0.5, y + h, z + 0.5];
  return [
    tri(type, p0, p1, apex, col),
    tri(type, p1, p2, apex, col),
    tri(type, p2, p3, apex, col),
    tri(type, p3, p0, apex, col),
  ];
};

const eqCap = (x, y, z, col) => pyrCap(x, y, z, H_EQ_PYR, 'eskenar', col);
const tallCap = (x, y, z, col) => pyrCap(x, y, z, H_TALL_PYR, 'uzun', col);

// Vertical XY-plane (z=0) helpers for 2D icons
const vSq = (x, y, col) => sq([x, y, 0], X, Y, col);
const vTriUp = (x, y, col) => tri('eskenar', [x, y, 0], [x + 1, y, 0], [x + 0.5, y + H_EQ_2D, 0], col);
const vTriL = (x, y, col) => tri('eskenar', [x, y, 0], [x, y + 1, 0], [x - H_EQ_2D, y + 0.5, 0], col);
const vTriR = (x, y, col) => tri('eskenar', [x + 1, y, 0], [x + 1, y + 1, 0], [x + 1 + H_EQ_2D, y + 0.5, 0], col);
const vSpire = (x, y, col) => tri('uzun', [x, y, 0], [x + 1, y, 0], [x + 0.5, y + H_TALL_2D, 0], col);

function build3D(id, nameTr, nameEn, category, level, tipTr, tipEn, cellSpecs, caps = []) {
  const cellSet = new Set(cellSpecs.map(([x, y, z]) => `${x},${y},${z}`));
  const capSet = new Set(caps.map(([x, y, z]) => `${x},${y},${z}`));
  const byY = new Map();
  for (const spec of cellSpecs) {
    const y = spec[1];
    if (!byY.has(y)) byY.set(y, []);
    byY.get(y).push(spec);
  }
  const steps = [];
  const ys = [...byY.keys()].sort((a, b) => a - b);
  ys.forEach((y, si) => {
    const tiles = byY.get(y).flatMap(([x, yy, z, cols]) => {
      const hasAbove = cellSet.has(`${x},${yy + 1},${z}`) || capSet.has(`${x},${yy + 1},${z}`);
      return box(x, yy, z, cols, !hasAbove, y === 0);
    });
    steps.push({ tr: `Kat ${si + 1}`, en: `Level ${si + 1}`, tiles });
  });
  if (caps.length > 0) {
    const capTiles = caps.flatMap(([x, y, z, kind, col]) =>
      kind === 'tall' ? tallCap(x, y, z, col) : eqCap(x, y, z, col)
    );
    steps.push({ tr: 'Üst Detaylar', en: 'Top Details', tiles: capTiles });
  }
  return { id, nameTr, nameEn, category, level, is2D: false, tipTr, tipEn, steps: cleanSteps(steps) };
}

export const EXPANSION_KIDS_ICONS = [
  // ================= AMPUL & SICAK HAVA BALONU (4) =================
  build3D(
    'ki_lightbulb_3d', '3D Işıklı Fikir Ampulü', '3D Glowing Lightbulb', 'egitim', 2,
    'Magny Ideas logosundaki gibi altta duy tabanı, ortada geniş renkli cam gövde ve üstte parlayan piramit tepe kur.',
    'Build the base socket, wide glowing colorful bulb body, and pyramid top inspired by the Magny Ideas logo.',
    [
      [1, 0, 1, [C.b, C.t, C.b, C.t]],         // bulb socket
      [1, 1, 1, [C.y, C.o, C.y, C.o]],         // neck
      [0, 1, 1, [C.p, C.r, C.p, C.r]],         // left glow
      [2, 1, 1, [C.g, C.t, C.g, C.t]],         // right glow
      [1, 1, 0, [C.b, C.y, C.b, C.y]],         // back glow
      [1, 1, 2, [C.y, C.k, C.y, C.k]],         // front glow
      [1, 2, 1, [C.y, C.o, C.y, C.o]],         // upper glow
    ],
    [[1, 3, 1, 'eq', C.y], [0, 2, 1, 'eq', C.r], [2, 2, 1, 'eq', C.g], [1, 2, 0, 'eq', C.b], [1, 2, 2, 'eq', C.p]]
  ),

  {
    id: 'ki_lightbulb_2d',
    nameTr: 'Işıklı Fikir Ampulü (2D)',
    nameEn: 'Glowing Lightbulb (2D)',
    category: 'egitim',
    level: 1,
    is2D: true,
    tipTr: 'Pencereye veya buzdolabına Magny Ideas logosundaki renkli ampulü 2D mozaik olarak kur.',
    tipEn: 'Build the colorful Magny Ideas lightbulb as a glowing 2D mosaic.',
    steps: cleanSteps([
      {
        tr: 'Duy & Ampul Gövdesi',
        en: 'Socket & Bulb Body',
        tiles: [
          vSq(1, 0, C.b),
          vSq(0, 1, C.p), vSq(1, 1, C.y), vSq(2, 1, C.g),
          vSq(0, 2, C.r), vSq(1, 2, C.y), vSq(2, 2, C.t),
        ],
      },
      {
        tr: 'Işık Işınları',
        en: 'Light Sparks',
        tiles: [
          vTriUp(0, 3, C.o), vTriUp(1, 3, C.y), vTriUp(2, 3, C.b),
          vTriL(0, 2, C.k), vTriR(2, 2, C.y),
        ],
      },
    ]),
  },

  build3D(
    'ki_hot_air_balloon_3d', '3D Sıcak Hava Balonu (Çan Balonu)', '3D Hot Air Balloon', 'arac', 3,
    'Altta sepet, ortada dar bağlantı ve üstte renkli şişkin balon kubbesi oluştur.',
    'Build the lower basket, narrow neck, and wide colorful balloon dome above.',
    [
      [1, 0, 1, [C.o, C.y, C.o, C.y]],         // basket
      [1, 1, 1, [C.y, C.r, C.y, C.r]],         // burner neck
      [1, 2, 1, [C.r, C.b, C.r, C.b]],         // center balloon
      [0, 2, 1, [C.p, C.k, C.p, C.k]],         // left dome
      [2, 2, 1, [C.t, C.g, C.t, C.g]],         // right dome
      [1, 2, 0, [C.y, C.o, C.y, C.o]],         // back dome
      [1, 2, 2, [C.b, C.r, C.b, C.r]],         // front dome
      [1, 3, 1, [C.k, C.y, C.k, C.y]],         // upper dome
    ],
    [[1, 4, 1, 'eq', C.r], [0, 3, 1, 'eq', C.p], [2, 3, 1, 'eq', C.t], [1, 3, 0, 'eq', C.y], [1, 3, 2, 'eq', C.b]]
  ),

  {
    id: 'ki_hot_air_balloon_2d',
    nameTr: 'Sıcak Hava Balonu Vitrayı (2D)',
    nameEn: 'Hot Air Balloon Mosaic (2D)',
    category: 'arac',
    level: 1,
    is2D: true,
    tipTr: 'Alt sepet karesinin üzerine renkli balon gövdesi ve üçgen kubbe ekle.',
    tipEn: 'Build a colorful hot air balloon mosaic above a cozy basket square.',
    steps: cleanSteps([
      {
        tr: 'Sepet & Balon Gövdesi',
        en: 'Basket & Balloon',
        tiles: [
          vSq(1, 0, C.o), vSq(1, 1, C.y),
          vSq(0, 2, C.r), vSq(1, 2, C.b), vSq(2, 2, C.g),
          vSq(0, 3, C.p), vSq(1, 3, C.y), vSq(2, 3, C.k),
        ],
      },
      {
        tr: 'Balon Tepesi & Yanlar',
        en: 'Balloon Crown & Sides',
        tiles: [
          vTriUp(0, 4, C.r), vTriUp(1, 4, C.y), vTriUp(2, 4, C.b),
          vTriL(0, 2, C.t), vTriR(2, 2, C.o),
        ],
      },
    ]),
  },

  // ================= ÇOCUKLARIN SEVDİĞİ 12 SEVİMLİ 3D HAYVAN =================
  build3D(
    'ki_penguin_3d', '3D Sevimli Penguen', '3D Cute Penguin', 'hayvan', 1,
    'İki katlı mavi-turkuaz penguen gövdesi ve yanlarda minik kanat piramitleri.',
    'Build a cute 2-level blue penguin body with little wing pyramids.',
    [
      [1, 0, 0, [C.b, C.t, C.b, C.t]],
      [1, 1, 0, [C.b, C.p, C.b, C.p]],
      [0, 0, 0, [C.t, C.b, C.t, C.b]],
      [2, 0, 0, [C.t, C.b, C.t, C.b]],
    ],
    [[1, 2, 0, 'eq', C.o], [0, 1, 0, 'eq', C.b], [2, 1, 0, 'eq', C.b]]
  ),

  build3D(
    'ki_bunny_3d', '3D Uzun Kulaklı Tavşan', '3D Long-Ear Bunny', 'hayvan', 2,
    'Pembe-mor gövdenin üzerine iki uzun üçgen tavşan kulağı dik.',
    'Top a pastel bunny body with two tall triangle rabbit ears.',
    [
      [0, 0, 0, [C.k, C.p, C.k, C.p]],
      [1, 0, 0, [C.k, C.p, C.k, C.p]],
      [0, 1, 0, [C.p, C.k, C.p, C.k]],
      [1, 1, 0, [C.p, C.k, C.p, C.k]],
    ],
    [[0, 2, 0, 'tall', C.k], [1, 2, 0, 'tall', C.k]]
  ),

  build3D(
    'ki_frog_3d', '3D Zıplayan Kurbağa', '3D Jumping Frog', 'hayvan', 1,
    'Yeşil gövde ve üstte iki yana bakan sevimli kurbağa gözü piramitleri.',
    'Green frog body topped with two playful eye pyramids.',
    [
      [0, 0, 0, [C.g, C.t, C.g, C.t]],
      [1, 0, 0, [C.g, C.y, C.g, C.y]],
      [2, 0, 0, [C.g, C.t, C.g, C.t]],
      [1, 1, 0, [C.g, C.y, C.g, C.y]],
    ],
    [[0, 1, 0, 'eq', C.y], [2, 1, 0, 'eq', C.y], [1, 2, 0, 'eq', C.g]]
  ),

  build3D(
    'ki_bee_3d', '3D Bal Arısı', '3D Honey Bee', 'hayvan', 1,
    'Sarı-turuncu çizgili arı gövdesi ve iki yanda şeffaf mavi kanatlar.',
    'Yellow-orange striped bee body with translucent blue wings on both sides.',
    [
      [0, 0, 1, [C.y, C.o, C.y, C.o]],
      [1, 0, 1, [C.o, C.y, C.o, C.y]],
      [2, 0, 1, [C.y, C.o, C.y, C.o]],
      [1, 0, 0, [C.t, C.b, C.t, C.b]],
      [1, 0, 2, [C.t, C.b, C.t, C.b]],
    ],
    [[1, 1, 0, 'eq', C.t], [1, 1, 2, 'eq', C.t], [0, 1, 1, 'eq', C.y]]
  ),

  build3D(
    'ki_puppy_3d', '3D Yavru Köpek', '3D Playful Puppy', 'hayvan', 2,
    'Dört ayaklı köpek gövdesi, dik kuyruk ve önde sevimli köpek başı.',
    'Playful puppy body with a perky tail and raised front head.',
    [
      [0, 0, 0, [C.o, C.y, C.o, C.y]],
      [1, 0, 0, [C.o, C.y, C.o, C.y]],
      [2, 0, 0, [C.o, C.y, C.o, C.y]],
      [2, 1, 0, [C.y, C.o, C.y, C.o]],
    ],
    [[0, 1, 0, 'tall', C.o], [2, 2, 0, 'eq', C.r]]
  ),

  build3D(
    'ki_kitten_3d', '3D Yavru Kedi', '3D Cute Kitten', 'hayvan', 2,
    'Yumuşak turuncu-pembe kedi gövdesi, sivri kulaklar ve dik kuyruk.',
    'Cozy pastel kitten with pointed triangle ears and upright tail.',
    [
      [0, 0, 0, [C.k, C.o, C.k, C.o]],
      [1, 0, 0, [C.k, C.o, C.k, C.o]],
      [2, 0, 0, [C.k, C.o, C.k, C.o]],
      [0, 1, 0, [C.o, C.y, C.o, C.y]],
      [2, 1, 0, [C.k, C.p, C.k, C.p]],
    ],
    [[0, 2, 0, 'eq', C.k], [2, 2, 0, 'tall', C.o]]
  ),

  build3D(
    'ki_dolphin_3d', '3D Zıplayan Yunus', '3D Jumping Dolphin', 'hayvan', 2,
    'Mavi-turkuaz kavisli gövde ve sırt yüzgeci piramidi ile yunus yap.',
    'Curved blue-turquoise dolphin body crowned with a dorsal fin pyramid.',
    [
      [0, 0, 0, [C.b, C.t, C.b, C.t]],
      [1, 0, 0, [C.t, C.b, C.t, C.b]],
      [2, 0, 0, [C.b, C.t, C.b, C.t]],
      [1, 1, 0, [C.b, C.t, C.b, C.t]],
    ],
    [[1, 2, 0, 'tall', C.b], [0, 1, 0, 'eq', C.t], [2, 1, 0, 'eq', C.t]]
  ),

  build3D(
    'ki_owl_3d', '3D Bilge Baykuş', '3D Wise Owl', 'hayvan', 2,
    'İki katlı baykuş gövdesine iki sivri kulak tüyü ekle.',
    'Two-story owl body topped with twin tufted ear pyramids.',
    [
      [0, 0, 0, [C.o, C.p, C.o, C.p]],
      [1, 0, 0, [C.o, C.p, C.o, C.p]],
      [0, 1, 0, [C.y, C.o, C.y, C.o]],
      [1, 1, 0, [C.y, C.o, C.y, C.o]],
    ],
    [[0, 2, 0, 'eq', C.p], [1, 2, 0, 'eq', C.p]]
  ),

  build3D(
    'ki_lion_3d', '3D Yeleli Aslan', '3D Maned Lion', 'hayvan', 2,
    'Sarı gövde, önde görkemli turuncu-kırmızı aslan yelesi ve dik kuyruk.',
    'Golden lion body with a bright orange-red mane and tall tail.',
    [
      [0, 0, 0, [C.y, C.o, C.y, C.o]],
      [1, 0, 0, [C.y, C.o, C.y, C.o]],
      [2, 0, 0, [C.o, C.r, C.o, C.r]],
      [2, 1, 0, [C.r, C.o, C.r, C.o]],
      [2, 0, 1, [C.o, C.r, C.o, C.r]],
      [2, 0, -1, [C.o, C.r, C.o, C.r]],
    ],
    [[2, 2, 0, 'eq', C.r], [0, 1, 0, 'tall', C.y]]
  ),

  build3D(
    'ki_ladybug_3d', '3D Uğur Böceği', '3D Cute Ladybug', 'hayvan', 1,
    '2x2 kırmızı benekli kabuk ve üstte sevimli kubbe piramitleri.',
    '2x2 red ladybug shell topped with cheerful pyramid accents.',
    [
      [0, 0, 0, [C.r, C.p, C.r, C.p]],
      [1, 0, 0, [C.r, C.p, C.r, C.p]],
      [0, 0, 1, [C.r, C.p, C.r, C.p]],
      [1, 0, 1, [C.r, C.p, C.r, C.p]],
    ],
    [[0, 1, 0, 'eq', C.r], [1, 1, 0, 'eq', C.r], [0, 1, 1, 'eq', C.r], [1, 1, 1, 'eq', C.r]]
  ),

  build3D(
    'ki_chick_3d', '3D Sarı Civciv', '3D Baby Chick', 'hayvan', 1,
    'Sarı küp gövde, turuncu ibik piramidi ve iki küçük kanat.',
    'Sunny yellow chick cube with orange crest and tiny wings.',
    [
      [1, 0, 0, [C.y, C.o, C.y, C.o]],
      [1, 1, 0, [C.y, C.o, C.y, C.o]],
      [0, 0, 0, [C.y, C.y, C.o, C.y]],
      [2, 0, 0, [C.y, C.y, C.o, C.y]],
    ],
    [[1, 2, 0, 'eq', C.o]]
  ),

  build3D(
    'ki_octopus_3d', '3D Sevimli Ahtapot', '3D Friendly Octopus', 'hayvan', 2,
    'Merkezde yüksek mor ahtapot başı ve dört yöne uzanan renkli kollar.',
    'Tall purple octopus head with four colorful tentacles radiating outward.',
    [
      [1, 0, 1, [C.p, C.k, C.p, C.k]],
      [1, 1, 1, [C.p, C.k, C.p, C.k]],
      [0, 0, 1, [C.k, C.p, C.k, C.p]],
      [2, 0, 1, [C.k, C.p, C.k, C.p]],
      [1, 0, 0, [C.k, C.p, C.k, C.p]],
      [1, 0, 2, [C.k, C.p, C.k, C.p]],
    ],
    [[1, 2, 1, 'eq', C.p], [0, 1, 1, 'eq', C.k], [2, 1, 1, 'eq', C.k], [1, 1, 0, 'eq', C.k], [1, 1, 2, 'eq', C.k]]
  ),
];
