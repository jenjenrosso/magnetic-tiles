import {
  X, Y, Z, add, mul, sq, tri, tube, cleanSteps,
  H_EQ_2D, H_EQ_PYR, H_TALL_PYR, C, PAL,
} from './geom.mjs';

const box = (x, y, z, cols, top = false, bottom = false) => {
  const tiles = [...tube(x, y, z, cols)];
  if (bottom) tiles.push(sq([x, y, z], X, Z, Array.isArray(cols) ? cols[0] : cols));
  if (top) tiles.push(sq([x, y + 1, z], X, Z, Array.isArray(cols) ? cols[2 % cols.length] : cols));
  return tiles;
};

const pyrCap = (x, y, z, h, type, cols) => {
  const p0 = [x, y, z];
  const p1 = [x + 1, y, z];
  const p2 = [x + 1, y, z + 1];
  const p3 = [x, y, z + 1];
  const apex = [x + 0.5, y + h, z + 0.5];
  const c = Array.isArray(cols) ? cols : [cols, cols, cols, cols];
  return [
    tri(type, p0, p1, apex, c[0]),
    tri(type, p1, p2, apex, c[1]),
    tri(type, p2, p3, apex, c[2]),
    tri(type, p3, p0, apex, c[3]),
  ];
};

const eqCap = (x, y, z, c = C.r) => pyrCap(x, y, z, H_EQ_PYR, 'eskenar', c);
const tallCap = (x, y, z, c = C.y) => pyrCap(x, y, z, H_TALL_PYR, 'uzun', c);

// Build a clean edge-connected set of 3D cube stacks on integer (x, y, z) coordinates
function cellStack(id, nameTr, nameEn, category, level, tipTr, tipEn, cells, caps = [], palette = PAL) {
  const byY = new Map();
  for (const [x, y, z] of cells) {
    if (!byY.has(y)) byY.set(y, []);
    byY.get(y).push([x, y, z]);
  }
  const steps = [];
  const ys = [...byY.keys()].sort((a, b) => a - b);
  ys.forEach((y, si) => {
    const tiles = [];
    for (const [x, yy, z] of byY.get(y)) {
      const col = palette[(Math.abs(x) + Math.abs(yy) + Math.abs(z)) % palette.length];
      const col2 = palette[(Math.abs(x) + Math.abs(yy) + Math.abs(z) + 2) % palette.length];
      tiles.push(...box(x, yy, z, [col, col2, col, col2], true, y === 0));
    }
    steps.push({ labelTr: `Kat ${si + 1}`, labelEn: `Level ${si + 1}`, tiles });
  });
  if (caps.length > 0) {
    const capTiles = caps.map(([x, y, z, kind, col]) =>
      kind === 'tall' ? tallCap(x, y, z, col) : eqCap(x, y, z, col)
    ).flat();
    steps.push({ labelTr: 'Çatı / Kule Ucu', labelEn: 'Roof / Spire', tiles: capTiles });
  }
  return { id, nameTr, nameEn, category, level, is2D: false, tipTr, tipEn, steps: cleanSteps(steps) };
}

// Build a clean 2D flat mosaic on y=0 from integer (x, z) unit squares + optional equilateral triangles on edges
function flatGrid(id, nameTr, nameEn, category, level, tipTr, tipEn, coords, palette = PAL, edgeTris = []) {
  const tiles = coords.map(([x, z], i) => sq([x, 0, z], X, Z, palette[i % palette.length]));
  const triTiles = edgeTris.map(([x, z, dir, col]) => {
    if (dir === 'n') return tri('eskenar', [x, 0, z], [x + 1, 0, z], [x + 0.5, 0, z - H_EQ_2D], col);
    if (dir === 's') return tri('eskenar', [x, 0, z + 1], [x + 1, 0, z + 1], [x + 0.5, 0, z + 1 + H_EQ_2D], col);
    if (dir === 'w') return tri('eskenar', [x, 0, z], [x, 0, z + 1], [x - H_EQ_2D, 0, z + 0.5], col);
    return tri('eskenar', [x + 1, 0, z], [x + 1, 0, z + 1], [x + 1 + H_EQ_2D, 0, z + 0.5], col);
  });
  const steps = [{ labelTr: 'Kare Taban', labelEn: 'Square Base', tiles }];
  if (triTiles.length > 0) {
    steps.push({ labelTr: 'Üçgen Detaylar', labelEn: 'Triangle Details', tiles: triTiles });
  }
  return { id, nameTr, nameEn, category, level, is2D: true, tipTr, tipEn, steps: cleanSteps(steps) };
}

