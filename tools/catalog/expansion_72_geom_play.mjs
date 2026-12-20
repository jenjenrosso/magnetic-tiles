// 72-piece geometry & play expansion pack (18 geometry + 15 play models).
import {
  X, Y, Z, C, PAL, H_EQ_2D, H_EQ_PYR, L_TALL, H_TALL_2D, H_TALL_PYR, H_TETRA,
  add, sub, mul, nrm, sq, tri, tube, rectWalls, floorGrid, pyr, gableX,
  polyVerts, polyWalls, polyCone, mosaicGrid, cleanSteps,
} from './geom.mjs';
import {
  mk72, stack, railX, railZ, hexFloor, cone, ring, gableAll, wallX, wallZ, deck,
  vSq, hSq,
} from './expansion_kit.mjs';

const G = (id, nameTr, nameEn, level, is2D, tipTr, tipEn, steps) =>
  mk72('geometri', id, nameTr, nameEn, level, is2D, tipTr, tipEn, steps);

const P = (id, nameTr, nameEn, level, is2D, tipTr, tipEn, steps) =>
  mk72('oyun', id, nameTr, nameEn, level, is2D, tipTr, tipEn, steps);

// A hollow box: floor + 4 walls + roof.
const box = (x, y, z, w, d, cf, cw, ct) => [
  ...floorGrid(x, y, z, w, d, cf),
  ...rectWalls(x, y, z, w, d, cw, cw),
  ...floorGrid(x, y + 1, z, w, d, ct),
];

