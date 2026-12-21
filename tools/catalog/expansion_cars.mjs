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
  // --- Additional 1-base vehicles (12) ---
  buildCarModel(
    'mc_police_car', 'Manyetik Polis Arabası', 'Magnetic Police Car', 'kolay',
    '1 adet yeşil araba eklentisi üzerinde mavi-kırmızı tepe lambalı polis aracı.',
    'Police car with blue/red roof siren on 1 green car base.',
    [[0, 0, C.g]],
    [[0, 0, 0, [C.b, C.t, C.b, C.t]], [1, 0, 0, [C.b, C.t, C.b, C.t]], [1, 1, 0, [C.b, C.r, C.b, C.r]]],
    [[1, 2, 0, 'eq', C.r]]
  ),
  buildCarModel(
    'mc_taxi', 'Sarı Taksi', 'Yellow Taxi', 'kolay',
    '1 adet sarı araba eklentisi üzerinde klasik şehir taksisi.',
    'Classic city taxi built on 1 yellow car base.',
    [[0, 0, C.y]],
    [[0, 0, 0, [C.y, C.o, C.y, C.o]], [1, 0, 0, [C.y, C.o, C.y, C.o]], [0, 1, 0, [C.y, C.o, C.y, C.o]]],
    [[0, 2, 0, 'eq', C.b]]
  ),
  buildCarModel(
    'mc_mini_van', 'Aile Minivanı', 'Family Minivan', 'kolay',
    '1 adet yeşil araba eklentisi üzerinde geniş pencereli aile aracı.',
    'Spacious family minivan on 1 green car base.',
    [[0, 0, C.g]],
    [
      [0, 0, 0, [C.p, C.k, C.p, C.k]], [1, 0, 0, [C.p, C.k, C.p, C.k]],
      [0, 1, 0, [C.b, C.t, C.b, C.t]], [1, 1, 0, [C.b, C.t, C.b, C.t]],
    ],
    []
  ),
  buildCarModel(
    'mc_bulldozer', 'Mini Buldozer', 'Mini Bulldozer', 'kolay',
    '1 adet sarı araba eklentisi üzerinde alçak ön kepçe ve yüksek kabin.',
    'Low front blade and tall cab on 1 yellow car base.',
    [[0, 0, C.y]],
    [[0, 0, 0, [C.o, C.y, C.o, C.y]], [1, 0, 0, [C.y, C.o, C.y, C.o]], [1, 1, 0, [C.y, C.r, C.y, C.r]]],
    [[1, 2, 0, 'eq', C.o]]
  ),
  buildCarModel(
    'mc_tractor', 'Çiftlik Traktörü', 'Farm Tractor', 'kolay',
    '1 adet yeşil araba eklentisi üzerinde yüksek arka kabinli traktör.',
    'Farm tractor with tall rear cab on 1 green car base.',
    [[0, 0, C.g]],
    [[0, 0, 0, [C.g, C.y, C.g, C.y]], [1, 0, 0, [C.g, C.y, C.g, C.y]], [1, 1, 0, [C.r, C.y, C.r, C.y]]],
    [[0, 1, 0, 'eq', C.g], [1, 2, 0, 'eq', C.r]]
  ),
  buildCarModel(
    'mc_milk_truck', 'Süt Tankeri', 'Milk Truck', 'kolay',
    '1 adet sarı araba eklentisi üzerinde beyaz-turkuaz süt dağıtım aracı.',
    'Milk delivery truck on 1 yellow car base.',
    [[0, 0, C.y]],
    [[0, 0, 0, [C.t, C.b, C.t, C.b]], [1, 0, 0, [C.t, C.b, C.t, C.b]], [1, 1, 0, [C.t, C.g, C.t, C.g]]],
    [[0, 1, 0, 'eq', C.b], [1, 2, 0, 'eq', C.t]]
  ),
  buildCarModel(
    'mc_postal_van', 'Posta Arabası', 'Postal Van', 'kolay',
    '1 adet sarı araba eklentisi üzerinde turuncu-mavi posta minibüsü.',
    'Orange-and-blue postal delivery van on 1 yellow car base.',
    [[0, 0, C.y]],
    [
      [0, 0, 0, [C.o, C.b, C.o, C.b]], [1, 0, 0, [C.o, C.b, C.o, C.b]],
      [0, 1, 0, [C.b, C.y, C.b, C.y]], [1, 1, 0, [C.b, C.y, C.b, C.y]],
    ],
    [[0, 2, 0, 'eq', C.o]]
  ),
  buildCarModel(
    'mc_food_truck', 'Seyyar Yemek Aracı', 'Food Truck', 'orta',
    '1 adet yeşil araba eklentisi üzerinde renkli çatılı büfe kamyoneti.',
    'Colorful food truck on 1 green car base.',
    [[0, 0, C.g]],
    [
      [0, 0, 0, [C.r, C.y, C.r, C.y]], [1, 0, 0, [C.r, C.y, C.r, C.y]],
      [0, 1, 0, [C.o, C.k, C.o, C.k]], [1, 1, 0, [C.o, C.k, C.o, C.k]],
    ],
    [[0, 2, 0, 'tall', C.r], [1, 2, 0, 'eq', C.y]]
  ),
  buildCarModel(
    'mc_castle_car', 'Yürüyen Kale', 'Rolling Castle', 'orta',
    '1 adet yeşil araba eklentisi üzerinde ikiz kuleli mini kale.',
    'Twin-turret mini castle on 1 green car base.',
    [[0, 0, C.g]],
    [
      [0, 0, 0, [C.p, C.b, C.p, C.b]], [1, 0, 0, [C.p, C.b, C.p, C.b]],
      [0, 1, 0, [C.p, C.k, C.p, C.k]], [1, 1, 0, [C.p, C.k, C.p, C.k]],
    ],
    [[0, 2, 0, 'tall', C.p], [1, 2, 0, 'tall', C.k]]
  ),
  buildCarModel(
    'mc_rocket_car', 'Roketli Yarışçı', 'Rocket Racer', 'kolay',
    '1 adet sarı araba eklentisi üzerinde sivri roket burunlu yarış aracı.',
    'Rocket-powered racer with tall spire on 1 yellow car base.',
    [[0, 0, C.y]],
    [[0, 0, 0, [C.r, C.o, C.r, C.o]], [1, 0, 0, [C.r, C.o, C.r, C.o]], [1, 1, 0, [C.y, C.r, C.y, C.r]]],
    [[0, 1, 0, 'tall', C.r], [1, 2, 0, 'tall', C.y]]
  ),
  buildCarModel(
    'mc_rescue_buggy', 'Kurtarma Cipi', 'Rescue Buggy', 'kolay',
    '1 adet yeşil araba eklentisi üzerinde hafif kurtarma aracı.',
    'Light rescue buggy built on 1 green car base.',
    [[0, 0, C.g]],
    [[0, 0, 0, [C.t, C.g, C.t, C.g]], [1, 0, 0, [C.t, C.g, C.t, C.g]], [0, 1, 0, [C.r, C.y, C.r, C.y]]],
    [[0, 2, 0, 'eq', C.r]]
  ),
  buildCarModel(
    'mc_garden_cart', 'Bahçe Arabası', 'Garden Cart', 'kolay',
    '1 adet yeşil araba eklentisi üzerinde çiçek renkli bahçe römorku.',
    'Floral-colored garden cart on 1 green car base.',
    [[0, 0, C.g]],
    [[0, 0, 0, [C.g, C.y, C.g, C.y]], [1, 0, 0, [C.g, C.y, C.g, C.y]]],
    [[0, 1, 0, 'eq', C.k], [1, 1, 0, 'eq', C.p]]
  ),
  // --- Additional 2-base tandem vehicles (10) ---
  buildCarModel(
    'mc_articulated_bus', 'Körüklü Belediye Otobüsü', 'Articulated City Bus', 'orta',
    'Yeşil ve sarı 2 araba eklentisini uç uca bağlayıp körüklü otobüs kur.',
    'Join both car bases end-to-end for a long articulated city bus.',
    [[0, 0, C.g], [2, 0, C.y]],
    [
      [0, 0, 0, [C.b, C.t, C.b, C.t]], [1, 0, 0, [C.b, C.t, C.b, C.t]],
      [2, 0, 0, [C.b, C.t, C.b, C.t]], [3, 0, 0, [C.b, C.t, C.b, C.t]],
      [0, 1, 0, [C.b, C.y, C.b, C.y]], [3, 1, 0, [C.b, C.y, C.b, C.y]],
    ],
    [[0, 2, 0, 'eq', C.t], [3, 2, 0, 'eq', C.t]]
  ),
  buildCarModel(
    'mc_express_train', 'Hızlı Ekspres Tren', 'Express Train', 'orta',
    '2 araba eklentisi üzerinde çift kuleli hızlı tren seti.',
    'High-speed express train built on 2 tandem car bases.',
    [[0, 0, C.y], [2, 0, C.g]],
    [
      [0, 0, 0, [C.r, C.b, C.r, C.b]], [1, 0, 0, [C.r, C.b, C.r, C.b]],
      [2, 0, 0, [C.t, C.b, C.t, C.b]], [3, 0, 0, [C.t, C.b, C.t, C.b]],
      [0, 1, 0, [C.r, C.y, C.r, C.y]], [2, 1, 0, [C.b, C.t, C.b, C.t]],
    ],
    [[0, 2, 0, 'tall', C.r], [3, 1, 0, 'eq', C.y]]
  ),
  buildCarModel(
    'mc_fire_ladder', 'Merdivenli İtfaiye', 'Fire Ladder Truck', 'zor',
    '2 araba eklentisi üzerinde yükselen merdiven kulesi.',
    'Tall ladder tower mounted across 2 connected car bases.',
    [[0, 0, C.g], [2, 0, C.y]],
    [
      [0, 0, 0, [C.r, C.o, C.r, C.o]], [1, 0, 0, [C.r, C.o, C.r, C.o]],
      [2, 0, 0, [C.r, C.o, C.r, C.o]], [3, 0, 0, [C.r, C.o, C.r, C.o]],
      [2, 1, 0, [C.y, C.r, C.y, C.r]], [2, 2, 0, [C.r, C.y, C.r, C.y]],
    ],
    [[2, 3, 0, 'tall', C.y]]
  ),
  buildCarModel(
    'mc_car_carrier', 'Araç Taşıyıcı Tır', 'Car Carrier Truck', 'orta',
    '2 araba eklentisi üzerinde önde yüksek çekici, arkada düz taşıyıcı.',
    'Tall front tractor with long flatbed carrier across 2 car bases.',
    [[0, 0, C.y], [2, 0, C.g]],
    [
      [0, 0, 0, [C.b, C.r, C.b, C.r]], [1, 0, 0, [C.b, C.r, C.b, C.r]],
      [2, 0, 0, [C.t, C.g, C.t, C.g]], [3, 0, 0, [C.t, C.g, C.t, C.g]],
      [0, 1, 0, [C.r, C.y, C.r, C.y]], [0, 2, 0, [C.b, C.y, C.b, C.y]],
    ],
    [[0, 3, 0, 'eq', C.r]]
  ),
  buildCarModel(
    'mc_flatbed_hauler', 'Uzun Yük Tırı', 'Long Flatbed Hauler', 'kolay',
    '2 araba eklentisini uç uca bağlayıp arkaya tek sıra yük diz.',
    'Link 2 car bases and stack a long row of cargo blocks.',
    [[0, 0, C.g], [2, 0, C.y]],
    [
      [0, 0, 0, [C.o, C.y, C.o, C.y]], [1, 0, 0, [C.o, C.y, C.o, C.y]],
      [2, 0, 0, [C.g, C.b, C.g, C.b]], [3, 0, 0, [C.g, C.b, C.g, C.b]],
      [0, 1, 0, [C.o, C.r, C.o, C.r]],
    ],
    [[0, 2, 0, 'eq', C.y], [2, 1, 0, 'eq', C.b], [3, 1, 0, 'eq', C.g]]
  ),
  buildCarModel(
    'mc_logging_truck', 'Tomruk Kamyonu', 'Logging Truck', 'orta',
    '2 araba eklentisi üzerinde ön kabin ve kademeli tomruk yükü.',
    'Front cab with stepped cargo load over 2 car bases.',
    [[0, 0, C.y], [2, 0, C.g]],
    [
      [0, 0, 0, [C.r, C.o, C.r, C.o]], [1, 0, 0, [C.o, C.y, C.o, C.y]],
      [2, 0, 0, [C.o, C.y, C.o, C.y]], [3, 0, 0, [C.o, C.y, C.o, C.y]],
      [0, 1, 0, [C.r, C.y, C.r, C.y]], [1, 1, 0, [C.g, C.o, C.g, C.o]],
    ],
    [[1, 2, 0, 'eq', C.o], [3, 1, 0, 'eq', C.o]]
  ),
  buildCarModel(
    'mc_tanker_truck', 'Uzun Tanker', 'Tanker Truck', 'orta',
    '2 araba eklentisi üzerinde üç bölmeli tanker gövdesi.',
    'Three-bay tanker truck built on 2 tandem car bases.',
    [[0, 0, C.g], [2, 0, C.y]],
    [
      [0, 0, 0, [C.b, C.t, C.b, C.t]], [1, 0, 0, [C.t, C.b, C.t, C.b]],
      [2, 0, 0, [C.t, C.b, C.t, C.b]], [3, 0, 0, [C.t, C.b, C.t, C.b]],
      [1, 1, 0, [C.t, C.y, C.t, C.y]], [2, 1, 0, [C.t, C.y, C.t, C.y]], [3, 1, 0, [C.t, C.y, C.t, C.y]],
    ],
    [[0, 1, 0, 'eq', C.r]]
  ),
  buildCarModel(
    'mc_circus_wagon', 'Sirk Vagonu', 'Circus Wagon', 'orta',
    '2 araba eklentisi üzerinde renkli çadır tepeli sirk vagonu.',
    'Colorful circus wagon with tall tent roof on 2 car bases.',
    [[0, 0, C.y], [2, 0, C.g]],
    [
      [0, 0, 0, [C.r, C.y, C.r, C.y]], [1, 0, 0, [C.k, C.p, C.k, C.p]],
      [2, 0, 0, [C.k, C.p, C.k, C.p]], [3, 0, 0, [C.r, C.y, C.r, C.y]],
      [1, 1, 0, [C.r, C.y, C.r, C.y]], [2, 1, 0, [C.r, C.y, C.r, C.y]],
    ],
    [[1, 2, 0, 'tall', C.r], [2, 2, 0, 'tall', C.y]]
  ),
  buildCarModel(
    'mc_royal_carriage', 'Kraliyet Arabası', 'Royal Carriage', 'orta',
    '2 araba eklentisi üzerinde mor-altın taç çatılı araba.',
    'Purple and gold royal carriage across 2 tandem car bases.',
    [[0, 0, C.g], [2, 0, C.y]],
    [
      [0, 0, 0, [C.p, C.y, C.p, C.y]], [1, 0, 0, [C.p, C.k, C.p, C.k]],
      [2, 0, 0, [C.p, C.k, C.p, C.k]], [3, 0, 0, [C.p, C.y, C.p, C.y]],
      [1, 1, 0, [C.p, C.y, C.p, C.y]], [2, 1, 0, [C.p, C.y, C.p, C.y]],
    ],
    [[1, 2, 0, 'eq', C.y], [2, 2, 0, 'eq', C.y]]
  ),
  buildCarModel(
    'mc_mobile_library', 'Gezici Kütüphane', 'Mobile Library', 'orta',
    '2 araba eklentisi üzerinde iki katlı kitap okuma otobüsü.',
    'Double-decker mobile library built on 2 tandem car bases.',
    [[0, 0, C.y], [2, 0, C.g]],
    [
      [0, 0, 0, [C.g, C.t, C.g, C.t]], [1, 0, 0, [C.b, C.p, C.b, C.p]],
      [2, 0, 0, [C.y, C.o, C.y, C.o]], [3, 0, 0, [C.r, C.k, C.r, C.k]],
      [1, 1, 0, [C.b, C.t, C.b, C.t]], [2, 1, 0, [C.p, C.k, C.p, C.k]],
    ],
    [[1, 2, 0, 'eq', C.b], [2, 2, 0, 'eq', C.p]]
  ),
  // --- Additional 2-base side-by-side / wide vehicles (6) ---
  buildCarModel(
    'mc_monster_truck', 'Geniş Canavar Kamyon', 'Wide Monster Truck', 'orta',
    '2 araba eklentisini yan yana bağlayıp yüksek gövdeli dev kamyon kur.',
    'Place 2 car bases side by side for a wide monster truck.',
    [[0, 0, C.g], [0, 1, C.y]],
    [
      [0, 0, 0, [C.r, C.o, C.r, C.o]], [1, 0, 0, [C.r, C.o, C.r, C.o]],
      [0, 0, 1, [C.r, C.o, C.r, C.o]], [1, 0, 1, [C.r, C.o, C.r, C.o]],
      [0, 1, 0, [C.o, C.y, C.o, C.y]], [0, 1, 1, [C.o, C.y, C.o, C.y]],
    ],
    [[0, 2, 0, 'eq', C.r], [0, 2, 1, 'eq', C.r]]
  ),
  buildCarModel(
    'mc_parade_float', 'Festival Arabası', 'Parade Float', 'orta',
    '2 araba eklentisini yan yana koyarak renkli geçit platformu kur.',
    'Wide parade float built across 2 side-by-side car bases.',
    [[0, 0, C.y], [0, 1, C.g]],
    [
      [0, 0, 0, [C.k, C.p, C.k, C.p]], [1, 0, 0, [C.t, C.y, C.t, C.y]],
      [0, 0, 1, [C.p, C.k, C.p, C.k]], [1, 0, 1, [C.y, C.t, C.y, C.t]],
      [0, 1, 0, [C.y, C.k, C.y, C.k]],
    ],
    [[0, 2, 0, 'tall', C.k], [1, 1, 1, 'tall', C.t]]
  ),
  buildCarModel(
    'mc_catamaran_float', 'İkili Katamaran', 'Twin Catamaran', 'kolay',
    '2 araba eklentisini yan yana bağlayıp ortada kaptan kulesi yükselt.',
    'Twin side-by-side hulls with a central deck tower.',
    [[0, 0, C.g], [0, 1, C.y]],
    [
      [0, 0, 0, [C.b, C.t, C.b, C.t]], [1, 0, 0, [C.b, C.t, C.b, C.t]],
      [0, 0, 1, [C.b, C.t, C.b, C.t]], [1, 0, 1, [C.b, C.t, C.b, C.t]],
      [1, 1, 0, [C.y, C.o, C.y, C.o]],
    ],
    [[1, 2, 0, 'tall', C.b]]
  ),
  buildCarModel(
    'mc_double_tank', 'Geniş Zırhlı Araç', 'Wide Armored Tank', 'orta',
    '2 araba eklentisini yan yana koyup merkezde kule oluştur.',
    'Side-by-side armored hull with a raised central turret.',
    [[0, 0, C.g], [0, 1, C.y]],
    [
      [0, 0, 0, [C.g, C.t, C.g, C.t]], [1, 0, 0, [C.g, C.t, C.g, C.t]],
      [0, 0, 1, [C.g, C.t, C.g, C.t]], [1, 0, 1, [C.g, C.t, C.g, C.t]],
      [0, 1, 0, [C.t, C.b, C.t, C.b]], [1, 1, 1, [C.t, C.b, C.t, C.b]],
    ],
    [[0, 2, 0, 'eq', C.g], [1, 2, 1, 'eq', C.y]]
  ),
  buildCarModel(
    'mc_bridge_layer', 'Köprü Aracı', 'Bridge Layer Vehicle', 'orta',
    '2 araba eklentisi üzerinde kemer şeklinde üst platform.',
    'Wide bridge deck over 2 side-by-side car bases.',
    [[0, 0, C.y], [0, 1, C.g]],
    [
      [0, 0, 0, [C.o, C.y, C.o, C.y]], [1, 0, 0, [C.o, C.y, C.o, C.y]],
      [0, 0, 1, [C.o, C.y, C.o, C.y]], [1, 0, 1, [C.o, C.y, C.o, C.y]],
      [0, 1, 0, [C.b, C.t, C.b, C.t]], [1, 1, 0, [C.b, C.t, C.b, C.t]],
      [0, 1, 1, [C.b, C.t, C.b, C.t]], [1, 1, 1, [C.b, C.t, C.b, C.t]],
    ],
    []
  ),
  buildCarModel(
    'mc_twin_shuttle', 'İkiz Uzay Mekiği', 'Twin Space Shuttle', 'orta',
    '2 araba eklentisi üzerinde ikiz sivri burunlu uzay mekiği.',
    'Twin-nose space shuttle mounted on 2 side-by-side car bases.',
    [[0, 0, C.g], [0, 1, C.y]],
    [
      [0, 0, 0, [C.b, C.p, C.b, C.p]], [1, 0, 0, [C.b, C.p, C.b, C.p]],
      [0, 0, 1, [C.b, C.p, C.b, C.p]], [1, 0, 1, [C.b, C.p, C.b, C.p]],
      [1, 1, 0, [C.p, C.k, C.p, C.k]], [1, 1, 1, [C.p, C.k, C.p, C.k]],
    ],
    [[1, 2, 0, 'tall', C.r], [1, 2, 1, 'tall', C.b]]
  ),
];
