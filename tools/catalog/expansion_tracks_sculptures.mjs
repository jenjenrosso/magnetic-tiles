import {
  X, Y, Z, add, sub, mul, sq, tri, tube, cleanSteps,
  H_EQ_2D, H_EQ_PYR, H_TALL_2D, H_TALL_PYR, C, PAL,
} from './geom.mjs';

const box = (x, y, z, cols, top = true, bottom = false) => {
  const tiles = [...tube(x, y, z, cols)];
  if (bottom) tiles.push(sq([x, y, z], X, Z, Array.isArray(cols) ? cols[0] : cols));
  if (top) tiles.push(sq([x, y + 1, z], X, Z, Array.isArray(cols) ? cols[2 % cols.length] : cols));
  return tiles;
};

const pyrCapY = (x, y, z, h, type, col) => {
  const p0 = [x, y, z], p1 = [x + 1, y, z], p2 = [x + 1, y, z + 1], p3 = [x, y, z + 1];
  const apex = [x + 0.5, y + h, z + 0.5];
  return [
    tri(type, p0, p1, apex, col),
    tri(type, p1, p2, apex, col),
    tri(type, p2, p3, apex, col),
    tri(type, p3, p0, apex, col),
  ];
};

const coneX = (x, y, z, dirX, h, type, col) => {
  const p0 = [x, y, z], p1 = [x, y + 1, z], p2 = [x, y + 1, z + 1], p3 = [x, y, z + 1];
  const apex = [x + dirX * h, y + 0.5, z + 0.5];
  return [
    tri(type, p0, p1, apex, col),
    tri(type, p1, p2, apex, col),
    tri(type, p2, p3, apex, col),
    tri(type, p3, p0, apex, col),
  ];
};

const orientedCube = (o, u, v, w, cols, openU0 = false, openU1 = false) => {
  const c = Array.isArray(cols) ? cols : [cols, cols, cols, cols];
  const tiles = [
    sq(o, u, v, c[0]),
    sq(add(o, w), u, v, c[1]),
    sq(o, u, w, c[2 % c.length]),
    sq(add(o, v), u, w, c[3 % c.length]),
  ];
  if (!openU0) tiles.push(sq(o, v, w, c[0]));
  if (!openU1) tiles.push(sq(add(o, u), v, w, c[1]));
  return tiles;
};

const orientedCone = (o, v, w, dir, h, type, col) => {
  const p0 = o, p1 = add(o, v), p2 = add(add(o, v), w), p3 = add(o, w);
  const center = add(add(o, mul(v, 0.5)), mul(w, 0.5));
  const apex = add(center, mul(dir, h));
  return [
    tri(type, p0, p1, apex, col),
    tri(type, p1, p2, apex, col),
    tri(type, p2, p3, apex, col),
    tri(type, p3, p0, apex, col),
  ];
};

// Exact equilateral-prism 60° ascending ramp along +X:
// Base on y=y0 from x0 to x0+1, z in [z0, z0+1].
// Ramp surface rises from (x0, y0) up to (x0+0.5, y0+H_EQ_2D).
function rampUpX(x0, y0, z0, deckCol, sideCol) {
  const a = [x0, y0, z0];
  const b = [x0 + 1, y0, z0];
  const top = [x0 + 0.5, y0 + H_EQ_2D, z0];
  return [
    tri('eskenar', a, b, top, sideCol),
    tri('eskenar', add(a, Z), add(b, Z), add(top, Z), sideCol),
    sq(a, sub(top, a), Z, deckCol),          // sloped ramp surface
    sq(a, X, Z, sideCol),                    // ground base
  ];
}

// Exact equilateral-prism 60° descending ramp along +X:
// High edge at (x0+0.5, y0+H_EQ_2D), descends to (x0+1, y0).
function rampDnX(x0, y0, z0, deckCol, sideCol) {
  const a = [x0, y0, z0];
  const b = [x0 + 1, y0, z0];
  const top = [x0 + 0.5, y0 + H_EQ_2D, z0];
  return [
    tri('eskenar', a, b, top, sideCol),
    tri('eskenar', add(a, Z), add(b, Z), add(top, Z), sideCol),
    sq(top, sub(b, top), Z, deckCol),        // sloped descending ramp surface
    sq(a, X, Z, sideCol),                    // ground base
  ];
}

// Exact equilateral-prism 60° ascending ramp along +Z
function rampUpZ(x0, y0, z0, deckCol, sideCol) {
  const a = [x0, y0, z0];
  const b = [x0, y0, z0 + 1];
  const top = [x0, y0 + H_EQ_2D, z0 + 0.5];
  return [
    tri('eskenar', a, b, top, sideCol),
    tri('eskenar', add(a, X), add(b, X), add(top, X), sideCol),
    sq(a, X, sub(top, a), deckCol),
    sq(a, X, Z, sideCol),
  ];
}

// Flat road segment along X with optional front/back guardrails
function roadX(x0, y0, z0, col, railBack = true, railFront = true, railCol = C.b) {
  const tiles = [sq([x0, y0, z0], X, Z, col)];
  if (railBack) tiles.push(sq([x0, y0, z0], X, Y, railCol));
  if (railFront) tiles.push(sq([x0, y0, z0 + 1], X, Y, railCol));
  return tiles;
}

