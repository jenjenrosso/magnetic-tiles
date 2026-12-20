import {
  X, Y, Z, C, PAL, H_EQ_2D, H_EQ_PYR, L_TALL, H_TALL_PYR, H_TETRA,
  add, sub, mul, dist, nrm, sq, tri, tube, pyr, polyVerts, polyWalls, polyCone, rotY,
  splitSteps, cleanSteps,
} from './geom.mjs';

const M = (id, nameTr, nameEn, level, is2D, tipTr, tipEn, steps) => ({
  id, nameTr, nameEn, category: 'geometri', level, is2D, tipTr, tipEn,
  steps: cleanSteps(steps),
});

// Exact antiprism of n sides (side length = 1.0): 2n equilateral lateral triangles
function antiprismSides(n, cx, y, cz, c1 = C.b, c2 = C.p) {
  const R = 1 / (2 * Math.sin(Math.PI / n));
  const dXZ2 = 4 * R * R * Math.sin(Math.PI / (2 * n)) ** 2;
  const h = Math.sqrt(Math.max(0.01, 1 - dXZ2));
  const B = polyVerts(n, cx, y, cz, 0);
  const T = polyVerts(n, cx, y + h, cz, Math.PI / n);
  const tiles = [];
  for (let i = 0; i < n; i++) {
    tiles.push(tri('eskenar', B[i], B[(i + 1) % n], T[i], c1));
    tiles.push(tri('eskenar', T[i], T[(i + 1) % n], B[(i + 1) % n], c2));
  }
  return { tiles, h, B, T };
}

// Exact Regular Icosahedron (20 equilateral triangles, edge length = 1.0)
function buildIcosahedron() {
  const phi = (1 + Math.sqrt(5)) / 2;
  const s = 0.5;
  const raw = [
    [0, s, s * phi], [0, -s, s * phi], [0, s, -s * phi], [0, -s, -s * phi],
    [s, s * phi, 0], [-s, s * phi, 0], [s, -s * phi, 0], [-s, -s * phi, 0],
    [s * phi, 0, s], [-s * phi, 0, s], [s * phi, 0, -s], [-s * phi, 0, -s],
  ];
  const minY = Math.min(...raw.map((v) => v[1]));
  const V = raw.map((v) => [v[0], v[1] - minY, v[2]]);
  const faces = [];
  for (let i = 0; i < V.length; i++) {
    for (let j = i + 1; j < V.length; j++) {
      if (Math.abs(dist(V[i], V[j]) - 1) > 0.02) continue;
      for (let k = j + 1; k < V.length; k++) {
        if (Math.abs(dist(V[i], V[k]) - 1) < 0.02 && Math.abs(dist(V[j], V[k]) - 1) < 0.02) {
          faces.push([V[i], V[j], V[k]]);
        }
      }
    }
  }
  // Sort bottom-to-top by centroid Y so build steps are physically layered!
  faces.sort((a, b) => (a[0][1] + a[1][1] + a[2][1]) - (b[0][1] + b[1][1] + b[2][1]));
  return faces.map((f, i) => tri('eskenar', f[0], f[1], f[2], PAL[i % PAL.length]));
}

// Exact Cuboctahedron (6 squares + 8 equilateral triangles = 14 faces, edge = 1.0)
function buildCuboctahedron() {
  const s = 1 / Math.SQRT2;
  const shift = (p) => [p[0], p[1] + s, p[2]];
  const squares = [
    // +Y, -Y, +X, -X, +Z, -Z squares (rotated 45 deg, edge = 1)
    [[s, s, 0], [0, s, s], [-s, s, 0], [0, s, -s]],
    [[s, -s, 0], [0, -s, s], [-s, -s, 0], [0, -s, -s]],
    [[s, s, 0], [s, 0, s], [s, -s, 0], [s, 0, -s]],
    [[-s, s, 0], [-s, 0, s], [-s, -s, 0], [-s, 0, -s]],
    [[0, s, s], [s, 0, s], [0, -s, s], [-s, 0, s]],
    [[0, s, -s], [s, 0, -s], [0, -s, -s], [-s, 0, -s]],
  ].map((pts, i) => ({ type: 'kare', pts: pts.map(shift), color: PAL[i % 6] }));

  const tris = [];
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      for (const sz of [-1, 1]) {
        tris.push(tri('eskenar', shift([sx * s, sy * s, 0]), shift([sx * s, 0, sz * s]), shift([0, sy * s, sz * s]), sy > 0 ? C.y : C.t));
      }
    }
  }
  const all = [...squares, ...tris];
  all.sort((a, b) => (a.pts.reduce((acc, p) => acc + p[1], 0) / a.pts.length) - (b.pts.reduce((acc, p) => acc + p[1], 0) / b.pts.length));
  return all;
}

