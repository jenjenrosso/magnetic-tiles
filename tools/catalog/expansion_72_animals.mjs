// 72-piece animals & nature expansion pack (22 models: 14 x 3D + 8 x 2D).
import {
  X, Y, Z, C, PAL, H_EQ_2D, H_EQ_PYR, L_TALL, H_TALL_2D, H_TALL_PYR,
  add, sub, mul, nrm, sq, tri, tube, rectWalls, floorGrid, pyr, gableX,
  polyVerts, polyWalls, polyCone, mosaicGrid, cleanSteps,
} from './geom.mjs';
import {
  mk72, stack, railX, railZ, hexFloor, cone, ring, gableAll, wallX, wallZ, deck,
  vSq, hSq,
} from './expansion_kit.mjs';

const A = (id, nameTr, nameEn, level, is2D, tipTr, tipEn, steps) =>
  mk72('hayvan', id, nameTr, nameEn, level, is2D, tipTr, tipEn, steps);

// A hollow box: floor + 4 walls + roof.
const box = (x, y, z, w, d, cf, cw, ct) => [
  ...floorGrid(x, y, z, w, d, cf),
  ...rectWalls(x, y, z, w, d, cw, cw),
  ...floorGrid(x, y + 1, z, w, d, ct),
];

// Four L-shaped legs at the corners of a w×d footprint.
const legs4 = (x, z, w, d, col, h = 1) => {
  const out = [];
  for (const [lx, lz] of [[x, z], [x + w, z], [x, z + d], [x + w, z + d]]) {
    for (let i = 0; i < h; i++) {
      out.push(wallX(lx, i, lz, col));
      out.push(wallZ(lx, i, lz, col));
    }
  }
  return out;
};

// Head = cube walls + a top square.
const head = (x, y, z, col) => [...tube(x, y, z, col), deck(x, y + 1, z, col)];

// A horizontal tail beam of n squares.
const tailX = (x, y, z, n, col) => Array.from({ length: n }, (_, i) => wallX(x - i, y, z, col));

// A forward neck plate standing on the body's top front edge.
const neckPlate = (x, y, z, n, col) => Array.from({ length: n }, (_, i) => sq([x, y + i, z], Y, X, col));