function hexPrismXY(cx, cy, z0, faceCols, rimCols) {
  const cFront = [cx, cy, z0];
  const cBack = [cx, cy, z0 + 1];
  const frontV = [];
  const backV = [];
  for (let k = 0; k < 6; k++) {
    const a = (k * Math.PI) / 3;
    frontV.push([cx + Math.cos(a), cy + Math.sin(a), z0]);
    backV.push([cx + Math.cos(a), cy + Math.sin(a), z0 + 1]);
  }
  const tiles = [];
  for (let k = 0; k < 6; k++) {
    const nxt = (k + 1) % 6;
    tiles.push(tri('eskenar', cFront, frontV[k], frontV[nxt], faceCols[k % faceCols.length]));
    tiles.push(tri('eskenar', cBack, backV[k], backV[nxt], faceCols[k % faceCols.length]));
    tiles.push(sq(frontV[k], sub(frontV[nxt], frontV[k]), Z, rimCols[k % rimCols.length]));
  }
  return { tiles, frontV, backV };
}

const carBase = (x, z, col) => [
  sq([x, 0, z], X, Z, col),
  sq([x + 1, 0, z], X, Z, col),
];

const mk = (id, nameTr, nameEn, category, level, tipTr, tipEn, steps) => ({
  id, nameTr, nameEn, category, level, is2D: false, tipTr, tipEn, steps: cleanSteps(steps),
});