// 1. Mimari (clean edge-connected buildings)
const ARCH = [
  cellStack('ec_tower_3', 'Üç Katlı İnce Kule', '3-Story Slim Tower', 'mimari', 'kolay',
    'Tabandan yukarı her katı dört kareyle kapat.', 'Close each story with four squares.',
    [[0, 0, 0], [0, 1, 0], [0, 2, 0]], [[0, 3, 0, 'tall', C.r]]),
  cellStack('ec_tower_4', 'Dört Katlı Gözcü Kulesi', '4-Story Watch Tower', 'mimari', 'orta',
    'Kule yükseldikçe kenarları sıkıca birleştir.', 'Snap edges tightly as the tower rises.',
    [[0, 0, 0], [0, 1, 0], [0, 2, 0], [0, 3, 0]], [[0, 4, 0, 'tall', C.b]]),
  cellStack('ec_tower_5', 'Beş Katlı Deniz Feneri', '5-Story Lighthouse', 'mimari', 'orta',
    'İki renk dönüşümlü dizerek fener görünümü ver.', 'Alternate two colors for a lighthouse look.',
    [[0, 0, 0], [0, 1, 0], [0, 2, 0], [0, 3, 0], [0, 4, 0]], [[0, 5, 0, 'eq', C.y]], [C.r, C.b, C.y, C.b]),
  cellStack('ec_twin_gate', 'İkiz Kuleli Kapı', 'Twin-Tower Gate', 'mimari', 'orta',
    'İki kuleyi üst katta köprüyle bağla.', 'Connect the two towers with a bridge on top.',
    [[0, 0, 0], [2, 0, 0], [0, 1, 0], [2, 1, 0], [0, 2, 0], [1, 2, 0], [2, 2, 0]],
    [[0, 3, 0, 'eq', C.r], [2, 3, 0, 'eq', C.r]]),
  cellStack('ec_l_house', 'L Planlı Ev', 'L-Shaped House', 'mimari', 'kolay',
    'Üç kareyi L şeklinde dizip çatı ekle.', 'Arrange three squares in an L and add roofs.',
    [[0, 0, 0], [1, 0, 0], [0, 0, 1]],
    [[0, 1, 0, 'eq', C.r], [1, 1, 0, 'eq', C.o], [0, 1, 1, 'eq', C.y]]),
  cellStack('ec_u_courtyard', 'Avlulu U Bina', 'U-Shaped Courtyard', 'mimari', 'orta',
    'Beş küpü U biçiminde birleştirerek iç avlu aç.', 'Join five cubes in a U to form a courtyard.',
    [[0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 0, 1], [2, 0, 1]],
    [[0, 1, 1, 'eq', C.r], [2, 1, 1, 'eq', C.r]]),
  cellStack('ec_t_villa', 'T Planlı Villa', 'T-Shaped Villa', 'mimari', 'orta',
    'Ön avluya bakan T planlı dört küpü kur.', 'Build a T-shaped layout of four cubes.',
    [[0, 0, 0], [1, 0, 0], [2, 0, 0], [1, 0, 1]],
    [[1, 1, 0, 'tall', C.p], [1, 1, 1, 'eq', C.r]]),
  cellStack('ec_duplex_2x1', 'İkili Dubleks Ev', 'Duplex House', 'mimari', 'kolay',
    'Yan yana iki oda ve üst katta tek çatı.', 'Two rooms side by side with a roof above.',
    [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0]],
    [[0, 2, 0, 'eq', C.r], [1, 2, 0, 'eq', C.o]]),
  cellStack('ec_long_hall', 'Uzun Şato Salonu', 'Long Castle Hall', 'mimari', 'orta',
    'Üç odalı uzun salonun iki ucuna kule şapkası tak.', 'Cap both ends of the three-room hall.',
    [[0, 0, 0], [1, 0, 0], [2, 0, 0]],
    [[0, 1, 0, 'tall', C.b], [1, 1, 0, 'eq', C.r], [2, 1, 0, 'tall', C.b]]),
  cellStack('ec_step_palace', 'Basamaklı Saray', 'Stepped Palace', 'mimari', 'zor',
    'Üçten bire inen basamaklı katları tam kenardan kur.', 'Stack tiers from 3 down to 1 edge-to-edge.',
    [[0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0], [1, 1, 0], [1, 2, 0]],
    [[1, 3, 0, 'tall', C.y], [2, 1, 0, 'eq', C.r]]),
  cellStack('ec_cross_chapel', 'Haç Planlı Şapel', 'Cross-Plan Chapel', 'mimari', 'zor',
    'Merkezdeki küpü dört yönden birer oda ile sar.', 'Surround the center cube with four rooms.',
    [[1, 0, 1], [0, 0, 1], [2, 0, 1], [1, 0, 0], [1, 0, 2], [1, 1, 1]],
    [[1, 2, 1, 'tall', C.p]]),
  cellStack('ec_arch_tunnel', 'Geniş Kemer Geçit', 'Wide Arch Tunnel', 'mimari', 'orta',
    'Dört sütun üzerine üst katta tek sıra köprü kur.', 'Build a top bridge over two side piers.',
    [[0, 0, 0], [3, 0, 0], [0, 1, 0], [1, 1, 0], [2, 1, 0], [3, 1, 0]],
    [[0, 2, 0, 'eq', C.g], [3, 2, 0, 'eq', C.g]]),
  cellStack('ec_corner_keep', 'Köşe Kale Burcu', 'Corner Castle Keep', 'mimari', 'orta',
    'L tabanlı kalenin köşesini iki kat yükselt.', 'Raise the corner of the L-base two levels.',
    [[0, 0, 0], [1, 0, 0], [0, 0, 1], [0, 1, 0], [0, 2, 0]],
    [[0, 3, 0, 'tall', C.r], [1, 1, 0, 'eq', C.b], [0, 1, 1, 'eq', C.b]]),
  cellStack('ec_market_stalls', 'Çift Çatılı Çarşı', 'Twin-Roof Market', 'mimari', 'kolay',
    'Yan yana iki dükkânı renkli çatılarla ayır.', 'Separate two stalls with bright roofs.',
    [[0, 0, 0], [1, 0, 0], [2, 0, 0]],
    [[0, 1, 0, 'eq', C.o], [1, 1, 0, 'eq', C.t], [2, 1, 0, 'eq', C.k]]),
  cellStack('ec_ziggurat_2', 'İki Katlı Ziggurat', 'Two-Tier Ziggurat', 'mimari', 'orta',
    'Alt sırada 2x2 blok, üstünde tek merkez kule.', '2x2 base tier topped with one central cube.',
    [[0, 0, 0], [1, 0, 0], [0, 0, 1], [1, 0, 1], [0, 1, 0]],
    [[0, 2, 0, 'tall', C.y]]),
];

