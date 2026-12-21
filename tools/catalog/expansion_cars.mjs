import { X, Y, Z, sq, tri, tube, cleanSteps, H_EQ_PYR, H_TALL_PYR, C } from './geom.mjs';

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

// Helper: 1x2 Magnetic Car chassis footprint (7.5x14 cm -> two adjacent unit squares)
const carBase = (x, z, color) => [
  sq([x, 0, z], X, Z, color),
  sq([x + 1, 0, z], X, Z, color),
];

function buildCarModel(id, nameTr, nameEn, level, tipTr, tipEn, baseSpecs, bodyCells, caps = []) {
  const baseTiles = baseSpecs.flatMap(([x, z, col]) => carBase(x, z, col));
  const steps = [{ labelTr: 'Manyetik Araba Tabanı', labelEn: 'Magnetic Car Base', tiles: baseTiles }];

  const byY = new Map();
  for (const [x, y, z, cols] of bodyCells) {
    if (!byY.has(y)) byY.set(y, []);
    byY.get(y).push([x, y, z, cols]);
  }
  const ys = [...byY.keys()].sort((a, b) => a - b);
  ys.forEach((y, si) => {
    const tiles = byY.get(y).flatMap(([x, yy, z, cols]) => box(x, yy, z, cols, true, false));
    steps.push({ labelTr: `Gövde Kat ${si + 1}`, labelEn: `Body Level ${si + 1}`, tiles });
  });

  if (caps.length > 0) {
    const capTiles = caps.flatMap(([x, y, z, kind, col]) =>
      kind === 'tall' ? tallCap(x, y, z, col) : eqCap(x, y, z, col)
    );
    steps.push({ labelTr: 'Tavan / Detay', labelEn: 'Roof / Detail', tiles: capTiles });
  }

  return {
    id,
    nameTr,
    nameEn,
    category: 'arac',
    level,
    is2D: false,
    tipTr,
    tipEn,
    steps: cleanSteps(steps),
  };
}

