import {
  X, Y, sq, tri, cleanSteps,
  H_EQ_2D, H_TALL_2D, C, PAL,
} from './geom.mjs';

// Vertical XY-plane (z=0) designs made for metal surfaces like refrigerators & dishwashers.
const fSq = (x, y, col) => sq([x, y, 0], X, Y, col);
const fTriUp = (x, y, col) => tri('eskenar', [x, y, 0], [x + 1, y, 0], [x + 0.5, y + H_EQ_2D, 0], col);
const fTriDn = (x, y, col) => tri('eskenar', [x + 0.5, y + H_EQ_2D, 0], [x + 1.5, y + H_EQ_2D, 0], [x + 1, y, 0], col);
const fTriL = (x, y, col) => tri('eskenar', [x, y, 0], [x, y + 1, 0], [x - H_EQ_2D, y + 0.5, 0], col);
const fTriR = (x, y, col) => tri('eskenar', [x + 1, y, 0], [x + 1, y + 1, 0], [x + 1 + H_EQ_2D, y + 0.5, 0], col);
const fSpire = (x, y, col) => tri('uzun', [x, y, 0], [x + 1, y, 0], [x + 0.5, y + H_TALL_2D, 0], col);

function eqBand(x0, y, n, colors) {
  const tiles = [];
  for (let i = 0; i < n; i++) {
    tiles.push(fTriUp(x0 + i, y, colors[i % colors.length]));
    if (i < n - 1) tiles.push(fTriDn(x0 + i, y, colors[(i + 2) % colors.length]));
  }
  return tiles;
}