// Exact Small Rhombicuboctahedron (18 squares + 8 equilateral triangles = 26 faces, edge = 1.0)
function buildRhombicuboctahedron(topHalfOnly = false) {
  const b = 0.5;
  const a = 0.5 + 1 / Math.SQRT2;
  const shiftY = topHalfOnly ? -b : a;
  const sh = (p) => [p[0], p[1] + shiftY, p[2]];
  const quad = (p0, p1, p2, p3, color) => ({ type: 'kare', pts: [p0, p1, p2, p3].map(sh), color });

  const faces = [];
  // 6 axial squares
  faces.push(quad([-b, a, -b], [b, a, -b], [b, a, b], [-b, a, b], C.y));
  if (!topHalfOnly) {
    faces.push(quad([-b, -a, -b], [b, -a, -b], [b, -a, b], [-b, -a, b], C.p));
    faces.push(quad([a, -b, -b], [a, b, -b], [a, b, b], [a, -b, b], C.b));
    faces.push(quad([-a, -b, -b], [-a, b, -b], [-a, b, b], [-a, -b, b], C.b));
    faces.push(quad([-b, -b, a], [b, -b, a], [b, b, a], [-b, b, a], C.g));
    faces.push(quad([-b, -b, -a], [b, -b, -a], [b, b, -a], [-b, b, -a], C.g));
  }
  // 4 upper slanted squares (connecting top square to equatorial octagon)
  faces.push(quad([b, a, -b], [b, a, b], [a, b, b], [a, b, -b], C.r));
  faces.push(quad([-b, a, -b], [-b, a, b], [-a, b, b], [-a, b, -b], C.r));
  faces.push(quad([-b, a, b], [b, a, b], [b, b, a], [-b, b, a], C.o));
  faces.push(quad([-b, a, -b], [b, a, -b], [b, b, -a], [-b, b, -a], C.o));

  if (!topHalfOnly) {
    // 4 lower slanted squares
    faces.push(quad([b, -a, -b], [b, -a, b], [a, -b, b], [a, -b, -b], C.t));
    faces.push(quad([-b, -a, -b], [-b, -a, b], [-a, -b, b], [-a, -b, -b], C.t));
    faces.push(quad([-b, -a, b], [b, -a, b], [b, -b, a], [-b, -b, a], C.k));
    faces.push(quad([-b, -a, -b], [b, -a, -b], [b, -b, -a], [-b, -b, -a], C.k));
    // 4 equatorial slanted squares
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        faces.push(quad([sx * a, -b, sz * b], [sx * a, b, sz * b], [sx * b, b, sz * a], [sx * b, -b, sz * a], C.p));
      }
    }
  }
  // Corner equilateral triangles (4 on top, 4 on bottom)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      faces.push(tri('eskenar', sh([sx * b, a, sz * b]), sh([sx * a, b, sz * b]), sh([sx * b, b, sz * a]), C.t));
      if (!topHalfOnly) {
        faces.push(tri('eskenar', sh([sx * b, -a, sz * b]), sh([sx * a, -b, sz * b]), sh([sx * b, -b, sz * a]), C.y));
      }
    }
  }
  faces.sort((u, v) => (u.pts.reduce((acc, p) => acc + p[1], 0) / u.pts.length) - (v.pts.reduce((acc, p) => acc + p[1], 0) / v.pts.length));
  return faces;
}