// 2. Araçlar (clean edge-connected vehicles)
const VEHICLES = [
  cellStack('ec_locomotive', 'Buharlı Lokomotif', 'Steam Locomotive', 'arac', 'kolay',
    'Önde alçak kazan, arkada iki katlı makinist kabini.', 'Low boiler in front, taller cab in back.',
    [[0, 0, 0], [1, 0, 0], [2, 0, 0], [2, 1, 0]],
    [[0, 1, 0, 'eq', C.r], [2, 2, 0, 'eq', C.y]], [C.b, C.r, C.o, C.g]),
  cellStack('ec_cargo_train', 'Üç Vagonlu Tren', '3-Car Cargo Train', 'arac', 'kolay',
    'Üç vagonu yan yana tam kenardan kenara bağla.', 'Connect three cars edge-to-edge in a row.',
    [[0, 0, 0], [1, 0, 0], [2, 0, 0], [3, 0, 0], [0, 1, 0]],
    [[0, 2, 0, 'eq', C.r]], [C.b, C.g, C.y, C.o]),
  cellStack('ec_rocket_3', 'Üç Kademeli Roket', '3-Stage Rocket', 'arac', 'kolay',
    'Kule gibi yükselen roketin ucuna uzun piramit tak.', 'Top the rising rocket with a tall pyramid.',
    [[0, 0, 0], [0, 1, 0], [0, 2, 0]],
    [[0, 3, 0, 'tall', C.r]], [C.t, C.b, C.y, C.r]),
  cellStack('ec_tugboat', 'Römorkör Tekne', 'Tugboat', 'arac', 'kolay',
    'Alt gövdeye kaptan köşkü ve bacayı ekle.', 'Add a wheelhouse and funnel on top.',
    [[0, 0, 0], [1, 0, 0], [2, 0, 0], [1, 1, 0]],
    [[1, 2, 0, 'eq', C.r]], [C.b, C.t, C.y, C.o]),
  cellStack('ec_dump_truck', 'Damperli Kamyon', 'Dump Truck', 'arac', 'kolay',
    'Önde sürücü kabini, arkada geniş kasa.', 'Driver cab in front, wide bed behind.',
    [[0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0]],
    [[0, 2, 0, 'eq', C.y]], [C.y, C.o, C.b, C.g]),
  cellStack('ec_double_bus', 'Çift Katlı Otobüs', 'Double-Decker Bus', 'arac', 'orta',
    'İki katlı üç blokluk kırmızı otobüs.', 'A two-story three-block red bus.',
    [[0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0], [1, 1, 0], [2, 1, 0]],
    [], [C.r, C.r, C.o, C.r]),
  cellStack('ec_ferry_boat', 'Araç Feribotu', 'Car Ferry', 'arac', 'orta',
    'Geniş güverte ve ortada kaptan köprüsü.', 'Wide deck with a central bridge.',
    [[0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 0, 1], [1, 0, 1], [2, 0, 1], [1, 1, 0]],
    [[1, 2, 0, 'eq', C.y]], [C.b, C.t, C.b, C.t]),
  cellStack('ec_mini_sub', 'Mini Denizaltı', 'Mini Submarine', 'arac', 'kolay',
    'Yatay gövde üzerinde küçük gözetleme kulesi.', 'A small conning tower on a horizontal hull.',
    [[0, 0, 0], [1, 0, 0], [2, 0, 0], [1, 1, 0]],
    [[1, 2, 0, 'tall', C.y]], [C.t, C.b, C.g, C.y]),
];

