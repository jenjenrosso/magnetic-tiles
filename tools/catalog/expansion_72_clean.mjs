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

// Helper: 3D stack strictly deduplicated across shared faces so it stays well within 40 squares
function stack3D(id, nameTr, nameEn, category, level, tipTr, tipEn, cells, caps = [], palette = PAL) {
  const byY = new Map();
  for (const [x, y, z] of cells) {
    if (!byY.has(y)) byY.set(y, []);
    byY.get(y).push([x, y, z]);
  }
  const steps = [];
  const ys = [...byY.keys()].sort((a, b) => a - b);
  ys.forEach((y, si) => {
    const tiles = byY.get(y).flatMap(([x, yy, z]) => {
      const c1 = palette[(Math.abs(x) + Math.abs(yy) + Math.abs(z)) % palette.length];
      const c2 = palette[(Math.abs(x) + Math.abs(yy) + Math.abs(z) + 3) % palette.length];
      return box(x, yy, z, [c1, c2, c1, c2], true, y === 0);
    });
    steps.push({ labelTr: `Kat ${si + 1}`, labelEn: `Level ${si + 1}`, tiles });
  });
  if (caps.length > 0) {
    const capTiles = caps.flatMap(([x, y, z, kind, col]) =>
      kind === 'tall' ? tallCap(x, y, z, col) : eqCap(x, y, z, col)
    );
    steps.push({ labelTr: 'Çatı / Tepe', labelEn: 'Roof / Top', tiles: capTiles });
  }
  return { id, nameTr, nameEn, category, level, is2D: false, tipTr, tipEn, steps: cleanSteps(steps) };
}

