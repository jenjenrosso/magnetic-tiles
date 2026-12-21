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

// Helper: open-interior hollow cubes (no bottom on y=0 saves squares so grander footprints fit <=100 squares)
function mega3D(id, nameTr, nameEn, category, tipTr, tipEn, cells, caps = [], palette = PAL) {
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
      return box(x, yy, z, [c1, c2, c1, c2], true, false);
    });
    steps.push({ tr: `Kat ${si + 1}`, en: `Level ${si + 1}`, tiles });
  });
  if (caps.length > 0) {
    const capTiles = caps.flatMap(([x, y, z, kind, col]) =>
      kind === 'tall' ? tallCap(x, y, z, col) : eqCap(x, y, z, col)
    );
    steps.push({ tr: 'Kule Uçları & Çatılar', en: 'Spires & Roofs', tiles: capTiles });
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

const colStack = (x, z, h, y0 = 0) => Array.from({ length: h }, (_, i) => [x, y0 + i, z]);
const rowX = (x0, x1, y, z) => Array.from({ length: x1 - x0 + 1 }, (_, i) => [x0 + i, y, z]);
const rowZ = (x, y, z0, z1) => Array.from({ length: z1 - z0 + 1 }, (_, i) => [x, y, z0 + i]);

export const EXPANSION_HARD_3D_MODELS = [
  // ================= MIMARI (10) =================
  mega3D(
    'h3d_grand_citadel', 'Dört Burçlu Büyük Hisar', 'Four-Bastion Grand Citadel', 'mimari',
    'Önce 3x3 dış avlu duvarlarını kur, sonra dört köşeyi farklı yükseklikte burçlarla yükselt.',
    'Build the 3x3 perimeter walls first, then raise four corner bastions with spires.',
    [
      ...rowX(0, 2, 0, 0), ...rowX(0, 2, 0, 2), [0, 0, 1], [2, 0, 1],
      ...colStack(0, 0, 2, 1), ...colStack(2, 0, 2, 1), ...colStack(0, 2, 2, 1), ...colStack(2, 2, 2, 1),
      [1, 1, 0], [1, 1, 2],
    ],
    [[0, 3, 0, 'tall', C.r], [2, 3, 0, 'tall', C.b], [0, 3, 2, 'tall', C.b], [2, 3, 2, 'tall', C.r], [1, 2, 0, 'eq', C.y]],
    [C.b, C.p, C.r, C.y]
  ),

  mega3D(
    'h3d_royal_cathedral', 'Üç Kuleli Büyük Katedral', 'Grand Triple-Spire Cathedral', 'mimari',
    'Haç biçimli ana nefi kurup ortada en yüksek çan kulesini ve iki yan kuleyi yükselt.',
    'Build the cross-shaped nave, then raise the towering central bell spire and two flanking towers.',
    [
      ...rowX(0, 4, 0, 1), [2, 0, 0], [2, 0, 2],
      ...colStack(0, 1, 3, 1), ...colStack(4, 1, 3, 1), ...colStack(2, 1, 5, 1),
      [1, 1, 1], [3, 1, 1], [2, 1, 0], [2, 1, 2],
    ],
    [[0, 4, 1, 'tall', C.b], [4, 4, 1, 'tall', C.b], [2, 6, 1, 'tall', C.y], [2, 2, 0, 'eq', C.r], [2, 2, 2, 'eq', C.r]],
    [C.p, C.b, C.t, C.y]
  ),

  mega3D(
    'h3d_aqueduct', 'İki Katlı Roma Su Kemeri', 'Two-Tier Roman Aqueduct', 'mimari',
    'Dört güçlü ayak üzerine iki katlı kemer köprüsü kur; kenarları tam hizala.',
    'Span a two-tier aqueduct over four tall piers with exact edge alignment.',
    [
      [0, 0, 0], [2, 0, 0], [4, 0, 0], [6, 0, 0],
      ...rowX(0, 6, 1, 0),
      [0, 2, 0], [3, 2, 0], [6, 2, 0],
      ...rowX(0, 6, 3, 0),
    ],
    [[0, 4, 0, 'eq', C.o], [3, 4, 0, 'eq', C.y], [6, 4, 0, 'eq', C.o]],
    [C.o, C.y, C.r, C.b]
  ),

  mega3D(
    'h3d_skybridge_towers', 'İkiz Gökdelen & Hava Köprüsü', 'Twin Skyscrapers & Skybridge', 'mimari',
    'İki yüksek kuleyi hem 3. hem 5. katta çift hava köprüsüyle birbirine bağla.',
    'Link two tall skyscrapers with dual skybridges at levels 3 and 5.',
    [
      ...colStack(0, 0, 6), ...colStack(3, 0, 6),
      [1, 2, 0], [2, 2, 0],
      [1, 4, 0], [2, 4, 0],
      [0, 0, 1], [3, 0, 1],
    ],
    [[0, 6, 0, 'tall', C.t], [3, 6, 0, 'tall', C.t], [0, 1, 1, 'eq', C.b], [3, 1, 1, 'eq', C.b]],
    [C.b, C.t, C.p, C.y]
  ),

  mega3D(
    'h3d_stepped_ziggurat', 'Dört Kademeli Babil Zigguratı', 'Four-Tier Babylon Ziggurat', 'mimari',
    'Tabandan yukarı her katta bir sıra daralan basamaklı tapınak kulesi kur.',
    'Stack four narrowing tiers from a wide 4-block base to a crowned summit.',
    [
      ...rowX(0, 3, 0, 0), ...rowX(0, 3, 0, 1),
      ...rowX(0, 2, 1, 0), ...rowX(1, 2, 1, 1),
      [1, 2, 0], [2, 2, 0],
      [1, 3, 0],
    ],
    [[1, 4, 0, 'tall', C.y], [3, 1, 0, 'eq', C.o], [3, 1, 1, 'eq', C.r], [0, 2, 0, 'eq', C.o]],
    [C.y, C.o, C.r, C.p]
  ),

  mega3D(
    'h3d_grand_palace', 'Avlulu Büyük Saray', 'Grand Courtyard Palace', 'mimari',
    'U biçimli kanatları iki kat yükseltip arka merkezde taht kulesi oluştur.',
    'Raise U-shaped palace wings two levels high with a towering central throne spire.',
    [
      ...rowX(0, 4, 0, 0), [0, 0, 1], [0, 0, 2], [4, 0, 1], [4, 0, 2],
      ...rowX(0, 4, 1, 0), [0, 1, 2], [4, 1, 2],
      [2, 2, 0], [2, 3, 0],
    ],
    [[2, 4, 0, 'tall', C.y], [0, 2, 0, 'eq', C.r], [4, 2, 0, 'eq', C.r], [0, 2, 2, 'tall', C.p], [4, 2, 2, 'tall', C.p]],
    [C.p, C.k, C.y, C.b]
  ),

  mega3D(
    'h3d_suspension_bridge', 'Asma Köprü Kuleleri', 'Suspension Bridge Towers', 'mimari',
    'İki yüksek köprü kulesi arasından geçen uzun yol güvertesi ve yan rampalar.',
    'Build two tall bridge pylons connected by a long elevated deck and approach ramps.',
    [
      ...rowX(0, 6, 0, 0),
      ...colStack(1, 0, 4, 1), ...colStack(5, 0, 4, 1),
      ...rowX(1, 5, 2, 0),
    ],
    [[1, 5, 0, 'tall', C.r], [5, 5, 0, 'tall', C.r], [0, 1, 0, 'eq', C.y], [6, 1, 0, 'eq', C.y]],
    [C.r, C.o, C.b, C.y]
  ),

  mega3D(
    'h3d_pagoda_grid', 'Beş Katlı Ejderha Pagodası', '5-Tier Dragon Pagoda', 'mimari',
    'Merkez omurgayı 5 kat yükseltip her katta karşılıklı çıkma balkonlar ekle.',
    'Raise a 5-story central spine with alternating cantilevered balconies on each floor.',
    [
      ...colStack(1, 1, 5),
      [0, 0, 1], [2, 0, 1], [1, 0, 0], [1, 0, 2],
      [0, 2, 1], [2, 2, 1],
      [1, 3, 0], [1, 3, 2],
    ],
    [[1, 5, 1, 'tall', C.r], [0, 3, 1, 'eq', C.y], [2, 3, 1, 'eq', C.y], [1, 4, 0, 'eq', C.o], [1, 4, 2, 'eq', C.o]],
    [C.r, C.y, C.o, C.k]
  ),

  mega3D(
    'h3d_harbor_fortress', 'Liman Feneri & Kale', 'Harbor Lighthouse Fortress', 'mimari',
    'Geniş rıhtım kalesinin bir ucunda 6 katlı deniz feneri yükselt.',
    'Build a wide harbor fortress crowned by a 6-story lighthouse tower at one corner.',
    [
      ...rowX(0, 3, 0, 0), ...rowX(0, 2, 0, 1),
      ...rowX(0, 2, 1, 0), [0, 1, 1],
      ...colStack(3, 0, 5, 1),
    ],
    [[3, 6, 0, 'tall', C.y], [0, 2, 0, 'eq', C.b], [2, 2, 0, 'eq', C.b], [0, 2, 1, 'eq', C.t]],
    [C.b, C.t, C.r, C.y]
  ),

  mega3D(
    'h3d_spiral_monument', 'Sarmal Gözlem Kulesi', 'Spiral Observation Tower', 'mimari',
    'Her katta bir yön dönerek yükselen 3 boyutlu sarmal merdiven kulesi.',
    'Build a 3D spiraling tower that steps outward around a central core.',
    [
      ...colStack(1, 1, 5),
      [2, 0, 1], [2, 1, 1], [2, 1, 2], [1, 1, 2],
      [1, 2, 2], [0, 2, 2], [0, 2, 1],
      [0, 3, 1], [0, 3, 0], [1, 3, 0],
    ],
    [[1, 5, 1, 'tall', C.p], [2, 2, 2, 'eq', C.t], [0, 3, 2, 'eq', C.y], [0, 4, 0, 'eq', C.k]],
    [C.t, C.b, C.p, C.k]
  ),

  // ================= ARAC (6) =================
  mega3D(
    'h3d_aircraft_carrier', 'Dev Uçak Gemisi', 'Giant Aircraft Carrier', 'arac',
    'Uzun uçuş güvertesi ve yan tarafta yükselen 3 katlı radar adası kur.',
    'Construct a long double-wide flight deck with a 3-story starboard command island.',
    [
      ...rowX(0, 5, 0, 0), ...rowX(0, 5, 0, 1),
      [3, 1, 1], [4, 1, 1], [4, 2, 1], [4, 3, 1],
    ],
    [[4, 4, 1, 'tall', C.y], [0, 1, 0, 'eq', C.r], [0, 1, 1, 'eq', C.r]],
    [C.b, C.t, C.p, C.y]
  ),

  mega3D(
    'h3d_heavy_rocket', 'Üç Motorlu Dev Roket', 'Triple-Booster Heavy Rocket', 'arac',
    'Merkez 6 katlı ana roketin iki yanına 3 katlı güçlendirici roketler bağla.',
    'Flank a 6-stage central rocket with two 3-stage side boosters.',
    [
      ...colStack(1, 0, 6),
      ...colStack(0, 0, 3), ...colStack(2, 0, 3),
      [1, 0, 1], [1, 1, 1],
    ],
    [[1, 6, 0, 'tall', C.r], [0, 3, 0, 'tall', C.o], [2, 3, 0, 'tall', C.o], [1, 2, 1, 'eq', C.y]],
    [C.r, C.o, C.b, C.y]
  ),

  mega3D(
    'h3d_cruise_liner', 'Dört Katlı Yolcu Gemisi', '4-Deck Cruise Liner', 'arac',
    'Altı blokluk uzun gövde üzerinde kademeli yükselen lüks yolcu güverteleri.',
    'Stack receding passenger decks over a 6-block hull with twin funnels.',
    [
      ...rowX(0, 5, 0, 0),
      ...rowX(1, 4, 1, 0),
      ...rowX(1, 3, 2, 0),
      [2, 3, 0],
    ],
    [[2, 4, 0, 'tall', C.r], [3, 3, 0, 'eq', C.y], [0, 1, 0, 'eq', C.t], [5, 1, 0, 'eq', C.t]],
    [C.t, C.b, C.y, C.r]
  ),

  mega3D(
    'h3d_space_station', 'Modüler Uzay İstasyonu', 'Modular Space Station', 'arac',
    'Merkez modülden dört yöne uzanan laboratuvar kolları ve üst haberleşme kulesi.',
    'Extend four habitat arms from a central docking hub with a tall comms tower.',
    [
      ...colStack(2, 2, 4),
      [0, 1, 2], [1, 1, 2], [3, 1, 2], [4, 1, 2],
      [2, 1, 0], [2, 1, 1], [2, 1, 3], [2, 1, 4],
    ],
    [[2, 4, 2, 'tall', C.y], [0, 2, 2, 'eq', C.t], [4, 2, 2, 'eq', C.t], [2, 2, 0, 'eq', C.b], [2, 2, 4, 'eq', C.b]],
    [C.b, C.t, C.p, C.y]
  ),

  mega3D(
    'h3d_mega_crane_truck', 'Dev Mobil Vinç Aracı', 'Mega Mobile Crane Truck', 'arac',
    'Beş blokluk şasi üzerinde yükselen kule ve öne doğru uzanan uzun vinç bomu.',
    'Build a 5-block chassis supporting a tall rotating tower and overhanging boom.',
    [
      ...rowX(0, 4, 0, 0),
      [0, 1, 0], [3, 1, 0], [3, 2, 0], [3, 3, 0], [3, 4, 0],
      [2, 4, 0], [1, 4, 0], [0, 4, 0],
    ],
    [[3, 5, 0, 'eq', C.r], [0, 5, 0, 'eq', C.y], [0, 2, 0, 'eq', C.o]],
    [C.y, C.o, C.r, C.b]
  ),

  mega3D(
    'h3d_armored_train', 'Altı Vagonlu Zırhlı Tren', '6-Car Armored Express', 'arac',
    'Altı blok uzunluğunda çift katlı komuta lokomotifi ve kademeli vagonlar.',
    'A 6-block long express train with raised command decks and twin spires.',
    [
      ...rowX(0, 5, 0, 0),
      [0, 1, 0], [1, 1, 0], [3, 1, 0], [4, 1, 0],
      [1, 2, 0], [4, 2, 0],
    ],
    [[0, 2, 0, 'tall', C.r], [1, 3, 0, 'eq', C.y], [4, 3, 0, 'eq', C.b], [5, 1, 0, 'eq', C.g]],
    [C.b, C.g, C.r, C.y]
  ),

  // ================= HAYVAN (5) =================
  mega3D(
    'h3d_brachiosaurus', 'Dev Brontozor Dinozor', 'Giant Brontosaurus', 'hayvan',
    'Dört bacaklı geniş gövde, uzun kuyruk ve 5 kat yükselen dinozor boynu kur.',
    'Build a 4-legged body with a long tail and a towering 5-cube neck.',
    [
      [1, 0, 0], [3, 0, 0], [1, 0, 1], [3, 0, 1],
      ...rowX(0, 4, 1, 0), ...rowX(1, 3, 1, 1),
      ...colStack(4, 0, 4, 2), [5, 5, 0],
    ],
    [[5, 6, 0, 'eq', C.g], [0, 2, 0, 'eq', C.t], [2, 2, 0, 'eq', C.y]],
    [C.g, C.t, C.y, C.b]
  ),

  mega3D(
    'h3d_3d_dragon', 'Kanatlı 3D Ejderha', 'Winged 3D Dragon', 'hayvan',
    'İki yana açılan basamaklı kanatlar, sırt dikenleri ve yüksek ejderha başı.',
    'Spread stepped wings on both sides of the spine and raise a fierce dragon head.',
    [
      ...rowX(0, 4, 0, 1),
      [2, 1, 1], [2, 1, 0], [2, 1, 2], [2, 2, 0], [2, 2, 2],
      [4, 1, 1], [4, 2, 1], [4, 3, 1],
    ],
    [[4, 4, 1, 'tall', C.r], [0, 1, 1, 'tall', C.o], [2, 3, 0, 'eq', C.y], [2, 3, 2, 'eq', C.y]],
    [C.r, C.o, C.p, C.y]
  ),

  mega3D(
    'h3d_giant_elephant', 'Büyük Safari Fili', 'Giant Safari Elephant', 'hayvan',
    'Dört kalın ayak üzerinde yükselen gövde, geniş kulaklar ve kıvrık hortum.',
    'Raise a sturdy elephant body over four legs with wide ears and an arched trunk.',
    [
      [0, 0, 0], [2, 0, 0], [0, 0, 1], [2, 0, 1],
      ...rowX(0, 2, 1, 0), ...rowX(0, 2, 1, 1),
      [2, 2, 0], [2, 2, 1], [3, 2, 0], [3, 1, 0],
    ],
    [[2, 3, 0, 'eq', C.p], [2, 3, 1, 'eq', C.p], [0, 2, 0, 'eq', C.b]],
    [C.b, C.p, C.t, C.b]
  ),

  mega3D(
    'h3d_phoenix_bird', 'Anka Kuşu Heykeli', 'Phoenix Statue', 'hayvan',
    'Yükselen gövdenin iki yanında kademeli açılan ateş renkli kanatlar.',
    'Spread stepped flame-colored wings from a tall rising phoenix torso.',
    [
      ...colStack(2, 0, 4),
      [1, 1, 0], [3, 1, 0], [0, 2, 0], [1, 2, 0], [3, 2, 0], [4, 2, 0],
      [0, 3, 0], [4, 3, 0],
    ],
    [[2, 4, 0, 'tall', C.y], [0, 4, 0, 'tall', C.r], [4, 4, 0, 'tall', C.r], [1, 3, 0, 'eq', C.o], [3, 3, 0, 'eq', C.o]],
    [C.r, C.o, C.y, C.k]
  ),

  mega3D(
    'h3d_giant_tortoise', 'Kule Kabuklu Dev Kaplumbağa', 'Fortress Tortoise', 'hayvan',
    '3x3 kubbe gibi yükselen kabuk ve önde uzanan kaplumbağa başı.',
    'Build a stepped 3x3 domed shell with a protruding head and tail.',
    [
      ...rowX(0, 2, 0, 0), ...rowX(0, 2, 0, 1), ...rowX(0, 2, 0, 2), [3, 0, 1],
      [1, 1, 0], [1, 1, 1], [1, 1, 2], [0, 1, 1], [2, 1, 1],
      [1, 2, 1],
    ],
    [[1, 3, 1, 'eq', C.g], [3, 1, 1, 'eq', C.y]],
    [C.g, C.t, C.y, C.o]
  ),

  // ================= GEOMETRI (4) =================
  mega3D(
    'h3d_hollow_cube_3x3', '3x3 İçi Boş Dev Küp Çerçeve', '3x3 Hollow Cube Frame', 'geometri',
    'Sadece 12 ayrıtı kurarak içi tamamen boş 3x3x3 dev küp iskeleti oluştur.',
    'Construct only the 12 edges of a 3x3x3 hollow cube skeleton.',
    [
      // Bottom ring
      ...rowX(0, 2, 0, 0), ...rowX(0, 2, 0, 2), [0, 0, 1], [2, 0, 1],
      // 4 middle corner pillars
      [0, 1, 0], [2, 1, 0], [0, 1, 2], [2, 1, 2],
      // Top ring
      ...rowX(0, 2, 2, 0), ...rowX(0, 2, 2, 2), [0, 2, 1], [2, 2, 1],
    ],
    [],
    [C.b, C.t, C.p, C.y]
  ),

  mega3D(
    'h3d_3d_cross_tower', 'Altı Yönlü 3D Haç Anıtı', 'Six-Way 3D Cross Monument', 'geometri',
    'Merkez sütundan dört yatay eksene simetrik kollar uzatıp piramitlerle taçlandır.',
    'Extend four symmetrical arms from a tall central axis and cap every end.',
    [
      ...colStack(2, 2, 5),
      [0, 2, 2], [1, 2, 2], [3, 2, 2], [4, 2, 2],
      [2, 2, 0], [2, 2, 1], [2, 2, 3], [2, 2, 4],
    ],
    [[2, 5, 2, 'tall', C.y], [0, 3, 2, 'eq', C.r], [4, 3, 2, 'eq', C.r], [2, 3, 0, 'eq', C.b], [2, 3, 4, 'eq', C.b]],
    [C.p, C.b, C.r, C.y]
  ),

  mega3D(
    'h3d_double_stair_pyramid', 'Çift Yönlü Basamak Piramidi', 'Double-Sided Step Pyramid', 'geometri',
    'İki yönden 4 basamakla zirveye çıkan simetrik 3D merdiven piramidi.',
    'Climb 4 symmetric steps from both sides up to a central spire.',
    [
      ...rowX(0, 6, 0, 0),
      ...rowX(1, 5, 1, 0),
      ...rowX(2, 4, 2, 0),
      [3, 3, 0],
    ],
    [[3, 4, 0, 'tall', C.y], [0, 1, 0, 'eq', C.r], [6, 1, 0, 'eq', C.r]],
    [C.r, C.o, C.y, C.g]
  ),

  mega3D(
    'h3d_fractal_step', 'Kademeli 3D Küp Terası', 'Stepped 3D Cube Terrace', 'geometri',
    'Köşeden başlayarak 3x3 alanda 1-2-3-4-5 yüksekliğinde diyagonal teras kur.',
    'Build a diagonal terrace rising from height 1 to 5 across a 3x3 corner.',
    [
      [0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 0, 1], [1, 0, 1], [0, 0, 2],
      [0, 1, 0], [1, 1, 0], [0, 1, 1],
      [0, 2, 0], [1, 2, 0], [0, 2, 1],
      [0, 3, 0], [0, 4, 0],
    ],
    [[0, 5, 0, 'tall', C.p], [2, 1, 0, 'eq', C.t], [0, 1, 2, 'eq', C.t]],
    [C.b, C.t, C.g, C.y, C.p]
  ),

  // ================= OYUN (3) =================
  mega3D(
    'h3d_mega_robot', 'Dev 3D Savaşçı Robot', 'Giant 3D Mech Robot', 'oyun',
    'İki sağlam bacak, geniş göğüs, iki yana açılan kollar ve antenli robot kafası kur.',
    'Assemble sturdy twin legs, wide chest, outstretched arms, and a spired head.',
    [
      ...colStack(0, 0, 2), ...colStack(2, 0, 2),
      ...rowX(0, 2, 2, 0), ...rowX(0, 2, 3, 0),
      [-1, 3, 0], [3, 3, 0], [-1, 2, 0], [3, 2, 0],
      [1, 4, 0],
    ],
    [[1, 5, 0, 'tall', C.r], [-1, 4, 0, 'eq', C.y], [3, 4, 0, 'eq', C.y]],
    [C.b, C.r, C.y, C.t]
  ),

  mega3D(
    'h3d_grand_colosseum', 'Büyük Oyun Arenası', 'Grand Play Arena', 'oyun',
    '4x3 dikdörtgen halka şeklinde iki katlı tribün ve dört köşe bayrak kulesi.',
    'Build a 4x3 two-story stadium ring crowned with four corner flag spires.',
    [
      ...rowX(0, 3, 0, 0), ...rowX(0, 3, 0, 2), [0, 0, 1], [3, 0, 1],
      ...rowX(0, 3, 1, 0), ...rowX(0, 3, 1, 2), [0, 1, 1], [3, 1, 1],
    ],
    [[0, 2, 0, 'tall', C.r], [3, 2, 0, 'tall', C.b], [0, 2, 2, 'tall', C.b], [3, 2, 2, 'tall', C.r]],
    [C.o, C.y, C.r, C.p]
  ),

  mega3D(
    'h3d_roller_coaster', '3D Lunapark Kulesi', '3D Roller Coaster Tower', 'oyun',
    'Yüksek başlangıç kulesinden aşağı inip tekrar yükselen basamaklı eğlence parkuru.',
    'Build a dipping and rising stepped coaster track between two tall towers.',
    [
      ...colStack(0, 0, 5),
      [1, 3, 0], [2, 2, 0], [3, 1, 0], [4, 2, 0], [5, 3, 0],
      [1, 2, 0], [2, 1, 0], [3, 0, 0], [4, 1, 0], [5, 2, 0],
      [5, 0, 0], [5, 1, 0], [5, 4, 0],
    ],
    [[0, 5, 0, 'tall', C.k], [5, 5, 0, 'tall', C.t], [3, 2, 0, 'eq', C.y]],
    [C.k, C.p, C.t, C.y]
  ),

  // ================= EGITIM (2) =================
  mega3D(
    'h3d_histogram_5', 'Beş Sütunlu 3D Grafik', '5-Column 3D Histogram', 'egitim',
    '1, 2, 3, 4 ve 5 birim yüksekliğinde renkli sütunlarla 3D veri grafiği kur.',
    'Build a 5-column 3D bar chart stepping smoothly from height 1 to 5.',
    [
      [0, 0, 0],
      ...colStack(1, 0, 2),
      ...colStack(2, 0, 3),
      ...colStack(3, 0, 4),
      ...colStack(4, 0, 5),
    ],
    [[0, 1, 0, 'eq', C.r], [1, 2, 0, 'eq', C.o], [2, 3, 0, 'eq', C.y], [3, 4, 0, 'eq', C.g], [4, 5, 0, 'tall', C.b]],
    [C.r, C.o, C.y, C.g, C.b]
  ),

  mega3D(
    'h3d_dna_stairs', 'Çift Sarmallı Bilim Kulesi', 'Double-Helix Science Tower', 'egitim',
    'İki paralel sütunu her katta çapraz köprülerle bağlayarak 5 kat yükselt.',
    'Connect two parallel 5-level pillars with alternating stepped bridges.',
    [
      ...colStack(0, 0, 5), ...colStack(2, 0, 5),
      [1, 0, 0], [1, 2, 0], [1, 4, 0],
      [0, 1, 1], [2, 3, 1],
    ],
    [[0, 5, 0, 'tall', C.t], [2, 5, 0, 'tall', C.p], [1, 5, 0, 'eq', C.y]],
    [C.t, C.b, C.p, C.k]
  ),
];