export const EXPANSION_ANIMAL_MODELS = [
  // ===================== 3D ANIMALS =====================
  // 1. Pterodactyl
  A('x72_pterodaktil', '3D Pterodaktil', '3D Pterodactyl', 2, false,
    'Deri kanatlar eşkenar ve uzun üçgenlerden; uzun üçgenin iki uzun kenarı tam 14 cm!',
    'Leathery wings from equilateral and tall triangles; the tall triangle\'s two long sides are exactly 14 cm!',
    [
      { tr: '2×1 gövde kutusunu kur (10 kare).', en: 'Build the 2×1 body box (10 squares).', tiles: box(0, 1, 0, 2, 1, C.g, C.o, C.y) },
      { tr: 'Öne kafa küpünü yerleştir (5 kare).', en: 'Place the head cube at the front (5 squares).', tiles: head(2, 1, 0, C.o) },
      { tr: 'İki yana 4 uzun üçgen kanat aç.', en: 'Spread 4 tall triangle wings on both sides.', tiles: [
        tri('uzun', [0, 1, 0], [1, 1, 0], [0.5, 1, -H_TALL_2D], C.p),
        tri('uzun', [1, 1, 0], [2, 1, 0], [1.5, 1, -H_TALL_2D], C.p),
        tri('uzun', [0, 1, 1], [1, 1, 1], [0.5, 1, 1 + H_TALL_2D], C.b),
        tri('uzun', [1, 1, 1], [2, 1, 1], [1.5, 1, 1 + H_TALL_2D], C.b),
      ] },
      { tr: 'Kanat uçlarına 2 eşkenar üçgen, arkaya kuyruk ekle.', en: 'Add 2 equilateral wing tips and a tail.', tiles: [
        tri('eskenar', [0.5, 1, -H_TALL_2D], [0.5, 1, -H_TALL_2D + 1], [0.5 + H_EQ_2D, 1, -H_TALL_2D + 0.5], C.y),
        tri('eskenar', [1.5, 1, 1 + H_TALL_2D], [1.5, 1, 1 + H_TALL_2D - 1], [1.5 + H_EQ_2D, 1, 1 + H_TALL_2D - 0.5], C.y),
        tri('uzun', [0, 1, 0], [0, 1, 1], [-H_TALL_2D, 1, 0.5], C.r),
      ] },
      { tr: 'Kafaya gaga üçgeni ve 2 yele üçgeni, alta 2 bacak karesi ekle!', en: 'Snap the beak, 2 crest triangles, and 2 legs!', tiles: [
        tri('eskenar', [3, 1, 0], [3, 1, 1], [3 + H_EQ_2D, 1, 0.5], C.y),
        tri('eskenar', [2, 2, 0], [2, 2, 1], [2 - H_EQ_2D, 2, 0.5], C.r),
        tri('eskenar', [2, 2, 1], [2, 2, 2], [2 - H_EQ_2D, 2, 1.5], C.r),
        wallX(0.5, 0, 0, C.o), wallX(0.5, 0, 1, C.o),
      ] },
    ]),

  // 2. Ankylosaurus
  A('x72_ankilozor', '3D Ankilozor', '3D Ankylosaurus', 3, false,
    'Zırhlı sırt, kuyruk topuzu ve altı diken: dinozorların yaşayan tankı!',
    'Armoured back, a tail club, and six spikes: the living tank of the dinosaurs!',
    [
      { tr: '3×2 gövde kutusunu kur (22 kare).', en: 'Build the 3×2 body box (22 squares).', tiles: box(0, 1, 0, 3, 2, C.g, C.o, C.y) },
      { tr: 'Dört bacağı L biçiminde kur (8 kare).', en: 'Build four L-shaped legs (8 squares).', tiles: legs4(0, 0, 3, 2, C.o) },
      { tr: 'Sırtın ön köşesine kafa küpünü oturt (5 kare).', en: 'Set the head cube on the front of the back (5 squares).', tiles: head(2, 2, 0.5, C.o) },
      { tr: 'Arkaya 2 kare kuyruk ve topuz üçgeni tak.', en: 'Add a 2-square tail and club triangle.', tiles: [
        ...tailX(-0.5, 1, 0.5, 2, C.y),
        tri('eskenar', [-1.5, 1, 0], [-1.5, 1, 1], [-1.5 - H_EQ_2D, 1, 0.5], C.p),
      ] },
      { tr: 'Sırta 6 eşkenar diken diz!', en: 'Line the back with 6 equilateral spikes!', tiles: [
        tri('eskenar', [0, 2, 0], [1, 2, 0], [0.5, 2 + H_EQ_2D, 0], C.p),
        tri('eskenar', [1, 2, 0], [2, 2, 0], [1.5, 2 + H_EQ_2D, 0], C.p),
        tri('eskenar', [2, 2, 0], [3, 2, 0], [2.5, 2 + H_EQ_2D, 0], C.p),
        tri('eskenar', [0, 2, 2], [1, 2, 2], [0.5, 2 + H_EQ_2D, 2], C.p),
        tri('eskenar', [1, 2, 2], [2, 2, 2], [1.5, 2 + H_EQ_2D, 2], C.p),
        tri('eskenar', [2, 2, 2], [3, 2, 2], [2.5, 2 + H_EQ_2D, 2], C.p),
      ] },
    ]),

  // 3. Mammoth
  A('x72_mamut', '3D Mamut', '3D Woolly Mammoth', 3, false,
    'Kıvrık hortum, iki uzun üçgen diş ve tüylü kulaklarla buzul çağının devi!',
    'A curling trunk, two tall-triangle tusks, and furry ears: the giant of the Ice Age!',
    [
      { tr: '3×2 gövde kutusunu kur (22 kare).', en: 'Build the 3×2 body box (22 squares).', tiles: box(0, 1, 0, 3, 2, C.o, C.r, C.y) },
      { tr: 'Dört kalın bacağı L biçiminde kur (8 kare).', en: 'Build four thick L-shaped legs (8 squares).', tiles: legs4(0, 0, 3, 2, C.o) },
      { tr: 'Sırtın önüne kafa küpünü oturt (5 kare).', en: 'Set the head cube at the front of the back (5 squares).', tiles: head(2, 2, 0.5, C.o) },
      { tr: 'Hortumu 2 kare ve 1 üçgenle aşağı kıvır.', en: 'Curl the trunk down with 2 squares and 1 triangle.', tiles: [
        wallX(3, 1, 0.5, C.r), wallX(3, 0, 0.5, C.r),
        tri('eskenar', [4, 0, 0], [4, 0, 1], [4 + H_EQ_2D, 0, 0.5], C.r),
      ] },
      { tr: 'İki uzun üçgen diş, 2 eşkenar kulak ve kuyruk ekle!', en: 'Add two tall tusks, 2 ears, and a tail!', tiles: [
        tri('uzun', [3, 0, 0], [3, 0, 1], [3 + H_TALL_2D, 0, 0.5], C.y),
        tri('uzun', [3, 1, 1], [3, 1, 0], [3 + H_TALL_2D, 1, 0.5], C.y),
        tri('eskenar', [2, 3, 0.5], [3, 3, 0.5], [2.5, 3 + H_EQ_2D, 0.5], C.p),
        tri('eskenar', [2, 3, 1.5], [3, 3, 1.5], [2.5, 3 + H_EQ_2D, 1.5], C.p),
        tri('eskenar', [0, 1, 0], [0, 1, 1], [-H_EQ_2D, 1, 0.5], C.p),
      ] },
    ]),

  // 4. Unicorn
  A('x72_tek_boynuzlu_at', '3D Tek Boynuzlu At', '3D Unicorn', 2, false,
    'Uzun üçgen boynuz ve renkli yele: masalların en zarif atı!',
    'A tall triangle horn and a rainbow mane: the most elegant horse of fairy tales!',
    [
      { tr: '2×1 gövde kutusunu kur (10 kare).', en: 'Build the 2×1 body box (10 squares).', tiles: box(0, 1, 0, 2, 1, C.k, C.p, C.y) },
      { tr: 'Dört bacağı L biçiminde kur (8 kare).', en: 'Build four L-shaped legs (8 squares).', tiles: legs4(0, 0, 2, 1, C.p) },
      { tr: 'Ön üst kenara 2 katlı boyun plakası dik.', en: 'Stand a 2-story neck plate on the front edge.', tiles: neckPlate(2, 2, 0, 2, C.k) },
      { tr: 'Kafa küpünü boynun üstüne oturt (5 kare).', en: 'Set the head cube on the neck (5 squares).', tiles: head(2, 4, 0, C.k) },
      { tr: 'Boynuzu 2 uzun üçgenle dik, yele 4 üçgen ve kuyruk ekle!', en: 'Stand the horn from 2 tall triangles, add a 4-triangle mane and tail!', tiles: [
        tri('uzun', [2, 5, 0], [3, 5, 0], [2.5, 5 + H_TALL_2D, 0], C.y),
        tri('uzun', [2, 5, 1], [3, 5, 1], [2.5, 5 + H_TALL_2D, 1], C.y),
        tri('eskenar', [2, 4, 0], [2, 4, 1], [2 - H_EQ_2D, 4, 0.5], C.r),
        tri('eskenar', [2, 3, 0], [2, 3, 1], [2 - H_EQ_2D, 3, 0.5], C.b),
        tri('eskenar', [3, 4, 0], [3, 4, 1], [3 + H_EQ_2D, 4, 0.5], C.g),
        tri('eskenar', [3, 5, 0], [3, 5, 1], [3 + H_EQ_2D, 5, 0.5], C.y),
        tri('uzun', [0, 2, 0], [0, 2, 1], [-H_TALL_2D, 2, 0.5], C.r),
      ] },
    ]),

  // 5. Kangaroo
  A('x72_kanguru', '3D Kanguru', '3D Kangaroo', 2, false,
    'Güçlü arka bacaklar ve denge kuyruğuyla zıplayan Avustralya simgesi!',
    'The hopping symbol of Australia, with powerful hind legs and a balancing tail!',
    [
      { tr: '2×1 gövde kutusunu kur (10 kare).', en: 'Build the 2×1 body box (10 squares).', tiles: box(0, 1, 0, 2, 1, C.o, C.y, C.o) },
      { tr: 'Dört bacağı L biçiminde kur (8 kare).', en: 'Build four L-shaped legs (8 squares).', tiles: legs4(0, 0, 2, 1, C.o) },
      { tr: 'Ön üst köşeye kafa küpünü oturt (5 kare).', en: 'Set the head cube on the front top (5 squares).', tiles: head(1, 2, 0, C.o) },
      { tr: 'Arkaya 2 kare denge kuyruğu uzat.', en: 'Extend a 2-square balancing tail.', tiles: [...tailX(-0.5, 1, 0.5, 2, C.y)] },
      { tr: 'İki kulak üçgeni ve karnına kese karesi ekle!', en: 'Add two ear triangles and a pouch square!', tiles: [
        tri('eskenar', [1, 3, 0], [2, 3, 0], [1.5, 3 + H_EQ_2D, 0], C.y),
        tri('eskenar', [1, 3, 1], [2, 3, 1], [1.5, 3 + H_EQ_2D, 1], C.y),
        wallX(1.5, 1, 1.02, C.y),
      ] },
    ]),

  // 6. Panda
  A('x72_panda', '3D Panda', '3D Panda', 2, false,
    'Yuvarlak gövde, siyah-beyaz kafa ve dört kulak: bambu ormanının sevimli sakini!',
    'A round body, black-and-white head, and four ears: the cute resident of the bamboo forest!',
    [
      { tr: '2×2 gövde kutusunu kur (16 kare).', en: 'Build the 2×2 body box (16 squares).', tiles: box(0, 1, 0, 2, 2, C.y, C.p, C.y) },
      { tr: 'Dört bacağı L biçiminde kur (8 kare).', en: 'Build four L-shaped legs (8 squares).', tiles: legs4(0, 0, 2, 2, C.p) },
      { tr: 'Üste kafa küpünü oturt (5 kare).', en: 'Set the head cube on top (5 squares).', tiles: head(0.5, 2, 0.5, C.y) },
      { tr: 'Dört eşkenar kulak ve 2 kol karesi ekle.', en: 'Add four equilateral ears and 2 arm squares.', tiles: [
        tri('eskenar', [0.5, 3, 0.5], [1.5, 3, 0.5], [1, 3 + H_EQ_2D, 0.5], C.p),
        tri('eskenar', [0.5, 3, 1.5], [1.5, 3, 1.5], [1, 3 + H_EQ_2D, 1.5], C.p),
        tri('eskenar', [0, 3, 0.5], [0, 3, 1.5], [-H_EQ_2D, 3, 1], C.p),
        tri('eskenar', [2, 3, 0.5], [2, 3, 1.5], [2 + H_EQ_2D, 3, 1], C.p),
        wallZ(2, 1, 0.5, C.p), wallZ(0, 1, 0.5, C.p),
      ] },
      { tr: 'Yüze 2 göz karesi ekle!', en: 'Add 2 eye squares to the face!', tiles: [wallX(0.5, 2.5, 1.52, C.p), wallX(1.5, 2.5, 1.52, C.p)] },
    ]),

  // 7. Crocodile
  A('x72_timsah', '3D Timsah', '3D Crocodile', 3, false,
    'Uzun gövde, sırt sivri pulları ve kıvrık kuyruk: nehirlerin sessiz avcısı!',
    'A long body, ridged back scales, and a curling tail: the silent hunter of the rivers!',
    [
      { tr: '4×1 uzun gövde kutusunu kur (18 kare).', en: 'Build the 4×1 long body box (18 squares).', tiles: box(0, 1, 0, 4, 1, C.g, C.t, C.g) },
      { tr: 'Öne 5 karelik kafa kutusunu ekle.', en: 'Add the 5-square head box at the front.', tiles: head(4, 1, 0, C.t) },
      { tr: 'Dört kısa bacağı L biçiminde tak (8 kare).', en: 'Attach four short L-shaped legs (8 squares).', tiles: legs4(0, 0, 4, 1, C.t) },
      { tr: 'Arkaya 2 uzun üçgen kuyruk uzat.', en: 'Stretch a 2-triangle tail at the back.', tiles: [
        tri('uzun', [0, 1, 0], [0, 1, 1], [-H_TALL_2D, 1, 0.5], C.g),
        tri('uzun', [0, 2, 0], [0, 2, 1], [-H_TALL_2D, 2, 0.5], C.g),
      ] },
      { tr: 'Sırta 6 sivri pul, ağza 2 diş üçgeni ekle!', en: 'Add 6 back ridges and 2 tooth triangles!', tiles: [
        tri('eskenar', [0, 2, 0], [1, 2, 0], [0.5, 2 + H_EQ_2D, 0], C.p),
        tri('eskenar', [1, 2, 0], [2, 2, 0], [1.5, 2 + H_EQ_2D, 0], C.p),
        tri('eskenar', [2, 2, 0], [3, 2, 0], [2.5, 2 + H_EQ_2D, 0], C.p),
        tri('eskenar', [0, 2, 1], [1, 2, 1], [0.5, 2 + H_EQ_2D, 1], C.p),
        tri('eskenar', [1, 2, 1], [2, 2, 1], [1.5, 2 + H_EQ_2D, 1], C.p),
        tri('eskenar', [2, 2, 1], [3, 2, 1], [2.5, 2 + H_EQ_2D, 1], C.p),
        tri('eskenar', [5, 1, 0], [5, 1, 1], [5 + H_EQ_2D, 1, 0.5], C.y),
        tri('eskenar', [5, 2, 0], [5, 2, 1], [5 + H_EQ_2D, 2, 0.5], C.y),
      ] },
    ]),

  // 8. Camel
  A('x72_deve', '3D Deve', '3D Camel', 2, false,
    'İki hörgüç yerine dört üçgen hörgüç ve uzun boyun: çölün dayanıklı gemisi!',
    'Four triangle humps and a long neck: the resilient ship of the desert!',
    [
      { tr: '3×1 gövde kutusunu kur (14 kare).', en: 'Build the 3×1 body box (14 squares).', tiles: box(0, 1, 0, 3, 1, C.o, C.y, C.o) },
      { tr: 'Dört bacağı L biçiminde kur (8 kare).', en: 'Build four long L-shaped legs (8 squares).', tiles: legs4(0, 0, 3, 1, C.o) },
      { tr: 'Ön üst kenara 2 katlı boyun plakası dik.', en: 'Stand a 2-story neck plate on the front edge.', tiles: neckPlate(3, 2, 0, 2, C.o) },
      { tr: 'Kafa küpünü boynun üstüne koy (5 kare).', en: 'Set the head cube on the neck (5 squares).', tiles: head(3, 4, 0, C.o) },
      { tr: 'Sırta 4 eşkenar hörgüç diz, arkaya kuyruk ekle!', en: 'Line 4 equilateral humps, then add the tail!', tiles: [
        tri('eskenar', [0, 2, 0], [1, 2, 0], [0.5, 2 + H_EQ_2D, 0], C.r),
        tri('eskenar', [1, 2, 0], [2, 2, 0], [1.5, 2 + H_EQ_2D, 0], C.r),
        tri('eskenar', [0, 2, 1], [1, 2, 1], [0.5, 2 + H_EQ_2D, 1], C.r),
        tri('eskenar', [1, 2, 1], [2, 2, 1], [1.5, 2 + H_EQ_2D, 1], C.r),
        tri('eskenar', [0, 1, 1], [0, 1, 0], [-H_EQ_2D, 1, 0.5], C.y),
      ] },
    ]),

  // 9. Flamingo
  A('x72_flamingo', '3D Flamingo', '3D Flamingo', 2, false,
    'S uzun boyun ve tek ayak üstünde duruş: pembe dansçının dengesi üçgenlerde!',
    'An S-shaped neck and one-legged stance: the pink dancer balances on triangles!',
    [
      { tr: '2×1 gövde kutusunu kur (10 kare).', en: 'Build the 2×1 body box (10 squares).', tiles: box(0, 1, 0, 2, 1, C.k, C.r, C.k) },
      { tr: 'İki ince bacağı 2 kareyle altına dik.', en: 'Stand two thin legs with 2 squares below.', tiles: [wallX(0.5, 0, 0, C.o), wallX(1.5, 0, 0, C.o)] },
      { tr: 'Ön üst kenara 3 katlı boyun plakası yükselt.', en: 'Raise a 3-story neck plate on the front edge.', tiles: neckPlate(2, 2, 0, 3, C.k) },
      { tr: 'Kafa için 2 kare ve 1 gaga üçgeni ekle.', en: 'Add 2 head squares and 1 beak triangle.', tiles: [
        wallX(2, 5, 0, C.k), wallZ(2, 5, 0, C.k),
        tri('eskenar', [3, 5, 0], [3, 5, 1], [3 + H_EQ_2D, 5, 0.5], C.o),
      ] },
      { tr: 'İki yana 4 eşkenar kanat ve kuyruk üçgeni tak!', en: 'Attach 4 wing triangles and a tail!', tiles: [
        tri('eskenar', [0, 1, 0], [1, 1, 0], [0.5, 1, -H_EQ_2D], C.r),
        tri('eskenar', [1, 1, 0], [2, 1, 0], [1.5, 1, -H_EQ_2D], C.r),
        tri('eskenar', [0, 1, 1], [1, 1, 1], [0.5, 1, 1 + H_EQ_2D], C.r),
        tri('eskenar', [1, 1, 1], [2, 1, 1], [1.5, 1, 1 + H_EQ_2D], C.r),
        tri('eskenar', [0, 1, 0], [0, 1, 1], [-H_EQ_2D, 1, 0.5], C.k),
      ] },
    ]),

  // 10. Horse
  A('x72_at', '3D At', '3D Horse', 2, false,
    'Uzun gövde, dört bacak, boyun ve kuyruk: çiftliğin en asil üyesi!',
    'Long body, four legs, a neck, and a tail: the noblest member of the farm!',
    [
      { tr: '3×1 gövde kutusunu kur (14 kare).', en: 'Build the 3×1 body box (14 squares).', tiles: box(0, 1, 0, 3, 1, C.y, C.o, C.y) },
      { tr: 'Dört bacağı L biçiminde kur (8 kare).', en: 'Build four L-shaped legs (8 squares).', tiles: legs4(0, 0, 3, 1, C.o) },
      { tr: 'Ön üst kenara 2 katlı boyun plakası dik.', en: 'Stand a 2-story neck plate on the front edge.', tiles: neckPlate(3, 2, 0, 2, C.y) },
      { tr: 'Kafa küpünü boynun üstüne koy (5 kare).', en: 'Set the head cube on the neck (5 squares).', tiles: head(3, 4, 0, C.y) },
      { tr: 'Yele için 2 üçgen, arkaya uzun kuyruk ekle!', en: 'Add a 2-triangle mane and a tall tail!', tiles: [
        tri('eskenar', [3, 3, 0], [3, 3, 1], [3 - H_EQ_2D, 3, 0.5], C.r),
        tri('eskenar', [3, 4, 1], [3, 4, 0], [3 - H_EQ_2D, 4, 0.5], C.r),
        tri('uzun', [0, 1, 0], [0, 1, 1], [-H_TALL_2D, 1, 0.5], C.p),
      ] },
    ]),

  // 11. Cow
  A('x72_inek', '3D İnek', '3D Dairy Cow', 3, false,
    'Benekli gövde, boynuzlar ve kuyruk: süt veren çiftlik dostu!',
    'A spotted body, horns, and a tail: the milk-giving farm friend!',
    [
      { tr: '3×2 gövde kutusunu kur (22 kare).', en: 'Build the 3×2 body box (22 squares).', tiles: box(0, 1, 0, 3, 2, C.y, C.p, C.y) },
      { tr: 'Dört bacağı L biçiminde kur (8 kare).', en: 'Build four L-shaped legs (8 squares).', tiles: legs4(0, 0, 3, 2, C.p) },
      { tr: 'Sırtın ön köşesine kafa küpünü oturt (5 kare).', en: 'Set the head cube at the front of the back (5 squares).', tiles: head(2, 2, 0.5, C.y) },
      { tr: 'İki boynuz üçgeni ve iki kulak dik üçgeni ekle.', en: 'Add two horn triangles and two ear right triangles.', tiles: [
        tri('eskenar', [2, 3, 0.5], [3, 3, 0.5], [2.5, 3 + H_EQ_2D, 0.5], C.o),
        tri('eskenar', [2, 3, 1.5], [3, 3, 1.5], [2.5, 3 + H_EQ_2D, 1.5], C.o),
        tri('dik', [2, 3, 0], [3, 3, 0], [2, 4, 0], C.r), tri('dik', [2, 3, 2], [3, 3, 2], [2, 4, 2], C.r),
      ] },
      { tr: 'Arkaya kuyruk karesi ve karın altına meme ekle!', en: 'Add a tail square and an udder!', tiles: [wallZ(-0.5, 1, 1, C.p), wallX(1.5, 0.5, 2.02, C.k)] },
    ]),

  // 12. Rooster
  A('x72_horoz', '3D Horoz', '3D Rooster', 2, false,
    'Kırmızı ibik, renkli kuyruk tüyleri ve sabah ötüşü: çiftliğin çalar saati!',
    'A red comb, colourful tail feathers, and a dawn crow: the farm\'s alarm clock!',
    [
      { tr: '2×1 gövde kutusunu kur (10 kare).', en: 'Build the 2×1 body box (10 squares).', tiles: box(0, 1, 0, 2, 1, C.y, C.o, C.y) },
      { tr: 'Ön üst köşeye kafa küpünü oturt (5 kare).', en: 'Set the head cube on the front top (5 squares).', tiles: head(1, 2, 0, C.r) },
      { tr: 'Arkaya 4 uzun üçgen kuyruk tüyü aç.', en: 'Fan 4 tall tail feathers at the back.', tiles: [
        tri('uzun', [0, 2, 0], [0, 2, 1], [-H_TALL_2D, 2, 0.5], C.b),
        tri('uzun', [0, 3, 0], [0, 3, 1], [-H_TALL_2D, 3, 0.5], C.g),
        tri('uzun', [0, 1, 0], [0, 1, 1], [-H_TALL_2D, 1, 0.5], C.p),
        tri('uzun', [0, 2, 1], [0, 2, 2], [-H_TALL_2D, 2, 1.5], C.y),
      ] },
      { tr: 'İbik için 4 eşkenar üçgen diz, gaga ekle.', en: 'Line a 4-triangle comb and add the beak.', tiles: [
        tri('eskenar', [1, 3, 0], [2, 3, 0], [1.5, 3 + H_EQ_2D, 0], C.r),
        tri('eskenar', [1, 3, 1], [2, 3, 1], [1.5, 3 + H_EQ_2D, 1], C.r),
        tri('eskenar', [1, 3, 0], [1, 3, 1], [1, 3 + H_EQ_2D, 0.5], C.r),
        tri('eskenar', [2, 3, 0], [2, 3, 1], [2, 3 + H_EQ_2D, 0.5], C.r),
        tri('eskenar', [2, 2, 0], [2, 2, 1], [2 + H_EQ_2D, 2, 0.5], C.y),
      ] },
      { tr: 'İki bacağı 4 kareyle altına dik!', en: 'Stand two legs with 4 squares below!', tiles: [wallX(0.5, 0, 0, C.o), wallX(1.5, 0, 0, C.o), wallX(0.5, 0, 1, C.o), wallX(1.5, 0, 1, C.o)] },
    ]),

  // 13. Polar Bear
  A('x72_kutup_ayisi', '3D Kutup Ayısı', '3D Polar Bear', 2, false,
    'Bembeyaz kürk, yuvarlak kulaklar ve buzdan evinde yaşayan dev kutup sakini!',
    'Snowy fur, round ears, and an icy home: the giant resident of the Arctic!',
    [
      { tr: '2×2 gövde kutusunu kur (16 kare).', en: 'Build the 2×2 body box (16 squares).', tiles: box(0, 1, 0, 2, 2, C.y, C.t, C.y) },
      { tr: 'Dört bacağı L biçiminde kur (8 kare).', en: 'Build four L-shaped legs (8 squares).', tiles: legs4(0, 0, 2, 2, C.t) },
      { tr: 'Üste kafa küpünü yerleştir (5 kare).', en: 'Place the head cube on top (5 squares).', tiles: head(0.5, 2, 0.5, C.y) },
      { tr: 'İki yana kulak üçgeni ve öne burun karesi ekle!', en: 'Add two ear triangles and a snout square!', tiles: [
        tri('eskenar', [0.5, 3, 0.5], [1.5, 3, 0.5], [1, 3 + H_EQ_2D, 0.5], C.t),
        tri('eskenar', [0.5, 3, 1.5], [1.5, 3, 1.5], [1, 3 + H_EQ_2D, 1.5], C.t),
        wallX(0.5, 2.5, 1.52, C.p),
      ] },
    ]),

  // 14. Frog
  A('x72_kurbaga', '3D Kurbağa', '3D Frog', 2, false,
    'İri gözler, uzun arka bacaklar ve geniş ağız: gölet kenarının zıplayan prensi!',
    'Big eyes, long hind legs, and a wide mouth: the jumping prince of the pond!',
    [
      { tr: '2×2 gövde kutusunu kur (16 kare).', en: 'Build the 2×2 body box (16 squares).', tiles: box(0, 1, 0, 2, 2, C.g, C.t, C.g) },
      { tr: 'Dört bacağı L biçiminde kur (8 kare).', en: 'Build four L-shaped legs (8 squares).', tiles: legs4(0, 0, 2, 2, C.g) },
      { tr: 'Üste kafa küpünü yerleştir (5 kare).', en: 'Place the head cube on top (5 squares).', tiles: head(0.5, 2, 0.5, C.g) },
      { tr: 'İki göz kutusunu kafa üstüne çıkar (8 kare).', en: 'Raise two eye cubes on the head (8 squares).', tiles: [...tube(0.5, 3, 0.5, C.y), ...tube(1.5, 3, 0.5, C.y)] },
      { tr: 'Ağza 2 eşkenar gülümseme ekle!', en: 'Add a 2-triangle smile!', tiles: [
        tri('eskenar', [0.5, 2, 1.5], [1.5, 2, 1.5], [1, 2 - H_EQ_2D, 1.5], C.r),
        tri('eskenar', [1, 2.5, 1.5], [2, 2.5, 1.5], [1.5, 2.5 - H_EQ_2D, 1.5], C.r),
      ] },
    ]),

  // ===================== 2D MOSAICS =====================
  // 15. Seahorse
  A('x72_denizati', '2D Denizatı', '2D Seahorse', 1, true,
    'Tek katlı mozaiklerde renkli kareler yan yana dizilerek denizatı silüeti oluşturur.',
    'Single-layer mosaics: colored squares line up into a seahorse silhouette.',
    [
      { tr: 'Denizatının kafasını ve hortumunu diz.', en: 'Lay the seahorse head and snout.', tiles: mosaicGrid([
        '....TT',
        '...TTT',
        '...TYT',
      ]) },
      { tr: 'Gövdeyi ve sırt yüzgecini karelerle ör.', en: 'Weave the body and dorsal fin with squares.', tiles: mosaicGrid([
        '..TTTT',
        '..TT..',
        '..TT..',
        '.TT...',
        '.TT...',
      ], {}, [], 0, 3) },
      { tr: 'Kıvrık kuyruğu ve pembe yüzgeci tamamla!', en: 'Finish the curled tail and pink fin!', tiles: mosaicGrid([
        'TT....',
        'TT..K.',
        '.TTK..',
        '..TT..',
      ], {}, [], 0, 7) },
    ]),

  // 16. Starfish
  A('x72_denizyildizi', '2D Denizyıldızı', '2D Starfish', 1, true,
    'Beş kollu yıldız deseni simetriyi öğretir: her kol merkeze eşit uzaklıkta!',
    'The five-armed star pattern teaches symmetry: every arm is equally far from the center!',
    [
      { tr: 'Merkez karesini yerleştir.', en: 'Place the center square.', tiles: mosaicGrid(['T'], {}, [], 2, 2) },
      { tr: 'Dört yöne birer kol uzat.', en: 'Extend one arm in each direction.', tiles: mosaicGrid([
        '.T.',
        'T.T',
        '.T.',
      ], {}, [], 1, 1) },
      { tr: 'Kolların uçlarını uzatıp yıldızı tamamla!', en: 'Extend the arm tips and complete the star!', tiles: mosaicGrid([
        '..T..',
        '.TTT.',
        'TTTTT',
        '.TTT.',
        '..T..',
      ]) },
    ]),

  // 17. Bee
  A('x72_ari', '2D Arı', '2D Bee', 1, true,
    'Sarı-mor çizgiler ve iki yan kanat: böceklerin en çalışkanı mozaikte!',
    'Yellow-and-purple stripes and two side wings: the busiest insect in mosaic!',
    [
      { tr: 'Arının altıgen gövde çizgilerini diz.', en: 'Lay the bee\'s striped body.', tiles: mosaicGrid([
        '..YY..',
        '.YYYY.',
        'YYPPYY',
      ]) },
      { tr: 'Gövdenin alt yarısını tamamla.', en: 'Complete the lower half of the body.', tiles: mosaicGrid([
        'YYPPYY',
        '.YYYY.',
        '..YY..',
      ], {}, [], 0, 3) },
      { tr: 'İki yana 4 eşkenar kanat ve 2 anten ekle!', en: 'Add 4 equilateral wings and 2 antennae!', tiles: [
        tri('eskenar', [0, 0, 2], [0, 0, 3], [-H_EQ_2D, 0, 2.5], C.t),
        tri('eskenar', [6, 0, 2], [6, 0, 3], [6 + H_EQ_2D, 0, 2.5], C.t),
        tri('eskenar', [0, 0, 3], [0, 0, 4], [-H_EQ_2D, 0, 3.5], C.b),
        tri('eskenar', [6, 0, 3], [6, 0, 4], [6 + H_EQ_2D, 0, 3.5], C.b),
        tri('dik', [1, 0, 0], [2, 0, 0], [1, 0, -1], C.p), tri('dik', [4, 0, 0], [5, 0, 0], [5, 0, -1], C.p),
      ] },
    ]),

  // 18. Spider
  A('x72_orumcek', '2D Örümcek', '2D Spider', 1, true,
    'Sekiz ince bacak ve yuvarlak gövde: ağ örmenin geometrisi simetride saklı!',
    'Eight thin legs and a round body: the geometry of web-spinning hides in symmetry!',
    [
      { tr: 'Örümceğin gövde merkezini diz.', en: 'Lay the spider\'s body center.', tiles: mosaicGrid([
        '..PPP..',
        '.PPPPP.',
        '..PPP..',
      ], {}, [], 1, 2) },
      { tr: 'Üstteki dört bacağı yanlara aç.', en: 'Spread the four upper legs.', tiles: mosaicGrid([
        '.P.....P.',
        '..P.P.P..',
        '...PPP...',
      ]) },
      { tr: 'Alttaki dört bacağı ekle ve gözleri koy!', en: 'Add the four lower legs and the eyes!', tiles: mosaicGrid([
        '...PPP...',
        '..P.P.P..',
        '.P.....P.',
      ], {}, [], 0, 4) },
    ]),

  // 19. Hedgehog
  A('x72_kirpi', '2D Kirpi', '2D Hedgehog', 1, true,
    'Dikenler üçgen, gövde karedir: doğa şekilleri birleştirerek kirpiyi kurar.',
    'Triangles for spines, squares for the body: nature builds the hedgehog by combining shapes.',
    [
      { tr: 'Kirpinin yuvarlak gövdesini karelerle ör.', en: 'Weave the hedgehog\'s round body.', tiles: mosaicGrid([
        '...GG...',
        '.GGGGG..',
        'GGGGGGG.',
        'GGGGGGGG',
        '.GGGGGG.',
      ]) },
      { tr: 'Küçük ayakları ve yüzü ekle.', en: 'Add the little feet and face.', tiles: mosaicGrid([
        '..YYYY..',
        '..Y..Y..',
      ], {}, [], 0, 5) },
      { tr: 'Sırtına 4 eşkenar diken dik!', en: 'Stand 4 equilateral spines on its back!', tiles: [
        tri('eskenar', [1, 0, 0], [2, 0, 0], [1.5, 0, -H_EQ_2D], C.p),
        tri('eskenar', [3, 0, 0], [4, 0, 0], [3.5, 0, -H_EQ_2D], C.p),
        tri('eskenar', [5, 0, 0], [6, 0, 0], [5.5, 0, -H_EQ_2D], C.p),
        tri('eskenar', [4, 0, 1], [5, 0, 1], [4.5, 0, 1 - H_EQ_2D], C.p),
      ] },
    ]),

  // 20. Parrot
  A('x72_papagan', '2D Papağan', '2D Parrot', 2, true,
    'Renkli tüyler ve kanca gaga: tropik ormanın konuşkan mozaiği!',
    'Colourful feathers and a hooked beak: the talkative mosaic of the tropical forest!',
    [
      { tr: 'Papağanın gövde ve baş silüetini diz.', en: 'Lay the parrot body and head silhouette.', tiles: mosaicGrid([
        '...R....',
        '..RRR...',
        '..RRRR..',
        '.KRRRR..',
        'KKRRRR..',
        '..RRRRR.',
      ]) },
      { tr: 'Kuyruk tüylerini uzat.', en: 'Extend the tail feathers.', tiles: mosaicGrid([
        '..RRRRR.',
        '...RRR..',
        '....RR..',
      ], {}, [], 0, 6) },
      { tr: 'Turuncu gagayı ve sarı ayakları tak!', en: 'Snap the orange beak and yellow feet!', tiles: mosaicGrid([
        '...YRR..',
        '...YY...',
      ], {}, [], 0, 9) },
    ]),

  // 21. Eagle
  A('x72_kartal', '2D Kartal', '2D Eagle', 2, true,
    'Açık kanatlar ve keskin bakış: gökyüzünün kralı tek kat mozaikte!',
    'Spread wings and a sharp gaze: the king of the sky in a single mosaic layer!',
    [
      { tr: 'Kartalın gövdesini ve başını diz.', en: 'Lay the eagle body and head.', tiles: mosaicGrid([
        '...BB...',
        '...BB...',
      ], {}, [], 0, 2) },
      { tr: 'İki büyük kanadı yanlara aç.', en: 'Spread the two great wings.', tiles: mosaicGrid([
        'BBBBBBBB',
        'BBBBBBBB',
      ], {}, [], 0, 2) },
      { tr: 'Kuyruk ve pençeleri ekle.', en: 'Add the tail and talons.', tiles: mosaicGrid([
        '...BB...',
        '..BBBB..',
        '...BB...',
        '...BB...',
      ], {}, [], 0, 4) },
      { tr: 'Kanat uçlarına 4 eşkenar tüy ekle!', en: 'Add 4 equilateral feather tips!', tiles: [
        tri('eskenar', [0, 0, 2], [1, 0, 2], [0.5, 0, 2 - H_EQ_2D], C.y),
        tri('eskenar', [7, 0, 2], [8, 0, 2], [7.5, 0, 2 - H_EQ_2D], C.y),
        tri('eskenar', [0, 0, 3], [1, 0, 3], [0.5, 0, 3 - H_EQ_2D], C.y),
        tri('eskenar', [7, 0, 3], [8, 0, 3], [7.5, 0, 3 - H_EQ_2D], C.y),
      ] },
    ]),

  // 22. Deer
  A('x72_geyik', '2D Geyik', '2D Deer', 2, true,
    'Uzun dallı boynuzlar ve ince bacaklar: ormanın zarif silüeti karelerle!',
    'Branching antlers and slender legs: the elegant forest silhouette in squares!',
    [
      { tr: 'Geyiğin gövdesini ve bacaklarını diz.', en: 'Lay the deer body and legs.', tiles: mosaicGrid([
        '..YYYYYY..',
        '..YYYYYY..',
      ], {}, [], 0, 4) },
      { tr: 'Uzun bacakları aşağı uzat.', en: 'Extend the long legs down.', tiles: mosaicGrid([
        '...Y..Y...',
        '...Y..Y...',
        '...Y..Y...',
      ], {}, [], 0, 6) },
      { tr: 'Başı ve dallı boynuzları yerleştir!', en: 'Place the head and branching antlers!', tiles: mosaicGrid([
        '..Y....Y..',
        '..YY..YY..',
        '...YYYY...',
        '...YYYY...',
      ], {}, [], 0, 0) },
    ]),
];
