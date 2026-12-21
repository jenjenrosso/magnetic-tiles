import {
  X, Y, sq, tri, cleanSteps,
  H_EQ_2D, H_TALL_2D, C, PAL,
} from './geom.mjs';

// Vertical XY-plane (z=0) stained-glass window mosaic builders.
const wSq = (x, y, col) => sq([x, y, 0], X, Y, col);
const wTriUp = (x, y, col) => tri('eskenar', [x, y, 0], [x + 1, y, 0], [x + 0.5, y + H_EQ_2D, 0], col);
const wTriDn = (x, y, col) => tri('eskenar', [x + 0.5, y + H_EQ_2D, 0], [x + 1.5, y + H_EQ_2D, 0], [x + 1, y, 0], col);
const wSpire = (x, y, col) => tri('uzun', [x, y, 0], [x + 1, y, 0], [x + 0.5, y + H_TALL_2D, 0], col);

// Helper: build a full equilateral triangle roof band on base y from x0 with n upright triangles
function eqBand(x0, y, n, colors) {
  const tiles = [];
  for (let i = 0; i < n; i++) {
    tiles.push(wTriUp(x0 + i, y, colors[i % colors.length]));
    if (i < n - 1) {
      tiles.push(wTriDn(x0 + i, y, colors[(i + 2) % colors.length]));
    }
  }
  return tiles;
}

function makeWindowMosaic(id, nameTr, nameEn, category, level, tipTr, tipEn, steps) {
  return {
    id,
    nameTr,
    nameEn,
    category,
    level,
    is2D: true,
    tipTr,
    tipEn,
    steps: cleanSteps(steps),
  };
}

const gridStep = (labelTr, labelEn, cells, palette = PAL) => ({
  tr: labelTr,
  en: labelEn,
  tiles: cells.map(([x, y], i) => wSq(x, y, palette[(x * 3 + y * 5 + i) % palette.length])),
});

const allRect = (x0, y0, w, h) => {
  const out = [];
  for (let y = y0; y < y0 + h; y++) {
    for (let x = x0; x < x0 + w; x++) {
      out.push([x, y]);
    }
  }
  return out;
};