export const EXPANSION_72_CLEAN_MODELS = [
  // --- Mimari (10) ---
  stack3D('c72_clock_tower', '72 Parça Saat Kulesi', 'Clock Tower (72pc)', 'mimari', 'orta',
    'Altı katlı kuleyi iki renkli karelerle yükseltip sivri çatı tak.', 'Stack a 6-level tower and add a tall spire.',
    [[0, 0, 0], [0, 1, 0], [0, 2, 0], [0, 3, 0], [0, 4, 0], [0, 5, 0]],
    [[0, 6, 0, 'tall', C.y]], [C.b, C.y, C.r, C.t]),
  stack3D('c72_twin_spires', 'İkiz Sivri Kuleler', 'Twin Spire Towers', 'mimari', 'orta',
    'İki kuleyi altta köprüyle bağlayıp ikisine de uzun piramit tak.', 'Link two towers at the base and top with tall spires.',
    [[0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0], [2, 1, 0], [0, 2, 0], [2, 2, 0]],
    [[0, 3, 0, 'tall', C.r], [2, 3, 0, 'tall', C.b]]),
  stack3D('c72_pyramid_gate', 'Piramitli Kale Kapısı', 'Pyramid Castle Gate', 'mimari', 'orta',
    'İki yan kule ve ortada yüksek kemerli geçit kur.', 'Two side towers framing a central arched gate.',
    [[0, 0, 0], [2, 0, 0], [0, 1, 0], [2, 1, 0], [0, 2, 0], [1, 2, 0], [2, 2, 0], [1, 3, 0]],
    [[0, 3, 0, 'eq', C.r], [2, 3, 0, 'eq', C.r], [1, 4, 0, 'tall', C.y]]),
  stack3D('c72_villa_3room', 'Üç Odalı Modern Villa', '3-Room Modern Villa', 'mimari', 'orta',
    'L tabanlı üç odayı kurup bir köşeyi iki kat yükselt.', 'Build an L-shaped 3-room villa and raise one corner.',
    [[0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 0, 1], [0, 1, 0], [1, 1, 0]],
    [[0, 2, 0, 'eq', C.o], [1, 2, 0, 'eq', C.r], [2, 1, 0, 'eq', C.y]]),
  stack3D('c72_step_tower', 'Basamaklı Kule', 'Stepped Citadel', 'mimari', 'zor',
    'Geniş tabandan yukarı daralan 3 katlı kale.', 'A 3-tier stepped citadel narrowing upward.',
    [[0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0], [1, 1, 0], [0, 2, 0], [0, 3, 0]],
    [[0, 4, 0, 'tall', C.p], [2, 1, 0, 'eq', C.t]]),
  stack3D('c72_double_arch', 'Çift Kemerli Köprü', 'Double Arch Bridge', 'mimari', 'zor',
    'Üç ayak üzerine uzun köprü güvertesi kur.', 'Span a long bridge deck over three piers.',
    [[0, 0, 0], [2, 0, 0], [4, 0, 0], [0, 1, 0], [1, 1, 0], [2, 1, 0], [3, 1, 0], [4, 1, 0]],
    [[0, 2, 0, 'eq', C.b], [2, 2, 0, 'eq', C.y], [4, 2, 0, 'eq', C.b]]),
  stack3D('c72_city_hall', 'Belediye Binası', 'Town Hall', 'mimari', 'orta',
    'Geniş ön cephe ve ortada saat kulesi.', 'Wide facade crowned with a central clock tower.',
    [[0, 0, 0], [1, 0, 0], [2, 0, 0], [1, 1, 0], [1, 2, 0], [1, 3, 0]],
    [[0, 1, 0, 'eq', C.r], [2, 1, 0, 'eq', C.r], [1, 4, 0, 'tall', C.y]]),
  stack3D('c72_watch_fort', 'Gözetleme Karakolu', 'Watch Outpost', 'mimari', 'orta',
    'Arka arkaya iki küp ve yükselen gözcü kulesi.', 'Deep two-block base with a tall watchtower.',
    [[0, 0, 0], [0, 0, 1], [1, 0, 0], [1, 0, 1], [0, 1, 0], [0, 2, 0]],
    [[0, 3, 0, 'tall', C.g], [1, 1, 1, 'eq', C.o]]),
  stack3D('c72_chalet', 'Dağ Evi Şale', 'Mountain Chalet', 'mimari', 'kolay',
    '2x2 zemin üzerine iki katlı sıcak renkli dağ evi.', 'Cozy two-story chalet on a 2x2 footprint.',
    [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 2, 0]],
    [[0, 3, 0, 'eq', C.r], [1, 2, 0, 'eq', C.o]]),
  stack3D('c72_observatory', 'Gözlemevi Kulesi', 'Observatory Tower', 'mimari', 'orta',
    'Yüksek ince kuleye iki yan balkon ekle.', 'Tall slim tower flanked by two side balconies.',
    [[1, 0, 0], [1, 1, 0], [0, 1, 0], [2, 1, 0], [1, 2, 0], [1, 3, 0]],
    [[0, 2, 0, 'eq', C.t], [2, 2, 0, 'eq', C.t], [1, 4, 0, 'eq', C.p]]),

  // --- Araç (6) ---
  stack3D('c72_freight_train', 'Dört Vagonlu Tren', '4-Car Freight Train', 'arac', 'orta',
    'Önde lokomotif, arkada üç farklı renk vagon.', 'Locomotive pulling three colorful freight cars.',
    [[0, 0, 0], [1, 0, 0], [2, 0, 0], [3, 0, 0], [4, 0, 0], [0, 1, 0]],
    [[0, 2, 0, 'tall', C.r], [4, 1, 0, 'eq', C.y]], [C.r, C.b, C.g, C.o]),
  stack3D('c72_rocket_gantry', 'Fırlatma Rampalı Roket', 'Rocket & Launch Tower', 'arac', 'zor',
    'Tabanda bağlı iki kule: biri roket, biri fırlatma kulesi.', 'Two linked towers: a rocket and launch gantry.',
    [[0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 2, 0], [0, 3, 0], [1, 1, 0], [1, 2, 0]],
    [[0, 4, 0, 'tall', C.r], [1, 3, 0, 'eq', C.y]], [C.t, C.b, C.r, C.y]),
  stack3D('c72_cargo_ship', 'Konteyner Gemisi', 'Container Ship', 'arac', 'orta',
    'Uzun gövde üzerinde kademeli konteyner yığını.', 'Long hull carrying stacked container blocks.',
    [[0, 0, 0], [1, 0, 0], [2, 0, 0], [3, 0, 0], [1, 1, 0], [2, 1, 0], [3, 1, 0], [3, 2, 0]],
    [[3, 3, 0, 'eq', C.y]], [C.b, C.t, C.o, C.r]),
  stack3D('c72_steam_roller', 'Yol Silindiri', 'Road Roller', 'arac', 'kolay',
    'Önde ağır silindir gövde, arkada yüksek kabin.', 'Heavy front roller with a raised rear cab.',
    [[0, 0, 0], [1, 0, 0], [2, 0, 0], [2, 1, 0]],
    [[0, 1, 0, 'eq', C.o], [2, 2, 0, 'eq', C.y]], [C.y, C.o, C.r, C.y]),
  stack3D('c72_harbor_crane', 'Liman Vinci', 'Harbor Crane', 'arac', 'orta',
    'Güçlü taban ve üstte yatay uzanan vinç kolu.', 'Sturdy base with an overhanging crane arm.',
    [[0, 0, 0], [0, 1, 0], [0, 2, 0], [0, 3, 0], [1, 3, 0], [2, 3, 0]],
    [[0, 4, 0, 'eq', C.y], [2, 4, 0, 'eq', C.r]], [C.y, C.o, C.b, C.y]),
  stack3D('c72_submarine_base', 'Uzun Denizaltı', 'Long Submarine', 'arac', 'orta',
    'Dört blokluk yatay gövde ve ortada periskop kulesi.', 'Four-block hull topped with a periscope tower.',
    [[0, 0, 0], [1, 0, 0], [2, 0, 0], [3, 0, 0], [1, 1, 0], [1, 2, 0]],
    [[1, 3, 0, 'tall', C.y]], [C.t, C.b, C.g, C.t]),

  // --- Hayvan (5) ---
  stack3D('c72_tall_giraffe', 'Uzun Boyunlu Zürafa', 'Tall Giraffe', 'hayvan', 'orta',
    'Dört küplük boyunla zürafa siluetini 3D oluştur.', 'Build a tall 3D giraffe with a 4-cube neck.',
    [[0, 0, 0], [1, 0, 0], [1, 1, 0], [1, 2, 0], [1, 3, 0], [1, 4, 0]],
    [[1, 5, 0, 'eq', C.o]], [C.y, C.o, C.y, C.o]),
  stack3D('c72_camel_3d', 'Çift Hörgüçlü Deve', 'Twin-Hump Camel', 'hayvan', 'orta',
    'Dört blokluk gövdeye iki ayrı hörgüç piramidi ekle.', 'Add two hump pyramids on a 4-block body.',
    [[0, 0, 0], [1, 0, 0], [2, 0, 0], [3, 0, 0], [3, 1, 0]],
    [[1, 1, 0, 'eq', C.o], [2, 1, 0, 'eq', C.y], [3, 2, 0, 'eq', C.o]], [C.y, C.o, C.y, C.r]),
  stack3D('c72_dino_3d', 'Mini Dinozor', 'Mini Dinosaur', 'hayvan', 'orta',
    'Kuyruk, gövde ve yükselen başla sevimli dinozor.', 'Build tail, body, and rising neck for a dino.',
    [[0, 0, 0], [1, 0, 0], [2, 0, 0], [2, 1, 0], [3, 1, 0], [3, 2, 0]],
    [[3, 3, 0, 'eq', C.g]], [C.g, C.t, C.y, C.g]),
  stack3D('c72_swan_3d', 'Zarif Kuğu', 'Graceful Swan', 'hayvan', 'kolay',
    'Geniş alt gövde ve kıvrık yüksek boyun.', 'Wide body supporting a tall graceful neck.',
    [[0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0], [0, 2, 0], [0, 3, 0]],
    [[0, 4, 0, 'eq', C.o]], [C.t, C.b, C.p, C.t]),
  stack3D('c72_elephant_3d', 'Yavru Fil', 'Baby Elephant', 'hayvan', 'kolay',
    'Kalın gövde ve önde alçak hortum çıkıntısı.', 'Sturdy body with a low front trunk.',
    [[0, 0, 0], [1, 0, 0], [2, 0, 0], [1, 1, 0], [2, 1, 0]],
    [[2, 2, 0, 'eq', C.p]], [C.b, C.p, C.t, C.b]),

  // --- Geometri (5) ---
  stack3D('c72_l_tower_3d', '3D L Kulesi', '3D L-Tower', 'geometri', 'kolay',
    'L tabanlı yapıyı iki kademe yükselt.', 'Raise an L-shaped base by two levels.',
    [[0, 0, 0], [1, 0, 0], [0, 0, 1], [0, 1, 0], [1, 1, 0], [0, 1, 1]],
    [[0, 2, 0, 'tall', C.b]]),
  stack3D('c72_pyramid_steps', 'Üç Basamaklı Merdiven', '3-Step Pyramid', 'geometri', 'orta',
    'Soldan sağa 1-2-3-4 yüksekliğinde merdiven.', 'Build a 1-2-3-4 staircase from left to right.',
    [[0, 0, 0], [1, 0, 0], [2, 0, 0], [1, 1, 0], [2, 1, 0], [2, 2, 0], [3, 0, 0], [3, 1, 0], [3, 2, 0], [3, 3, 0]],
    [], [C.r, C.o, C.y, C.g]),
  stack3D('c72_plus_prism', 'Artı Prizması', 'Plus Prism', 'geometri', 'orta',
    'Merkez küpü dört yönden sarıp tepeye piramit ekle.', 'Surround a center cube and cap the top.',
    [[1, 0, 1], [0, 0, 1], [2, 0, 1], [1, 0, 0], [1, 0, 2], [1, 1, 1]],
    [[1, 2, 1, 'eq', C.y]]),
  stack3D('c72_arch_frame', '3D Pencere Çerçevesi', '3D Window Frame', 'geometri', 'orta',
    'Ortası boş kare pencere çerçevesini tam kenardan kur.', 'Build a hollow vertical 3D window frame.',
    [[0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0], [2, 1, 0], [0, 2, 0], [1, 2, 0], [2, 2, 0]],
    [], [C.b, C.t, C.y, C.p]),
  stack3D('c72_double_cube', 'Çift Katlı İkiz Küp', 'Stacked Twin Cubes', 'geometri', 'kolay',
    'Yan yana iki küpün üstüne iki küp daha ekle.', 'Stack two cubes directly over a twin base.',
    [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 2, 0], [1, 2, 0]],
    [[0, 3, 0, 'eq', C.r], [1, 3, 0, 'eq', C.b]]),

  // --- Oyun (4) ---
  stack3D('c72_arena_gate', 'Oyun Arenası Kapısı', 'Arena Gate', 'oyun', 'orta',
    'İki kuleli geniş giriş kapısı kur.', 'Build a wide twin-tower arena entrance.',
    [[0, 0, 0], [3, 0, 0], [0, 1, 0], [3, 1, 0], [0, 2, 0], [1, 2, 0], [2, 2, 0], [3, 2, 0]],
    [[0, 3, 0, 'tall', C.p], [3, 3, 0, 'tall', C.k]]),
  stack3D('c72_podium_3d', 'Şampiyon Kürsüsü', 'Winners Podium', 'oyun', 'kolay',
    'Ortada en yüksek 1.lik, yanlarda 2.lik ve 3.lük basamağı.', 'Tall center 1st place flanked by 2nd and 3rd.',
    [[0, 0, 0], [1, 0, 0], [2, 0, 0], [1, 1, 0], [1, 2, 0], [0, 1, 0]],
    [[1, 3, 0, 'eq', C.y]], [C.b, C.y, C.o, C.g]),
  stack3D('c72_maze_corner', '3D Labirent Duvarı', '3D Maze Wall', 'oyun', 'orta',
    'Kıvrımlı Z şeklinde iki katlı oyun duvarı.', 'Build a zigzag Z-shaped two-level play wall.',
    [[0, 0, 0], [1, 0, 0], [1, 0, 1], [2, 0, 1], [0, 1, 0], [2, 1, 1]],
    [[0, 2, 0, 'eq', C.r], [2, 2, 1, 'eq', C.b]]),
  stack3D('c72_castle_corner', 'Köşe Şato Burcu', 'Corner Bastion', 'oyun', 'orta',
    'L şeklindeki surun iki ucuna gözetleme şapkası tak.', 'Cap both ends of the L-shaped bastion wall.',
    [[0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 0, 1], [0, 0, 2], [0, 1, 0], [0, 2, 0]],
    [[0, 3, 0, 'tall', C.r], [2, 1, 0, 'eq', C.y], [0, 1, 2, 'eq', C.b]]),

  // --- Eğitim (2) ---
  stack3D('c72_abacus_bars', '3D Sütun Grafiği', '3D Bar Chart', 'egitim', 'kolay',
    '1, 2 ve 3 küp yüksekliğinde renkli sütunlar kur.', 'Build 1, 2, and 3 cube tall color bars.',
    [[0, 0, 0], [1, 0, 0], [2, 0, 0], [1, 1, 0], [2, 1, 0], [2, 2, 0]],
    [[0, 1, 0, 'eq', C.r], [1, 2, 0, 'eq', C.y], [2, 3, 0, 'eq', C.g]], [C.r, C.y, C.g, C.b]),
  stack3D('c72_number_tower', 'Sayı Kulesi (1-2-3)', 'Number Tower (1-2-3)', 'egitim', 'kolay',
    'Tabandan yukarı her katı bir renk değiştirerek say.', 'Count upward switching color each level.',
    [[0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0], [1, 1, 0], [0, 2, 0]],
    [[0, 3, 0, 'eq', C.p]], [C.b, C.g, C.y, C.r]),
];