// Exact antiprism of n sides (side length 1): 2n equilateral lateral triangles.
function antiprism(n, cx, y, cz, c1 = C.b, c2 = C.p) {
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

// Equilateral pyramid cap over a horizontal unit square.
const pyramidOver = (Q, col = C.y) => {
  const c = [0, 1, 2].map((k) => Q.reduce((s, p) => s + p[k], 0) / 4);
  const apex = [c[0], c[1] + H_EQ_PYR, c[2]];
  return Q.map((p, i) => tri('eskenar', p, Q[(i + 1) % 4], apex, col));
};

// Regular tetrahedron cap over a horizontal equilateral triangle.
const tetraOver = (T, col = C.r) => {
  const c = [0, 1, 2].map((k) => T.reduce((s, p) => s + p[k], 0) / 3);
  const apex = [c[0], c[1] + H_TETRA, c[2]];
  return T.map((p, i) => tri('eskenar', p, T[(i + 1) % 3], apex, col));
};

const prism3 = () => {
  const a = [0, 0, 0], b = [1, 0, 0], c = [0.5, 0, H_EQ_2D];
  const up = (p) => add(p, Y);
  return {
    walls: [sq(a, sub(b, a), Y, C.b), sq(b, sub(c, b), Y, C.g), sq(c, sub(a, c), Y, C.y)],
    bottom: tri('eskenar', a, b, c, C.t),
    top: tri('eskenar', up(a), up(b), up(c), C.t),
    topVerts: [up(a), up(b), up(c)],
  };
};

export const EXPANSION_GEOMETRY_MODELS = [
  // 1. Hexagonal Prism
  G('x72_altigen_prizma', 'Altıgen Prizma', 'Hexagonal Prism', 2, false,
    'İki altıgen taban 12 eşkenar üçgenle, altı yan yüz 6 kareyle kurulur: Euler formülü F=8, K=18, V=12!',
    'Two hexagonal caps from 12 equilateral triangles and six square sides: Euler says F=8, E=18, V=12!',
    [
      { tr: 'Altı kare yan yüzü çember gibi diz.', en: 'Ring the six square side faces.', tiles: ring(6, 0, 0, 0, C.b, C.t) },
      { tr: 'Alt tabanı 6 eşkenar üçgenle kapat.', en: 'Close the bottom hexagon with 6 triangles.', tiles: hexFloor(0, 0, 0, C.g, C.t) },
      { tr: 'Üst tabanı 6 eşkenar üçgenle kapat!', en: 'Close the top hexagon with 6 triangles!', tiles: hexFloor(0, 1, 0, C.y, C.o) },
    ]),

  // 2. Octagonal Antiprism
  G('x72_sekizgen_antiprizma', 'Sekizgen Antiprizma', 'Octagonal Antiprism', 3, false,
    'Üst ve alt sekizgen 22,5° döndürülür; 16 eşkenar üçgen zikzak bir kuşak oluşturur.',
    'Top and bottom octagons twist by 22.5°; 16 equilateral triangles form a zigzag belt.',
    [
      { tr: 'Alt sekizgen kuşağın ilk 4 üçgenini diz.', en: 'Lay the first 4 triangles of the lower belt.', tiles: antiprism(8, 0, 0, 0, C.b, C.p).tiles.filter((_, i) => i % 2 === 0).slice(0, 4) },
      { tr: 'Alt kuşağın kalan 4 üçgenini tamamla.', en: 'Complete the remaining 4 lower triangles.', tiles: antiprism(8, 0, 0, 0, C.b, C.p).tiles.filter((_, i) => i % 2 === 0).slice(4) },
      { tr: 'Üst sekizgen kuşağın 8 üçgenini ekle!', en: 'Add the 8 triangles of the upper belt!', tiles: antiprism(8, 0, 0, 0, C.b, C.p).tiles.filter((_, i) => i % 2 === 1) },
    ]),

  // 3. Pentagonal Antiprism Tower
  G('x72_besgen_antiprizma_kule', 'Beşgen Antiprizma Kulesi', 'Pentagonal Antiprism Tower', 3, false,
    'Beşgen antiprizmanın 10 üçgeni üzerine 5 uzun üçgenlik taç: kristal bir kule!',
    'Ten antiprism triangles crowned by five tall triangles: a crystal tower!',
    [
      { tr: 'Beşgen antiprizmanın alt 5 üçgenini diz.', en: 'Lay the lower 5 antiprism triangles.', tiles: antiprism(5, 0, 0, 0, C.t, C.b).tiles.filter((_, i) => i % 2 === 0) },
      { tr: 'Üst 5 üçgeni ekleyerek kuşağı kapat.', en: 'Add the upper 5 triangles to close the belt.', tiles: antiprism(5, 0, 0, 0, C.t, C.b).tiles.filter((_, i) => i % 2 === 1) },
      { tr: 'Tepeye 5 uzun üçgenle sivri tacı tak!', en: 'Crown it with 5 tall triangles!', tiles: cone(5, 0, antiprism(5, 0, 0, 0).h, 0, 'uzun', C.y, C.r, Math.PI / 5) },
    ]),

  // 4. Gyroelongated Square Pyramid (J10)
  G('x72_gyro_kare_piramit', 'J10 Gyro-Uzatılmış Kare Piramit', 'Gyroelongated Square Pyramid (J10)', 3, false,
    'Kare antiprizma 8 üçgenle kurulur, üstüne 4 üçgenlik piramit oturur: Johnson J10!',
    'A square antiprism from 8 triangles topped by a 4-triangle pyramid: Johnson solid J10!',
    [
      { tr: 'Kare antiprizmanın alt kuşağını 4 üçgenle diz.', en: 'Lay the lower square-antiprism belt with 4 triangles.', tiles: antiprism(4, 0, 0, 0, C.b, C.t).tiles.filter((_, i) => i % 2 === 0) },
      { tr: 'Üst kuşağı 4 üçgenle tamamla.', en: 'Complete the upper belt with 4 triangles.', tiles: antiprism(4, 0, 0, 0, C.b, C.t).tiles.filter((_, i) => i % 2 === 1) },
      { tr: 'Üst kareye 4 üçgenlik piramidi oturt!', en: 'Top the upper square with a 4-triangle pyramid!', tiles: pyramidOver(antiprism(4, 0, 0, 0).T, C.y) },
    ]),

  // 5. Gyroelongated Square Bipyramid (J17)
  G('x72_gyro_ikiz_piramit', 'J17 Gyro-Uzatılmış Kare Çift Piramit', 'Gyroelongated Square Bipyramid (J17)', 3, false,
    'Tam 16 eşkenar üçgen: 8\'i antiprizma kuşağı, 4+4\'ü alt ve üst piramitler. 72 setin sınırında bir mücevher!',
    'Exactly 16 equilateral triangles: 8 antiprism belt + 4+4 pyramids. A jewel right at the 72-set limit!',
    [
      { tr: 'Alt kuşağı 4 üçgenle ve alt piramidi 4 üçgenle kur.', en: 'Build the lower belt (4) and lower pyramid (4).', tiles: [...antiprism(4, 0, 0, 0, C.p, C.b).tiles.filter((_, i) => i % 2 === 0), ...pyramidOver(antiprism(4, 0, 0, 0).B.map((p) => [p[0], p[1], p[2]]), C.t).map((t) => ({ ...t, pts: [...t.pts].reverse() }))] },
      { tr: 'Üst kuşağı 4 üçgenle tamamla.', en: 'Complete the upper belt with 4 triangles.', tiles: antiprism(4, 0, 0, 0, C.p, C.b).tiles.filter((_, i) => i % 2 === 1) },
      { tr: 'Üst piramidi 4 üçgenle kapat!', en: 'Close the upper pyramid with 4 triangles!', tiles: pyramidOver(antiprism(4, 0, 0, 0).T, C.y) },
    ]),

  // 6. Elongated Square Pyramid (J8)
  G('x72_uzun_kare_piramit', 'J8 Uzatılmış Kare Piramit', 'Elongated Square Pyramid (J8)', 2, false,
    'Küp gövde (6 kare) üzerine 4 üçgenlik piramit: Johnson J8 doğar!',
    'A cube body (6 squares) plus a 4-triangle pyramid gives Johnson solid J8!',
    [
      { tr: 'Küpün dört duvarını kur.', en: 'Build the cube\'s four walls.', tiles: tube(0, 0, 0, C.b) },
      { tr: 'Alt ve üst tabanı kapat.', en: 'Close the bottom and top.', tiles: [deck(0, 0, 0, C.t), deck(0, 1, 0, C.g)] },
      { tr: 'Üstüne 4 eşkenar üçgenlik piramidi oturt!', en: 'Top it with a 4-triangle pyramid!', tiles: pyr(0, 1, 0, 'eskenar', C.y) },
    ]),

  // 7. Elongated Triangular Pyramid (J7)
  G('x72_uzun_ucgen_piramit', 'J7 Uzatılmış Üçgen Piramit', 'Elongated Triangular Pyramid (J7)', 2, false,
    'Üçgen prizma 3 kare + 2 üçgenle kurulur, üstüne tetrahedron eklenir: J7!',
    'A triangular prism from 3 squares + 2 triangles, topped by a tetrahedron: J7!',
    [
      { tr: 'Üç kare yan yüzü kur.', en: 'Build the three square sides.', tiles: prism3().walls },
      { tr: 'Alt ve üst üçgen tabanı kapat.', en: 'Close the bottom and top triangles.', tiles: [prism3().bottom, prism3().top] },
      { tr: 'Üst üçgene 3 üçgenlik tetrahedron başlığı ekle!', en: 'Add a 3-triangle tetrahedron cap!', tiles: tetraOver(prism3().topVerts, C.r) },
    ]),

  // 8. Elongated Triangular Bipyramid (J14)
  G('x72_uzun_ucgen_ikiz', 'J14 Uzatılmış Üçgen Çift Piramit', 'Elongated Triangular Bipyramid (J14)', 3, false,
    'Üçgen prizmanın iki ucuna tetrahedron: 8 üçgen + 3 kare, simetrinin güzelliği!',
    'Tetrahedra on both ends of a triangular prism: 8 triangles + 3 squares of pure symmetry!',
    [
      { tr: 'Üç kare yan yüzü ve alt üçgeni kur.', en: 'Build the three square sides and the bottom triangle.', tiles: [...prism3().walls, prism3().bottom] },
      { tr: 'Üst üçgeni kapat, üstüne 3 üçgenlik başlık ekle.', en: 'Close the top and add a 3-triangle cap.', tiles: [prism3().top, ...tetraOver(prism3().topVerts, C.y)] },
      { tr: 'Alt tarafa ters 3 üçgenlik başlık tak!', en: 'Add an inverted 3-triangle cap below!', tiles: tetraOver(prism3().topVerts.map((p) => [p[0], 0, p[2]]), C.r).map((t) => ({ ...t, pts: [...t.pts].reverse() })) },
    ]),

  // 9. Elongated Square Bipyramid (J16)
  G('x72_uzun_kare_ikiz', 'J16 Uzatılmış Kare Çift Piramit', 'Elongated Square Bipyramid (J16)', 3, false,
    'Küpün hem üstüne hem altına kare piramit: 8 üçgen + 6 kare, kristal bir elmas!',
    'Square pyramids on both ends of a cube: 8 triangles + 6 squares, a crystal gem!',
    [
      { tr: 'Küpün dört duvarını ve üst tabanını kur.', en: 'Build the cube walls and top.', tiles: [...tube(0, 1, 0, C.b), deck(0, 2, 0, C.g)] },
      { tr: 'Üstüne 4 üçgenlik piramidi oturt.', en: 'Top it with a 4-triangle pyramid.', tiles: pyr(0, 2, 0, 'eskenar', C.y) },
      { tr: 'Altına ters piramidi ekle ve tabanı kapat!', en: 'Add the inverted pyramid below and close the base!', tiles: [...pyr(0, 0, 0, 'eskenar', C.r).map((t) => ({ ...t, pts: [...t.pts].reverse() })), deck(0, 1, 0, C.t)] },
    ]),

  // 10. Pentagonal Prism Bipyramid
  G('x72_besgen_prizma_piramit', 'Beşgen Prizma Çift Piramidi', 'Pentagonal Prism Bipyramid', 3, false,
    'Beş kare yan yüz, üstte ve altta beşer üçgen: 15 parçalık beşgen ikiz piramit!',
    'Five square sides plus five triangles above and below: a 15-piece pentagonal bipyramid!',
    [
      { tr: 'Beş kare yan yüzü diz.', en: 'Ring the five square sides.', tiles: ring(5, 0, 1, 0, C.b, C.t) },
      { tr: 'Üstüne 5 eşkenar üçgenlik külah tak.', en: 'Crown it with 5 equilateral triangles.', tiles: cone(5, 0, 2, 0, 'eskenar', C.y, C.r) },
      { tr: 'Altına ters 5 üçgenlik külah ekle!', en: 'Add an inverted 5-triangle cone below!', tiles: polyCone(5, 0, 1, 0, 'eskenar', C.y, C.r, 0, true) },
    ]),

  // 11. Hexagonal Antiprism Tower
  G('x72_altigen_antiprizma_kule', 'Altıgen Antiprizma Kulesi', 'Hexagonal Antiprism Tower', 3, false,
    '12 üçgenlik altıgen antiprizma ve 6 uzun üçgenlik çatı: 18 parça, tam bir kristal köşk!',
    'A 12-triangle hexagonal antiprism with a 6-tall-triangle roof: an 18-piece crystal pavilion!',
    [
      { tr: 'Altıgen antiprizmanın alt 6 üçgenini diz.', en: 'Lay the lower 6 antiprism triangles.', tiles: antiprism(6, 0, 0, 0, C.b, C.p).tiles.filter((_, i) => i % 2 === 0) },
      { tr: 'Üst 6 üçgeni ekle.', en: 'Add the upper 6 triangles.', tiles: antiprism(6, 0, 0, 0, C.b, C.p).tiles.filter((_, i) => i % 2 === 1) },
      { tr: 'Tepeye 6 uzun üçgenle külah çatıyı kapat!', en: 'Close the conical roof with 6 tall triangles!', tiles: cone(6, 0, antiprism(6, 0, 0, 0).h, 0, 'uzun', C.r, C.y, Math.PI / 6) },
    ]),

  // 12. Octagonal Pavilion
  G('x72_sekizgen_cadir', 'Sekizgen Çardak', 'Octagonal Pavilion', 2, false,
    'Sekiz kare duvar ve sekiz uzun üçgen çatı: 72 setin 8 uzun üçgenini tam kullanan zarif köşk!',
    'Eight square walls and eight tall roof triangles: a graceful kiosk using all 8 tall triangles of the 72 set!',
    [
      { tr: 'Sekizgen duvarın ilk 4 karesini diz.', en: 'Ring the first 4 walls of the octagon.', tiles: ring(8, 0, 0, 0, C.b, C.g).slice(0, 4) },
      { tr: 'Kalan 4 duvarı tamamla.', en: 'Complete the remaining 4 walls.', tiles: ring(8, 0, 0, 0, C.b, C.g).slice(4) },
      { tr: 'Sekiz uzun üçgenle sivri çatıyı kapat!', en: 'Close the pointed roof with eight tall triangles!', tiles: cone(8, 0, 1, 0, 'uzun', C.r, C.y) },
    ]),

  // 13. Triangular Prism
  G('x72_ucgen_prizma', 'Üçgen Prizma', 'Triangular Prism', 1, false,
    '3 kare yan yüz ve 2 üçgen taban: en basit prizmada bile Euler bağıntısı çalışır!',
    '3 square sides and 2 triangle caps: Euler\'s formula works even in the simplest prism!',
    [
      { tr: 'Üç kare yan yüzü dik.', en: 'Stand the three square sides.', tiles: prism3().walls },
      { tr: 'Alt üçgeni kapat.', en: 'Close the bottom triangle.', tiles: [prism3().bottom] },
      { tr: 'Üst üçgeni kapat!', en: 'Close the top triangle!', tiles: [prism3().top] },
    ]),

  // 14. T-Net of the Cube (2D)
  G('x72_t_acilimi', 'Küpün T Açınımı', 'T-Net of the Cube', 1, true,
    'Bir küpün 6 yüzü T şeklinde açılınca yine 6 karedir: alan değişmez, şekil değişir!',
    'Unfold a cube\'s 6 faces into a T: still 6 squares, same area, different shape!',
    [
      { tr: 'İlk iki kareyi sıraya koy.', en: 'Place the first two squares in a row.', tiles: [deck(0, 0, 0, C.b), deck(1, 0, 0, C.g)] },
      { tr: 'Sırayı iki kareyle uzat.', en: 'Extend the row with two squares.', tiles: [deck(2, 0, 0, C.y), deck(3, 0, 0, C.o)] },
      { tr: 'İkinci karenin üstüne bir, altına bir kare ekle!', en: 'Add one square above and one below the second!', tiles: [deck(1, 0, -1, C.p), deck(1, 0, 1, C.r)] },
    ]),

  // 15. Z-Net of the Cube (2D)
  G('x72_z_acilimi', 'Küpün Z Açınımı', 'Z-Net of the Cube', 1, true,
    'Z biçiminde kayan 6 kare: küpün en şaşırtıcı açınımlarından biri!',
    'Six squares sliding in a Z: one of the cube\'s most surprising nets!',
    [
      { tr: 'İlk iki kareyi üst sıraya koy.', en: 'Place the first two squares on the top row.', tiles: [deck(0, 0, 0, C.b), deck(1, 0, 0, C.t)] },
      { tr: 'Ortaya iki kareyi kaydırarak ekle.', en: 'Shift two squares into the middle.', tiles: [deck(1, 0, 1, C.g), deck(2, 0, 1, C.y)] },
      { tr: 'Son iki kareyi alt sıraya tamamla!', en: 'Finish the last two squares on the bottom!', tiles: [deck(2, 0, 2, C.p), deck(3, 0, 2, C.r)] },
    ]),

  // 16. Staircase Net of the Cube (2D)
  G('x72_merdiven_acilimi', 'Küpün Merdiven Açınımı', 'Staircase Net of the Cube', 2, true,
    'Merdiven gibi yükselen 6 kare; katlandığında görünmez bir küp olur!',
    'Six squares climbing like stairs; folded, they become an invisible cube!',
    [
      { tr: 'Basamakların ilk üç karesini diz.', en: 'Lay the first three stair squares.', tiles: [deck(0, 0, 0, C.b), deck(1, 0, 0, C.t), deck(1, 0, 1, C.g)] },
      { tr: 'İkinci basamağı ekle.', en: 'Add the second step.', tiles: [deck(2, 0, 1, C.y), deck(2, 0, 2, C.o)] },
      { tr: 'Son kareyle merdiveni tamamla!', en: 'Complete the staircase with the last square!', tiles: [deck(3, 0, 2, C.r)] },
    ]),

  // 17. Optical Spiral Staircase
  G('x72_optik_merdiven', '3D Optik Merdiven', '3D Optical Staircase', 3, false,
    'Merkez sütun etrafında dönen basamaklar: yukarı çıktıkça yön değişir, optik bir illüzyon!',
    'Steps spiraling around a central column: the direction turns as you climb, an optical illusion!',
    [
      { tr: 'Merkez sütunu 4 katlı kur (16 kare).', en: 'Build the central column 4 stories (16 squares).', tiles: stack(0, 0, 0, 4, C.b) },
      { tr: '1. ve 2. kat basamaklarını dışarı uzat.', en: 'Extend steps 1 and 2 outward.', tiles: [deck(1, 1, 0, C.y), deck(1, 2, 0, C.o)] },
      { tr: '3. ve 4. kat basamaklarını zıt yöne çevir.', en: 'Turn steps 3 and 4 the opposite way.', tiles: [deck(0, 3, 1, C.y), deck(0, 4, 1, C.o)] },
      { tr: 'Basamak uçlarına 4 korkuluk dik!', en: 'Stand 4 railing squares at the step tips!', tiles: [wallZ(2, 1, 0, C.p), wallZ(2, 2, 0, C.p), wallX(0, 3, 2, C.p), wallX(0, 4, 2, C.p)] },
    ]),

  // 18. Double Helix Tower
  G('x72_cift_burgu_kule', 'Çift Yönlü Burgu Kule', 'Double Helix Tower', 3, false,
    'İki sarmal şerit aynı eksende 60° kayarak yükselir: DNA\'nın manyetik hali!',
    'Two helical ribbons climb the same axis, offset by 60°: DNA in magnetic tiles!',
    [
      { tr: '2×2 tabanı 4 kareyle kur.', en: 'Build the 2×2 base with 4 squares.', tiles: floorGrid(0, 0, 0, 2, 2, C.g, C.t) },
      { tr: '1. ve 2. kat sarmal duvarlarını 4 kareyle çevir.', en: 'Turn helix walls for levels 1 and 2 with 4 squares.', tiles: [
        sq([0.5, 1, 0.5], [1, 0, 0], Y, C.b), sq([0.5, 1, 0.5], [-1, 0, 0], Y, C.r),
        sq([0.5, 2, 0.5], [Math.cos(Math.PI / 3), 0, Math.sin(Math.PI / 3)], Y, C.b),
        sq([0.5, 2, 0.5], [-Math.cos(Math.PI / 3), 0, -Math.sin(Math.PI / 3)], Y, C.r),
      ] },
      { tr: '3. ve 4. katı 60° daha döndürerek ekle.', en: 'Add levels 3 and 4 rotated another 60°.', tiles: [
        sq([0.5, 3, 0.5], [Math.cos(2 * Math.PI / 3), 0, Math.sin(2 * Math.PI / 3)], Y, C.b),
        sq([0.5, 3, 0.5], [-Math.cos(2 * Math.PI / 3), 0, -Math.sin(2 * Math.PI / 3)], Y, C.r),
        sq([0.5, 4, 0.5], [0, 0, 1], Y, C.b), sq([0.5, 4, 0.5], [0, 0, -1], Y, C.r),
      ] },
      { tr: '5. ve 6. katı tamamla, tepeleri üçgenlerle bağla!', en: 'Finish levels 5 and 6 and cap with triangles!', tiles: [
        sq([0.5, 5, 0.5], [Math.cos(4 * Math.PI / 3), 0, Math.sin(4 * Math.PI / 3)], Y, C.b),
        sq([0.5, 5, 0.5], [-Math.cos(4 * Math.PI / 3), 0, -Math.sin(4 * Math.PI / 3)], Y, C.r),
        tri('eskenar', [0.5, 6, 0.5], [1.5, 6, 0.5], [1, 6 + H_EQ_2D, 0.5], C.y),
        tri('eskenar', [0.5, 6, 0.5], [0.5, 6, 1.5], [0.5, 6 + H_EQ_2D, 1], C.t),
      ] },
    ]),
];

export const EXPANSION_PLAY_MODELS = [
  // 1. Basketball Hoop
  P('x72_basketbol_potasi', 'Basketbol Potası', 'Basketball Hoop', 2, false,
    'Çemberin çapı 45 cm, top 24 cm: potaya girmek için tam 21 cm pay var!',
    'The rim is 45 cm across and the ball 24 cm: exactly 21 cm of room to score!',
    [
      { tr: '2×2 tabanı ser.', en: 'Lay the 2×2 base.', tiles: floorGrid(0, 0, 0, 2, 2, C.g, C.t) },
      { tr: 'Köşeden 3 katlı direği çıkar (12 kare).', en: 'Raise the 3-story pole from the corner (12 squares).', tiles: stack(0, 0, 0, 3, C.p) },
      { tr: 'Direğin üstüne 2×2 pano koy.', en: 'Place the 2×2 backboard on the pole.', tiles: [wallX(0, 2, 1, C.y), wallX(1, 2, 1, C.y), wallX(0, 3, 1, C.y), wallX(1, 3, 1, C.y)] },
      { tr: 'Öne 4 karelik çember kutusunu tak.', en: 'Attach the 4-square rim box at the front.', tiles: tube(0.5, 2.5, 2, C.r) },
      { tr: 'Çemberin altına 4 üçgen file ekle!', en: 'Add a 4-triangle net under the rim!', tiles: [
        tri('eskenar', [0.5, 2.5, 2], [0.5, 2.5, 3], [1, 2.5 - H_EQ_PYR, 2.5], C.t),
        tri('eskenar', [1.5, 2.5, 2], [1.5, 2.5, 3], [1, 2.5 - H_EQ_PYR, 2.5], C.t),
        tri('eskenar', [0.5, 2.5, 2], [1.5, 2.5, 2], [1, 2.5 - H_EQ_PYR, 2.5], C.t),
        tri('eskenar', [0.5, 2.5, 3], [1.5, 2.5, 3], [1, 2.5 - H_EQ_PYR, 2.5], C.t),
      ] },
    ]),

  // 2. Skateboard Ramp
  P('x72_kaykay_rampasi', 'Kaykay Rampası', 'Skateboard Ramp', 2, false,
    'Çeyrek boru rampasında eğim dik üçgenle hesaplanır: hipotenüs √2 = 10,6 cm!',
    'On a quarter-pipe the slope is a right triangle: the hypotenuse is √2 = 10.6 cm!',
    [
      { tr: '4×2 kaykay pisti zeminini kur (8 kare).', en: 'Build the 4×2 skate deck floor (8 squares).', tiles: floorGrid(0, 0, 0, 4, 2, C.o, C.y) },
      { tr: 'Yanlara 4 dik üçgen eğim duvarı dik.', en: 'Stand 4 right-triangle ramp walls on the sides.', tiles: [
        tri('dik', [0, 0, 0], [0, 1, 0], [1, 0, 0], C.p), tri('dik', [0, 0, 2], [0, 1, 2], [1, 0, 2], C.p),
        tri('dik', [4, 0, 0], [4, 1, 0], [3, 0, 0], C.p), tri('dik', [4, 0, 2], [4, 1, 2], [3, 0, 2], C.p),
      ] },
      { tr: 'Eğim yüzeyini 3 kareyle rampa yap.', en: 'Make the ramp surface from 3 squares.', tiles: [
        sq([0.5, 0.5, 0], [1, 0, 0], [0, 0.6, 0.8], C.t),
        sq([1.5, 0.5, 0], [1, 0, 0], [0, 0.6, 0.8], C.t),
        sq([2.5, 0.5, 0], [1, 0, 0], [0, 0.6, 0.8], C.t),
      ] },
      { tr: 'Üst platformu ve iki korkuluğu ekle.', en: 'Add the top platform and two rails.', tiles: [deck(3, 1, 0, C.b), deck(3, 1, 1, C.b), wallX(2, 1, 0, C.r), wallX(2, 1, 1, C.r)] },
      { tr: 'Rampaya süzülen kaykaycıyı 2 üçgenle yerleştir!', en: 'Place the gliding skater with 2 triangles!', tiles: [
        tri('eskenar', [1.5, 0.5, 0], [2.5, 0.5, 0], [2, 0.5 + H_EQ_2D, 0], C.r),
        tri('dik', [2, 0.5, 0], [2, 1.5, 0], [1, 0.5, 0], C.y),
      ] },
    ]),

  // 3. Swing Set
  P('x72_salincak', 'Bahçe Salıncağı', 'Garden Swing Set', 2, false,
    'A şeklinde iki ayak üçgenlerle sabitlenir; salıncak ipi yerçekimiyle hep dikey kalır!',
    'Two A-frame legs lock with triangles; the swing ropes always hang vertical under gravity!',
    [
      { tr: 'İki A-ayak için 4 dik üçgen kur.', en: 'Build 4 right triangles for two A-frames.', tiles: [
        tri('dik', [0, 0, 0], [1, 0, 0], [0, 1, 0], C.o), tri('dik', [0, 0, 0], [0, 0, 1], [0, 1, 0], C.o),
        tri('dik', [2, 0, 0], [1, 0, 0], [2, 1, 0], C.o), tri('dik', [2, 0, 1], [2, 0, 0], [2, 1, 0], C.o),
      ] },
      { tr: 'Üst kirişi 2 kareyle bağla.', en: 'Connect the top beam with 2 squares.', tiles: [deck(0.5, 1, 0, C.p), deck(1.5, 1, 0, C.p)] },
      { tr: 'İlk salıncağın iplerini ve oturağını tak.', en: 'Hang the first swing\'s ropes and seat.', tiles: [wallX(0.5, 0, 0.5, C.y), wallX(1.5, 0, 0.5, C.y), deck(0.5, 0.2, 0.5, C.r)] },
      { tr: 'İkinci salıncağı yanına ekle.', en: 'Add the second swing beside it.', tiles: [wallX(2, 0, 0.5, C.t), wallX(2, 0, 0, C.t), deck(1.5, 0.2, 0.5, C.b)] },
      { tr: 'Yana 4 üçgenlik tırmanma duvarı ekle!', en: 'Add a 4-triangle climbing wall!', tiles: [
        tri('eskenar', [3, 0, 0], [3, 0, 1], [3 + H_EQ_2D, 0, 0.5], C.g),
        tri('eskenar', [3, 0, 1], [3, 0, 2], [3 + H_EQ_2D, 0, 1.5], C.g),
        tri('eskenar', [3, 1, 0], [3, 1, 1], [3 + H_EQ_2D, 1, 0.5], C.t),
        tri('eskenar', [3, 1, 1], [3, 1, 2], [3 + H_EQ_2D, 1, 1.5], C.t),
      ] },
    ]),

  // 4. Seesaw
  P('x72_tahterevalli', 'Tahterevalli', 'Seesaw', 1, false,
    'Denge noktası ortada olduğu için iki tarafın ağırlığı eşit olunca tahta yatay kalır!',
    'With the pivot in the middle, equal weights on both sides keep the board level!',
    [
      { tr: 'Merkez direğini 2 katlı kur (8 kare).', en: 'Build the center post, 2 stories (8 squares).', tiles: stack(0, 0, 0, 2, C.p) },
      { tr: 'Üstüne 3 karelik denge tahtasını koy.', en: 'Place the 3-square balance board.', tiles: floorGrid(-1, 2, 0, 3, 1, C.y, C.o) },
      { tr: 'İki uca oturak karelerini ekle.', en: 'Add seat squares to both ends.', tiles: [deck(-1, 2, 0, C.r), deck(1, 2, 0, C.b)] },
      { tr: 'Tutamakları 2 dik üçgenle dik!', en: 'Stand the handles with 2 right triangles!', tiles: [
        tri('dik', [-1, 2, 1], [-1, 3, 1], [0, 2, 1], C.t), tri('dik', [2, 2, 1], [2, 3, 1], [1, 2, 1], C.t),
      ] },
    ]),

  // 5. Play Slide
  P('x72_oyun_kaydiragi', 'Oyun Kaydırağı', 'Playground Slide', 2, false,
    'Tırmanma merdiveni, güvenli kule ve eğimli kaydırak: parkın üçgen çatısı altında!',
    'A climbing ladder, a safe tower, and a sloped slide under the park\'s triangle roof!',
    [
      { tr: 'Kuleyi 2 katlı kur (8 kare).', en: 'Build the tower 2 stories high (8 squares).', tiles: stack(0, 0, 0, 2, C.b) },
      { tr: 'Kule platformunu 4 kareyle kapat.', en: 'Close the tower platform with 4 squares.', tiles: floorGrid(0, 2, 0, 2, 2, C.y, C.o) },
      { tr: 'Öne 3 karelik kaydırağı eğerek tak.', en: 'Attach the 3-square slide at a slope.', tiles: [
        sq([2, 1.5, 0.5], [1, 0, 0], [0, -0.5, 0.5 * Math.sqrt(3)], C.r),
        sq([3, 1.5, 0.5], [1, 0, 0], [0, -0.5, 0.5 * Math.sqrt(3)], C.y),
        sq([4, 1.5, 0.5], [1, 0, 0], [0, -0.5, 0.5 * Math.sqrt(3)], C.r),
      ] },
      { tr: 'Arkaya 4 karelik tırmanma merdiveni ekle.', en: 'Add a 4-square climbing ladder at the back.', tiles: [wallZ(-0.5, 0, 0, C.p), wallZ(-0.5, 1, 0, C.p), wallZ(-0.5, 0, 1, C.p), wallZ(-0.5, 1, 1, C.p)] },
      { tr: 'Kuleye 4 eşkenar üçgen çatı tak!', en: 'Cap the tower with a 4-triangle roof!', tiles: pyr(0, 2, 0, 'eskenar', C.g) },
    ]),

  // 6. Drum Kit
  P('x72_davul_seti', 'Davul Seti', 'Drum Kit', 3, false,
    'Bas davul altıgen gövdeyle, trampet ve ziller üstte: ritim geometrisi!',
    'A bass drum in a hexagonal shell, snare and cymbals above: the geometry of rhythm!',
    [
      { tr: 'Bas davulun 6 kare gövdesini diz.', en: 'Ring the bass drum with 6 squares.', tiles: ring(6, 0, 0, 0, C.r, C.o) },
      { tr: 'Davul yüzlerini 12 eşkenar üçgenle kapat.', en: 'Close both drum heads with 12 triangles.', tiles: [...hexFloor(0, 0, 0, C.y, C.o), ...hexFloor(0, 1, 0, C.y, C.o)] },
      { tr: 'Sağa trampet davulunu 4 duvarla kur.', en: 'Build the snare drum with 4 walls on the right.', tiles: tube(2, 1, 0, C.t) },
      { tr: 'İki zili 2 kareyle yukarı as.', en: 'Hang two cymbals with 2 squares above.', tiles: [hSq([-1, 2, 0], Math.PI / 6, C.y), hSq([1, 2, 1], Math.PI / 6, C.y)] },
      { tr: 'Zil direklerini ve bagetleri 4 üçgenle ekle!', en: 'Add cymbal stands and drumsticks with 4 triangles!', tiles: [
        wallZ(-1, 1, 0, C.p), wallZ(1, 1, 1, C.p),
        tri('dik', [-1, 2, 0], [-1, 3, 0], [0, 2, 0], C.k), tri('dik', [1, 2, 1], [1, 3, 1], [0, 2, 1], C.k),
        tri('dik', [0, 2, 0], [1, 2, 0], [0, 3, 0], C.b), tri('dik', [0, 2, 1], [1, 2, 1], [1, 3, 1], C.b),
      ] },
    ]),

  // 7. Camera
  P('x72_fotograf_makinesi', 'Fotoğraf Makinesi', 'Camera', 2, false,
    'Kutu gövde, silindirik lens ve flaş üçgeni: anı yakalayan mozaik makine!',
    'A boxy body, a barrel lens, and a flash triangle: the mosaic machine that catches moments!',
    [
      { tr: '2×1 gövde kutusunu kur (10 kare).', en: 'Build the 2×1 camera body (10 squares).', tiles: box(0, 0, 0, 2, 1, C.p, C.b, C.p) },
      { tr: 'Öne 4 karelik lens tüpünü tak.', en: 'Attach the 4-square lens barrel.', tiles: tube(2, 0, 0, C.t) },
      { tr: 'Lensin ucuna mercek karesi ekle.', en: 'Add the lens glass square.', tiles: [deck(2, 0, 0, C.y)] },
      { tr: 'Üste deklanşör ve flaş üçgeni koy!', en: 'Put the shutter and flash triangle on top!', tiles: [
        deck(1, 1, 0, C.r), tri('eskenar', [0, 1, 0], [0, 1, 1], [-H_EQ_2D, 1, 0.5], C.y),
      ] },
    ]),

  // 8. Laptop
  P('x72_dizustu_bilgisayar', 'Dizüstü Bilgisayar', 'Laptop', 2, false,
    'Klavye tabanı ve ekranı 90° açıyla birleşir; ekranın dik durmasını menteşe sağlar!',
    'The keyboard base and screen meet at 90°; the hinge keeps the screen upright!',
    [
      { tr: '2×1 klavye tabanını kur (5 kare).', en: 'Build the 2×1 keyboard base (5 squares).', tiles: [...floorGrid(0, 0, 0, 2, 1, C.p), ...rectWalls(0, 0, 0, 2, 1, C.p, C.p)] },
      { tr: 'Arkaya 2 katlı ekran duvarlarını dik.', en: 'Stand the 2-story screen walls at the back.', tiles: [wallX(0, 0, 1, C.b), wallX(1, 0, 1, C.b), wallX(0, 1, 1, C.b), wallX(1, 1, 1, C.b)] },
      { tr: 'Ekranın üstünü 2 kareyle kapat.', en: 'Close the top of the screen with 2 squares.', tiles: [deck(0, 2, 1, C.b), deck(1, 2, 1, C.b)] },
      { tr: 'Klavyeye 4 dik üçgen tuş grubu ekle!', en: 'Add 4 right-triangle key clusters!', tiles: [
        tri('dik', [0, 0, 0], [1, 0, 0], [0, 0, 1], C.y), tri('dik', [1, 0, 0], [1, 0, 1], [2, 0, 0], C.y),
        tri('dik', [0, 0, 1], [1, 0, 1], [0, 1, 1], C.y), tri('dik', [1, 0, 1], [1, 1, 1], [2, 0, 1], C.y),
      ] },
    ]),

  // 9. TV Unit
  P('x72_televizyon_unitesi', 'Televizyon Ünitesi', 'TV Unit', 2, false,
    'Geniş ekran, alt dolap ve ses çubuğu: salonun eğlence merkezi!',
    'A wide screen, a lower cabinet, and a soundbar: the living room entertainment center!',
    [
      { tr: '2×1 TV gövdesini kur (10 kare).', en: 'Build the 2×1 TV body (10 squares).', tiles: box(0, 0, 0, 2, 1, C.p, C.b, C.p) },
      { tr: 'Ön yüze 2 kare ekran yerleştir.', en: 'Place 2 screen squares on the front.', tiles: [wallX(0.5, 0.5, 1.02, C.t), wallX(1.5, 0.5, 1.02, C.t)] },
      { tr: 'Altına 4 karelik dolabı kur.', en: 'Build the 4-square cabinet below.', tiles: floorGrid(-1, -1, 0, 4, 1, C.y, C.o) },
      { tr: 'Öne ses çubuğunu ekle!', en: 'Add the soundbar in front!', tiles: [wallX(0, -0.5, 1, C.g)] },
    ]),

  // 10. Teapot & Cup
  P('x72_caydanligi_fincan', 'Çaydanlık & Fincan', 'Teapot & Cup', 3, false,
    'Altıgen çaydanlık gövdesi, kıvrık emzik ve yanında fincan: çay saati geometrisi!',
    'A hexagonal teapot body, a curved spout, and a cup beside it: tea-time geometry!',
    [
      { tr: 'Çaydanlığın 6 kare gövdesini diz.', en: 'Ring the teapot\'s 6 squares.', tiles: ring(6, 0, 0, 0, C.r, C.o) },
      { tr: 'Alt ve üst yüzleri 6\'şar üçgenle kapat.', en: 'Close the bottom and top with 6 triangles each.', tiles: [...hexFloor(0, 0, 0, C.y, C.o), ...hexFloor(0, 1, 0, C.y, C.o)] },
      { tr: 'Emziği 2 kare, kulpu 2 kareyle tak.', en: 'Attach the spout (2 squares) and handle (2 squares).', tiles: [wallX(1, 0.5, 1, C.y), wallX(1, 1.5, 1, C.y), wallX(-1, 0.5, 0, C.t), wallX(-1, 1.5, 0, C.t)] },
      { tr: 'Yanına fincanı ve tabağını kur.', en: 'Build the cup and saucer beside it.', tiles: [...tube(2, 0, 0, C.b), deck(2, 0, 0, C.t)] },
      { tr: 'Çaydanlığa 4 üçgen kapak ekle!', en: 'Add a 4-triangle lid to the teapot!', tiles: pyr(0, 1, 0, 'eskenar', C.g) },
    ]),

  // 11. Hamburger
  P('x72_hamburger', 'Kat Kat Hamburger', 'Stacked Hamburger', 2, false,
    'Ekmek, köfte, peynir ve marul katmanları: her katman farklı bir geometrik şekil!',
    'Bun, patty, cheese, and lettuce layers: each layer a different geometric shape!',
    [
      { tr: 'Alt ekmeği 2×2 dört kareyle diz.', en: 'Lay the bottom bun with four 2×2 squares.', tiles: floorGrid(0, 0, 0, 2, 2, C.o, C.y) },
      { tr: 'Köfte katmanını 2 kareyle üstüne koy.', en: 'Add the patty layer with 2 squares.', tiles: [deck(0, 1, 0, C.r), deck(1, 1, 0, C.r)] },
      { tr: 'Peynir köşelerini 4 dik üçgenle taşır.', en: 'Drape the cheese corners with 4 right triangles.', tiles: [
        tri('dik', [0, 1, 0], [1, 1, 0], [0, 1, 1], C.y), tri('dik', [2, 1, 0], [2, 1, 1], [1, 1, 0], C.y),
        tri('dik', [0, 1, 2], [0, 1, 1], [1, 1, 2], C.y), tri('dik', [2, 1, 2], [1, 1, 2], [2, 1, 1], C.y),
      ] },
      { tr: 'Marul yapraklarını 8 eşkenar üçgenle çevir.', en: 'Ring the lettuce with 8 equilateral triangles.', tiles: [
        tri('eskenar', [0, 2, 0], [1, 2, 0], [0.5, 2, -H_EQ_2D], C.g),
        tri('eskenar', [1, 2, 0], [2, 2, 0], [1.5, 2, -H_EQ_2D], C.g),
        tri('eskenar', [0, 2, 2], [1, 2, 2], [0.5, 2, 2 + H_EQ_2D], C.g),
        tri('eskenar', [1, 2, 2], [2, 2, 2], [1.5, 2, 2 + H_EQ_2D], C.g),
        tri('eskenar', [0, 2, 0], [0, 2, 1], [-H_EQ_2D, 2, 0.5], C.g),
        tri('eskenar', [0, 2, 1], [0, 2, 2], [-H_EQ_2D, 2, 1.5], C.g),
        tri('eskenar', [2, 2, 0], [2, 2, 1], [2 + H_EQ_2D, 2, 0.5], C.g),
        tri('eskenar', [2, 2, 1], [2, 2, 2], [2 + H_EQ_2D, 2, 1.5], C.g),
      ] },
      { tr: 'Üst ekmeği 4 üçgen kubbeyle kapat!', en: 'Cap the top bun with a 4-triangle dome!', tiles: pyr(0.5, 2, 0.5, 'eskenar', C.o) },
    ]),

  // 12. Pizza Tray
  P('x72_pizza_tepsisi', 'Pizza Tepsisi', 'Pizza Tray', 2, true,
    'Yuvarlak pizza 5×5 kareden köşeler kesilerek yapılır; biberler renkli karelerdir!',
    'A round pizza from a 5×5 square with cut corners; pepperoni are just colored squares!',
    [
      { tr: 'Hamur kenarını 7×7 dış halka olarak diz.', en: 'Lay the crust as the outer 7×7 ring.', tiles: mosaicGrid([
        '..RRR..',
        '.R...R.',
        'R.....R',
        'R.....R',
        'R.....R',
        '.R...R.',
        '..RRR..',
      ]) },
      { tr: 'İçini eritilmiş peynirle doldur.', en: 'Fill the inside with melted cheese.', tiles: mosaicGrid([
        '.......',
        '..YYY..',
        '.Y..YY.',
        '.YYYYY.',
        '.YY..Y.',
        '..YYY..',
        '.......',
      ]) },
      { tr: 'Üzerine 4 biber dilimi serp!', en: 'Scatter 4 pepperoni slices!', tiles: mosaicGrid([
        '.......',
        '.......',
        '..PP...',
        '.......',
        '...PP..',
        '.......',
        '.......',
      ]) },
    ]),

  // 13. Cupcake
  P('x72_cupcake', 'Kremalı Cupcake', 'Frosted Cupcake', 2, false,
    'Altıgen kağıt kap, üstünde koni kreması ve kiraz: tatlı bir geometri dersi!',
    'A hexagonal paper cup, a cone of frosting, and a cherry: a sweet geometry lesson!',
    [
      { tr: 'Altıgen kek kabını 6 kareyle diz.', en: 'Ring the hexagonal cupcake cup with 6 squares.', tiles: ring(6, 0, 0, 0, C.p, C.r) },
      { tr: 'Alt tabanı 6 üçgenle kapat.', en: 'Close the bottom with 6 triangles.', tiles: hexFloor(0, 0, 0, C.o, C.y) },
      { tr: 'Kremayı 4 üçgen koniyle sık.', en: 'Pipe the frosting as a 4-triangle cone.', tiles: pyr(0, 1, 0, 'eskenar', C.k) },
      { tr: 'En üste kiraz karesini koy!', en: 'Top it with the cherry square!', tiles: [deck(0, 1 + H_EQ_PYR, 0, C.r)] },
    ]),

  // 14. Umbrella
  P('x72_semsiye', 'Yağmur Şemsiyesi', 'Rain Umbrella', 2, false,
    'Altı uzun üçgen kanopi, altı kenar ve kıvrık sap: yağmurda açan geometrik çiçek!',
    'Six tall canopy triangles, six rim edges, and a curved handle: a geometric flower in the rain!',
    [
      { tr: 'Şemsiye sapını 3 kareyle dik.', en: 'Stand the umbrella shaft with 3 squares.', tiles: [sq([0, 0, 0], Y, Z, C.o), sq([0, 1, 0], Y, Z, C.o), sq([0, 2, 0], Y, Z, C.o)] },
      { tr: 'Kanopinin altıgen kenarını 6 kareyle çevir.', en: 'Ring the canopy rim with 6 squares.', tiles: ring(6, 0, 3, 0, C.b, C.t) },
      { tr: 'Kanopiyi 6 uzun üçgenle ört.', en: 'Cover the canopy with 6 tall triangles.', tiles: cone(6, 0, 3, 0, 'uzun', C.r, C.y) },
      { tr: 'Sapın altına kıvrık tutamaç üçgeni ekle!', en: 'Add the curved handle triangle at the bottom!', tiles: [tri('dik', [0, 0, 1], [0, -1, 1], [1, -1, 1], C.o)] },
    ]),

  // 15. Jewelry Box
  P('x72_mucevher_kutusu', 'Mücevher Kutusu', 'Jewelry Box', 2, false,
    'Kadife kutu, altın kilit ve içinde parıldayan 4 elmas üçgen!',
    'A velvet box, a golden lock, and 4 sparkling diamond triangles inside!',
    [
      { tr: '2×1 kutunun alt gövdesini kur (5 kare).', en: 'Build the lower half of the 2×1 box (5 squares).', tiles: [...floorGrid(0, 0, 0, 2, 1, C.p), ...rectWalls(0, 0, 0, 2, 1, C.p, C.b)] },
      { tr: 'İçine 4 elmas üçgeni yerleştir.', en: 'Place 4 diamond triangles inside.', tiles: [
        tri('eskenar', [0, 0, 0], [1, 0, 0], [0.5, 0, -H_EQ_2D], C.t),
        tri('eskenar', [1, 0, 0], [2, 0, 0], [1.5, 0, -H_EQ_2D], C.t),
        tri('eskenar', [0, 0, 0], [0, 0, 1], [-H_EQ_2D, 0, 0.5], C.t),
        tri('eskenar', [1, 0, 1], [2, 0, 1], [1.5, 0, 1 + H_EQ_2D], C.t),
      ] },
      { tr: 'Kapağı 5 kareyle menteşeden kapat.', en: 'Close the lid with 5 squares at the hinge.', tiles: [...floorGrid(0, 1, 0, 2, 1, C.y), ...rectWalls(0, 1, 0, 2, 1, C.y, C.o)] },
      { tr: 'Öne altın kilidi tak!', en: 'Snap the golden lock on the front!', tiles: [wallX(0.5, 0.5, 1.02, C.y), wallX(0.5, 1.5, 1.02, C.y)] },
    ]),
];