export const EXPANSION_WINDOW_MOSAICS = [
  // 1. Photo-inspired Castle stained-glass window mosaic
  makeWindowMosaic(
    'wm_sun_castle', 'Vitray Masal Şatosu', 'Stained-Glass Fairy Castle', 'mimari', 2,
    'Güneş gören bir pencereye veya düz zemine renkli karelerden gövde, üstüne eşkenar üçgen çatı katmanları ve uzun üçgen kule uçları diz.',
    'Build the colorful square facade on a sunny window or flat surface, then layer equilateral roof bands and tall spires.',
    [
      gridStep('Şato Gövdesi (5x4)', 'Castle Facade (5x4)', allRect(0, 0, 5, 4), [C.o, C.g, C.r, C.y, C.b, C.p]),
      { tr: 'Sağ Kule Gövdesi', en: 'Side Tower', tiles: [0, 1, 2, 3, 4].map((y) => wSq(5, y, y % 2 === 0 ? C.r : C.y)) },
      { tr: 'Alt Üçgen Çatı Bandı', en: 'Lower Triangle Roof', tiles: eqBand(0, 4, 5, [C.r, C.o, C.p, C.b, C.r]) },
      { tr: 'Üst Üçgen Çatı Bandı', en: 'Upper Triangle Roof', tiles: eqBand(0.5, 4 + H_EQ_2D, 3, [C.g, C.o, C.g]) },
      {
        tr: 'Kule Uçları (Uzun Üçgen)',
        en: 'Tower Spires',
        tiles: [
          wSpire(1, 4 + 2 * H_EQ_2D, C.b),
          wSpire(2, 4 + 2 * H_EQ_2D, C.b),
          wSpire(3.5, 4 + H_EQ_2D, C.b),
          wSpire(5, 5, C.p),
        ],
      },
    ]
  ),

  // 2. Twin Cathedral Window
  makeWindowMosaic(
    'wm_twin_cathedral', 'İkiz Kuleli Katedral Vitrayı', 'Twin-Spire Cathedral Window', 'mimari', 2,
    'Ortada geniş hol ve iki yanda yükselen kuleleri kurup tepeye uzun üçgen külahlar yerleştir.',
    'Build the central hall with twin side towers and crown both with tall triangle spires.',
    [
      gridStep('Ana Cephe', 'Main Facade', [...allRect(0, 0, 5, 3), [0, 3], [0, 4], [4, 3], [4, 4]], [C.b, C.p, C.t, C.r, C.y]),
      { tr: 'Orta Üçgen Alınlık', en: 'Central Gable', tiles: eqBand(1, 3, 3, [C.r, C.y, C.o]) },
      { tr: 'İkiz Kule Uçları', en: 'Twin Spires', tiles: [wSpire(0, 5, C.b), wSpire(4, 5, C.b), wSpire(1.5, 3 + H_EQ_2D, C.p)] },
    ]
  ),

  // 3. Alpine Village Skyline
  makeWindowMosaic(
    'wm_alpine_village', 'Renkli Dağ Köyü Vitrayı', 'Colorful Village Skyline', 'mimari', 1,
    'Yan yana farklı yükseklikte üç ev dizip her birine eşkenar üçgen ve uzun üçgen çatılar ekle.',
    'Line up three colorful houses of varying heights and top them with triangle roofs.',
    [
      gridStep('Köy Evleri', 'Village Houses', [...allRect(0, 0, 2, 2), ...allRect(2, 0, 2, 3), ...allRect(4, 0, 2, 2)], [C.g, C.y, C.o, C.b, C.r, C.p]),
      {
        tr: 'Renkli Çatılar',
        en: 'Colorful Roofs',
        tiles: [
          ...eqBand(0, 2, 2, [C.r, C.o]),
          ...eqBand(2, 3, 2, [C.p, C.b]),
          ...eqBand(4, 2, 2, [C.y, C.r]),
          wSpire(0.5, 2 + H_EQ_2D, C.r),
          wSpire(2.5, 3 + H_EQ_2D, C.b),
          wSpire(4.5, 2 + H_EQ_2D, C.o),
        ],
      },
    ]
  ),

  // 4. Lighthouse Window
  makeWindowMosaic(
    'wm_lighthouse_window', 'Pencere Deniz Feneri', 'Lighthouse Sun-Catcher', 'mimari', 1,
    'Kırmızı-sarı çizgili kuleyi yükseltip yanına küçük fener evi ekle.',
    'Raise a striped lighthouse tower with a cozy keeper cottage beside it.',
    [
      {
        tr: 'Kule & Ev',
        en: 'Tower & Cottage',
        tiles: [
          wSq(0, 0, C.r), wSq(0, 1, C.y), wSq(0, 2, C.r), wSq(0, 3, C.y), wSq(0, 4, C.r),
          wSq(1, 0, C.b), wSq(2, 0, C.t), wSq(1, 1, C.g), wSq(2, 1, C.b),
        ],
      },
      {
        tr: 'Fener Tepesi & Çatı',
        en: 'Beacon & Roof',
        tiles: [wSpire(0, 5, C.y), ...eqBand(1, 2, 2, [C.r, C.o]), wSpire(1.5, 2 + H_EQ_2D, C.r)],
      },
    ]
  ),

  // 5. Crown Jewel Window
  makeWindowMosaic(
    'wm_crown_jewel', 'Kraliyet Tacı Vitrayı', 'Royal Crown Mosaic', 'oyun', 1,
    'Altın-mor taban sırasının üzerine üçgen taç dişleri ve uzun sivri tepeler diz.',
    'Build a jeweled square band topped with alternating triangles and tall crown spikes.',
    [
      gridStep('Taç Bandı', 'Crown Band', allRect(0, 0, 5, 2), [C.y, C.p, C.r, C.t, C.y]),
      { tr: 'Elmas Şeridi', en: 'Jewel Band', tiles: eqBand(0, 2, 5, [C.r, C.k, C.p, C.t, C.r]) },
      { tr: 'Taç Sivri Uçları', en: 'Crown Spikes', tiles: [wSpire(0.5, 2 + H_EQ_2D, C.y), wSpire(1.5, 2 + H_EQ_2D, C.y), wSpire(2.5, 2 + H_EQ_2D, C.y), wSpire(3.5, 2 + H_EQ_2D, C.y)] },
    ]
  ),

  // 6. Mountain Peaks Window
  makeWindowMosaic(
    'wm_mountain_peaks', 'Güneşli Zirveler', 'Sunny Mountain Peaks', 'hayvan', 1,
    'Yeşil vadi şeridi üzerine iki sıra üçgen dağ silueti ve sivri zirveler ekle.',
    'Add two rows of interlocking equilateral mountains and tall peaks over a green valley.',
    [
      gridStep('Vadi Tabanı', 'Valley Base', allRect(0, 0, 5, 2), [C.g, C.t, C.g, C.b, C.g]),
      { tr: 'Dağ Sırası', en: 'Mountain Ridge', tiles: eqBand(0, 2, 5, [C.b, C.p, C.t, C.b, C.p]) },
      { tr: 'Yüksek Zirveler', en: 'High Peaks', tiles: [wSpire(0.5, 2 + H_EQ_2D, C.y), wSpire(1.5, 2 + H_EQ_2D, C.b), wSpire(2.5, 2 + H_EQ_2D, C.p), wSpire(3.5, 2 + H_EQ_2D, C.t)] },
    ]
  ),

  // 7. Tulip Garden Window
  makeWindowMosaic(
    'wm_tulip_garden', 'Lale Bahçesi Vitrayı', 'Tulip Garden Mosaic', 'hayvan', 1,
    'Alt saksı bandından yükselen renkli sapların ucuna uzun üçgen lale yaprakları tak.',
    'Top colorful stems rising from the planter band with tall triangle tulip blossoms.',
    [
      gridStep('Saksı & Saplar', 'Planter & Stems', [...allRect(0, 0, 5, 1), [0, 1], [2, 1], [4, 1], [0, 2], [2, 2], [4, 2]], [C.o, C.r, C.g, C.g, C.g]),
      { tr: 'Lale Çiçekleri', en: 'Tulip Blossoms', tiles: [wSpire(0, 3, C.r), wSpire(2, 3, C.k), wSpire(4, 3, C.y)] },
    ]
  ),

  // 8. Christmas Tree Window
  makeWindowMosaic(
    'wm_xmas_window', 'Işıklı Yılbaşı Ağacı Vitrayı', 'Holiday Tree Sun-Catcher', 'oyun', 1,
    'Kahverengi-turuncu gövde üzerine yeşil katmanlı üçgen dallar ve sarı yıldız tepe ekle.',
    'Build layered green triangle branches over the trunk and crown with a yellow spire.',
    [
      gridStep('Ağaç Gövdesi', 'Tree Trunk', [[2, 0], [2, 1], [0, 2], [1, 2], [2, 2], [3, 2], [4, 2]], [C.o, C.o, C.g, C.g, C.g, C.g, C.g]),
      { tr: 'Alt Dal Bandı', en: 'Lower Branches', tiles: eqBand(0, 3, 5, [C.g, C.r, C.g, C.y, C.g]) },
      { tr: 'Orta Dal Bandı', en: 'Middle Branches', tiles: eqBand(0.5, 3 + H_EQ_2D, 3, [C.g, C.t, C.g]) },
      { tr: 'Tepe Yıldızı', en: 'Star Topper', tiles: [wSpire(1.5, 3 + 2 * H_EQ_2D, C.y)] },
    ]
  ),

  // 9. Rocket Launch Window
  makeWindowMosaic(
    'wm_rocket_window', 'Pencere Roketi Vitrayı', 'Window Rocket Mosaic', 'arac', 1,
    'Dikey gövdenin iki yanına üçgen kanatçıklar ve tepeye uzun burun konisi tak.',
    'Attach triangular side fins and a tall nosecone to the vertical rocket shaft.',
    [
      {
        tr: 'Roket Gövdesi',
        en: 'Rocket Body',
        tiles: [wSq(1, 0, C.o), wSq(1, 1, C.b), wSq(1, 2, C.r), wSq(1, 3, C.y), wSq(1, 4, C.b)],
      },
      {
        tr: 'Kanatçıklar & Burun',
        en: 'Fins & Nosecone',
        tiles: [
          tri('eskenar', [1, 0, 0], [1, 1, 0], [1 - H_EQ_2D, 0.5, 0], C.r),
          tri('eskenar', [2, 0, 0], [2, 1, 0], [2 + H_EQ_2D, 0.5, 0], C.r),
          wSpire(1, 5, C.r),
        ],
      },
    ]
  ),

  // 10. Rainbow Sailboat Window
  makeWindowMosaic(
    'wm_sailboat_window', 'Vitray Yelkenli', 'Stained-Glass Sailboat', 'arac', 1,
    'Renkli tekne gövdesinin üstüne dikey direk ve sivri üçgen yelkenler yerleştir.',
    'Add a tall mast and pointed triangle sails over the colorful boat hull.',
    [
      gridStep('Tekne Gövdesi', 'Boat Hull', [...allRect(0, 0, 5, 1), [2, 1], [2, 2], [2, 3]], [C.b, C.t, C.b, C.t, C.b, C.y, C.y, C.y]),
      {
        tr: 'Üçgen Yelkenler',
        en: 'Triangle Sails',
        tiles: [
          tri('eskenar', [2, 1, 0], [2, 2, 0], [2 - H_EQ_2D, 1.5, 0], C.r),
          tri('eskenar', [3, 1, 0], [3, 2, 0], [3 + H_EQ_2D, 1.5, 0], C.o),
          wSpire(2, 4, C.k),
        ],
      },
    ]
  ),

  // 11. Stained Butterfly Window
  makeWindowMosaic(
    'wm_butterfly_window', 'Güneş Yakalayıcı Kelebek', 'Sun-Catcher Butterfly', 'hayvan', 1,
    'Merkez gövdenin iki yanına simetrik renkli kanatlar ve üçgen uçlar diz.',
    'Build symmetrical colorful wings with triangular tips on both sides of the body.',
    [
      gridStep('Kelebek Gövde & Kanat', 'Body & Wings', [[1, 0], [1, 1], [1, 2], [0, 1], [2, 1], [0, 2], [2, 2]], [C.p, C.p, C.p, C.k, C.k, C.o, C.o]),
      {
        tr: 'Kanat Uçları',
        en: 'Wing Tips',
        tiles: [
          wSpire(0, 3, C.y),
          wSpire(2, 3, C.y),
          tri('eskenar', [0, 1, 0], [0, 2, 0], [-H_EQ_2D, 1.5, 0], C.t),
          tri('eskenar', [3, 1, 0], [3, 2, 0], [3 + H_EQ_2D, 1.5, 0], C.t),
        ],
      },
    ]
  ),

  // 12. Magic Palace Window
  makeWindowMosaic(
    'wm_magic_palace', 'Sihirli Kule Sarayı', 'Magic Spire Palace', 'mimari', 2,
    'Basamaklı renkli cepheyi üçgen taç bandı ve üç yüksek kule ucuyla tamamla.',
    'Finish the stepped facade with a triangle crest band and three tall spires.',
    [
      gridStep('Saray Cephesi', 'Palace Facade', [...allRect(0, 0, 4, 3), [1, 3], [2, 3]], [C.p, C.k, C.b, C.t, C.y, C.r]),
      { tr: 'Üçgen Taç Bandı', en: 'Triangle Crest', tiles: eqBand(0, 3, 4, [C.r, C.y, C.g, C.p]) },
      { tr: 'Üç Yüksek Kule', en: 'Three Tall Spires', tiles: [wSpire(0.5, 3 + H_EQ_2D, C.b), wSpire(1.5, 3 + H_EQ_2D, C.p), wSpire(2.5, 3 + H_EQ_2D, C.b)] },
    ]
  ),
];