function makeFridge(id, nameTr, nameEn, category, level, tipTr, tipEn, steps) {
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

export const EXPANSION_FRIDGE_MOSAICS = [
  makeFridge(
    'fm_cat', 'Buzdolabı Kedisi', 'Fridge Cat', 'hayvan', 1,
    'Buzdolabı veya bulaşık makinesi kapağına 2x2 yüz, iki üçgen kulak ve yanlara bıyık/kuyruk ekle.',
    'Snap a 2x2 cat face onto the fridge door with two triangle ears and a tail.',
    [
      {
        tr: 'Kedi Yüzü & Gövde',
        en: 'Cat Face & Body',
        tiles: [
          fSq(0, 0, C.o), fSq(1, 0, C.o),
          fSq(0, 1, C.y), fSq(1, 1, C.y),
          fSq(0, 2, C.o), fSq(1, 2, C.o),
        ],
      },
      {
        tr: 'Kulaklar & Kuyruk',
        en: 'Ears & Tail',
        tiles: [
          fTriUp(0, 3, C.r), fTriUp(1, 3, C.r),
          fTriL(0, 2, C.y), fTriR(1, 2, C.y),
          fTriR(1, 0, C.o),
        ],
      },
    ]
  ),

  makeFridge(
    'fm_robot', 'Buzdolabı Robotu', 'Fridge Robot', 'oyun', 1,
    'Metal yüzeye dikey robot gövdesi, kollar ve sivri anten ekle.',
    'Build a friendly magnetic robot with side arms and a tall antenna.',
    [
      {
        tr: 'Gövde & Bacaklar',
        en: 'Body & Legs',
        tiles: [
          fSq(0, 0, C.b), fSq(2, 0, C.b),
          fSq(0, 1, C.t), fSq(1, 1, C.b), fSq(2, 1, C.t),
          fSq(0, 2, C.b), fSq(1, 2, C.y), fSq(2, 2, C.b),
          fSq(1, 3, C.t),
        ],
      },
      {
        tr: 'Kollar & Anten',
        en: 'Arms & Antenna',
        tiles: [
          fTriL(0, 2, C.o), fTriR(2, 2, C.o),
          fSpire(1, 4, C.r),
        ],
      },
    ]
  ),

  makeFridge(
    'fm_bird', 'Neşeli Buzdolabı Kuşu', 'Happy Fridge Bird', 'hayvan', 1,
    'Renkli kare gövdeye sol gaga, sağ kuyruk ve taç üçgeni tak.',
    'Add a beak, tail, and crest triangles to the colorful bird body.',
    [
      {
        tr: 'Kuş Gövdesi',
        en: 'Bird Body',
        tiles: [
          fSq(1, 0, C.y), fSq(0, 1, C.b), fSq(1, 1, C.t), fSq(2, 1, C.b),
          fSq(1, 2, C.b),
        ],
      },
      {
        tr: 'Gaga, Kuyruk & Taç',
        en: 'Beak, Tail & Crest',
        tiles: [
          fTriL(0, 1, C.o), fTriR(2, 1, C.k),
          fTriUp(1, 3, C.r),
        ],
      },
    ]
  ),

  makeFridge(
    'fm_ice_cream', 'Dondurma Külahı', 'Ice Cream Cone', 'oyun', 1,
    'Buzdolabında renkli dondurma topları ve alt külah üçgeni oluştur.',
    'Stack colorful square scoops over a tall cone triangle on the fridge.',
    [
      {
        tr: 'Dondurma Topları',
        en: 'Ice Cream Scoops',
        tiles: [
          fSq(0, 1, C.k), fSq(1, 1, C.t),
          fSq(0, 2, C.y), fSq(1, 2, C.p),
        ],
      },
      {
        tr: 'Külah & Çikolata Tepe',
        en: 'Cone & Topping',
        tiles: [
          fTriUp(0, 3, C.r), fTriUp(1, 3, C.o),
          fSq(0, 0, C.o), fSq(1, 0, C.y),
        ],
      },
    ]
  ),

  makeFridge(
    'fm_heart', 'Renkli Kalp Panosu', 'Color Heart Board', 'egitim', 1,
    'Buzdolabına büyük simetrik kalp mozaiği diz.',
    'Create a bright symmetrical heart mosaic on a magnetic door.',
    [
      {
        tr: 'Kalp Gövdesi',
        en: 'Heart Body',
        tiles: [
          fSq(1, 0, C.r),
          fSq(0, 1, C.k), fSq(1, 1, C.r), fSq(2, 1, C.k),
          fSq(0, 2, C.r), fSq(1, 2, C.p), fSq(2, 2, C.r),
        ],
      },
      {
        tr: 'Üst Kıvrımlar',
        en: 'Top Curves',
        tiles: [
          fTriUp(0, 3, C.k), fTriUp(2, 3, C.k),
        ],
      },
    ]
  ),

  makeFridge(
    'fm_train', 'Buzdolabı Ekspres Treni', 'Fridge Express Train', 'arac', 1,
    'Bulaşık makinesi boyunca yan yana dört vagonlu renkli tren kur.',
    'Stretch a colorful four-car magnetic train across the dishwasher front.',
    [
      {
        tr: 'Lokomotif & Vagonlar',
        en: 'Engine & Cars',
        tiles: [
          fSq(0, 0, C.r), fSq(0, 1, C.y),
          fSq(1, 0, C.b), fSq(2, 0, C.g), fSq(3, 0, C.o),
        ],
      },
      {
        tr: 'Baca & Burun',
        en: 'Chimney & Nose',
        tiles: [
          fSpire(0, 2, C.r),
          fTriR(3, 0, C.y),
        ],
      },
    ]
  ),

  makeFridge(
    'fm_skyline', 'Mini Şehir Silueti', 'Mini City Skyline', 'mimari', 1,
    'Farklı yükseklikteki binaları yan yana dizip sivri çatılar ekle.',
    'Line up buildings of varying heights across a metal door and cap with spires.',
    [
      {
        tr: 'Binalar',
        en: 'Buildings',
        tiles: [
          fSq(0, 0, C.b), fSq(0, 1, C.t),
          fSq(1, 0, C.r), fSq(1, 1, C.y), fSq(1, 2, C.r),
          fSq(2, 0, C.g), fSq(2, 1, C.y),
          fSq(3, 0, C.p), fSq(3, 1, C.k), fSq(3, 2, C.p), fSq(3, 3, C.b),
        ],
      },
      {
        tr: 'Çatılar',
        en: 'Roofs',
        tiles: [
          fTriUp(0, 2, C.o),
          fSpire(1, 3, C.y),
          fTriUp(2, 2, C.r),
          fSpire(3, 4, C.p),
        ],
      },
    ]
  ),

  makeFridge(
    'fm_bubbles', 'Köpük Kulesi (Bulaşık Makinesi)', 'Soap Bubble Tower', 'oyun', 1,
    'Bulaşık makinesi kapağına köpük renkli dikey dalga mozaiği diz.',
    'Build a bubbly blue-and-mint mosaic on the dishwasher front.',
    [
      {
        tr: 'Köpük Kareleri',
        en: 'Bubble Squares',
        tiles: [
          fSq(0, 0, C.t), fSq(1, 0, C.b), fSq(2, 0, C.t),
          fSq(0, 1, C.b), fSq(1, 1, C.g), fSq(2, 1, C.b),
          fSq(1, 2, C.t), fSq(1, 3, C.b),
        ],
      },
      {
        tr: 'Üçgen Parıltılar',
        en: 'Sparkle Triangles',
        tiles: [
          ...eqBand(0, 2, 3, [C.y, C.t, C.b]),
          fSpire(1, 4, C.t),
        ],
      },
    ]
  ),

  makeFridge(
    'fm_airplane', 'Buzdolabı Uçağı', 'Fridge Airplane', 'arac', 1,
    'Buzdolabı yüzeyinde yatay gövde ve geniş kanatlarla uçak yap.',
    'Snap a horizontal fuselage and wide wings onto the refrigerator.',
    [
      {
        tr: 'Gövde & Kanat',
        en: 'Fuselage & Wing',
        tiles: [
          fSq(0, 1, C.r), fSq(1, 1, C.b), fSq(2, 1, C.b), fSq(3, 1, C.t),
          fSq(1, 0, C.y), fSq(1, 2, C.y),
        ],
      },
      {
        tr: 'Burun & Kuyruk',
        en: 'Nose & Tail',
        tiles: [
          fTriR(3, 1, C.o),
          fTriUp(0, 2, C.r),
        ],
      },
    ]
  ),

  makeFridge(
    'fm_smiley', 'Gülümseyen Yüz Panosu', 'Smiley Face Board', 'egitim', 1,
    '3x3 sarı kareyi dizip yanlara üçgen yanaklar ekleyerek gülen yüz oluştur.',
    'Arrange a 3x3 sunny square with cheerful side triangles.',
    [
      {
        tr: 'Sarı Yüz (3x3)',
        en: 'Sunny Face (3x3)',
        tiles: [
          fSq(0, 0, C.y), fSq(1, 0, C.o), fSq(2, 0, C.y),
          fSq(0, 1, C.y), fSq(1, 1, C.y), fSq(2, 1, C.y),
          fSq(0, 2, C.b), fSq(1, 2, C.y), fSq(2, 2, C.b),
        ],
      },
      {
        tr: 'Saç & Yanaklar',
        en: 'Hair & Cheeks',
        tiles: [
          fTriUp(0, 3, C.o), fTriUp(1, 3, C.r), fTriUp(2, 3, C.o),
          fTriL(0, 1, C.k), fTriR(2, 1, C.k),
        ],
      },
    ]
  ),

  makeFridge(
    'fm_aquarium', 'Buzdolabı Akvaryumu', 'Fridge Aquarium', 'hayvan', 1,
    'Turkuaz-mavi karelerden akvaryum arka planı, üste üçgen dalgalar ekle.',
    'Build a blue-and-turquoise aquarium panel topped with triangle waves.',
    [
      {
        tr: 'Akvaryum Suyu',
        en: 'Aquarium Water',
        tiles: [
          fSq(0, 0, C.g), fSq(1, 0, C.y), fSq(2, 0, C.g), fSq(3, 0, C.y),
          fSq(0, 1, C.b), fSq(1, 1, C.o), fSq(2, 1, C.t), fSq(3, 1, C.b),
          fSq(0, 2, C.t), fSq(1, 2, C.b), fSq(2, 2, C.k), fSq(3, 2, C.t),
        ],
      },
      {
        tr: 'Dalga Şeridi',
        en: 'Wave Crest',
        tiles: eqBand(0, 3, 4, [C.b, C.t, C.b, C.t]),
      },
    ]
  ),

  makeFridge(
    'fm_rainbow_arch', 'Gökkuşağı Şerit', 'Rainbow Ribbon', 'egitim', 1,
    'Bulaşık makinesi veya buzdolabına yatay gökkuşağı renk şeridi kur.',
    'Build a bright horizontal rainbow ribbon across the appliance front.',
    [
      {
        tr: 'Renk Şeridi',
        en: 'Color Ribbon',
        tiles: [
          fSq(0, 0, C.r), fSq(1, 0, C.o), fSq(2, 0, C.y), fSq(3, 0, C.g), fSq(4, 0, C.b), fSq(5, 0, C.p),
        ],
      },
      {
        tr: 'Üçgen Taç',
        en: 'Triangle Crest',
        tiles: eqBand(0, 1, 6, [C.r, C.o, C.y, C.g, C.b, C.p]),
      },
    ]
  ),
];