// 3. Hayvan & Doğa (clean 2D & 3D edge-connected)
const ANIMALS = [
  flatGrid('ec_caterpillar_2d', 'Renkli Tırtıl (2D)', 'Colorful Caterpillar (2D)', 'hayvan', 'kolay',
    'Altı kareyi tek sırada kenardan birleştir.', 'Line up six squares edge-to-edge.',
    [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0]], [C.g, C.y, C.g, C.y, C.g, C.r],
    [[5, 0, 'n', C.o], [5, 0, 'e', C.k]]),
  flatGrid('ec_fish_2d', 'Küçük Balık (2D)', 'Little Fish (2D)', 'hayvan', 'kolay',
    'Gövdene üçgen kuyruk ve yüzgeç ekle.', 'Add triangle tail and fins to the body.',
    [[0, 0], [1, 0], [2, 0]], [C.b, C.t, C.y],
    [[0, 0, 'w', C.o], [1, 0, 'n', C.k], [1, 0, 's', C.k], [2, 0, 'e', C.r]]),
  flatGrid('ec_flower_2d', 'Dört Yapraklı Çiçek (2D)', 'Four-Petal Flower (2D)', 'hayvan', 'kolay',
    'Merkez karenin dört kenarına üçgen yaprak tak.', 'Attach triangle petals to all four edges.',
    [[1, 1], [1, 2], [1, 3]], [C.y, C.g, C.g],
    [[1, 1, 'n', C.k], [1, 1, 'w', C.k], [1, 1, 'e', C.k], [1, 2, 'w', C.g], [1, 2, 'e', C.g]]),
  flatGrid('ec_butterfly_2d', 'Simetrik Kelebek (2D)', 'Symmetric Butterfly (2D)', 'hayvan', 'kolay',
    'İki karelik gövdenin yanlarına üçgen kanatlar ekle.', 'Attach triangle wings beside the body.',
    [[1, 0], [1, 1], [0, 0], [2, 0], [0, 1], [2, 1]], [C.p, C.p, C.k, C.k, C.o, C.o],
    [[0, 0, 'n', C.y], [2, 0, 'n', C.y], [0, 1, 's', C.t], [2, 1, 's', C.t]]),
  flatGrid('ec_pine_tree_2d', 'Çam Ağacı (2D)', 'Pine Tree (2D)', 'hayvan', 'kolay',
    'Kare gövde üstüne yeşil üçgen dallar ekle.', 'Add green triangle branches over the trunk.',
    [[1, 0], [1, 1], [1, 2], [0, 1], [2, 1]], [C.g, C.g, C.o, C.g, C.g],
    [[1, 0, 'n', C.g], [0, 1, 'w', C.g], [2, 1, 'e', C.g]]),
  flatGrid('ec_duck_2d', 'Yüzen Ördek (2D)', 'Swimming Duck (2D)', 'hayvan', 'kolay',
    'Ördek gövdesine gaga ve kuyruk üçgenlerini tak.', 'Attach beak and tail triangles.',
    [[0, 1], [1, 1], [2, 1], [2, 0]], [C.y, C.y, C.y, C.y],
    [[3 - 1, 0, 'e', C.o], [0, 1, 'w', C.y]]),
  flatGrid('ec_turtle_2d', 'Deniz Kaplumbağası (2D)', 'Sea Turtle (2D)', 'hayvan', 'kolay',
    '2x2 kabuğun etrafına üçgen yüzgeçler ekle.', 'Add triangle flippers around the 2x2 shell.',
    [[0, 0], [1, 0], [0, 1], [1, 1]], [C.g, C.t, C.t, C.g],
    [[0, 0, 'w', C.y], [1, 0, 'e', C.y], [0, 1, 'w', C.y], [1, 1, 'e', C.y], [0, 0, 'n', C.o]]),
  flatGrid('ec_snake_2d', 'Kıvrımlı Yılan (2D)', 'Curvy Snake (2D)', 'hayvan', 'kolay',
    'Zikzak şeklinde kareleri dizip üçgen kafa ekle.', 'Zigzag squares and cap with a head triangle.',
    [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]], [C.g, C.t, C.g, C.t, C.g, C.r],
    [[3, 2, 'e', C.y]]),
  cellStack('ec_giraffe_3d', 'Küçük Zürafa', 'Mini Giraffe', 'hayvan', 'orta',
    'İki küplük uzun boyun ve küçük kafa ekle.', 'Build a two-cube neck and top head.',
    [[0, 0, 0], [1, 0, 0], [1, 1, 0], [1, 2, 0]],
    [[1, 3, 0, 'eq', C.o]], [C.y, C.o, C.y, C.o]),
  cellStack('ec_snail_3d', 'Kabuklu Salyangoz', 'Snail Shell', 'hayvan', 'kolay',
    'Düz gövdenin arkasında tek katlı kabuk.', 'A flat body with a raised shell cube.',
    [[0, 0, 0], [1, 0, 0], [2, 0, 0], [1, 1, 0]],
    [[1, 2, 0, 'eq', C.p]], [C.g, C.p, C.k, C.y]),
];