export const GEOMETRY_MODELS = [
  // 1. Tetrahedron (36)
  M('tetrahedron', 'Tetrahedron (Dörtyüzlü)', 'Regular Tetrahedron', 1, false,
    'Sadece 4 eşkenar üçgenle yapılan en küçük 3 boyutlu Platonik cisim!',
    'The smallest 3D Platonic solid built from just 4 equilateral triangles!',
    (() => {
      const a = [0, 0, 0], b = [1, 0, 0], c = [0.5, 0, H_EQ_2D], apex = [0.5, H_TETRA, H_EQ_2D / 3];
      return [
        { tr: 'Zemine 1 eşkenar üçgen koy.', en: 'Place 1 equilateral triangle on the base.', tiles: [tri('eskenar', a, b, c, C.b)] },
        { tr: '3 kenardan 3 eşkenar üçgeni yukarıda buluştur!', en: 'Fold 3 triangles up to meet at the apex!', tiles: [
          tri('eskenar', a, b, apex, C.r), tri('eskenar', b, c, apex, C.y), tri('eskenar', c, a, apex, C.g),
        ] },
      ];
    })()),

  // 2. Cube (36)
  M('kup', 'Küp', 'Cube', 1, false,
    '6 eşit kare yüzüyle geometrinin temel yapı taşı!',
    'Six equal square faces — the foundational building block of geometry!',
    [
      { tr: 'Zemine 1 kare koy.', en: 'Place 1 base square.', tiles: [sq([0, 0, 0], X, Z, C.b)] },
      { tr: '4 duvarı karelerle yükselt.', en: 'Raise 4 vertical wall squares.', tiles: tube(0, 0, 0, [C.r, C.y, C.g, C.p]) },
      { tr: 'Üstünü 1 kareyle kapat!', en: 'Close the top with 1 square!', tiles: [sq([0, 1, 0], X, Z, C.y)] },
    ]),

  // 3. Square Pyramid (36)
  M('piramit', 'Kare Piramit', 'Square Pyramid', 1, false,
    '1 kare taban ve 4 eşkenar üçgen: Mısır piramitlerinin geometrik modeli.',
    'One square base and 4 equilateral triangles.',
    [
      { tr: 'Zemine 1 kare koy.', en: 'Place 1 square on the floor.', tiles: [sq([0, 0, 0], X, Z, C.p)] },
      { tr: '4 kenara eşkenar üçgenleri takıp tepede birleştir.', en: 'Meet 4 equilateral triangles at the peak.', tiles: pyr(0, 0, 0, 'eskenar', [C.r, C.y, C.g, C.b]) },
    ]),

  // 4. Triangular Bipyramid J12 (36)
  M('ucgen_cift_piramit', 'Üçgen Çift Piramit (J12)', 'Triangular Bipyramid (J12)', 1, false,
    '6 eşkenar üçgenden oluşan, 12. Johnson cismi — iki tetrahedron taban tabana!',
    'Johnson solid J12: two regular tetrahedra joined base-to-base (6 triangles)!',
    (() => {
      const a = [0, H_TETRA, 0], b = [1, H_TETRA, 0], c = [0.5, H_TETRA, H_EQ_2D];
      const top = [0.5, 2 * H_TETRA, H_EQ_2D / 3], bot = [0.5, 0, H_EQ_2D / 3];
      return [
        { tr: '3 eşkenar üçgenle ters piramit tabanı kur.', en: 'Build the lower 3-triangle cone.', tiles: [
          tri('eskenar', a, b, bot, C.b), tri('eskenar', b, c, bot, C.t), tri('eskenar', c, a, bot, C.p),
        ] },
        { tr: 'Üstüne 3 eşkenar üçgenle üst piramidi kapat!', en: 'Cap with 3 upper equilateral triangles!', tiles: [
          tri('eskenar', a, b, top, C.y), tri('eskenar', b, c, top, C.o), tri('eskenar', c, a, top, C.r),
        ] },
      ];
    })()),

  // 5. Octahedron (36)
  M('oktahedron', 'Oktahedron (Elmas)', 'Regular Octahedron', 1, false,
    '8 eşkenar üçgenden oluşan düzgün sekizyüzlü Platonik cisim!',
    'An 8-faced Platonic diamond built solely from equilateral triangles!',
    (() => {
      const m = H_EQ_PYR, top = [0.5, 2 * m, 0.5], bot = [0.5, 0, 0.5];
      return [
        { tr: '4 eşkenar üçgenle ters piramit kâsesini kur.', en: 'Form an inverted 4-triangle pyramid bowl.', tiles: [
          tri('eskenar', [0, m, 0], [1, m, 0], bot, C.b), tri('eskenar', [0, m, 1], [0, m, 0], bot, C.p),
          tri('eskenar', [1, m, 1], [0, m, 1], bot, C.b), tri('eskenar', [1, m, 0], [1, m, 1], bot, C.p),
        ] },
        { tr: 'Üstünü 4 eşkenar üçgenle elmas gibi kapat!', en: 'Close the diamond with 4 upper triangles!', tiles: [
          tri('eskenar', [0, m, 0], [1, m, 0], top, C.y), tri('eskenar', [0, m, 1], [0, m, 0], top, C.g),
          tri('eskenar', [1, m, 1], [0, m, 1], top, C.y), tri('eskenar', [1, m, 0], [1, m, 1], top, C.g),
        ] },
      ];
    })()),

  // 6. Pentagonal Bipyramid J13 (72)
  M('besgen_cift_piramit', 'Beşgen Çift Piramit (J13)', 'Pentagonal Bipyramid (J13)', 2, false,
    '10 eşkenar üçgenle oluşturulan 5 köşeli yıldız kristali!',
    'A 10-triangle crystal formed by two pentagonal pyramids base-to-base!',
    (() => {
      const R = 1 / (2 * Math.sin(Math.PI / 5));
      const h = Math.sqrt(1 - R * R);
      return [
        { tr: '5 eşkenar üçgeni ters birleştirerek alt koniyi kur.', en: 'Join 5 equilateral triangles into the lower cone.', tiles: polyCone(5, 0, h, 0, 'eskenar', C.b, C.t, 0, true) },
        { tr: 'Üstüne 5 eşkenar üçgenle üst piramidi kapat!', en: 'Cap with 5 equilateral triangles on top!', tiles: polyCone(5, 0, h, 0, 'eskenar', C.y, C.o, 0, false) },
      ];
    })()),

  // 7. Square Antiprism (36)
  M('kare_antiprizma', 'Kare Antiprizma (Burgu)', 'Square Antiprism', 2, false,
    'Üst kare alt kareye göre 45° dönüktür! Yan duvarları 8 eşkenar üçgen oluşturur.',
    'The top square twists 45° relative to the base, linked by 8 equilateral triangles!',
    (() => {
      const ap = antiprismSides(4, 0, 0, 0, C.r, C.y);
      return [
        { tr: 'Zemine 1 kare koy.', en: 'Place 1 base square.', tiles: [{ type: 'kare', pts: ap.B, color: C.b }] },
        { tr: 'Yanlara zikzak 8 eşkenar üçgen yerleştir.', en: 'Zigzag 8 equilateral triangles around the base.', tiles: ap.tiles },
        { tr: 'Üstü 45° dönük 1 kareyle kapat!', en: 'Cap with the 45°-twisted top square!', tiles: [{ type: 'kare', pts: ap.T, color: C.g }] },
      ];
    })()),

  // 8. Elongated Square Bipyramid Crystal J15 (36)
  M('kristal_j15', 'Elmas Kristal (J15)', 'Elongated Crystal (J15)', 2, false,
    'Ortada 4 karelik küp gövde, alt ve üstte 4\'er eşkenar üçgenle sivri kristal!',
    'A cube waist capped above and below by 4-triangle pyramids!',
    (() => {
      const m = H_EQ_PYR;
      return [
        { tr: 'Alt 4 eşkenar üçgenle ters piramidi kur.', en: 'Form the inverted bottom pyramid (4 triangles).', tiles: [
          tri('eskenar', [0, m, 0], [1, m, 0], [0.5, 0, 0.5], C.t),
          tri('eskenar', [0, m, 1], [0, m, 0], [0.5, 0, 0.5], C.b),
          tri('eskenar', [1, m, 1], [0, m, 1], [0.5, 0, 0.5], C.t),
          tri('eskenar', [1, m, 0], [1, m, 1], [0.5, 0, 0.5], C.b),
        ] },
        { tr: 'Ortasına 4 karelik kristal gövdesini çık.', en: 'Add the 4-square waist around the middle.', tiles: tube(0, m, 0, [C.p, C.b, C.p, C.b]) },
        { tr: 'Üstünü 4 eşkenar üçgenle kapat!', en: 'Top it with 4 equilateral triangles!', tiles: pyr(0, m + 1, 0, 'eskenar', [C.y, C.k, C.y, C.k]) },
      ];
    })()),

  // 9. Cuboctahedron (36)
  M('kuboktahedron', 'Küboktahedron (14 Yüzlü)', 'Cuboctahedron (14-Face)', 2, false,
    '6 kare ve 8 eşkenar üçgenden oluşan kusursuz Arşimet cismi! 36 parçalık sette bile kurulur.',
    'A stunning Archimedean solid made of 6 squares and 8 equilateral triangles!',
    splitSteps(buildCuboctahedron(), [
      ['Alt kare tabanı ve 4 üçgen yanağı yerleştir.', 'Place the bottom square and 4 angled triangles.'],
      ['Orta kuşağı 4 dik kareyle çevir.', 'Wrap the equator with 4 squares.'],
      ['Üst 4 üçgen ve tepe karesiyle topu kapat!', 'Close the top with 4 triangles and 1 square!'],
    ])),

  // 10. Square Cupola J4 (36)
  M('kare_kubbe_j4', 'Kare Kubbe (J4)', 'Square Cupola (J4)', 2, false,
    'Sekizgen taban üzerinde yükselen 5 kare ve 4 eşkenar üçgenlik şık mimari kubbe!',
    'An octagonal-base architectural dome made of 5 squares and 4 triangles!',
    splitSteps(buildRhombicuboctahedron(true), [
      ['4 eğimli kare ve 4 eşkenar üçgeni sekizgen çember gibi diz.', 'Arrange 4 slanted squares alternating with 4 triangles.'],
      ['Tepedeki açıklığı 1 kareyle kapat!', 'Seal the top opening with 1 square!'],
    ])),

  // 11. Small Rhombicuboctahedron (36/72 — 18 squares + 8 eq = 26 pieces! FITS 36 SET!)
  M('rombikuboktahedron', '26 Yüzlü Küre (Rombiküboktahedron)', '26-Face Rhombicuboctahedron', 3, false,
    'Manyetik blokların EFSANE ileri geometri modeli! 18 kare + 8 eşkenar üçgen = 36 sette bile yapılabilen gerçek bir küre!',
    'The legendary 26-face magnetic sphere: 18 squares + 8 triangles — even fits a 36-piece set!',
    splitSteps(buildRhombicuboctahedron(false), [
      ['Alt kâseyi (1 kare + 4 eğimli kare + 4 üçgen) kur.', 'Build the lower bowl (5 squares + 4 triangles).'],
      ['Orta ekvator kuşağını 8 dik kareyle sar.', 'Wrap the equatorial belt with 8 vertical squares.'],
      ['Üst kubbeyi 4 eğimli kare + 4 üçgen + 1 tepe karesiyle kapat!', 'Close the sphere with 5 squares and 4 triangles!'],
    ])),

  // 12. Gyroelongated Square Bipyramid J17 (72 — 16 equilateral triangles!)
  M('burgu_elmas_j17', '16 Yüzlü Burgu Elmas (J17)', '16-Face Twisted Diamond (J17)', 3, false,
    'Sadece 16 eşkenar üçgenle yapılan nefes kesici deltahedron!',
    'A breathtaking 16-face deltahedron built purely from equilateral triangles!',
    (() => {
      const m = H_EQ_PYR;
      const ap = antiprismSides(4, 0, m, 0, C.b, C.p);
      const R = 1 / Math.SQRT2;
      const bot = [0, 0, 0], top = [0, m + ap.h + m, 0];
      const botPyr = Array.from({ length: 4 }, (_, i) => tri('eskenar', ap.B[i], ap.B[(i + 1) % 4], bot, C.t));
      const topPyr = Array.from({ length: 4 }, (_, i) => tri('eskenar', ap.T[i], ap.T[(i + 1) % 4], top, C.y));
      return [
        { tr: 'Alt 4 eşkenar üçgenle ters piramit kur.', en: 'Build the lower 4-triangle pyramid.', tiles: botPyr },
        { tr: 'Ortasına 8 eşkenar üçgenle burgu kemer (antiprizma) ekle.', en: 'Weave the 8-triangle antiprism belt around the middle.', tiles: ap.tiles },
        { tr: 'Üstünü 4 eşkenar üçgenle kapat!', en: 'Cap the top with 4 equilateral triangles!', tiles: topPyr },
      ];
    })()),

  // 13. Hexagonal Antiprism (72)
  M('altigen_antiprizma', 'Altıgen Burgu Prizma', 'Hexagonal Antiprism', 2, false,
    '12 eşkenar üçgenin zikzak birleşmesiyle oluşan büyüleyici burgu tambur!',
    'Twelve zigzagging equilateral triangles create a mesmerizing twisted drum!',
    (() => {
      const ap = antiprismSides(6, 0, 0, 0, C.r, C.y);
      const floor = Array.from({ length: 6 }, (_, i) => tri('eskenar', [0, 0, 0], ap.B[i], ap.B[(i + 1) % 6], C.b));
      return [
        { tr: '6 eşkenar üçgenle altıgen tabanı yere diz.', en: 'Lay a 6-triangle hexagonal base.', tiles: floor },
        { tr: 'Çevresine zikzak 12 eşkenar üçgenle burgu duvar ör!', en: 'Zigzag 12 equilateral triangles around the rim!', tiles: ap.tiles },
      ];
    })()),

  // 14. Pentagonal Prism (36)
  M('besgen_prizma', 'Beşgen Prizma', 'Pentagonal Prism', 1, false,
    '5 karenin 108° açıyla birleşerek oluşturduğu beşgen sütun!',
    'Five squares hinged at 108° form a crisp pentagonal prism!',
    [
      { tr: '5 kareyi halka gibi birleştirip beşgen prizmayı kur.', en: 'Join 5 squares into a pentagonal ring.', tiles: polyWalls(5, 0, 0, 0, C.p, C.k) },
      { tr: 'Üstüne 5 eşkenar üçgenle beşgen piramit kapat!', en: 'Cap it with 5 equilateral triangles!', tiles: polyCone(5, 0, 1, 0, 'eskenar', C.y, C.o) },
    ]),

  // 15. Hexagonal Prism Tower (72)
  M('katedral', '3 Katlı Altıgen Kule', '3-Story Hexagon Tower', 3, false,
    '3 katlı altıgen prizma silindirik bir kule görünümü verir.',
    'Stacking 3 hexagonal rings creates a towering cylindrical monument.',
    (() => {
      const V0 = polyVerts(6, 0, 0, 0);
      const floor = Array.from({ length: 6 }, (_, i) => tri('eskenar', [0, 0, 0], V0[i], V0[(i + 1) % 6], C.g));
      return [
        { tr: 'Altıgen zemini ve 1. kat duvarları kur.', en: 'Build the hexagonal floor and 1st floor walls.', tiles: [...floor, ...polyWalls(6, 0, 0, 0, C.b, C.p)] },
        { tr: '2. ve 3. katı 12 kareyle yükselt.', en: 'Stack floors 2 and 3 (12 squares).', tiles: [...polyWalls(6, 0, 1, 0, C.g, C.t), ...polyWalls(6, 0, 2, 0, C.y, C.o)] },
        { tr: 'Tepeyi 6 uzun üçgenle kubbe gibi kapat!', en: 'Close the summit with 6 tall triangles!', tiles: polyCone(6, 0, 3, 0, 'uzun', C.r, C.y) },
      ];
    })()),

  // 16. Octagonal Prism (72)
  M('sekizgen_prizma', 'Sekizgen Prizma Kubbe', 'Octagonal Prism Dome', 2, false,
    '8 karenin 135° açıyla birleştiği geniş sekizgen salon!',
    'Eight squares joined at 135° form an airy octagonal hall!',
    [
      { tr: '8 kareyi sekizgen halka şeklinde birleştir.', en: 'Ring 8 squares into an octagon.', tiles: polyWalls(8, 0, 0, 0, C.t, C.b) },
      { tr: 'Üstüne 2. sekizgen katı ve 8 uzun üçgen çatıyı ekle!', en: 'Stack a 2nd tier and cap with 8 tall triangles!', tiles: [
        ...polyWalls(8, 0, 1, 0, C.p, C.b), ...polyCone(8, 0, 2, 0, 'uzun', C.y, C.o),
      ] },
    ]),

  // 17. Regular Icosahedron — 20-Face Platonic Ball (108/144 — 20 equilateral triangles!)
  M('ikosahedron', 'İkosahedron (20 Yüzlü Top)', 'Regular Icosahedron (20-Face)', 3, false,
    '5 Platonik cismin en görkemlisi! Tam 20 eşkenar üçgenle kusursuz bir geometrik top!',
    'The crowning Platonic solid: 20 equilateral triangles forming a perfect geometric sphere!',
    splitSteps(buildIcosahedron(), [
      ['Alt 5 eşkenar üçgenle yıldız kâsesini kur.', 'Form the bottom 5-triangle cup.'],
      ['Orta kuşağı 10 eşkenar üçgenle zikzak ör.', 'Weave the 10-triangle equatorial zigzag belt.'],
      ['Son 5 eşkenar üçgenle 20 yüzlü topu kapat!', 'Seal the 20-face sphere with the top 5 triangles!'],
    ])),

  // 18. Pyramid Museum / 2-Tier Sierpinski (72)
  M('kedi_evi', 'Fraktal Piramit (2 Katlı)', 'Sierpinski Pyramid (2-Tier)', 2, false,
    'Dört küçük piramit bir araya gelerek büyük bir fraktal piramit oluşturur!',
    'Four small pyramids unite to support a 5th peak — real fractal geometry!',
    [
      { tr: '2×2 kare taban üzerine 4 eşkenar piramit kur (16 üçgen).', en: 'Build 4 small pyramids on a 2×2 square base.', tiles: [
        sq([0, 0, 0], X, Z, C.p), sq([1, 0, 0], X, Z, C.p), sq([0, 0, 1], X, Z, C.p), sq([1, 0, 1], X, Z, C.p),
        ...pyr(0, 0, 0, 'eskenar', C.b), ...pyr(1, 0, 0, 'eskenar', C.g),
        ...pyr(0, 0, 1, 'eskenar', C.y), ...pyr(1, 0, 1, 'eskenar', C.r),
      ] },
      { tr: '4 tepenin ortasına 1 kare köprü ve en üste sivri piramit ekle!', en: 'Bridge the 4 peaks with 1 square and crown with a tall spire!', tiles: [
        sq([0.5, H_EQ_PYR, 0.5], X, Z, C.o), ...pyr(0.5, H_EQ_PYR, 0.5, 'uzun', [C.o, C.y, C.o, C.y]),
      ] },
    ]),

  // 19. Grand 3-Tier Sierpinski Fractal Pyramid (144)
  M('dev_sierpinski', 'Dev 3 Katlı Fraktal Piramit', 'Grand 3-Tier Fractal Pyramid', 3, false,
    'İki 72\'lik setle kurulan matematik şaheseri: 9 taban piramidi üzerinde yükselen dev fraktal!',
    'A math masterpiece for two 72-piece sets: 9 base pyramids rising in 3 fractal tiers!',
    [
      { tr: '3×3 kare taban üzerine 4 köşe + 1 merkez piramidi kur.', en: 'Build 5 pyramids on a 3×3 base (corners + center).', tiles: [
        ...pyr(0, 0, 0, 'eskenar', C.b), ...pyr(2, 0, 0, 'eskenar', C.b),
        ...pyr(0, 0, 2, 'eskenar', C.b), ...pyr(2, 0, 2, 'eskenar', C.b),
        ...pyr(1, 0, 1, 'eskenar', C.y),
      ] },
      { tr: '2. kata 2×2 platform kareleri ve 4 orta piramit yerleştir.', en: 'Add the 2×2 mid-tier bridges and 4 second-tier pyramids.', tiles: [
        sq([0.5, H_EQ_PYR, 0.5], X, Z, C.g), sq([1.5, H_EQ_PYR, 0.5], X, Z, C.g),
        sq([0.5, H_EQ_PYR, 1.5], X, Z, C.g), sq([1.5, H_EQ_PYR, 1.5], X, Z, C.g),
        ...pyr(0.5, H_EQ_PYR, 0.5, 'eskenar', C.o), ...pyr(1.5, H_EQ_PYR, 0.5, 'eskenar', C.o),
        ...pyr(0.5, H_EQ_PYR, 1.5, 'eskenar', C.o), ...pyr(1.5, H_EQ_PYR, 1.5, 'eskenar', C.o),
      ] },
      { tr: 'Zirveye son kareyi ve sivri uzun üçgen tepesini koy!', en: 'Crown the fractal summit with a square and tall spire!', tiles: [
        sq([1, 2 * H_EQ_PYR, 1], X, Z, C.r), ...pyr(1, 2 * H_EQ_PYR, 1, 'uzun', C.r),
      ] },
    ]),

  // 20. Twisted Spiral Tower (72)
  M('burgu_kule', 'Spiral Burgu Kule', 'Twisted Spiral Tower', 3, false,
    'Her katı 22,5° dönerek göğe yükselen modern mimari burgu kule!',
    'A modern twisting skyscraper where each floor rotates 22.5°!',
    (() => {
      const floorAt = (k, col) => {
        const ang = k * (Math.PI / 8);
        const V = polyVerts(4, 0, k, 0, ang);
        const walls = Array.from({ length: 4 }, (_, i) => sq(V[i], sub(V[(i + 1) % 4], V[i]), Y, col));
        const roof = { type: 'kare', pts: V.map((p) => [p[0], k + 1, p[2]]), color: col };
        return [...walls, roof];
      };
      return [
        { tr: '1. ve 2. katı hafifçe döndürerek üst üste kur.', en: 'Stack floors 1 and 2 with a 22.5° twist.', tiles: [...floorAt(0, C.b), ...floorAt(1, C.t)] },
        { tr: '3. ve 4. katı aynı yönde döndürerek devam et.', en: 'Continue twisting floors 3 and 4.', tiles: [...floorAt(2, C.g), ...floorAt(3, C.y)] },
        { tr: '5. katı ve tepe piramidini ekle!', en: 'Add floor 5 and a top spire!', tiles: [...floorAt(4, C.o), ...polyCone(4, 0, 5, 0, 'uzun', C.r, C.p, Math.PI / 2)] },
      ];
    })()),

  // 21. Magic Folding Cube Net (36)
  M('kup_acinimi', 'Sihirli Küp Açınımı (2D→3D)', 'Magic Folding Cube Net', 1, true,
    'Yere haç şeklinde diz, ortasından yukarı çek — anında kendi kendine küp olur!',
    'Lay this cross flat on the floor, then pull up — it snaps magically into a cube!',
    [
      { tr: '4 kareyi dikey sütun halinde diz.', en: 'Place 4 squares in a vertical line.', tiles: [
        sq([1, 0, 0], X, Z, C.r), sq([1, 0, 1], X, Z, C.y), sq([1, 0, 2], X, Z, C.g), sq([1, 0, 3], X, Z, C.b),
      ] },
      { tr: '2. karenin sol ve sağına birer kare koy — şimdi ortadan yukarı çek!', en: 'Add 1 square on each side — now lift gently to fold a cube!', tiles: [
        sq([0, 0, 1], X, Z, C.p), sq([2, 0, 1], X, Z, C.o),
      ] },
    ]),

  // 22. Magic Folding Pyramid Net (36)
  M('piramit_acinimi', 'Sihirli Piramit Açınımı (2D→3D)', 'Magic Pyramid Net', 1, true,
    'Yerde yıldız gibi açılmış piramit: ortadaki kareden kaldırınca çat diye piramit olur!',
    'A flat star net that snaps instantly into a 3D pyramid when lifted!',
    [
      { tr: 'Ortaya 1 kare koy.', en: 'Place 1 square in the center.', tiles: [sq([0, 0, 0], X, Z, C.y)] },
      { tr: '4 kenarına eşkenar üçgenleri düz yatır — şimdi ortadan kaldır!', en: 'Lay 4 equilateral triangles around it — now lift to snap!', tiles: [
        tri('eskenar', [0, 0, 0], [1, 0, 0], [0.5, 0, -H_EQ_2D], C.r),
        tri('eskenar', [0, 0, 1], [1, 0, 1], [0.5, 0, 1 + H_EQ_2D], C.b),
        tri('eskenar', [0, 0, 0], [0, 0, 1], [-H_EQ_2D, 0, 0.5], C.g),
        tri('eskenar', [1, 0, 0], [1, 0, 1], [1 + H_EQ_2D, 0, 0.5], C.p),
      ] },
    ]),

  // 23. Square Orthobicupola J28 (36/72)
  M('cift_kubbe_j28', 'Çift Kubbe Fener (J28)', 'Square Orthobicupola (J28)', 3, false,
    'İki kare kubbenin taban tabana birleştiği 18 yüzlü parlak matematik feneri!',
    'Two square cupolas joined base-to-base into an 18-face crystal lantern!',
    (() => {
      const top = buildRhombicuboctahedron(true);
      const h = 1 / Math.SQRT2;
      const bot = top.map((t) => ({
        ...t,
        pts: t.pts.map((p) => [p[0], -p[1] + h, p[2]]),
        color: t.type === 'kare' ? C.b : C.p,
      }));
      const shiftedTop = top.map((t) => ({
        ...t,
        pts: t.pts.map((p) => [p[0], p[1] + h, p[2]]),
      }));
      return [
        { tr: 'Alt ters kubbeyi (5 kare + 4 üçgen) kur.', en: 'Build the inverted lower cupola (5 squares + 4 triangles).', tiles: bot },
        { tr: 'Üst kubbeyi (5 kare + 4 üçgen) eşleştirerek kapat!', en: 'Align and snap the upper cupola on top!', tiles: shiftedTop },
      ];
    })()),

  // 24. Double Antiprism Crystal Tower (72)
  M('ikili_antiprizma', 'İkili Burgu Kristal', 'Double Antiprism Crystal', 3, false,
    'Üst üste iki kare antiprizma: 16 eşkenar üçgenle göz alıcı spiral sütun!',
    'Two stacked square antiprisms forming a 16-triangle spiral column!',
    (() => {
      const a1 = antiprismSides(4, 0, 0, 0, C.b, C.t);
      const a2 = antiprismSides(4, 0, a1.h, 0, C.p, C.k);
      // Rotate a2 by 45 deg so its bottom aligns with a1's top
      const a2Rot = a2.tiles.map((t) => ({ ...t, pts: t.pts.map((p) => rotY(p, Math.PI / 4)) }));
      return [
        { tr: 'Alt kare taban ve 1. kat 8 eşkenar üçgen burguyu kur.', en: 'Build the base and lower 8-triangle antiprism.', tiles: [{ type: 'kare', pts: a1.B, color: C.y }, ...a1.tiles] },
        { tr: 'Üstüne 2. kat 8 eşkenar üçgen burguyu ve tepe karesini kapat!', en: 'Stack the 2nd 8-triangle antiprism and top square!', tiles: [
          ...a2Rot, { type: 'kare', pts: a2.T.map((p) => rotY(p, Math.PI / 4)), color: C.y },
        ] },
      ];
    })()),

  // 25. Geometric Geodesic Pavilion (144)
  M('jeodezik_kubbe', 'Büyük Jeodezik Kubbe', 'Grand Geodesic Dome', 3, false,
    '10 kenarlı dev ongen duvar üzerinde yükselen görkemli bilim müzesi kubbesi!',
    'A grand 10-sided geodesic science pavilion built with two 72-piece sets!',
    (() => {
      const V0 = polyVerts(10, 0, 0, 0);
      const ap = antiprismSides(10, 0, 1, 0, C.t, C.b);
      return [
        { tr: '10 kareyi ongen çember halinde birleştir.', en: 'Join 10 squares into a grand decagon ring.', tiles: polyWalls(10, 0, 0, 0, C.b, C.p) },
        { tr: 'Üstüne 20 eşkenar üçgenle jeodezik burgu kuşağını ör.', en: 'Weave a 20-triangle geodesic antiprism ring above.', tiles: ap.tiles },
        { tr: 'Tepeyi 10 uzun üçgenle dev kubbe olarak kapat!', en: 'Crown the pavilion with 10 tall triangles!', tiles: polyCone(10, 0, 1 + ap.h, 0, 'uzun', C.y, C.o, Math.PI / 10) },
      ];
    })()),
];
