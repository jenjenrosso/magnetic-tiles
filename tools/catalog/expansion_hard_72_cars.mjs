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

const carBase = (x, z, color) => [
  sq([x, 0, z], X, Z, color),
  sq([x + 1, 0, z], X, Z, color),
];

function hardCar3D(id, nameTr, nameEn, tipTr, tipEn, baseSpecs, cells, caps = [], palette = PAL) {
  const baseTiles = baseSpecs.flatMap(([x, z, col]) => carBase(x, z, col));
  const steps = [{ tr: 'Manyetik Araba Tabanı', en: 'Magnetic Car Base', tiles: baseTiles }];
  const cellSet = new Set(cells.map(([x, y, z]) => `${x},${y},${z}`));
  const capSet = new Set(caps.map(([x, y, z]) => `${x},${y},${z}`));

  const byY = new Map();
  for (const [x, y, z] of cells) {
    if (!byY.has(y)) byY.set(y, []);
    byY.get(y).push([x, y, z]);
  }
  const ys = [...byY.keys()].sort((a, b) => a - b);
  ys.forEach((y, si) => {
    const tiles = byY.get(y).flatMap(([x, yy, z]) => {
      const c1 = palette[(Math.abs(x) * 2 + Math.abs(yy) * 3 + Math.abs(z)) % palette.length];
      const c2 = palette[(Math.abs(x) + Math.abs(yy) * 2 + Math.abs(z) * 3 + 2) % palette.length];
      const hasAbove = cellSet.has(`${x},${yy + 1},${z}`) || capSet.has(`${x},${yy + 1},${z}`);
      return box(x, yy, z, [c1, c2, c1, c2], !hasAbove, false);
    });
    steps.push({ tr: `Gövde Kat ${si + 1}`, en: `Body Level ${si + 1}`, tiles });
  });

  if (caps.length > 0) {
    const capTiles = caps.flatMap(([x, y, z, kind, col]) =>
      kind === 'tall' ? tallCap(x, y, z, col) : eqCap(x, y, z, col)
    );
    steps.push({ tr: 'Üst Kule & Detaylar', en: 'Spires & Details', tiles: capTiles });
  }

  return {
    id,
    nameTr,
    nameEn,
    category: 'arac',
    level: 3,
    is2D: false,
    tipTr,
    tipEn,
    steps: cleanSteps(steps),
  };
}

function hard72_3D(id, nameTr, nameEn, category, tipTr, tipEn, cells, caps = [], palette = PAL) {
  const cellSet = new Set(cells.map(([x, y, z]) => `${x},${y},${z}`));
  const capSet = new Set(caps.map(([x, y, z]) => `${x},${y},${z}`));
  const byY = new Map();
  for (const [x, y, z] of cells) {
    if (!byY.has(y)) byY.set(y, []);
    byY.get(y).push([x, y, z]);
  }
  const steps = [];
  const ys = [...byY.keys()].sort((a, b) => a - b);
  ys.forEach((y, si) => {
    const tiles = byY.get(y).flatMap(([x, yy, z]) => {
      const c1 = palette[(Math.abs(x) * 2 + Math.abs(yy) * 3 + Math.abs(z)) % palette.length];
      const c2 = palette[(Math.abs(x) + Math.abs(yy) * 2 + Math.abs(z) * 3 + 2) % palette.length];
      const hasAbove = cellSet.has(`${x},${yy + 1},${z}`) || capSet.has(`${x},${yy + 1},${z}`);
      return box(x, yy, z, [c1, c2, c1, c2], !hasAbove, false);
    });
    steps.push({ tr: `Kat ${si + 1}`, en: `Level ${si + 1}`, tiles });
  });
  if (caps.length > 0) {
    const capTiles = caps.flatMap(([x, y, z, kind, col]) =>
      kind === 'tall' ? tallCap(x, y, z, col) : eqCap(x, y, z, col)
    );
    steps.push({ tr: 'Çatı & Kule Uçları', en: 'Roofs & Spires', tiles: capTiles });
  }
  return {
    id,
    nameTr,
    nameEn,
    category,
    level: 3,
    is2D: false,
    tipTr,
    tipEn,
    steps: cleanSteps(steps),
  };
}

const col = (x, z, h, y0 = 0) => Array.from({ length: h }, (_, i) => [x, y0 + i, z]);
const rowX = (x0, x1, y, z) => Array.from({ length: x1 - x0 + 1 }, (_, i) => [x0 + i, y, z]);