// 4. Geometri (clean 2D & 3D math shapes)
const GEOM = [
  flatGrid('ec_plus_2d', 'Artı İşareti (2D)', 'Plus Sign (2D)', 'geometri', 'kolay',
    'Merkez kareye dört yönden birer kare ekle.', 'Attach four squares around the center.',
    [[1, 1], [0, 1], [2, 1], [1, 0], [1, 2]], [C.b, C.r, C.r, C.y, C.y]),
  flatGrid('ec_star_cross_2d', 'Yıldızlı Artı (2D)', 'Star Cross (2D)', 'geometri', 'kolay',
    'Artı şeklinin dört ucunu üçgenle sivrileştir.', 'Point all four ends of the plus with triangles.',
    [[1, 1], [0, 1], [2, 1], [1, 0], [1, 2]], [C.p, C.b, C.b, C.t, C.t],
    [[0, 1, 'w', C.y], [2, 1, 'e', C.y], [1, 0, 'n', C.y], [1, 2, 's', C.y]]),
  flatGrid('ec_ring_2d', 'Kare Çerçeve (2D)', 'Square Frame (2D)', 'geometri', 'kolay',
    '3x3 alanın ortasını boş bırakarak çerçeve kur.', 'Build a 3x3 ring leaving the center empty.',
    [[0, 0], [1, 0], [2, 0], [0, 1], [2, 1], [0, 2], [1, 2], [2, 2]], PAL),
  flatGrid('ec_checker_2x3', '2x3 Izgara (2D)', '2x3 Grid (2D)', 'geometri', 'kolay',
    'İki renk dönüşümlü 2x3 dikdörtgen kur.', 'Alternate two colors in a 2x3 rectangle.',
    [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]], [C.b, C.y, C.b, C.y, C.b, C.y]),
  flatGrid('ec_stairs_2d', 'Dört Basamak (2D)', 'Four Steps (2D)', 'geometri', 'kolay',
    'Her sütunu bir kare yükselt.', 'Increase each column height by one.',
    [[0, 0], [1, 0], [1, 1], [2, 0], [2, 1], [2, 2]], [C.r, C.o, C.o, C.y, C.y, C.y]),
  cellStack('ec_stairs_3d', 'Üç Boyutlu Merdiven', '3D Staircase', 'geometri', 'orta',
    'Her basamağı bir küp yüksek kur.', 'Raise each step by one cube.',
    [[0, 0, 0], [1, 0, 0], [2, 0, 0], [1, 1, 0], [2, 1, 0], [2, 2, 0]],
    [], [C.r, C.o, C.y, C.g]),
  cellStack('ec_cube_2x2', '2x2 Küp Blok', '2x2 Cube Block', 'geometri', 'orta',
    'Dört küpü yan yana koyup üstüne dört küp daha ekle.', 'Stack four cubes over a 2x2 base.',
    [[0, 0, 0], [1, 0, 0], [0, 0, 1], [1, 0, 1], [0, 1, 0], [1, 1, 0], [0, 1, 1], [1, 1, 1]],
    [], [C.b, C.t, C.p, C.k]),
];