export const EXPANSION_CAR_MODELS = [
  buildCarModel(
    'mc_sport_car', 'Manyetik Spor Araba', 'Magnetic Sports Car', 'kolay',
    '1 adet yeşil 7,5x14 cm araba eklentisi üzerine alçak gövde ve eğik tavan kur.',
    'Build a low body and sloped roof on 1 green 7.5x14 cm car base.',
    [[0, 0, C.g]],
    [[0, 0, 0, [C.r, C.r, C.o, C.r]], [1, 0, 0, [C.r, C.r, C.o, C.r]]],
    [[0, 1, 0, 'eq', C.y]]
  ),
  buildCarModel(
    'mc_jeep', 'Manyetik Safari Cipi', 'Magnetic Safari Jeep', 'kolay',
    '1 adet yeşil araba eklentisi üzerine yüksek arazi kabini ekle.',
    'Add a tall off-road cabin on 1 green car base.',
    [[0, 0, C.g]],
    [
      [0, 0, 0, [C.g, C.y, C.g, C.y]],
      [1, 0, 0, [C.g, C.y, C.g, C.y]],
      [0, 1, 0, [C.y, C.o, C.y, C.o]],
    ],
    [[0, 2, 0, 'eq', C.g]]
  ),
  buildCarModel(
    'mc_ambulance', 'Manyetik Ambulans', 'Magnetic Ambulance', 'kolay',
    '1 adet sarı araba eklentisi üzerine çift katlı acil yardım kabini kur.',
    'Build a two-level rescue cabin on 1 yellow car base.',
    [[0, 0, C.y]],
    [
      [0, 0, 0, [C.r, C.b, C.r, C.b]],
      [1, 0, 0, [C.r, C.b, C.r, C.b]],
      [0, 1, 0, [C.b, C.t, C.b, C.t]],
      [1, 1, 0, [C.b, C.t, C.b, C.t]],
    ],
    [[0, 2, 0, 'eq', C.r]]
  ),
  buildCarModel(
    'mc_ice_cream_van', 'Dondurma Arabası', 'Ice Cream Van', 'kolay',
    '1 adet sarı araba eklentisi üzerine renkli tavanlı seyyar dondurma kabini kur.',
    'Build a colorful ice cream van on 1 yellow car base.',
    [[0, 0, C.y]],
    [
      [0, 0, 0, [C.k, C.t, C.k, C.t]],
      [1, 0, 0, [C.k, C.t, C.k, C.t]],
      [0, 1, 0, [C.p, C.k, C.p, C.k]],
      [1, 1, 0, [C.p, C.k, C.p, C.k]],
    ],
    [[0, 2, 0, 'eq', C.k], [1, 2, 0, 'eq', C.t]]
  ),
  buildCarModel(
    'mc_camper_van', 'Manyetik Karavan', 'Magnetic Camper Van', 'orta',
    '1 adet yeşil araba eklentisi üzerine iki katlı kamp karavanı kur.',
    'Build a two-story camper van on 1 green car base.',
    [[0, 0, C.g]],
    [
      [0, 0, 0, [C.t, C.g, C.t, C.g]],
      [1, 0, 0, [C.t, C.g, C.t, C.g]],
      [0, 1, 0, [C.y, C.o, C.y, C.o]],
      [1, 1, 0, [C.y, C.o, C.y, C.o]],
    ],
    [[1, 2, 0, 'tall', C.o]]
  ),
  buildCarModel(
    'mc_tower_truck', 'Gözetleme Kule Kamyonu', 'Lookout Tower Truck', 'orta',
    '1 adet yeşil araba eklentisi üzerine yükselen gözetleme kulesi ekle.',
    'Build a rising lookout tower on 1 green car base.',
    [[0, 0, C.g]],
    [
      [0, 0, 0, [C.b, C.t, C.b, C.t]],
      [1, 0, 0, [C.b, C.t, C.b, C.t]],
      [1, 1, 0, [C.y, C.o, C.y, C.o]],
      [1, 2, 0, [C.r, C.y, C.r, C.y]],
    ],
    [[1, 3, 0, 'tall', C.b]]
  ),
  buildCarModel(
    'mc_fire_truck', 'İki Tabanlı İtfaiye', 'Twin-Base Fire Truck', 'orta',
    'Yeşil ve sarı 2 araba eklentisini uç uca bağlayarak uzun itfaiye aracı yap.',
    'Link both green and yellow car bases end-to-end for a long fire truck.',
    [[0, 0, C.g], [2, 0, C.y]],
    [
      [0, 0, 0, [C.r, C.o, C.r, C.o]],
      [1, 0, 0, [C.r, C.o, C.r, C.o]],
      [2, 0, 0, [C.r, C.o, C.r, C.o]],
      [3, 0, 0, [C.r, C.o, C.r, C.o]],
      [0, 1, 0, [C.r, C.y, C.r, C.y]],
    ],
    [[0, 2, 0, 'eq', C.y], [3, 1, 0, 'eq', C.r]]
  ),
  buildCarModel(
    'mc_school_bus', 'Manyetik Okul Otobüsü', 'Magnetic School Bus', 'orta',
    '2 araba eklentisini uç uca birleştirip iki katlı uzun sarı otobüs kur.',
    'Join both car bases end-to-end to build a long school bus.',
    [[0, 0, C.y], [2, 0, C.g]],
    [
      [0, 0, 0, [C.y, C.o, C.y, C.o]],
      [1, 0, 0, [C.y, C.o, C.y, C.o]],
      [2, 0, 0, [C.y, C.o, C.y, C.o]],
      [3, 0, 0, [C.y, C.o, C.y, C.o]],
      [0, 1, 0, [C.y, C.o, C.y, C.o]],
      [1, 1, 0, [C.y, C.o, C.y, C.o]],
      [2, 1, 0, [C.y, C.o, C.y, C.o]],
      [3, 1, 0, [C.y, C.o, C.y, C.o]],
    ],
    []
  ),
  buildCarModel(
    'mc_cargo_truck', 'Çekici & Römork', 'Semi Truck & Trailer', 'orta',
    'Önde sarı çekici kabin, arkada yeşil römork kasası (2 araba eklentisi).',
    'Yellow tractor cab in front, green trailer behind (2 car bases).',
    [[0, 0, C.y], [2, 0, C.g]],
    [
      [0, 0, 0, [C.b, C.t, C.b, C.t]],
      [1, 0, 0, [C.b, C.t, C.b, C.t]],
      [2, 0, 0, [C.g, C.y, C.g, C.y]],
      [3, 0, 0, [C.g, C.y, C.g, C.y]],
      [0, 1, 0, [C.b, C.r, C.b, C.r]],
      [2, 1, 0, [C.g, C.t, C.g, C.t]],
      [3, 1, 0, [C.g, C.t, C.g, C.t]],
    ],
    [[0, 2, 0, 'eq', C.y]]
  ),
  buildCarModel(
    'mc_train_duo', 'İki Vagonlu Manyetik Tren', 'Two-Car Magnetic Train', 'orta',
    '2 araba eklentisini art arda birleştirip ön vagonu lokomotif yap.',
    'Connect both car bases in a row and make the front car a locomotive.',
    [[0, 0, C.g], [2, 0, C.y]],
    [
      [0, 0, 0, [C.r, C.b, C.r, C.b]],
      [1, 0, 0, [C.r, C.b, C.r, C.b]],
      [2, 0, 0, [C.b, C.g, C.b, C.g]],
      [3, 0, 0, [C.b, C.g, C.b, C.g]],
      [1, 1, 0, [C.r, C.y, C.r, C.y]],
    ],
    [[0, 1, 0, 'tall', C.y], [1, 2, 0, 'eq', C.r]]
  ),
  buildCarModel(
    'mc_twin_racers', 'İkiz Yarış Arabaları', 'Twin Racer Pack', 'kolay',
    'Yeşil ve sarı 2 araba eklentisini yan yana koyarak ikiz yarışçı yap.',
    'Place both green and yellow car bases side by side as twin racers.',
    [[0, 0, C.g], [0, 1, C.y]],
    [
      [0, 0, 0, [C.g, C.t, C.g, C.t]],
      [1, 0, 0, [C.g, C.t, C.g, C.t]],
      [0, 0, 1, [C.y, C.o, C.y, C.o]],
      [1, 0, 1, [C.y, C.o, C.y, C.o]],
    ],
    [[0, 1, 0, 'eq', C.r], [0, 1, 1, 'eq', C.b]]
  ),
  buildCarModel(
    'mc_dump_duo', 'Çift Damperli Yük Kamyonu', 'Twin Dump Truck', 'orta',
    '2 araba eklentisi üzerinde ağır yük taşıyan yüksek damperli kamyon.',
    'Heavy-duty dump truck built over 2 connected car bases.',
    [[0, 0, C.y], [2, 0, C.g]],
    [
      [0, 0, 0, [C.y, C.o, C.y, C.o]],
      [1, 0, 0, [C.y, C.o, C.y, C.o]],
      [2, 0, 0, [C.g, C.b, C.g, C.b]],
      [3, 0, 0, [C.g, C.b, C.g, C.b]],
      [0, 1, 0, [C.o, C.r, C.o, C.r]],
      [2, 1, 0, [C.b, C.t, C.b, C.t]],
      [3, 1, 0, [C.b, C.t, C.b, C.t]],
    ],
    [[3, 2, 0, 'eq', C.y]]
  ),
];