export const EXPANSION_HARD_72_CARS = [
  // ================= 25 HARD 3D MAGLY CAR MODELS (all fit 72-piece set) =================
  hardCar3D(
    'mc_hard_castle_convoy', 'Tekerlekli İkiz Kale', 'Rolling Twin Castle',
    '2 araba tabanını uç uca bağla; iki uçta 3 katlı burç ve ortada köprü kur.',
    'Link 2 car bases end-to-end with twin 3-story towers and a central bridge.',
    [[0, 0, C.g], [2, 0, C.y]],
    [...rowX(0, 3, 0, 0), [0, 1, 0], [3, 1, 0], [0, 2, 0], [1, 2, 0], [2, 2, 0], [3, 2, 0]],
    [[0, 3, 0, 'tall', C.r], [3, 3, 0, 'tall', C.b], [1, 3, 0, 'eq', C.y], [2, 3, 0, 'eq', C.y]],
    [C.p, C.b, C.r, C.y]
  ),
  hardCar3D(
    'mc_hard_rocket_crawler', 'Roket Taşıyıcı Paletli', 'NASA Rocket Crawler',
    '2 araba tabanını yan yana koyup üzerinde 4 katlı fırlatma roketi yükselt.',
    'Place 2 car bases side-by-side carrying a 4-stage launch rocket.',
    [[0, 0, C.y], [0, 1, C.g]],
    [[0, 0, 0], [1, 0, 0], [0, 0, 1], [1, 0, 1], ...col(0, 0, 4, 1), [1, 1, 1]],
    [[0, 5, 0, 'tall', C.r], [1, 2, 1, 'tall', C.y], [1, 1, 0, 'eq', C.b], [0, 1, 1, 'eq', C.t]],
    [C.b, C.t, C.r, C.y]
  ),
  hardCar3D(
    'mc_hard_crane_rig', 'Kule Vinçli Kamyon', 'Mobile Tower Crane Rig',
    '2 araba tabanı üzerinde yükselen 4 katlı vinç kulesi ve öne uzanan bom.',
    'Build a 4-level crane tower with an overhanging boom across 2 car bases.',
    [[0, 0, C.g], [2, 0, C.y]],
    [...rowX(0, 3, 0, 0), [3, 1, 0], [3, 2, 0], [3, 3, 0], [2, 3, 0], [1, 3, 0]],
    [[3, 4, 0, 'tall', C.y], [1, 4, 0, 'eq', C.r], [0, 1, 0, 'eq', C.o]],
    [C.y, C.o, C.r, C.b]
  ),
  hardCar3D(
    'mc_hard_fire_command', 'Komuta Kuleli İtfaiye', 'Fire Command Tower Truck',
    '2 araba tabanı üzerinde ön kabin, arka gözetleme kulesi ve ikiz siren çatısı.',
    'Front cab and tall rear command tower built across 2 tandem car bases.',
    [[0, 0, C.y], [2, 0, C.g]],
    [...rowX(0, 3, 0, 0), [0, 1, 0], [0, 2, 0], [2, 1, 0], [3, 1, 0], [3, 2, 0], [3, 3, 0]],
    [[0, 3, 0, 'eq', C.y], [3, 4, 0, 'tall', C.r], [2, 2, 0, 'eq', C.o]],
    [C.r, C.o, C.y, C.r]
  ),
  hardCar3D(
    'mc_hard_triple_deck_bus', 'Üç Katlı Şehir Otobüsü', 'Triple-Decker City Bus',
    '1 araba tabanı üzerinde 3 kat yükselen yüksek panoramik şehir otobüsü.',
    'A towering 3-story panoramic city bus balanced on 1 car base.',
    [[0, 0, C.g]],
    [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 2, 0], [1, 2, 0], [0, 3, 0]],
    [[0, 4, 0, 'eq', C.y], [1, 3, 0, 'tall', C.r]],
    [C.r, C.b, C.y, C.t]
  ),
  hardCar3D(
    'mc_hard_radar_truck', 'Mobil Radar Üssü', 'Mobile Radar Command',
    '2 araba tabanı üzerinde merkezde 4 katlı radar kulesi ve iki yanda kontrol odaları.',
    'Central 4-story radar mast flanked by control cabins over 2 car bases.',
    [[0, 0, C.g], [2, 0, C.y]],
    [...rowX(0, 3, 0, 0), [1, 1, 0], [2, 1, 0], [1, 2, 0], [1, 3, 0]],
    [[1, 4, 0, 'tall', C.t], [2, 2, 0, 'tall', C.b], [0, 1, 0, 'eq', C.y], [3, 1, 0, 'eq', C.y]],
    [C.b, C.t, C.g, C.y]
  ),
  hardCar3D(
    'mc_hard_pirate_wagon', 'Tekerlekli Korsan Gemisi', 'Rolling Pirate Ship',
    '2 araba tabanı üzerinde ortada yüksek direk ve iki uçta güverte kulesi.',
    'Twin deck castles and a tall central mast rolling on 2 tandem car bases.',
    [[0, 0, C.y], [2, 0, C.g]],
    [...rowX(0, 3, 0, 0), [0, 1, 0], [1, 1, 0], [1, 2, 0], [1, 3, 0], [3, 1, 0], [3, 2, 0]],
    [[1, 4, 0, 'tall', C.r], [3, 3, 0, 'eq', C.o], [0, 2, 0, 'eq', C.y]],
    [C.o, C.r, C.p, C.y]
  ),
  hardCar3D(
    'mc_hard_bridge_convoy', 'Kemerli Köprü Konvoyu', 'Arched Bridge Convoy',
    '2 araba tabanını uç uca bağlayıp ortası açık kemerli üst geçit kur.',
    'Build an open-center arched overpass spanning 2 linked car bases.',
    [[0, 0, C.g], [2, 0, C.y]],
    [...rowX(0, 3, 0, 0), [0, 1, 0], [3, 1, 0], [0, 2, 0], [1, 2, 0], [2, 2, 0], [3, 2, 0]],
    [[0, 3, 0, 'eq', C.g], [3, 3, 0, 'eq', C.g], [1, 3, 0, 'tall', C.b]],
    [C.t, C.b, C.g, C.y]
  ),
  hardCar3D(
    'mc_hard_space_rover', 'Altı Tekerlekli Uzay Gezgini', 'Heavy Mars Rover',
    '2 yan yana araba tabanı üzerinde çift laboratuvar ve yüksek haberleşme kulesi.',
    'Twin side-by-side car bases carrying labs and a tall comms spire.',
    [[0, 0, C.y], [0, 1, C.g]],
    [[0, 0, 0], [1, 0, 0], [0, 0, 1], [1, 0, 1], [0, 1, 0], [1, 1, 0], [1, 1, 1], [1, 2, 0], [1, 3, 0]],
    [[1, 4, 0, 'tall', C.p], [0, 2, 0, 'eq', C.t], [1, 2, 1, 'eq', C.y]],
    [C.p, C.b, C.t, C.y]
  ),
  hardCar3D(
    'mc_hard_stepped_train', 'Kademeli Ekspres Tren', 'Stepped Express Train',
    '2 araba tabanı üzerinde önden arkaya 1-2-3-4 basamak yükselen hızlı tren.',
    'A dramatic 1-2-3-4 stepped express train across 2 tandem car bases.',
    [[0, 0, C.g], [2, 0, C.y]],
    [[0, 0, 0], [1, 0, 0], [2, 0, 0], [3, 0, 0], [1, 1, 0], [2, 1, 0], [3, 1, 0], [2, 2, 0], [3, 2, 0], [3, 3, 0]],
    [[3, 4, 0, 'tall', C.r], [0, 1, 0, 'eq', C.y]],
    [C.r, C.o, C.y, C.b]
  ),
  hardCar3D(
    'mc_hard_lighthouse_truck', 'Gezici Deniz Feneri', 'Mobile Lighthouse Truck',
    '1 araba tabanı üzerinde 5 kat yükselen denge ustası deniz feneri aracı.',
    'A bold 5-story mobile lighthouse balanced on a single car base.',
    [[0, 0, C.y]],
    [[0, 0, 0], [1, 0, 0], ...col(0, 0, 4, 1), [1, 1, 0]],
    [[0, 5, 0, 'tall', C.r], [1, 2, 0, 'eq', C.y]],
    [C.r, C.y, C.b, C.r]
  ),
  hardCar3D(
    'mc_hard_double_tower_bus', 'İkiz Kuleli Festival Aracı', 'Twin-Tower Festival Float',
    '2 araba tabanı üzerinde iki uçta 3 katlı renkli kule ve orta sahne.',
    'Two 3-story festive towers framing a central stage across 2 car bases.',
    [[0, 0, C.g], [2, 0, C.y]],
    [...rowX(0, 3, 0, 0), [0, 1, 0], [0, 2, 0], [3, 1, 0], [3, 2, 0], [1, 1, 0], [2, 1, 0]],
    [[0, 3, 0, 'tall', C.k], [3, 3, 0, 'tall', C.p], [1, 2, 0, 'eq', C.y], [2, 2, 0, 'eq', C.t]],
    [C.k, C.p, C.t, C.y]
  ),
  hardCar3D(
    'mc_hard_mech_carrier', 'Robot Taşıyıcı Platform', 'Mech Carrier Platform',
    '2 yan yana araba tabanı üzerinde iki katlı dev taşıyıcı ve kule.',
    'Wide dual-car platform with upper deck and dual turret spires.',
    [[0, 0, C.g], [0, 1, C.y]],
    [[0, 0, 0], [1, 0, 0], [0, 0, 1], [1, 0, 1], [0, 1, 0], [0, 1, 1], [1, 1, 0], [0, 2, 0], [0, 2, 1]],
    [[0, 3, 0, 'tall', C.b], [0, 3, 1, 'tall', C.r], [1, 2, 0, 'eq', C.y]],
    [C.b, C.r, C.p, C.y]
  ),
  hardCar3D(
    'mc_hard_dragon_wagon', 'Ejderha Geçit Arabası', 'Dragon Parade Wagon',
    '2 araba tabanı üzerinde önde yüksek ejderha başı ve sırt piramitleri.',
    'Tall dragon head in front and spiked back across 2 tandem car bases.',
    [[0, 0, C.y], [2, 0, C.g]],
    [...rowX(0, 3, 0, 0), [0, 1, 0], [0, 2, 0], [0, 3, 0], [1, 1, 0], [2, 1, 0]],
    [[0, 4, 0, 'tall', C.r], [1, 2, 0, 'eq', C.o], [2, 2, 0, 'eq', C.y], [3, 1, 0, 'tall', C.r]],
    [C.r, C.o, C.y, C.g]
  ),
  hardCar3D(
    'mc_hard_safari_lodge', 'Tekerlekli Safari Evi', 'Rolling Safari Lodge',
    '2 yan yana araba tabanı üzerinde iki katlı teraslı safari evi.',
    'Two-story terraced safari lodge built on 2 side-by-side car bases.',
    [[0, 0, C.g], [0, 1, C.y]],
    [[0, 0, 0], [1, 0, 0], [0, 0, 1], [1, 0, 1], [0, 1, 0], [1, 1, 0], [0, 1, 1], [0, 2, 0]],
    [[0, 3, 0, 'tall', C.g], [1, 2, 0, 'eq', C.o], [0, 2, 1, 'eq', C.y]],
    [C.g, C.y, C.o, C.t]
  ),
  hardCar3D(
    'mc_hard_fortress_truck', 'Zırhlı Kale Kamyonu', 'Armored Fortress Truck',
    '2 araba tabanı üzerinde üç farklı yükseklikte kuleli zırhlı araç.',
    'Armored fortress truck with three staggered towers on 2 car bases.',
    [[0, 0, C.g], [2, 0, C.y]],
    [...rowX(0, 3, 0, 0), [0, 1, 0], [1, 1, 0], [2, 1, 0], [1, 2, 0], [2, 2, 0], [2, 3, 0]],
    [[2, 4, 0, 'tall', C.b], [1, 3, 0, 'eq', C.t], [0, 2, 0, 'eq', C.g], [3, 1, 0, 'eq', C.y]],
    [C.g, C.t, C.b, C.p]
  ),
  hardCar3D(
    'mc_hard_sky_tram', 'Çift Kuleli Hava Tramvayı', 'Twin-Mast Sky Tram',
    '1 araba tabanı üzerinde ikiz 3 katlı direk ve üst köprü.',
    'Twin 3-story masts linked at the top on 1 car base.',
    [[0, 0, C.g]],
    [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 2, 0], [1, 2, 0]],
    [[0, 3, 0, 'tall', C.t], [1, 3, 0, 'tall', C.b]],
    [C.t, C.b, C.y, C.p]
  ),
  hardCar3D(
    'mc_hard_coal_loco', 'Ağır Yük Lokomotifi', 'Heavy Freight Locomotive',
    '2 araba tabanı üzerinde yüksek arka kabin ve çift bacalı buhar kazanı.',
    'Tall rear cab and twin funnels on a heavy 2-base locomotive.',
    [[0, 0, C.y], [2, 0, C.g]],
    [...rowX(0, 3, 0, 0), [0, 1, 0], [2, 1, 0], [3, 1, 0], [3, 2, 0], [3, 3, 0]],
    [[0, 2, 0, 'tall', C.r], [3, 4, 0, 'eq', C.y], [2, 2, 0, 'eq', C.o]],
    [C.r, C.b, C.y, C.o]
  ),
  hardCar3D(
    'mc_hard_windmill_cart', 'Tekerlekli Yel Değirmeni', 'Rolling Windmill Cart',
    '1 araba tabanı üzerinde 4 kat yükselen sivri çatılı değirmen arabası.',
    'A tall 4-story windmill rolling on 1 green car base.',
    [[0, 0, C.g]],
    [[0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 2, 0], [0, 3, 0], [1, 2, 0]],
    [[0, 4, 0, 'tall', C.o], [1, 3, 0, 'eq', C.y], [1, 1, 0, 'eq', C.g]],
    [C.o, C.y, C.g, C.t]
  ),
  hardCar3D(
    'mc_hard_royal_float', 'Kraliyet Geçit Sarayı', 'Royal Parade Palace',
    '2 yan yana araba tabanı üzerinde merkez kule ve dört köşe taç çatısı.',
    'Central throne spire framed by corner roofs on 2 side-by-side car bases.',
    [[0, 0, C.y], [0, 1, C.g]],
    [[0, 0, 0], [1, 0, 0], [0, 0, 1], [1, 0, 1], [0, 1, 0], [1, 1, 1], [0, 2, 0], [0, 3, 0]],
    [[0, 4, 0, 'tall', C.y], [1, 2, 1, 'tall', C.p], [1, 1, 0, 'eq', C.k], [0, 1, 1, 'eq', C.k]],
    [C.p, C.k, C.y, C.b]
  ),
  hardCar3D(
    'mc_hard_mining_rig', 'Maden Sondaj Kamyonu', 'Mining Drill Rig',
    '2 araba tabanı üzerinde önde kabin, arkada 4 katlı sondaj kulesi.',
    'Front cab and 4-story drilling derrick over 2 tandem car bases.',
    [[0, 0, C.g], [2, 0, C.y]],
    [...rowX(0, 3, 0, 0), [0, 1, 0], [2, 1, 0], [2, 2, 0], [2, 3, 0], [3, 1, 0]],
    [[2, 4, 0, 'tall', C.y], [0, 2, 0, 'eq', C.o], [3, 2, 0, 'eq', C.r]],
    [C.y, C.o, C.r, C.b]
  ),
  hardCar3D(
    'mc_hard_double_arch_rig', 'İki Kemerli Gezici Köprü', 'Twin-Arch Mobile Bridge',
    '2 araba tabanı üzerinde alt geçitli yüksek kemerli mobil köprü.',
    'Elevated mobile bridge with twin support piers across 2 car bases.',
    [[0, 0, C.y], [2, 0, C.g]],
    [...rowX(0, 3, 0, 0), [0, 1, 0], [2, 1, 0], [0, 2, 0], [1, 2, 0], [2, 2, 0], [3, 2, 0]],
    [[0, 3, 0, 'eq', C.b], [2, 3, 0, 'tall', C.t], [3, 3, 0, 'eq', C.b]],
    [C.b, C.t, C.p, C.y]
  ),
  hardCar3D(
    'mc_hard_rescue_command', 'Kurtarma Helikopter Pisti', 'Mobile Helipad Truck',
    '2 yan yana araba tabanı üzerinde yüksek kontrol kulesi ve düz pist.',
    'Flat landing deck next to a 3-story control tower on 2 car bases.',
    [[0, 0, C.g], [0, 1, C.y]],
    [[0, 0, 0], [1, 0, 0], [0, 0, 1], [1, 0, 1], [0, 1, 0], [0, 2, 0], [0, 3, 0], [1, 1, 0]],
    [[0, 4, 0, 'tall', C.r], [1, 2, 0, 'eq', C.y]],
    [C.r, C.y, C.b, C.t]
  ),
  hardCar3D(
    'mc_hard_pagoda_cart', 'Tekerlekli Pagoda', 'Rolling Pagoda',
    '1 araba tabanı üzerinde kademeli yükselen 4 katlı pagoda kulesi.',
    'A 4-tier pagoda tower riding on 1 yellow car base.',
    [[0, 0, C.y]],
    [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 2, 0], [0, 3, 0]],
    [[0, 4, 0, 'tall', C.r], [1, 2, 0, 'tall', C.o]],
    [C.r, C.o, C.y, C.k]
  ),
  hardCar3D(
    'mc_hard_cargo_gantry', 'Liman Konteyner Aracı', 'Port Gantry Hauler',
    '2 araba tabanı üzerinde üst köprülü konteyner taşıyıcı vinç.',
    'Overhead gantry frame spanning 2 tandem car bases.',
    [[0, 0, C.g], [2, 0, C.y]],
    [...rowX(0, 3, 0, 0), [0, 1, 0], [3, 1, 0], [0, 2, 0], [1, 2, 0], [2, 2, 0], [3, 2, 0], [1, 3, 0]],
    [[1, 4, 0, 'tall', C.o], [0, 3, 0, 'eq', C.b], [3, 3, 0, 'eq', C.b]],
    [C.o, C.b, C.t, C.y]
  ),

  // ================= 25 HARD 3D STANDARD 72-PIECE MODELS =================
  // --- Mimari (8) ---
  hard72_3D(
    's72h_twin_gate_arch', 'Üç Katlı Zafer Takı', '3-Story Triumphal Arch', 'mimari',
    'İki yüksek sütun arasında kemerli geçit ve üst taç kulesi kur.',
    'Frame an open central arch with twin 3-story piers and a crown spire.',
    [[0, 0, 0], [2, 0, 0], [0, 1, 0], [2, 1, 0], [0, 2, 0], [1, 2, 0], [2, 2, 0], [1, 3, 0]],
    [[0, 3, 0, 'eq', C.o], [2, 3, 0, 'eq', C.o], [1, 4, 0, 'tall', C.y]],
    [C.o, C.y, C.r, C.b]
  ),
  hard72_3D(
    's72h_cathedral_mini', '72 Parça Katedral', '72pc Grand Cathedral', 'mimari',
    'Ortada 4 katlı çan kulesi ve iki yanda simetrik yan şapeller.',
    'A 4-story central bell tower flanked by symmetric side chapels.',
    [...rowX(0, 2, 0, 0), [1, 0, 1], [1, 1, 0], [1, 2, 0], [1, 3, 0], [0, 1, 0], [2, 1, 0]],
    [[1, 4, 0, 'tall', C.p], [0, 2, 0, 'eq', C.b], [2, 2, 0, 'eq', C.b], [1, 1, 1, 'eq', C.r]],
    [C.p, C.b, C.t, C.y]
  ),
  hard72_3D(
    's72h_skybridge_72', 'İkiz Kuleli Hava Köprüsü', '72pc Skybridge Towers', 'mimari',
    'İki 4 katlı kuleyi 3. katta hava köprüsüyle birleştir.',
    'Connect two 4-story towers with an elevated skybridge at level 3.',
    [...col(0, 0, 4), ...col(2, 0, 4), [1, 2, 0]],
    [[0, 4, 0, 'tall', C.t], [2, 4, 0, 'tall', C.t], [1, 3, 0, 'eq', C.y]],
    [C.b, C.t, C.p, C.y]
  ),
  hard72_3D(
    's72h_corner_citadel', 'Köşe Burçlu Hisar', 'Corner Bastion Citadel', 'mimari',
    'L biçimli sur duvarının köşesinde 4 katlı gözcü burcu yükselt.',
    'Raise a 4-story watchtower at the corner of an L-shaped fortress wall.',
    [[0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 0, 1], [0, 0, 2], [0, 1, 0], [0, 2, 0], [0, 3, 0]],
    [[0, 4, 0, 'tall', C.r], [2, 1, 0, 'eq', C.b], [0, 1, 2, 'eq', C.b]],
    [C.r, C.b, C.y, C.p]
  ),
  hard72_3D(
    's72h_spiral_tower', '72 Parça Sarmal Kule', '72pc Spiral Tower', 'mimari',
    'Merkez sütunun etrafında dönerek yükselen 4 katlı sarmal kule.',
    'Step outward around a 4-story central core in a 3D spiral.',
    [...col(1, 1, 4), [2, 0, 1], [1, 1, 2], [0, 2, 1], [1, 3, 0]],
    [[1, 4, 0, 'eq', C.k], [1, 4, 1, 'tall', C.p], [2, 1, 1, 'eq', C.t], [0, 3, 1, 'eq', C.y]],
    [C.p, C.t, C.y, C.k]
  ),
  hard72_3D(
    's72h_lighthouse_pier', 'İskeleli Deniz Feneri', 'Pier & Tall Lighthouse', 'mimari',
    'Üç blokluk iskele ucunda 5 katlı deniz feneri kulesi kur.',
    'Build a 5-story lighthouse rising from the end of a 3-block pier.',
    [...rowX(0, 2, 0, 0), ...col(2, 0, 4, 1), [0, 1, 0]],
    [[2, 5, 0, 'tall', C.r], [0, 2, 0, 'eq', C.b]],
    [C.r, C.y, C.b, C.t]
  ),
  hard72_3D(
    's72h_hanging_terrace', 'Asma Teraslı Villa', 'Cantilever Terrace Villa', 'mimari',
    'Üst katı yana doğru taşan modern asma teraslı mimari yapı.',
    'Modern cantilevered villa with an overhanging upper terrace.',
    [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [1, 2, 0], [2, 2, 0], [0, 0, 1]],
    [[1, 3, 0, 'eq', C.o], [2, 3, 0, 'eq', C.y], [0, 2, 0, 'tall', C.t]],
    [C.t, C.o, C.y, C.b]
  ),
  hard72_3D(
    's72h_pagoda_72', 'Dört Katlı Pagoda', '4-Tier Pagoda (72pc)', 'mimari',
    'Merkez kuleye karşılıklı çıkma çatılar ekleyerek pagoda silueti oluştur.',
    'Attach alternating cantilevered roofs to a 4-story pagoda spine.',
    [...col(1, 0, 4), [0, 0, 0], [2, 0, 0], [0, 2, 0], [2, 2, 0]],
    [[1, 4, 0, 'tall', C.r], [0, 3, 0, 'eq', C.y], [2, 3, 0, 'eq', C.y], [0, 1, 0, 'eq', C.o], [2, 1, 0, 'eq', C.o]],
    [C.r, C.y, C.o, C.k]
  ),

  // --- Araç (5) ---
  hard72_3D(
    's72h_triple_rocket', 'Üç Kademeli Ağır Roket', 'Triple-Core Heavy Rocket', 'arac',
    'Merkez 5 katlı ana roket ve iki yanda 2 katlı yardımcı roketler.',
    '5-story main rocket core flanked by twin 2-story side boosters.',
    [...col(1, 0, 5), [0, 0, 0], [0, 1, 0], [2, 0, 0], [2, 1, 0]],
    [[1, 5, 0, 'tall', C.r], [0, 2, 0, 'eq', C.o], [2, 2, 0, 'eq', C.o]],
    [C.r, C.o, C.b, C.y]
  ),
  hard72_3D(
    's72h_gantry_crane', 'Dev Liman Vinci', 'Tall Port Gantry Crane', 'arac',
    'Dört katlı kule ve üstten 3 blok öne uzanan vinç kolu kur.',
    '4-story tower supporting a 3-block overhanging crane arm.',
    [...col(0, 0, 4), [1, 3, 0], [2, 3, 0], [0, 0, 1], [0, 1, 1]],
    [[0, 4, 0, 'eq', C.y], [2, 4, 0, 'eq', C.r], [0, 2, 1, 'eq', C.o]],
    [C.y, C.o, C.r, C.b]
  ),
  hard72_3D(
    's72h_battleship', 'Radarlı Savaş Gemisi', 'Radar Battleship', 'arac',
    'Beş blokluk uzun gövde üzerinde kademeli yükselen köprü ve radar.',
    '5-block hull topped with a stepped bridge and tall radar spire.',
    [...rowX(0, 4, 0, 0), [1, 1, 0], [2, 1, 0], [3, 1, 0], [2, 2, 0]],
    [[2, 3, 0, 'tall', C.b], [0, 1, 0, 'eq', C.t], [4, 1, 0, 'eq', C.t]],
    [C.b, C.t, C.p, C.y]
  ),
  hard72_3D(
    's72h_space_hub', 'Yıldız Uzay Üssü', 'Star Space Hub', 'arac',
    'Merkez istasyondan dört yöne uzanan modüller ve yüksek kule.',
    'Central space hub with four radial docking arms and tall tower.',
    [...col(1, 1, 3), [0, 1, 1], [2, 1, 1], [1, 1, 0], [1, 1, 2]],
    [[1, 3, 1, 'tall', C.y], [0, 2, 1, 'eq', C.t], [2, 2, 1, 'eq', C.t], [1, 2, 0, 'eq', C.b], [1, 2, 2, 'eq', C.b]],
    [C.b, C.t, C.p, C.y]
  ),
  hard72_3D(
    's72h_double_loco', 'Çift Katlı Lokomotif', 'Double-Deck Locomotive', 'arac',
    'Dört blokluk şasi üzerinde ön baca ve iki katlı komuta kabini.',
    '4-block locomotive with tall front funnel and 2-story rear cab.',
    [...rowX(0, 3, 0, 0), [0, 1, 0], [2, 1, 0], [3, 1, 0], [3, 2, 0]],
    [[0, 2, 0, 'tall', C.r], [3, 3, 0, 'eq', C.y], [2, 2, 0, 'eq', C.o]],
    [C.r, C.b, C.y, C.g]
  ),

  // --- Hayvan (4) ---
  hard72_3D(
    's72h_long_dino', 'Uzun Boyunlu Dinozor (72)', 'Long-Neck Dino (72pc)', 'hayvan',
    'Kuyruk, gövde ve 4 kat yükselen dinozor boynunu tam kenardan kur.',
    'Build tail, sturdy body, and a 4-story neck edge-to-edge.',
    [[0, 0, 0], [1, 0, 0], [2, 0, 0], [1, 1, 0], [2, 1, 0], [2, 2, 0], [2, 3, 0], [3, 3, 0]],
    [[3, 4, 0, 'eq', C.g], [0, 1, 0, 'eq', C.t], [1, 2, 0, 'eq', C.y]],
    [C.g, C.t, C.y, C.g]
  ),
  hard72_3D(
    's72h_winged_griffin', 'Kanatlı 3D Kartal', 'Winged 3D Eagle', 'hayvan',
    'Yükselen gövdenin iki yanına basamaklı 3D kanatlar aç.',
    'Spread stepped 3D wings from both sides of a rising eagle body.',
    [[1, 0, 0], [1, 1, 0], [1, 2, 0], [0, 1, 0], [2, 1, 0], [0, 2, 0], [2, 2, 0], [1, 3, 0]],
    [[1, 4, 0, 'tall', C.y], [0, 3, 0, 'eq', C.o], [2, 3, 0, 'eq', C.o]],
    [C.o, C.y, C.r, C.b]
  ),
  hard72_3D(
    's72h_scorpion_3d', 'Kuyruklu Akrep', '3D Scorpion', 'hayvan',
    'Önde iki kıskaç, arkada yukarı kıvrılan 3 katlı akrep kuyruğu.',
    'Front pincers and a curving 3-level tail arch.',
    [[0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 0, 1], [0, 0, -1], [2, 1, 0], [2, 2, 0], [1, 2, 0]],
    [[1, 3, 0, 'tall', C.r], [0, 1, 1, 'eq', C.o], [0, 1, -1, 'eq', C.o]],
    [C.r, C.o, C.p, C.y]
  ),
  hard72_3D(
    's72h_llama_3d', '3D Dağ Laması', '3D Mountain Llama', 'hayvan',
    'Dört bacaklı köprü gövde ve 3 katlı dik boyunlu lama figürü.',
    'Arched 4-legged body with a proud 3-story llama neck.',
    [[0, 0, 0], [2, 0, 0], [0, 1, 0], [1, 1, 0], [2, 1, 0], [2, 2, 0], [2, 3, 0]],
    [[2, 4, 0, 'eq', C.k], [0, 2, 0, 'eq', C.y]],
    [C.y, C.k, C.p, C.o]
  ),

  // --- Geometri (4) ---
  hard72_3D(
    's72h_hollow_arch_cube', '3D Köprü Penceresi', '3D Bridge Window', 'geometri',
    'Ortası tamamen boş 3x3 dikey kare çerçeve ve tepe kuleleri.',
    'Hollow 3x3 vertical square frame crowned with twin spires.',
    [[0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0], [2, 1, 0], [0, 2, 0], [1, 2, 0], [2, 2, 0]],
    [[0, 3, 0, 'tall', C.b], [2, 3, 0, 'tall', C.p], [1, 3, 0, 'eq', C.y]],
    [C.b, C.t, C.p, C.y]
  ),
  hard72_3D(
    's72h_stepped_cross', '3D Basamaklı Haç', '3D Stepped Cross', 'geometri',
    'Merkez 3 katlı sütun ve dört yönde tek katlı simetrik kollar.',
    '3-story central column with four symmetrical ground arms.',
    [...col(1, 1, 3), [0, 0, 1], [2, 0, 1], [1, 0, 0], [1, 0, 2]],
    [[1, 3, 1, 'tall', C.y], [0, 1, 1, 'eq', C.r], [2, 1, 1, 'eq', C.r], [1, 1, 0, 'eq', C.b], [1, 1, 2, 'eq', C.b]],
    [C.p, C.b, C.r, C.y]
  ),
  hard72_3D(
    's72h_double_stairs', 'İki Yönlü Merdiven', 'Twin Staircase Peak', 'geometri',
    'İki taraftan 1-2-3 basamak çıkarak ortada birleşen simetrik piramit.',
    'Climb 1-2-3 steps from both sides to a central spire.',
    [...rowX(0, 4, 0, 0), [1, 1, 0], [2, 1, 0], [3, 1, 0], [2, 2, 0]],
    [[2, 3, 0, 'tall', C.y], [0, 1, 0, 'eq', C.r], [4, 1, 0, 'eq', C.r]],
    [C.r, C.o, C.y, C.g]
  ),
  hard72_3D(
    's72h_z_sculpture', '3D Zikzak Heykel', '3D Zigzag Sculpture', 'geometri',
    'Üç eksende kıvrılarak yükselen modern 3 boyutlu küp heykeli.',
    'A modern 3D cube sculpture stepping across all three axes.',
    [[0, 0, 0], [1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 2, 1], [2, 2, 1], [2, 3, 1]],
    [[2, 4, 1, 'tall', C.t], [0, 1, 0, 'eq', C.k]],
    [C.t, C.p, C.k, C.y]
  ),

  // --- Oyun & Eğitim (4) ---
  hard72_3D(
    's72h_battle_mech', '72 Parça Savaşçı Robot', '72pc Battle Mech', 'oyun',
    'İki bacak, gövde, iki kol ve sivri antenli 3D robot kur.',
    'Assemble twin legs, chest, side arms, and a spired robot head.',
    [[0, 0, 0], [2, 0, 0], [0, 1, 0], [1, 1, 0], [2, 1, 0], [0, 2, 0], [1, 2, 0], [2, 2, 0], [1, 3, 0]],
    [[1, 4, 0, 'tall', C.r], [0, 3, 0, 'eq', C.y], [2, 3, 0, 'eq', C.y]],
    [C.b, C.r, C.y, C.t]
  ),
  hard72_3D(
    's72h_coaster_arch', 'Mini Lunapark Parkuru', 'Mini Coaster Arch', 'oyun',
    'İki uçta yüksek kule ve ortada alçalan-yükselen eğlence yolu.',
    'Two tall towers linked by a dipping stepped coaster track.',
    [...col(0, 0, 3), [1, 1, 0], [2, 0, 0], [2, 1, 0], [3, 1, 0], ...col(4, 0, 3)],
    [[0, 3, 0, 'tall', C.k], [4, 3, 0, 'tall', C.t], [2, 2, 0, 'eq', C.y]],
    [C.k, C.p, C.t, C.y]
  ),
  hard72_3D(
    's72h_math_stairs_4', '1-2-3-4 Matematik Merdiveni', '1-2-3-4 Math Stairs', 'egitim',
    '1, 2, 3 ve 4 küplük dört sütunla 3 boyutlu sayı merdiveni kur.',
    'Build four columns of height 1, 2, 3, and 4 to visualize counting.',
    [[0, 0, 0], ...col(1, 0, 2), ...col(2, 0, 3), ...col(3, 0, 4)],
    [[0, 1, 0, 'eq', C.r], [1, 2, 0, 'eq', C.o], [2, 3, 0, 'eq', C.y], [3, 4, 0, 'tall', C.g]],
    [C.r, C.o, C.y, C.g]
  ),
  hard72_3D(
    's72h_double_helix', '3D Bilim Köprüsü', '3D Science Bridge', 'egitim',
    'İki paralel 4 katlı sütunu 2. ve 4. katta köprülerle birleştir.',
    'Link two 4-story pillars with twin cross-bridges at levels 2 and 4.',
    [...col(0, 0, 4), ...col(2, 0, 4), [1, 1, 0], [1, 3, 0]],
    [[0, 4, 0, 'tall', C.t], [2, 4, 0, 'tall', C.p], [1, 4, 0, 'eq', C.y]],
    [C.t, C.b, C.p, C.y]
  ),
];