// 5. Oyun (clean play sets)
const PLAY = [
  cellStack('ec_throne', 'Kral Tahtı', 'Royal Throne', 'oyun', 'kolay',
    'Alt oturak ve yüksek sırtlıkla taht kur.', 'Build a seat with a tall backrest.',
    [[0, 0, 0], [0, 1, 0], [0, 2, 0], [1, 0, 0]],
    [[0, 3, 0, 'tall', C.y]], [C.p, C.r, C.y, C.p]),
  cellStack('ec_stage', 'Sahne Platformu', 'Stage Platform', 'oyun', 'kolay',
    '3x2 düz sahne ve arka köşelerde iki kule.', 'A 3x2 stage with two corner towers.',
    [[0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0], [2, 1, 0]],
    [[0, 2, 0, 'eq', C.k], [2, 2, 0, 'eq', C.k]], [C.p, C.k, C.y, C.t]),
  cellStack('ec_fort_corner', 'Oyun Kalesi', 'Play Fort', 'oyun', 'orta',
    'İki kanatlı sur ve merkez gözcü kulesi.', 'Two wall wings with a central watchtower.',
    [[0, 0, 0], [1, 0, 0], [2, 0, 0], [1, 0, 1], [1, 1, 0]],
    [[1, 2, 0, 'tall', C.r], [0, 1, 0, 'eq', C.b], [2, 1, 0, 'eq', C.b]]),
  flatGrid('ec_hopscotch_2d', 'Seksek Parkuru (2D)', 'Hopscotch (2D)', 'oyun', 'kolay',
    'Tek ve çift kareleri sırayla diz.', 'Alternate single and double squares.',
    [[1, 0], [0, 1], [2, 1], [1, 1], [1, 2], [0, 3], [1, 3], [2, 3]], PAL),
  flatGrid('ec_arrow_2d', 'Yön Oku (2D)', 'Direction Arrow (2D)', 'oyun', 'kolay',
    'Dört karelik gövdenin ucuna üçgen ok başı tak.', 'Cap the four-square shaft with a triangle tip.',
    [[0, 0], [1, 0], [2, 0], [3, 0]], [C.b, C.t, C.b, C.t],
    [[3, 0, 'e', C.r], [0, 0, 'n', C.y], [0, 0, 's', C.y]]),
];

