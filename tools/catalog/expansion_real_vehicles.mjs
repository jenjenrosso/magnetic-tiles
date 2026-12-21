import { X, Y, Z, sq, tri, tube, cleanSteps, H_EQ_PYR, H_TALL_PYR, C, PAL } from './geom.mjs';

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

// Magly 1x2 wheeled car base
const carBase = (x, z, color) => [
  sq([x, 0, z], X, Z, color),
  sq([x + 1, 0, z], X, Z, color),
];

// Build a recognizable real-world vehicle on 1 or 2 Magly wheeled car bases.
// Each cell is [x, y, z, col, openTop?]
function realVehicle(id, nameTr, nameEn, level, tipTr, tipEn, baseSpecs, cellSpecs, caps = []) {
  const baseTiles = baseSpecs.flatMap(([x, z, col]) => carBase(x, z, col));
  const steps = [{ tr: 'Manyetik Araba Tabanı', en: 'Magnetic Car Base', tiles: baseTiles }];

  const cellSet = new Set(cellSpecs.map(([x, y, z]) => `${x},${y},${z}`));
  const capSet = new Set(caps.map(([x, y, z]) => `${x},${y},${z}`));

  const byY = new Map();
  for (const spec of cellSpecs) {
    const y = spec[1];
    if (!byY.has(y)) byY.set(y, []);
    byY.get(y).push(spec);
  }

  const ys = [...byY.keys()].sort((a, b) => a - b);
  ys.forEach((y, si) => {
    const tiles = byY.get(y).flatMap(([x, yy, z, cols, openTop = false]) => {
      const hasAbove = cellSet.has(`${x},${yy + 1},${z}`) || capSet.has(`${x},${yy + 1},${z}`);
      return box(x, yy, z, cols, !openTop && !hasAbove, false);
    });
    steps.push({ tr: `Gövde Kat ${si + 1}`, en: `Body Level ${si + 1}`, tiles });
  });

  if (caps.length > 0) {
    const capTiles = caps.flatMap(([x, y, z, kind, col]) =>
      kind === 'tall' ? tallCap(x, y, z, col) : eqCap(x, y, z, col)
    );
    steps.push({ tr: 'Kabin & Üst Detay', en: 'Cab & Roof Detail', tiles: capTiles });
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

export const EXPANSION_REAL_VEHICLES = [
  // ================= KEPÇELER & İŞ MAKİNELERİ (6) =================
  realVehicle(
    'mc_real_excavator', 'Tekerlekli Ekskavatör (Kepçe)', 'Wheeled Excavator', 3,
    '2 araba tabanı üzerinde arka motor, yüksek kabin, yükselen kepçe kolu ve ön kazıcı kova.',
    'Rear engine, tall cab, rising boom arm, and front digging bucket on 2 car bases.',
    [[0, 0, C.y], [2, 0, C.g]],
    [
      [0, 0, 0, [C.o, C.y, C.o, C.y], true],  // front bucket trough
      [1, 0, 0, [C.y, C.o, C.y, C.o]],
      [2, 0, 0, [C.y, C.o, C.y, C.o]],
      [3, 0, 0, [C.y, C.o, C.y, C.o]],
      [2, 1, 0, [C.b, C.t, C.b, C.t]],        // glass cab
      [3, 1, 0, [C.y, C.o, C.y, C.o]],        // rear counterweight
      [1, 1, 0, [C.o, C.y, C.o, C.y]],        // boom base
      [1, 2, 0, [C.o, C.y, C.o, C.y]],        // rising boom
      [0, 2, 0, [C.o, C.r, C.o, C.r]],        // forward boom arm
    ],
    [[0, 3, 0, 'eq', C.o], [2, 2, 0, 'eq', C.y]]
  ),

  realVehicle(
    'mc_real_front_loader', 'Ön Yükleyici Kepçe', 'Front Wheel Loader', 2,
    '1 araba tabanı üzerinde önde açık yükleme kovası, arkada yüksek operatör kabini.',
    'Open front bucket scoop and raised rear operator cab on 1 car base.',
    [[0, 0, C.y]],
    [
      [0, 0, 0, [C.o, C.y, C.o, C.y], true],  // open front scoop
      [1, 0, 0, [C.y, C.o, C.y, C.o]],
      [1, 1, 0, [C.b, C.t, C.b, C.t]],        // cab
    ],
    [[1, 2, 0, 'eq', C.y]]
  ),

  realVehicle(
    'mc_real_backhoe', 'Kazıcı Yükleyici (Beko Loder)', 'Backhoe Loader', 3,
    '2 araba tabanı üzerinde ön kova, orta cam kabin ve arkada yükselen kazıcı kol.',
    'Front loader bucket, central glass cab, and rear backhoe boom across 2 car bases.',
    [[0, 0, C.y], [2, 0, C.g]],
    [
      [0, 0, 0, [C.o, C.y, C.o, C.y], true],  // front bucket
      [1, 0, 0, [C.y, C.o, C.y, C.o]],
      [2, 0, 0, [C.y, C.o, C.y, C.o]],
      [3, 0, 0, [C.o, C.y, C.o, C.y], true],  // rear trench bucket
      [1, 1, 0, [C.b, C.t, C.b, C.t]],        // cab
      [2, 1, 0, [C.y, C.o, C.y, C.o]],
      [2, 2, 0, [C.o, C.y, C.o, C.y]],        // backhoe arm
      [3, 2, 0, [C.o, C.r, C.o, C.r]],
    ],
    [[1, 2, 0, 'eq', C.y], [3, 3, 0, 'eq', C.o]]
  ),

  realVehicle(
    'mc_real_dump_truck', 'Damperli İnşaat Kamyonu', 'Construction Dump Truck', 3,
    '2 araba tabanı üzerinde önde sürücü kabini, arkada üstü açık geniş damper kasası.',
    'Front driver cab and open-top rear dump bed across 2 tandem car bases.',
    [[0, 0, C.y], [2, 0, C.g]],
    [
      [0, 0, 0, [C.r, C.o, C.r, C.o]],        // front hood
      [1, 0, 0, [C.r, C.o, C.r, C.o]],
      [2, 0, 0, [C.y, C.o, C.y, C.o]],        // chassis under bed
      [3, 0, 0, [C.y, C.o, C.y, C.o]],
      [0, 1, 0, [C.b, C.t, C.b, C.t]],        // cab windshield
      [2, 1, 0, [C.y, C.o, C.y, C.o], true],  // open dump bed
      [3, 1, 0, [C.y, C.o, C.y, C.o], true],  // open dump bed
    ],
    [[0, 2, 0, 'eq', C.r]]
  ),

  realVehicle(
    'mc_real_cement_mixer', 'Beton Mikseri Kamyonu', 'Cement Mixer Truck', 3,
    '2 araba tabanı üzerinde ön kabin ve arkada yükselen mikser tamburu.',
    'Front cab with a raised rear mixing drum and conical chute on 2 car bases.',
    [[0, 0, C.g], [2, 0, C.y]],
    [
      [0, 0, 0, [C.b, C.t, C.b, C.t]],
      [1, 0, 0, [C.y, C.o, C.y, C.o]],
      [2, 0, 0, [C.y, C.o, C.y, C.o]],
      [3, 0, 0, [C.y, C.o, C.y, C.o]],
      [0, 1, 0, [C.b, C.t, C.b, C.t]],        // cab
      [1, 1, 0, [C.o, C.r, C.o, C.r]],        // mixer drum
      [2, 1, 0, [C.o, C.r, C.o, C.r]],
      [2, 2, 0, [C.o, C.y, C.o, C.y]],
    ],
    [[0, 2, 0, 'eq', C.b], [2, 3, 0, 'eq', C.o], [3, 1, 0, 'eq', C.y]]
  ),

  realVehicle(
    'mc_real_forklift', 'Depo Forklifti', 'Warehouse Forklift', 2,
    '1 araba tabanı üzerinde önde alçak yük çatalı, arkada yüksek koruma kabini.',
    'Low front cargo platform and tall protective rear cab on 1 car base.',
    [[0, 0, C.y]],
    [
      [0, 0, 0, [C.o, C.y, C.o, C.y], true],  // low cargo fork pallet
      [1, 0, 0, [C.r, C.o, C.r, C.o]],
      [1, 1, 0, [C.b, C.t, C.b, C.t]],        // tall mast & cab
      [1, 2, 0, [C.y, C.o, C.y, C.o]],
    ],
    [[1, 3, 0, 'eq', C.r]]
  ),

  // ================= ARABALI VİNÇLER (4) =================
  realVehicle(
    'mc_real_mobile_crane', 'Arabalı Teleskopik Vinç', 'Mobile Telescopic Crane', 3,
    '2 araba tabanı üzerinde ön kabin, arka döner gövde ve öne uzanan 4 katlı vinç bomu.',
    'Front cab, rear turntable, and a 4-story overhanging crane boom on 2 car bases.',
    [[0, 0, C.y], [2, 0, C.g]],
    [
      [0, 0, 0, [C.b, C.t, C.b, C.t]],
      [1, 0, 0, [C.y, C.o, C.y, C.o]],
      [2, 0, 0, [C.y, C.o, C.y, C.o]],
      [3, 0, 0, [C.y, C.o, C.y, C.o]],
      [0, 1, 0, [C.b, C.t, C.b, C.t]],        // driver cab
      [3, 1, 0, [C.y, C.o, C.y, C.o]],        // crane tower
      [3, 2, 0, [C.y, C.o, C.y, C.o]],
      [3, 3, 0, [C.o, C.r, C.o, C.r]],
      [2, 3, 0, [C.o, C.y, C.o, C.y]],        // boom extending forward
      [1, 3, 0, [C.o, C.y, C.o, C.y]],
    ],
    [[3, 4, 0, 'eq', C.y], [1, 4, 0, 'eq', C.r]]
  ),

  realVehicle(
    'mc_real_tow_truck', 'Oto Kurtarıcı Çekici', 'Roadside Tow Truck', 3,
    '2 araba tabanı üzerinde ön çekici kabin, düz platform ve arka kurtarma vinci.',
    'Front cab, flat rescue deck, and rear tow boom on 2 car bases.',
    [[0, 0, C.g], [2, 0, C.y]],
    [
      [0, 0, 0, [C.r, C.o, C.r, C.o]],
      [1, 0, 0, [C.r, C.o, C.r, C.o]],
      [2, 0, 0, [C.y, C.o, C.y, C.o]],
      [3, 0, 0, [C.y, C.o, C.y, C.o]],
      [0, 1, 0, [C.b, C.t, C.b, C.t]],        // front cab
      [2, 1, 0, [C.r, C.y, C.r, C.y]],        // tow crane mast
      [2, 2, 0, [C.o, C.y, C.o, C.y]],
      [3, 2, 0, [C.o, C.r, C.o, C.r]],        // rear hook arm
    ],
    [[0, 2, 0, 'eq', C.y], [3, 3, 0, 'eq', C.r]]
  ),

  realVehicle(
    'mc_real_bucket_truck', 'Sepetli Bakım Vinci', 'Aerial Bucket Truck', 3,
    '2 araba tabanı üzerinde servis kamyoneti ve yüksek çalışma sepeti.',
    'Utility truck with an elevated boom and open-top work basket on 2 car bases.',
    [[0, 0, C.g], [2, 0, C.y]],
    [
      [0, 0, 0, [C.b, C.t, C.b, C.t]],
      [1, 0, 0, [C.b, C.t, C.b, C.t]],
      [2, 0, 0, [C.t, C.g, C.t, C.g]],
      [3, 0, 0, [C.t, C.g, C.t, C.g]],
      [0, 1, 0, [C.b, C.t, C.b, C.t]],        // cab
      [2, 1, 0, [C.y, C.o, C.y, C.o]],        // boom arm
      [2, 2, 0, [C.y, C.o, C.y, C.o]],
      [1, 2, 0, [C.r, C.y, C.r, C.y], true],  // open work bucket
    ],
    [[2, 3, 0, 'eq', C.y]]
  ),

  realVehicle(
    'mc_real_mini_crane', 'Mini Arabalı Vinç', 'Mini Crane Truck', 2,
    '1 araba tabanı üzerinde ön kabin ve arkadan yükselen mini vinç kolu.',
    'Compact front cab and rising rear crane jib on 1 car base.',
    [[0, 0, C.y]],
    [
      [0, 0, 0, [C.b, C.t, C.b, C.t]],
      [1, 0, 0, [C.y, C.o, C.y, C.o]],
      [1, 1, 0, [C.o, C.y, C.o, C.y]],
      [1, 2, 0, [C.o, C.y, C.o, C.y]],
      [0, 2, 0, [C.r, C.o, C.r, C.o]],
    ],
    [[1, 3, 0, 'eq', C.y]]
  ),

  // ================= TRENLER (4) =================
  realVehicle(
    'mc_real_steam_train', 'Klasik Buharlı Tren', 'Classic Steam Train', 3,
    '2 araba tabanını uç uca bağla; önde uzun bacalı buhar kazanı, arkada makinist kabini ve kömür vagonu.',
    'Tandem 2-car steam locomotive with tall smokestack, engineer cab, and open coal tender.',
    [[0, 0, C.g], [2, 0, C.y]],
    [
      [0, 0, 0, [C.r, C.b, C.r, C.b]],        // boiler front
      [1, 0, 0, [C.r, C.b, C.r, C.b]],        // boiler rear
      [2, 0, 0, [C.b, C.g, C.b, C.g]],        // cab base
      [3, 0, 0, [C.g, C.y, C.g, C.y], true],  // open coal tender
      [1, 1, 0, [C.r, C.y, C.r, C.y]],        // engineer cab
      [2, 1, 0, [C.b, C.t, C.b, C.t]],        // passenger car
    ],
    [[0, 1, 0, 'tall', C.y], [1, 2, 0, 'eq', C.r]]
  ),

  realVehicle(
    'mc_real_high_speed_train', 'Yüksek Hızlı Tren (YHT)', 'High-Speed Bullet Train', 3,
    '2 araba tabanı üzerinde uzun aerodinamik yolcu vagonları ve sivri burunlar.',
    'Sleek 2-car bullet train with continuous passenger deck and pointed ends.',
    [[0, 0, C.g], [2, 0, C.y]],
    [
      [0, 0, 0, [C.b, C.t, C.b, C.t]],
      [1, 0, 0, [C.b, C.t, C.b, C.t]],
      [2, 0, 0, [C.b, C.t, C.b, C.t]],
      [3, 0, 0, [C.b, C.t, C.b, C.t]],
      [1, 1, 0, [C.t, C.b, C.t, C.b]],        // raised passenger cabin
      [2, 1, 0, [C.t, C.b, C.t, C.b]],
    ],
    [[0, 1, 0, 'eq', C.r], [3, 1, 0, 'eq', C.r], [1, 2, 0, 'eq', C.b], [2, 2, 0, 'eq', C.b]]
  ),

  realVehicle(
    'mc_real_freight_train', 'Konteyner Yük Treni', 'Container Freight Train', 3,
    '2 araba tabanı üzerinde önde dizel lokomotif, arkada üst üste yüklü konteyner vagonu.',
    'Diesel locomotive pulling stacked colorful cargo containers on 2 car bases.',
    [[0, 0, C.y], [2, 0, C.g]],
    [
      [0, 0, 0, [C.r, C.o, C.r, C.o]],
      [1, 0, 0, [C.r, C.o, C.r, C.o]],
      [2, 0, 0, [C.b, C.t, C.b, C.t]],        // container 1
      [3, 0, 0, [C.g, C.y, C.g, C.y]],        // container 2
      [0, 1, 0, [C.r, C.y, C.r, C.y]],        // loco cab
      [2, 1, 0, [C.o, C.k, C.o, C.k]],        // upper container
      [3, 1, 0, [C.p, C.b, C.p, C.b]],        // upper container
    ],
    [[0, 2, 0, 'eq', C.y]]
  ),

  realVehicle(
    'mc_real_metro_train', 'Çift Vagonlu Metro', 'Twin-Car City Metro', 2,
    '2 araba tabanı üzerinde uzun şehir metrosu ve tavan elektrik pantografı.',
    'Long two-car city metro with roof pantograph peaks.',
    [[0, 0, C.g], [2, 0, C.y]],
    [
      [0, 0, 0, [C.t, C.b, C.t, C.b]],
      [1, 0, 0, [C.t, C.b, C.t, C.b]],
      [2, 0, 0, [C.t, C.b, C.t, C.b]],
      [3, 0, 0, [C.t, C.b, C.t, C.b]],
      [0, 1, 0, [C.b, C.t, C.b, C.t]],
      [1, 1, 0, [C.b, C.t, C.b, C.t]],
      [2, 1, 0, [C.b, C.t, C.b, C.t]],
      [3, 1, 0, [C.b, C.t, C.b, C.t]],
    ],
    [[1, 2, 0, 'eq', C.y], [2, 2, 0, 'eq', C.y]]
  ),

  // ================= OTOBÜSLER (4) =================
  realVehicle(
    'mc_real_city_bus', 'Uzun Belediye Otobüsü', 'Long City Bus', 2,
    '2 araba tabanı üzerinde tek katlı uzun şehir içi yolcu otobüsü.',
    'Long single-deck city transit bus across 2 tandem car bases.',
    [[0, 0, C.g], [2, 0, C.y]],
    [
      [0, 0, 0, [C.b, C.t, C.b, C.t]],
      [1, 0, 0, [C.b, C.t, C.b, C.t]],
      [2, 0, 0, [C.b, C.t, C.b, C.t]],
      [3, 0, 0, [C.b, C.t, C.b, C.t]],
    ],
    [[1, 1, 0, 'eq', C.y], [2, 1, 0, 'eq', C.y]]
  ),

  realVehicle(
    'mc_real_double_decker', 'Çift Katlı Londra Otobüsü', 'London Double-Decker Bus', 3,
    '2 araba tabanı üzerinde kıpkırmızı iki katlı panoramik yolcu otobüsü.',
    'Iconic bright red two-story double-decker bus over 2 tandem car bases.',
    [[0, 0, C.y], [2, 0, C.g]],
    [
      [0, 0, 0, [C.r, C.r, C.o, C.r]],
      [1, 0, 0, [C.r, C.r, C.o, C.r]],
      [2, 0, 0, [C.r, C.r, C.o, C.r]],
      [3, 0, 0, [C.r, C.r, C.o, C.r]],
      [0, 1, 0, [C.r, C.o, C.r, C.o]],
      [1, 1, 0, [C.r, C.o, C.r, C.o]],
      [2, 1, 0, [C.r, C.o, C.r, C.o]],
      [3, 1, 0, [C.r, C.o, C.r, C.o]],
    ],
    []
  ),

  realVehicle(
    'mc_real_school_bus_xl', 'Sarı Okul Otobüsü XL', 'Yellow School Bus XL', 3,
    '2 araba tabanı üzerinde ön motor kaputu ve 3 blokluk yüksek sarı yolcu kabini.',
    'Classic yellow school bus with front hood and 3-block passenger cabin.',
    [[0, 0, C.y], [2, 0, C.g]],
    [
      [0, 0, 0, [C.y, C.o, C.y, C.o]],        // front hood
      [1, 0, 0, [C.y, C.o, C.y, C.o]],
      [2, 0, 0, [C.y, C.o, C.y, C.o]],
      [3, 0, 0, [C.y, C.o, C.y, C.o]],
      [1, 1, 0, [C.y, C.b, C.y, C.b]],        // passenger cabin
      [2, 1, 0, [C.y, C.b, C.y, C.b]],
      [3, 1, 0, [C.y, C.b, C.y, C.b]],
    ],
    [[0, 1, 0, 'eq', C.o]]
  ),

  realVehicle(
    'mc_real_tour_coach', 'Şehirlerarası Tur Otobüsü', 'Intercity Tour Coach', 3,
    '2 araba tabanı üzerinde alt bagaj bölümü ve yüksek panoramik tur otobüsü.',
    'High-deck intercity tour coach with roof climate vents on 2 car bases.',
    [[0, 0, C.g], [2, 0, C.y]],
    [
      [0, 0, 0, [C.p, C.b, C.p, C.b]],
      [1, 0, 0, [C.p, C.b, C.p, C.b]],
      [2, 0, 0, [C.p, C.b, C.p, C.b]],
      [3, 0, 0, [C.p, C.b, C.p, C.b]],
      [0, 1, 0, [C.t, C.p, C.t, C.p]],
      [1, 1, 0, [C.t, C.p, C.t, C.p]],
      [2, 1, 0, [C.t, C.p, C.t, C.p]],
      [3, 1, 0, [C.t, C.p, C.t, C.p]],
    ],
    [[1, 2, 0, 'eq', C.t], [2, 2, 0, 'eq', C.p]]
  ),

  // ================= KASALI KAMYONLAR & TIRLAR (6) =================
  realVehicle(
    'mc_real_box_truck', 'Kapalı Kasalı Kargo Kamyonu', 'Enclosed Box Cargo Truck', 3,
    '2 araba tabanı üzerinde alçak ön kabin ve arkada 3 blokluk yüksek kapalı kargo kasası.',
    'Lower front cab paired with a tall 3-block enclosed cargo box on 2 car bases.',
    [[0, 0, C.g], [2, 0, C.y]],
    [
      [0, 0, 0, [C.r, C.o, C.r, C.o]],        // cab
      [1, 0, 0, [C.b, C.t, C.b, C.t]],        // box lower
      [2, 0, 0, [C.b, C.t, C.b, C.t]],
      [3, 0, 0, [C.b, C.t, C.b, C.t]],
      [1, 1, 0, [C.b, C.t, C.b, C.t]],        // box upper
      [2, 1, 0, [C.b, C.t, C.b, C.t]],
      [3, 1, 0, [C.b, C.t, C.b, C.t]],
    ],
    [[0, 1, 0, 'eq', C.r]]
  ),

  realVehicle(
    'mc_real_pickup_truck', 'Açık Kasalı Kamyonet (Pikap)', 'Open-Bed Pickup Truck', 2,
    '1 araba tabanı üzerinde önde sürücü kabini, arkada üstü açık yük kasası.',
    'Front driver cab and an open-top cargo pickup bed on 1 car base.',
    [[0, 0, C.g]],
    [
      [0, 0, 0, [C.b, C.t, C.b, C.t]],        // front cab
      [1, 0, 0, [C.g, C.y, C.g, C.y], true],  // open pickup bed
      [0, 1, 0, [C.b, C.t, C.b, C.t]],
    ],
    [[0, 2, 0, 'eq', C.b]]
  ),

  realVehicle(
    'mc_real_tanker_semi', 'Yakıt Tankeri Tırı', 'Fuel Tanker Semi-Truck', 3,
    '2 araba tabanı üzerinde önde yüksek çekici, arkada 3 bölmeli uzun tanker.',
    'Tall front tractor cab pulling a 3-bay fuel tanker across 2 car bases.',
    [[0, 0, C.y], [2, 0, C.g]],
    [
      [0, 0, 0, [C.r, C.o, C.r, C.o]],
      [1, 0, 0, [C.t, C.b, C.t, C.b]],
      [2, 0, 0, [C.t, C.b, C.t, C.b]],
      [3, 0, 0, [C.t, C.b, C.t, C.b]],
      [0, 1, 0, [C.r, C.y, C.r, C.y]],        // high tractor cab
      [1, 1, 0, [C.t, C.y, C.t, C.y]],        // tanker body
      [2, 1, 0, [C.t, C.y, C.t, C.y]],
      [3, 1, 0, [C.t, C.y, C.t, C.y]],
    ],
    [[0, 2, 0, 'eq', C.r]]
  ),

  realVehicle(
    'mc_real_fridge_truck', 'Frigorifik Kasalı Kamyon', 'Refrigerated Box Truck', 3,
    '2 araba tabanı üzerinde soğutuculu yüksek turkuaz kasa ve kırmızı çekici.',
    'Red front cab with a tall turquoise insulated cargo box and roof cooling unit.',
    [[0, 0, C.g], [2, 0, C.y]],
    [
      [0, 0, 0, [C.r, C.k, C.r, C.k]],
      [1, 0, 0, [C.t, C.b, C.t, C.b]],
      [2, 0, 0, [C.t, C.b, C.t, C.b]],
      [3, 0, 0, [C.t, C.b, C.t, C.b]],
      [0, 1, 0, [C.r, C.y, C.r, C.y]],
      [1, 1, 0, [C.t, C.g, C.t, C.g]],
      [2, 1, 0, [C.t, C.g, C.t, C.g]],
      [3, 1, 0, [C.t, C.g, C.t, C.g]],
    ],
    [[1, 2, 0, 'eq', C.b]]
  ),

  realVehicle(
    'mc_real_car_transporter', 'Çift Katlı Oto Taşıyıcı', 'Double-Deck Car Carrier', 3,
    '2 araba tabanı üzerinde ön kabin ve arkada iki katlı açık araç taşıma platformu.',
    'Front cab with an open two-level car transporter frame on 2 car bases.',
    [[0, 0, C.y], [2, 0, C.g]],
    [
      [0, 0, 0, [C.b, C.r, C.b, C.r]],
      [1, 0, 0, [C.y, C.o, C.y, C.o], true],
      [2, 0, 0, [C.y, C.o, C.y, C.o], true],
      [3, 0, 0, [C.y, C.o, C.y, C.o]],
      [0, 1, 0, [C.b, C.t, C.b, C.t]],
      [3, 1, 0, [C.o, C.y, C.o, C.y]],
      [1, 1, 0, [C.t, C.g, C.t, C.g], true],
      [2, 1, 0, [C.t, C.g, C.t, C.g], true],
    ],
    [[0, 2, 0, 'eq', C.r]]
  ),

  realVehicle(
    'mc_real_garbage_truck', 'Belediye Çöp Kamyonu', 'City Garbage Truck', 3,
    '2 araba tabanı üzerinde yeşil-turuncu kabin ve yüksek arka sıkıştırma kasası.',
    'Green-and-orange cab with a tall rear compactor body across 2 car bases.',
    [[0, 0, C.g], [2, 0, C.y]],
    [
      [0, 0, 0, [C.o, C.y, C.o, C.y]],
      [1, 0, 0, [C.g, C.t, C.g, C.t]],
      [2, 0, 0, [C.g, C.t, C.g, C.t]],
      [3, 0, 0, [C.g, C.y, C.g, C.y], true],  // rear hopper
      [0, 1, 0, [C.o, C.b, C.o, C.b]],
      [1, 1, 0, [C.g, C.t, C.g, C.t]],
      [2, 1, 0, [C.g, C.t, C.g, C.t]],
    ],
    [[0, 2, 0, 'eq', C.o], [2, 2, 0, 'eq', C.g]]
  ),
];