export const EXPANSION_TRACKS_SCULPTURES = [
  // ================= A. EĞİMLİ RAMPALAR & ARABA YOLLARI (12) =================

  // 1. Sloped Bridge Ramp Road
  mk(
    'tr_bridge_ramp', 'Eğimli Rampalı Köprü Yolu', 'Sloped Ramp Bridge Track', 'oyun', 2,
    'Düz giriş yolundan eşkenar üçgen destekli rampayla köprüye çık, korkuluklu üst yoldan geçip karşı rampadan in.',
    'Drive from the flat entry up the equilateral-braced ramp, across the guarded bridge deck, and down the exit ramp.',
    [
      {
        tr: 'Giriş & Çıkış Düz Yolları',
        en: 'Entry & Exit Roads',
        tiles: [
          ...roadX(-1, 0, 0, C.y, true, true, C.g),
          ...rampUpX(0, 0, 0, C.o, C.r),
          ...rampDnX(2, 0, 0, C.o, C.r),
          ...roadX(3, 0, 0, C.y, true, true, C.g),
        ],
      },
      {
        tr: 'Yüksek Köprü Güvertesi & Korkuluklar',
        en: 'Elevated Bridge Deck & Rails',
        tiles: [
          ...roadX(0.5, H_EQ_2D, 0, C.b, true, true, C.p),
          ...roadX(1.5, H_EQ_2D, 0, C.t, true, true, C.p),
        ],
      },
    ]
  ),

  // 2. Double-Hill Roller Track
  mk(
    'tr_double_hill', 'Çift Tepeli Araba Parkuru', 'Double-Hill Car Track', 'oyun', 3,
    'İki arka arkaya eğimli rampa tepesi ve ortada düz vadi geçidiyle heyecanlı araba yolu kur.',
    'Build two consecutive sloped hill ramps separated by a flat valley straightaway.',
    [
      {
        tr: 'İlk Tepe Rampası',
        en: 'First Hill Ramp',
        tiles: [
          ...roadX(-1, 0, 0, C.g, true, true, C.y),
          ...rampUpX(0, 0, 0, C.r, C.o),
          ...roadX(0.5, H_EQ_2D, 0, C.y, true, true, C.r),
          ...rampDnX(1, 0, 0, C.r, C.o),
        ],
      },
      {
        tr: 'Orta Vadi & İkinci Tepe',
        en: 'Valley & Second Hill',
        tiles: [
          ...roadX(2, 0, 0, C.g, true, true, C.t),
          ...rampUpX(3, 0, 0, C.b, C.p),
          ...roadX(3.5, H_EQ_2D, 0, C.t, true, true, C.b),
          ...rampDnX(4, 0, 0, C.b, C.p),
          ...roadX(5, 0, 0, C.g, true, true, C.y),
        ],
      },
    ]
  ),

  // 3. Mega Jump Launch Ramp
  mk(
    'tr_mega_jump', 'Dev Yarış Atlama Rampası', 'Mega Racing Jump Ramp', 'oyun', 2,
    'Korkuluklu uzun hızlanma pisti ve ucunda iki kat yükselen eğimli atlama rampası kur.',
    'Long guarded acceleration runway leading into a steep two-tier launch ramp.',
    [
      {
        tr: 'Hızlanma Pisti',
        en: 'Acceleration Runway',
        tiles: [
          ...roadX(-2, 0, 0, C.y, true, true, C.b),
          ...roadX(-1, 0, 0, C.y, true, true, C.b),
          ...rampUpX(0, 0, 0, C.r, C.o),
        ],
      },
      {
        tr: 'Yüksek Atlama Rampası',
        en: 'High Launch Ramp',
        tiles: [
          ...rampUpX(0.5, H_EQ_2D, 0, C.r, C.y),
          sq([1, 0, 0], X, Z, C.o),
          tri('eskenar', [1, 0, 0], [2, 0, 0], [1.5, H_EQ_2D, 0], C.o),
          tri('eskenar', [1, 0, 1], [2, 0, 1], [1.5, H_EQ_2D, 1], C.o),
        ],
      },
    ]
  ),

  // 4. Twin-Lane Racing Ramp
  mk(
    'tr_twin_lane_ramp', 'Çift Şeritli Yarış Rampası', 'Twin-Lane Racing Ramp', 'oyun', 3,
    'İki arabanın yan yana yarışabileceği çift şeritli eğimli köprü ve paralel iniş rampaları kur.',
    'Two-lane side-by-side sloped racing bridge so two cars can race simultaneously.',
    [
      {
        tr: '1. Şerit Rampalı Yol',
        en: 'Lane 1 Sloped Track',
        tiles: [
          ...roadX(-1, 0, 0, C.r, true, false, C.y),
          ...rampUpX(0, 0, 0, C.r, C.o),
          ...roadX(0.5, H_EQ_2D, 0, C.y, true, false, C.r),
          ...rampDnX(1, 0, 0, C.r, C.o),
          ...roadX(2, 0, 0, C.r, true, false, C.y),
        ],
      },
      {
        tr: '2. Şerit Rampalı Yol',
        en: 'Lane 2 Sloped Track',
        tiles: [
          ...roadX(-1, 0, 1, C.b, false, true, C.t),
          ...rampUpX(0, 0, 1, C.b, C.p),
          ...roadX(0.5, H_EQ_2D, 1, C.t, false, true, C.b),
          ...rampDnX(1, 0, 1, C.b, C.p),
          ...roadX(2, 0, 1, C.b, false, true, C.t),
        ],
      },
    ]
  ),

  // 5. Two-Level Parking Deck with Entry Ramp
  mk(
    'tr_parking_deck', 'Rampalı İki Katlı Otopark', 'Two-Level Parking Garage', 'oyun', 3,
    'Eğimli giriş rampasından çıkılan 2x2 geniş üst otopark terası ve güvenlik korkulukları kur.',
    'Climb the sloped entry ramp onto a wide 2x2 elevated parking deck with perimeter guardrails.',
    [
      {
        tr: 'Giriş Rampası & Alt Destekler',
        en: 'Entry Ramp & Supports',
        tiles: [
          ...roadX(-1, 0, 0, C.g, true, true, C.b),
          ...rampUpX(0, 0, 0, C.o, C.r),
          ...rampUpX(1, 0, 0, C.t, C.b),
          ...rampUpX(1, 0, 1, C.t, C.b),
        ],
      },
      {
        tr: 'Üst Otopark Terası & Korkuluk',
        en: 'Upper Parking Deck & Rails',
        tiles: [
          sq([0.5, H_EQ_2D, 0], X, Z, C.y),
          sq([1.5, H_EQ_2D, 0], X, Z, C.y),
          sq([0.5, H_EQ_2D, 1], X, Z, C.t),
          sq([1.5, H_EQ_2D, 1], X, Z, C.t),
          // Perimeter guardrails
          sq([0.5, H_EQ_2D, 0], X, Y, C.b),
          sq([1.5, H_EQ_2D, 0], X, Y, C.b),
          sq([2.5, H_EQ_2D, 0], Z, Y, C.p),
          sq([2.5, H_EQ_2D, 1], Z, Y, C.p),
          sq([0.5, H_EQ_2D, 2], X, Y, C.b),
          sq([1.5, H_EQ_2D, 2], X, Y, C.b),
        ],
      },
    ]
  ),

  // 6. Tunnel Overpass with Dual Ramps
  mk(
    'tr_tunnel_overpass', 'Tünelli Üst Geçit Yolu', 'Tunnel Overpass Highway', 'oyun', 3,
    'Üstte rampalı otoyol, altta ise dikey kesen alt geçit tüneli oluştur.',
    'Build an elevated ramped highway crossing directly over a perpendicular ground tunnel road.',
    [
      {
        tr: 'Alt Geçit Yolu (Z Ekseni)',
        en: 'Lower Tunnel Road',
        tiles: [
          sq([1, 0, -1], X, Z, C.g),
          sq([1, 0, 0], X, Z, C.g),
          sq([1, 0, 1], X, Z, C.g),
          sq([1, 0, 2], X, Z, C.g),
        ],
      },
      {
        tr: 'Üst Rampalı Otoyol',
        en: 'Upper Ramped Highway',
        tiles: [
          ...rampUpX(0, 0, 0, C.o, C.r),
          ...roadX(0.5, H_EQ_2D, 0, C.b, true, true, C.y),
          ...roadX(1.5, H_EQ_2D, 0, C.b, true, true, C.y),
          ...rampDnX(2, 0, 0, C.o, C.r),
        ],
      },
    ]
  ),

  // 7. L-Turn Elevated Track
  mk(
    'tr_l_turn_track', 'L Dönüşlü Rampalı Pist', 'L-Turn Elevated Racetrack', 'oyun', 3,
    'Rampadan çık, yüksek L virajından dön ve ikinci rampadan aşağı in.',
    'Climb up the ramp, take a sharp elevated 90° L-turn, and descend the second ramp.',
    [
      {
        tr: 'Giriş Rampası & Viraj Platformu',
        en: 'Entry Ramp & Corner Deck',
        tiles: [
          ...roadX(-1, 0, 0, C.y, true, true, C.r),
          ...rampUpX(0, 0, 0, C.r, C.o),
          sq([0.5, H_EQ_2D, 0], X, Z, C.p),
          sq([0.5, H_EQ_2D, 0], X, Y, C.b),
          sq([1.5, H_EQ_2D, 0], Z, Y, C.b),
        ],
      },
      {
        tr: 'Yan Yol & Çıkış Rampası',
        en: 'Side Road & Exit Ramp',
        tiles: [
          sq([0.5, H_EQ_2D, 1], X, Z, C.t),
          sq([0.5, H_EQ_2D, 1], Z, Y, C.b),
          sq([1.5, H_EQ_2D, 1], Z, Y, C.b),
          // Sloped exit down along +Z
          ...rampUpZ(0.5, 0, 1.5, C.o, C.g),
        ],
      },
    ]
  ),

  // 8. Skate & Car Half-Pipe Ramp
  mk(
    'tr_skate_halfpipe', '3D Half-Pipe Rampa Parkı', '3D Half-Pipe Ramp Park', 'oyun', 2,
    'Karşılıklı iki eğimli rampa, ortada düz zemin ve iki uçta seyir teraslarıyla half-pipe kur.',
    'Two facing sloped ramps joined by a flat center floor and elevated top decks.',
    [
      {
        tr: 'Orta Zemin & Karşılıklı Rampalar',
        en: 'Center Floor & Facing Ramps',
        tiles: [
          ...rampDnX(0, 0, 0, C.b, C.p),
          ...roadX(1, 0, 0, C.y, true, true, C.t),
          ...roadX(2, 0, 0, C.y, true, true, C.t),
          ...rampUpX(3, 0, 0, C.b, C.p),
        ],
      },
      {
        tr: 'Üst Seyir Terasları',
        en: 'Upper Launch Decks',
        tiles: [
          ...roadX(-0.5, H_EQ_2D, 0, C.r, true, true, C.y),
          ...roadX(3.5, H_EQ_2D, 0, C.r, true, true, C.y),
        ],
      },
    ]
  ),

  // 9. Gas Station & Sloped Drive-Thru
  mk(
    'tr_gas_station_ramp', 'Benzin İstasyonu & Rampalı Yol', 'Gas Station & Ramp Road', 'oyun', 3,
    'Rampalı giriş yolu, üstü kapalı renkli benzin istasyonu çatısı ve çıkış rampası kur.',
    'Drive up the ramp under a sheltered colorful gas station canopy and exit down the ramp.',
    [
      {
        tr: 'Rampalı İstasyon Yolu',
        en: 'Ramped Station Road',
        tiles: [
          ...rampUpX(0, 0, 0, C.g, C.t),
          ...roadX(0.5, H_EQ_2D, 0, C.y, false, false),
          ...roadX(1.5, H_EQ_2D, 0, C.y, false, false),
          ...rampDnX(2, 0, 0, C.g, C.t),
        ],
      },
      {
        tr: 'İstasyon Çatısı & Sütunlar',
        en: 'Canopy Pillars & Roof',
        tiles: [
          sq([0.5, H_EQ_2D, 0], X, Y, C.r),
          sq([1.5, H_EQ_2D, 0], X, Y, C.r),
          sq([0.5, H_EQ_2D + 1, 0], X, Z, C.o),
          sq([1.5, H_EQ_2D + 1, 0], X, Z, C.o),
          ...pyrCapY(0.5, H_EQ_2D + 1, 0, H_EQ_PYR, 'eskenar', C.y),
          ...pyrCapY(1.5, H_EQ_2D + 1, 0, H_EQ_PYR, 'eskenar', C.y),
        ],
      },
    ]
  ),

  // 10. Ferry Dock & Loading Ramp
  mk(
    'tr_ferry_dock_ramp', 'Feribot İskelesi & Yükleme Rampası', 'Ferry Dock & Loading Ramp', 'arac', 3,
    'Kıyı iskelesinden eğimli yükleme rampasıyla 2x2 geniş feribot güvertesine ve kaptan köprüsüne bağlan.',
    'Drive from shore up the loading ramp onto a wide 2x2 ferry deck with a captain bridge.',
    [
      {
        tr: 'Kıyı & Yükleme Rampası',
        en: 'Shore & Loading Ramp',
        tiles: [
          ...roadX(-1, 0, 0, C.y, true, true, C.o),
          ...rampUpX(0, 0, 0, C.o, C.r),
        ],
      },
      {
        tr: 'Feribot Güvertesi & Kaptan Köşkü',
        en: 'Ferry Deck & Wheelhouse',
        tiles: [
          sq([0.5, H_EQ_2D, 0], X, Z, C.b),
          sq([1.5, H_EQ_2D, 0], X, Z, C.t),
          sq([0.5, H_EQ_2D, 1], X, Z, C.t),
          sq([1.5, H_EQ_2D, 1], X, Z, C.b),
          ...box(1.5, H_EQ_2D, 1, [C.y, C.r, C.y, C.r], true, false),
          ...pyrCapY(1.5, H_EQ_2D + 1, 1, H_EQ_PYR, 'eskenar', C.r),
        ],
      },
    ]
  ),

  // 11. U-Loop Speedway Track
  mk(
    'tr_u_loop_speedway', 'U Dönüşlü Yarış Pisti', 'U-Loop Speedway Track', 'oyun', 3,
    'Korkuluklu 4x3 U şeklindeki yarış pistine ortada rampa köprü ekle.',
    'Build a walled U-loop speedway with an elevated ramped bridge across the straight.',
    [
      {
        tr: 'Alt Pist Şeridi',
        en: 'Lower Track Loop',
        tiles: [
          sq([0, 0, 0], X, Z, C.g), sq([1, 0, 0], X, Z, C.y), sq([2, 0, 0], X, Z, C.g), sq([3, 0, 0], X, Z, C.y),
          sq([0, 0, 1], X, Z, C.b), sq([3, 0, 1], X, Z, C.b),
          sq([0, 0, 2], X, Z, C.r), sq([1, 0, 2], X, Z, C.o), sq([2, 0, 2], X, Z, C.r), sq([3, 0, 2], X, Z, C.o),
          // Outer guardrails
          sq([0, 0, 0], Z, Y, C.g), sq([0, 0, 1], Z, Y, C.b), sq([0, 0, 2], Z, Y, C.r),
          sq([4, 0, 0], Z, Y, C.y), sq([4, 0, 1], Z, Y, C.b), sq([4, 0, 2], Z, Y, C.o),
        ],
      },
      {
        tr: 'Rampalı Köprü Bölümü',
        en: 'Ramped Bridge Section',
        tiles: [
          ...rampUpX(0, 0, 2, C.o, C.r),
          ...roadX(0.5, H_EQ_2D, 2, C.p, true, true, C.y),
          ...roadX(1.5, H_EQ_2D, 2, C.p, true, true, C.y),
          ...rampDnX(2, 0, 2, C.o, C.r),
        ],
      },
    ]
  ),

  // 12. Twin-Ramp Castle Bridge
  mk(
    'tr_castle_drawbridge', 'Rampalı Kale Köprüsü', 'Sloped Castle Drawbridge', 'mimari', 3,
    'İki kale kulesi arasında yüksek geçiş köprüsü ve iki yanda eğimli giriş rampaları kur.',
    'Link twin castle towers with an elevated bridge and sloped drawbridge ramps on both sides.',
    [
      {
        tr: 'Eğimli Giriş Rampaları & Köprü',
        en: 'Drawbridge Ramps & Deck',
        tiles: [
          ...rampUpX(0, 0, 0, C.o, C.r),
          ...roadX(0.5, H_EQ_2D, 0, C.y, true, true, C.p),
          ...roadX(1.5, H_EQ_2D, 0, C.y, true, true, C.p),
          ...rampDnX(2, 0, 0, C.o, C.r),
        ],
      },
      {
        tr: 'Kale Kuleleri',
        en: 'Castle Towers',
        tiles: [
          ...box(0.5, H_EQ_2D, 1, [C.b, C.p, C.b, C.p], true, true),
          ...box(1.5, H_EQ_2D, 1, [C.b, C.p, C.b, C.p], true, true),
          ...pyrCapY(0.5, H_EQ_2D + 1, 1, H_TALL_PYR, 'uzun', C.r),
          ...pyrCapY(1.5, H_EQ_2D + 1, 1, H_TALL_PYR, 'uzun', C.b),
        ],
      },
    ]
  ),

  // ================= B. HEYKELSİ 3D HAYVANLAR, ARAÇLAR & MİMARİ (12) =================

  // 13. WA0043 (top-right): Fan-Tailed 3D Peacock
  (() => {
    const cy = 1 + H_EQ_2D;
    const hex = hexPrismXY(0.5, cy, 0, [C.t, C.b, C.g, C.t, C.b, C.g], [C.b, C.t, C.g, C.y, C.r, C.b]);
    const fanCols = [C.r, C.b, C.y, C.b, C.r];
    const fanTiles = [];
    // Attach radiating square + tall-triangle feather tips to the upper 5 edges (k = 5, 0, 1, 2, 3)
    const edges = [5, 0, 1, 2, 3];
    edges.forEach((k, idx) => {
      const a = hex.frontV[k], b = hex.frontV[(k + 1) % 6];
      const e = sub(b, a);
      const out = [e[1], -e[0], 0];
      const col = fanCols[idx];
      fanTiles.push(sq(a, out, e, col));
      fanTiles.push(tri('uzun', add(a, out), add(b, out), add(mul(add(add(a, out), add(b, out)), 0.5), mul(out, H_TALL_2D)), fanCols[(idx + 2) % fanCols.length]));
    });
    return mk(
      'sc_peacock_3d', 'Yelpaze Kuyruklu 3D Tavus Kuşu', 'Fan-Tailed 3D Peacock', 'hayvan', 3,
      'Altıgen gövdenin arkasında yelpaze gibi açılan 5 renkli kare ve uzun üçgen tavus kuşu tüyleri kur.',
      'Radiate 5 colorful squares and tall-triangle feather plumes behind a hexagonal 3D peacock body.',
      [
        { tr: 'Tavus Kuşu Tabanı', en: 'Peacock Base', tiles: box(0, 0, 0, [C.t, C.g, C.t, C.g], true, true) },
        { tr: 'Altıgen Gövde', en: 'Hexagonal Body', tiles: hex.tiles },
        { tr: 'Yelpaze Kuyruk Tüyleri', en: 'Fan Tail Feathers', tiles: fanTiles },
      ]
    );
  })(),

  // 14. WA0042: 3D Standing Horse / Deer with Pointed Legs & Angled Neck
  mk(
    'sc_horse_3d', '3D Ayakta At / Geyik', '3D Standing Horse', 'hayvan', 3,
    'Dört ince bacak, turuncu gövde, yükselen yeşil boyun, sivri baş ve yele ile 3D at figürü kur.',
    'Build four sturdy legs, an orange torso, rising green neck, pointed head, and tail.',
    [
      {
        tr: 'At Bacakları',
        en: 'Horse Legs',
        tiles: [...box(0, 0, 0, [C.b, C.g, C.b, C.g], false, true), ...box(2, 0, 0, [C.b, C.g, C.b, C.g], false, true)],
      },
      {
        tr: 'Turuncu Gövde & Kuyruk',
        en: 'Orange Body & Tail',
        tiles: [
          ...box(0, 1, 0, [C.o, C.r, C.o, C.r], true, true),
          ...box(1, 1, 0, [C.o, C.r, C.o, C.r], true, true),
          ...box(2, 1, 0, [C.o, C.r, C.o, C.r], true, true),
          ...coneX(3, 1, 0, 1, H_EQ_PYR, 'eskenar', C.o),
        ],
      },
      {
        tr: 'Uzun Boyun, Baş & Yele',
        en: 'Tall Neck, Head & Mane',
        tiles: [
          ...box(0, 2, 0, [C.g, C.t, C.g, C.t], false, false),
          ...box(0, 3, 0, [C.g, C.y, C.g, C.y], true, false),
          ...coneX(0, 3, 0, -1, H_EQ_PYR, 'eskenar', C.y),
          tri('eskenar', [1, 2, 0], [1, 3, 0], [1 + H_EQ_2D, 2.5, 0], C.y),
          tri('eskenar', [1, 3, 0], [1, 4, 0], [1 + H_EQ_2D, 3.5, 0], C.y),
        ],
      },
    ]
  ),

  // 15. WA0043 (bottom-left): 3D Cute Squirrel with Hexagonal Head
  (() => {
    const cy = 2 + H_EQ_2D;
    const hex = hexPrismXY(0.5, cy, 0, [C.p, C.k, C.p, C.k, C.p, C.k], [C.p, C.p, C.p, C.p, C.p, C.p]);
    return mk(
      'sc_squirrel_3d', '3D Sevimli Sincap', '3D Cute Squirrel', 'hayvan', 3,
      'Sarı gövde üstüne mor altıgen sincap başı, dik mavi kulaklar ve arkada kabarık kıvrık kuyruk kur.',
      'Stack a purple hexagonal squirrel head over a yellow body with upright ears and a bushy tail.',
      [
        {
          tr: 'Sarı Gövde & Kuyruk',
          en: 'Yellow Body & Tail',
          tiles: [
            ...box(0, 0, 0, [C.y, C.o, C.y, C.o], false, true),
            ...box(0, 1, 0, [C.y, C.o, C.y, C.o], true, false),
            ...box(1, 0, 0, [C.y, C.o, C.y, C.o], false, true),
            ...box(1, 1, 0, [C.y, C.o, C.y, C.o], true, false),
            ...coneX(2, 1, 0, 1, H_TALL_PYR, 'uzun', C.o),
          ],
        },
        {
          tr: 'Mor Altıgen Baş & Kulak',
          en: 'Purple Hex Head & Ear',
          tiles: [
            ...hex.tiles,
            tri('eskenar', hex.frontV[1], hex.frontV[2], [0.5, cy + 2 * H_EQ_2D, 0], C.t),
          ],
        },
      ]
    );
  })(),

  // 16. Hex-Shell 3D Sea Turtle
  (() => {
    const cy = 1 + H_EQ_2D;
    const hex = hexPrismXY(1.5, cy, 0, [C.g, C.t, C.g, C.t, C.g, C.t], [C.g, C.g, C.g, C.g, C.g, C.g]);
    return mk(
      'sc_hex_turtle_3d', 'Altıgen Kubbeli 3D Kaplumbağa', 'Hex-Dome 3D Turtle', 'hayvan', 3,
      'Yeşil taban ve yüzgeçlerin üzerine 6 eşkenar üçgenli altıgen kaplumbağa kabuğu kur.',
      'Build a hexagonal 3D turtle shell over green flippers with a protruding head and tail.',
      [
        {
          tr: 'Ayaklar, Baş & Kuyruk',
          en: 'Flippers, Head & Tail',
          tiles: [
            ...box(0, 0, 0, [C.y, C.g, C.y, C.g], true, true),
            ...box(1, 0, 0, [C.g, C.t, C.g, C.t], true, true),
            ...box(2, 0, 0, [C.g, C.t, C.g, C.t], true, true),
            ...coneX(3, 0, 0, 1, H_EQ_PYR, 'eskenar', C.g),
            ...coneX(0, 0, 0, -1, H_EQ_PYR, 'eskenar', C.y),
          ],
        },
        { tr: 'Altıgen Kabuk', en: 'Hexagonal Shell', tiles: hex.tiles },
      ]
    );
  })(),

  // 17. Hex-Mane 3D Lion
  (() => {
    const cy = 2 + H_EQ_2D;
    const hex = hexPrismXY(0.5, cy, 0, [C.o, C.r, C.y, C.o, C.r, C.y], [C.r, C.o, C.r, C.o, C.r, C.o]);
    return mk(
      'sc_hex_lion_3d', 'Altıgen Yeleli 3D Aslan', 'Hex-Maned 3D Lion', 'hayvan', 3,
      'Altın sarısı aslan gövdesinin önüne 6 eşkenar üçgenli görkemli turuncu-kırmızı aslan yelesi kur.',
      'Build a golden lion body crowned with a bold 6-triangle orange-and-red hexagonal mane.',
      [
        {
          tr: 'Aslan Bacakları & Gövde',
          en: 'Lion Legs & Body',
          tiles: [
            ...box(0, 0, 0, [C.y, C.o, C.y, C.o], false, true),
            ...box(2, 0, 0, [C.y, C.o, C.y, C.o], false, true),
            ...box(0, 1, 0, [C.y, C.o, C.y, C.o], true, true),
            ...box(1, 1, 0, [C.y, C.o, C.y, C.o], true, true),
            ...box(2, 1, 0, [C.y, C.o, C.y, C.o], true, true),
            ...pyrCapY(2, 2, 0, H_TALL_PYR, 'uzun', C.o),
          ],
        },
        { tr: 'Altıgen Aslan Yelesi', en: 'Hexagonal Lion Mane', tiles: hex.tiles },
      ]
    );
  })(),

  // 18. Hex-Body 3D Owl
  (() => {
    const cy = 1 + H_EQ_2D;
    const hex = hexPrismXY(0.5, cy, 0, [C.p, C.o, C.y, C.p, C.o, C.y], [C.p, C.o, C.p, C.o, C.p, C.o]);
    const eqOut = (a, b, col) => {
      const m = mul(add(a, b), 0.5);
      const d = sub(b, a);
      return tri('eskenar', a, b, add(m, mul([d[1], -d[0], 0], H_EQ_2D)), col);
    };
    return mk(
      'sc_hex_owl_3d', 'Altıgen Gövdeli 3D Baykuş', 'Hex-Body 3D Owl', 'hayvan', 3,
      'Altıgen 3D baykuş gövdesine iki sivri kulak tüyü ve iki yana açılan kanat üçgenleri tak.',
      'Hexagonal 3D owl torso with twin ear tufts and flared side wing triangles.',
      [
        { tr: 'Ayak Tabanı', en: 'Perch Base', tiles: box(0, 0, 0, [C.o, C.y, C.o, C.y], true, true) },
        {
          tr: 'Altıgen Baykuş & Kanatlar',
          en: 'Hex Owl & Wings',
          tiles: [
            ...hex.tiles,
            eqOut(hex.frontV[0], hex.frontV[1], C.p),
            eqOut(hex.frontV[2], hex.frontV[3], C.p),
            eqOut(hex.frontV[5], hex.frontV[0], C.b),
            eqOut(hex.frontV[3], hex.frontV[4], C.b),
          ],
        },
      ]
    );
  })(),

  // 19. 3D Radiating Sun Sculpture
  (() => {
    const cy = 1 + H_EQ_2D;
    const hex = hexPrismXY(0.5, cy, 0, [C.y, C.o, C.y, C.o, C.y, C.o], [C.y, C.o, C.y, C.o, C.y, C.o]);
    const rays = [];
    for (let k = 0; k < 6; k++) {
      if (k === 4) continue;
      const a = hex.frontV[k], b = hex.frontV[(k + 1) % 6];
      const e = sub(b, a);
      const out = [e[1], -e[0], 0];
      rays.push(...orientedCone(a, e, Z, out, H_TALL_PYR, 'uzun', k % 2 === 0 ? C.y : C.o));
    }
    return mk(
      'sc_sun_sculpture_3d', '3D Işınlı Güneş Heykeli', '3D Radiating Sun Sculpture', 'egitim', 3,
      'Altıgen güneş merkezinin 5 dış kenarına uzun üçgen güneş ışınları takarak ayakta duran 3D güneş kur.',
      'Attach 5 radiating tall-triangle sunbeams around a standing hexagonal 3D sun core.',
      [
        { tr: 'Güneş Kaidesi', en: 'Sun Pedestal', tiles: box(0, 0, 0, [C.b, C.t, C.b, C.t], true, true) },
        { tr: 'Altıgen Güneş Merkezi', en: 'Hexagonal Sun Core', tiles: hex.tiles },
        { tr: '3D Güneş Işınları', en: '3D Sunbeams', tiles: rays },
      ]
    );
  })(),

  // 20. Rose-Window Hexagonal Fairy Castle
  (() => {
    const cy = 2 + H_EQ_2D;
    const hex = hexPrismXY(1.5, cy, 0, [C.k, C.p, C.b, C.t, C.y, C.r], [C.p, C.k, C.p, C.k, C.p, C.k]);
    return mk(
      'sc_rose_castle_3d', 'Altıgen Pencereli Peri Şatosu', 'Hex-Window Fairy Castle', 'mimari', 3,
      'Üç küplük şato tabanının ortasına büyük altıgen vitray pencere kulesi, iki yanına sivri kuleler ekle.',
      'Crown a 3-cube castle wall with a giant hexagonal rose window flanked by tall spires.',
      [
        {
          tr: 'Şato Duvarları & Yan Kuleler',
          en: 'Castle Walls & Side Towers',
          tiles: [
            ...box(-1, 0, 0, [C.k, C.p, C.k, C.p], true, true),
            ...box(0, 0, 0, [C.p, C.k, C.p, C.k], false, true),
            ...box(1, 0, 0, [C.b, C.t, C.b, C.t], false, true),
            ...box(2, 0, 0, [C.p, C.k, C.p, C.k], false, true),
            ...box(3, 0, 0, [C.k, C.p, C.k, C.p], true, true),
            ...box(0, 1, 0, [C.p, C.k, C.p, C.k], true, false),
            ...box(1, 1, 0, [C.b, C.t, C.b, C.t], true, false),
            ...box(2, 1, 0, [C.p, C.k, C.p, C.k], true, false),
          ],
        },
        {
          tr: 'Altıgen Vitray Kule & Külahlar',
          en: 'Hex Rose Window & Spires',
          tiles: [
            ...hex.tiles,
            ...pyrCapY(-1, 1, 0, H_TALL_PYR, 'uzun', C.k),
            ...pyrCapY(3, 1, 0, H_TALL_PYR, 'uzun', C.k),
          ],
        },
      ]
    );
  })(),

  // 21. Wheeled Space Shuttle (1 Magly Car Base)
  mk(
    'mc_sc_space_shuttle', 'Tekerlekli Uzay Mekiği', 'Wheeled Space Shuttle', 'arac', 3,
    '1 araba tabanı üzerine sivri uzun üçgen burun konisi, geniş delta kanatlar ve yüksek dikey kuyruk kur.',
    'Mount a pointed nose cone, wide delta wings, and tall vertical stabilizer fin on 1 car base.',
    [
      { tr: 'Manyetik Araba Tabanı', en: 'Magnetic Car Base', tiles: carBase(0, 0, C.g) },
      {
        tr: 'Mekik Gövdesi & Burun',
        en: 'Shuttle Body & Nose',
        tiles: [
          ...box(0, 0, 0, [C.b, C.t, C.b, C.t], true, false),
          ...box(1, 0, 0, [C.b, C.p, C.b, C.p], true, false),
          ...coneX(0, 0, 0, -1, H_TALL_PYR, 'uzun', C.t),
        ],
      },
      {
        tr: 'Delta Kanatlar & Yüksek Kuyruk',
        en: 'Delta Wings & Vertical Tail',
        tiles: [
          sq([1, 1, -1], X, Z, C.b),
          sq([1, 1, 1], X, Z, C.b),
          tri('dik', [1, 1, 0], [0, 1, 0], [1, 1, -1], C.t),
          tri('dik', [1, 1, 1], [0, 1, 1], [1, 1, 2], C.t),
          ...box(1, 1, 0, [C.p, C.k, C.p, C.k], true, false),
          ...pyrCapY(1, 2, 0, H_TALL_PYR, 'uzun', C.r),
        ],
      },
    ]
  ),

  // 22. Wheeled Speedboat Trailer (2 Magly Car Bases)
  mk(
    'mc_sc_speedboat', 'Tekerlekli Sürat Teknesi', 'Wheeled Speedboat Racer', 'arac', 3,
    '2 araba tabanı üzerinde önde sivri uzun üçgen tekne burnu, açık kokpit ve arkada ikiz rüzgârlık.',
    'Pointed tall-triangle speedboat bow, open cockpit, and twin rear tail fins on 2 car bases.',
    [
      { tr: 'İki Manyetik Araba Tabanı', en: 'Twin Magnetic Car Bases', tiles: [...carBase(0, 0, C.g), ...carBase(2, 0, C.y)] },
      {
        tr: 'Tekne Gövdesi & Sivri Pruva',
        en: 'Boat Hull & Pointed Bow',
        tiles: [
          ...box(0, 0, 0, [C.b, C.t, C.b, C.t], true, false),
          ...box(1, 0, 0, [C.t, C.b, C.t, C.b], false, false),
          ...box(2, 0, 0, [C.b, C.t, C.b, C.t], false, false),
          ...box(3, 0, 0, [C.r, C.o, C.r, C.o], true, false),
          ...coneX(0, 0, 0, -1, H_TALL_PYR, 'uzun', C.r),
        ],
      },
      {
        tr: 'İkiz Arka Rüzgârlıklar',
        en: 'Twin Rear Fins',
        tiles: [
          tri('eskenar', [3, 1, 0], [4, 1, 0], [3.5, 1 + H_EQ_2D, 0], C.y),
          tri('eskenar', [3, 1, 1], [4, 1, 1], [3.5, 1 + H_EQ_2D, 1], C.y),
        ],
      },
    ]
  ),

  // 23. Wheeled Dino Transport Truck (2 Magly Car Bases)
  mk(
    'mc_sc_dino_truck', 'Tekerlekli Dinozor Kamyonu', 'Wheeled Dino Transport Truck', 'arac', 3,
    '2 araba tabanı üzerinde önde sürücü kabini, arkada dikenli sırtlı 3D dinozor figürü taşı.',
    'Front driver cab hauling a spiky 3D dinosaur figure across 2 tandem car bases.',
    [
      { tr: 'İki Manyetik Araba Tabanı', en: 'Twin Magnetic Car Bases', tiles: [...carBase(0, 0, C.y), ...carBase(2, 0, C.g)] },
      {
        tr: 'Ön Kabin & Arka Platform',
        en: 'Front Cab & Flatbed',
        tiles: [
          ...box(0, 0, 0, [C.r, C.o, C.r, C.o], false, false),
          ...box(0, 1, 0, [C.b, C.t, C.b, C.t], true, false),
          ...box(1, 0, 0, [C.g, C.y, C.g, C.y], true, false),
          ...box(2, 0, 0, [C.g, C.t, C.g, C.t], false, false),
          ...box(3, 0, 0, [C.g, C.t, C.g, C.t], true, false),
        ],
      },
      {
        tr: 'Sırt Dikenli Dinozor',
        en: 'Spiky Dinosaur Cargo',
        tiles: [
          ...box(2, 1, 0, [C.g, C.y, C.g, C.y], false, false),
          ...pyrCapY(2, 2, 0, H_TALL_PYR, 'uzun', C.g),
          ...pyrCapY(1, 1, 0, H_EQ_PYR, 'eskenar', C.y),
          ...coneX(4, 0, 0, 1, H_TALL_PYR, 'uzun', C.g),
        ],
      },
    ]
  ),

  // 24. Wheeled Circus Tent Train (2 Magly Car Bases)
  mk(
    'mc_sc_circus_train', 'Tekerlekli Sirk Çadırı Treni', 'Wheeled Circus Tent Train', 'oyun', 3,
    '2 araba tabanı üzerinde ön lokomotif ve arkada renkli çadır kubbeli sirk vagonu kur.',
    'Colorful locomotive pulling a tall tent-roofed circus wagon on 2 tandem car bases.',
    [
      { tr: 'İki Manyetik Araba Tabanı', en: 'Twin Magnetic Car Bases', tiles: [...carBase(0, 0, C.g), ...carBase(2, 0, C.y)] },
      {
        tr: 'Lokomotif & Sirk Vagonu',
        en: 'Engine & Circus Wagon',
        tiles: [
          ...box(0, 0, 0, [C.r, C.y, C.r, C.y], true, false),
          ...box(1, 0, 0, [C.b, C.p, C.b, C.p], true, false),
          ...box(2, 0, 0, [C.k, C.p, C.k, C.p], false, false),
          ...box(3, 0, 0, [C.k, C.p, C.k, C.p], false, false),
          ...box(2, 1, 0, [C.r, C.y, C.r, C.y], false, false),
          ...box(3, 1, 0, [C.r, C.y, C.r, C.y], false, false),
        ],
      },
      {
        tr: 'Sirk Çadırı Külahları',
        en: 'Circus Tent Spires',
        tiles: [
          ...pyrCapY(0, 1, 0, H_EQ_PYR, 'eskenar', C.y),
          ...pyrCapY(2, 2, 0, H_TALL_PYR, 'uzun', C.r),
          ...pyrCapY(3, 2, 0, H_TALL_PYR, 'uzun', C.y),
        ],
      },
    ]
  ),
];