// 6. Eğitim (clean letter/number mosaics & math grids)
const EDU = [
  flatGrid('ec_letter_L', 'L Harfi (2D)', 'Letter L (2D)', 'egitim', 'kolay',
    'Dikey dört ve yatay iki kareyle L harfi kur.', 'Form L with vertical and horizontal squares.',
    [[0, 0], [0, 1], [0, 2], [0, 3], [1, 3], [2, 3]], [C.b, C.t, C.b, C.t, C.b, C.t]),
  flatGrid('ec_letter_T', 'T Harfi (2D)', 'Letter T (2D)', 'egitim', 'kolay',
    'Üstte üç kare, ortada aşağı iki kare.', 'Three squares on top, two down the center.',
    [[0, 0], [1, 0], [2, 0], [1, 1], [1, 2], [1, 3]], [C.r, C.o, C.r, C.y, C.o, C.y]),
  flatGrid('ec_letter_H', 'H Harfi (2D)', 'Letter H (2D)', 'egitim', 'kolay',
    'İki dikey sütunu ortada tek kareyle birleştir.', 'Join two vertical bars with one middle square.',
    [[0, 0], [0, 1], [0, 2], [1, 1], [2, 0], [2, 1], [2, 2]], [C.g, C.t, C.g, C.y, C.g, C.t, C.g]),
  flatGrid('ec_letter_U', 'U Harfi (2D)', 'Letter U (2D)', 'egitim', 'kolay',
    'İki yan sütunu altta birleştir.', 'Connect two side bars at the bottom.',
    [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2], [2, 1], [2, 0]], [C.p, C.k, C.p, C.y, C.p, C.k, C.p]),
  flatGrid('ec_letter_E', 'E Harfi (2D)', 'Letter E (2D)', 'egitim', 'kolay',
    'Dikey gövdeye üç yatay kol ekle.', 'Add three horizontal bars to the spine.',
    [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [1, 0], [1, 2], [1, 4]], [C.o, C.y, C.o, C.y, C.o, C.r, C.r, C.r]),
  flatGrid('ec_letter_C', 'C Harfi (2D)', 'Letter C (2D)', 'egitim', 'kolay',
    'Sol sütunun üst ve altını sağa uzat.', 'Extend top and bottom of the left bar right.',
    [[0, 0], [0, 1], [0, 2], [1, 0], [2, 0], [1, 2], [2, 2]], [C.b, C.b, C.b, C.t, C.t, C.t, C.t]),
  flatGrid('ec_digit_1', '1 Rakamı (2D)', 'Digit 1 (2D)', 'egitim', 'kolay',
    'Dikey çizgiyle 1 rakamını oluştur.', 'Form digit 1 with a vertical column.',
    [[1, 0], [1, 1], [1, 2], [1, 3], [0, 3], [2, 3]], [C.b, C.b, C.b, C.b, C.y, C.y],
    [[1, 0, 'w', C.r]]),
  flatGrid('ec_bar_chart', 'Sütun Grafiği (2D)', 'Bar Chart (2D)', 'egitim', 'kolay',
    'Taban çizgisinde 1, 2, 3 yüksekliğinde sütunlar kur.', 'Build bars of height 1, 2, and 3 on a base.',
    [[0, 3], [1, 3], [2, 3], [3, 3], [1, 2], [2, 2], [2, 1], [3, 2], [3, 1], [3, 0]],
    [C.r, C.o, C.y, C.g, C.o, C.y, C.y, C.g, C.g, C.g]),
];

export const EXPANSION_CLEAN_MODELS = [
  ...ARCH,
  ...VEHICLES,
  ...ANIMALS,
  ...GEOM,
  ...PLAY,
  ...EDU,
];
