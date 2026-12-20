import {
  X, Y, Z, C, PAL, H_EQ_2D, H_EQ_PYR, L_TALL, H_TALL_2D, H_TALL_PYR,
  add, sub, mul, nrm, sq, tri, tube, rectWalls, floorGrid, pyr, polyVerts, polyWalls, polyCone,
  mosaicGrid, splitSteps, cleanSteps,
} from './geom.mjs';

const M = (id, nameTr, nameEn, level, is2D, tipTr, tipEn, steps) => ({
  id, nameTr, nameEn, category: 'hayvan', level, is2D, tipTr, tipEn,
  steps: cleanSteps(steps),
});

export const ANIMAL_NATURE_MODELS = [
  // ================= 3D STANDING ANIMALS, DINOSAURS & CHARACTERS (16) =================
  // 1. Friendly Robot (72)
  M('robot', 'Arkadaş Robot', 'Friendly Robot', 2, false,
    'Küp bacaklar, geniş gövde ve antenli kafa ile kendi robot karakterini canlandır!',
    'Stack cube legs, a wide torso, and an antenna head to bring your robot to life!',
    [
      { tr: 'Sol ve sağ bacaklar için 2 ayrı küp sütun kur (8 kare).', en: 'Build left and right cube legs with a 1-square gap.', tiles: [
        ...tube(0, 0, 0, C.b), ...tube(2, 0, 0, C.b),
      ] },
      { tr: '3 karelik gövdeyi ve omuzları kur.', en: 'Build the 3-square-wide torso and shoulders.', tiles: [
        ...floorGrid(0, 1, 0, 3, 1, C.y), ...rectWalls(0, 1, 0, 3, 1, C.r, C.p), ...floorGrid(0, 2, 0, 3, 1, C.y),
      ] },
      { tr: 'Ortaya kafa küpünü, anten üçgenini ve 2 kol kanadını ekle!', en: 'Add the head cube, antenna triangle, and 2 right-triangle arms!', tiles: [
        ...tube(1, 2, 0, C.g), sq([1, 3, 0], X, Z, C.g),
        tri('eskenar', [1, 3, 0.5], [2, 3, 0.5], [1.5, 3 + H_EQ_2D, 0.5], C.y),
        tri('dik', [0, 2, 0.5], [0, 1, 0.5], [-1, 1, 0.5], C.o),
        tri('dik', [3, 2, 0.5], [3, 1, 0.5], [4, 1, 0.5], C.o),
      ] },
    ]),

  // 2. 3D Penguin (36)
  M('penguen_3d', '3D Sevimli Penguen', '3D Cute Penguin', 1, false,
    'Kutu gövde, turuncu sivri gaga ve iki yanda kanatlarla ayakta duran penguen!',
    'A standing penguin with pointy orange beak and side flippers!',
    [
      { tr: '2 katlı 1×1 gövdeyi ve tepeyi kur (9 kare).', en: 'Build the 2-story penguin body (9 squares).', tiles: [
        ...tube(0, 0, 0, C.b), ...tube(0, 1, 0, C.p), sq([0, 2, 0], X, Z, C.p),
      ] },
      { tr: 'İki yana dik üçgen kanatlar, öne turuncu gaga ve ayak ekle!', en: 'Attach side flippers, orange beak, and feet!', tiles: [
        tri('dik', [0, 1, 0.5], [0, 2, 0.5], [-1, 1, 0.5], C.b),
        tri('dik', [1, 1, 0.5], [1, 2, 0.5], [2, 1, 0.5], C.b),
        tri('eskenar', [0, 1.5, 1], [1, 1.5, 1], [0.5, 1.5, 1 + H_EQ_2D], C.o),
        tri('eskenar', [0, 0, 1], [1, 0, 1], [0.5, 0, 1 + H_EQ_2D], C.y),
      ] },
    ]),

  // 3. 3D Puppy Dog (36)
  M('kopek_3d', '3D Minik Köpek', '3D Puppy', 2, false,
    'Gövde, kafa, kulaklar ve dik kuyrukla masada duran sevimli köpek!',
    'A standing 3D puppy with perky ears and wagging tail!',
    [
      { tr: '2 karelik gövde kutusunu kur.', en: 'Build the 2-square body box.', tiles: [
        ...floorGrid(0, 0, 0, 2, 1, C.o), ...rectWalls(0, 0, 0, 2, 1, C.y, C.o), ...floorGrid(0, 1, 0, 2, 1, C.y),
      ] },
      { tr: 'Ön üste kafa küpünü yerleştir.', en: 'Place the head cube on the front.', tiles: [
        ...tube(1, 1, 0, C.o), sq([1, 2, 0], X, Z, C.o),
      ] },
      { tr: 'İki kulak üçgeni ve arkaya dik kuyruk ekle!', en: 'Add 2 triangular ears and an upright tail!', tiles: [
        tri('eskenar', [1, 2, 0], [2, 2, 0], [1.5, 2 + H_EQ_2D, 0], C.r),
        tri('eskenar', [1, 2, 1], [2, 2, 1], [1.5, 2 + H_EQ_2D, 1], C.r),
        tri('dik', [0, 1, 0.5], [1, 1, 0.5], [0, 2, 0.5], C.y),
      ] },
    ]),

  // 4. 3D Cat (36)
  M('kedi_3d', '3D Pamuk Kedi', '3D Kitty Cat', 2, false,
    'Sivri kedi kulakları ve uzun üçgen kuyruğuyla masanın tatlı kedisi.',
    'Pointed ears and a tall upright tail give this kitty instant charm.',
    [
      { tr: '2 karelik gövde kutusunu kur.', en: 'Build the 2-square cat body.', tiles: [
        ...floorGrid(0, 0, 0, 2, 1, C.k), ...rectWalls(0, 0, 0, 2, 1, C.p, C.k), ...floorGrid(0, 1, 0, 2, 1, C.p),
      ] },
      { tr: 'Öne kafa küpü, 2 sivri kulak ve arkaya uzun dik kuyruk tak!', en: 'Add the head cube, 2 perky ears, and tall tail!', tiles: [
        ...tube(1, 1, 0, C.k), sq([1, 2, 0], X, Z, C.k),
        tri('eskenar', [1, 2, 0], [1, 2, 1], [1, 2 + H_EQ_2D, 0.5], C.p),
        tri('eskenar', [2, 2, 0], [2, 2, 1], [2, 2 + H_EQ_2D, 0.5], C.p),
        tri('uzun', [0, 1, 0], [0, 1, 1], [-0.25, 1 + H_TALL_2D, 0.5], C.k),
      ] },
    ].map((s, i) => i === 1 ? {
      ...s,
      tiles: [
        ...tube(1, 1, 0, C.k), sq([1, 2, 0], X, Z, C.k),
        tri('eskenar', [1, 2, 0], [2, 2, 0], [1.5, 2 + H_EQ_2D, 0], C.p),
        tri('eskenar', [1, 2, 1], [2, 2, 1], [1.5, 2 + H_EQ_2D, 1], C.p),
        tri('uzun', [0, 1, 0], [0, 1, 1], [0, 1 + H_TALL_2D, 0.5], C.k),
      ],
    } : s)),

  // 5. 3D Snowman (72)
  M('kardan_adam', '3D Kardan Adam', '3D Snowman', 2, false,
    'Geniş 2×2 alt gövde, üstte kafa küpü ve renkli şapka!',
    'A chunky 2×2 snowball body topped with a cube head and bright hat!',
    [
      { tr: '2×2 alt gövdeyi ve tavanı kur (12 kare).', en: 'Build the wide 2×2 lower snowball.', tiles: [
        ...rectWalls(0, 0, 0, 2, 2, C.t, C.b), ...floorGrid(0, 1, 0, 2, 2, C.t),
      ] },
      { tr: 'Ortasına kafa küpünü ve kırmızı şapka piramidini koy.', en: 'Place the cube head and red pyramid hat.', tiles: [
        ...tube(0.5, 1, 0.5, C.b), sq([0.5, 2, 0.5], X, Z, C.r), ...pyr(0.5, 2, 0.5, 'eskenar', C.r),
      ] },
      { tr: 'İki yana dal kollar ve öne turuncu havuç burun ekle!', en: 'Add twig arms and a pointy orange carrot nose!', tiles: [
        tri('dik', [0, 1, 1], [0, 2, 1], [-1, 1, 1], C.o), tri('dik', [2, 1, 1], [2, 2, 1], [3, 1, 1], C.o),
        tri('eskenar', [0.5, 1.5, 1.5], [1.5, 1.5, 1.5], [1, 1.5, 1.5 + H_EQ_2D], C.o),
      ] },
    ]),

  // 6. 3D Pine Tree (36)
  M('cam_agaci', '3D Çam Ağacı', '3D Pine Tree', 2, false,
    'Gövde üzerinde açılan dallar ve uzun üçgen çam tepesi!',
    'A sturdy trunk supporting flaring branches and a tall green treetop!',
    [
      { tr: 'Turuncu gövde (4 kare) ve üstüne yeşil orta kat (4 kare) çık.', en: 'Stack the orange trunk and green mid-section.', tiles: [
        ...tube(0, 0, 0, C.o), ...tube(0, 1, 0, C.g),
      ] },
      { tr: '4 yana dal üçgenleri ve tepeye 4 uzun yeşil üçgen tak!', en: 'Add 4 flaring branch triangles and a 4-tall-triangle crown!', tiles: [
        tri('eskenar', [0, 1, 0], [1, 1, 0], [0.5, 1 + H_EQ_PYR, -0.5], C.g),
        tri('eskenar', [0, 1, 1], [1, 1, 1], [0.5, 1 + H_EQ_PYR, 1.5], C.g),
        tri('eskenar', [0, 1, 0], [0, 1, 1], [-0.5, 1 + H_EQ_PYR, 0.5], C.g),
        tri('eskenar', [1, 1, 0], [1, 1, 1], [1.5, 1 + H_EQ_PYR, 0.5], C.g),
        ...pyr(0, 2, 0, 'uzun', C.g),
      ] },
    ]),

  // 7. 3D Turtle (72)
  M('kaplumbaga_3d', '3D Dev Kaplumbağa', '3D Giant Turtle', 2, false,
    'Altıgen kubbe kabuğu, 4 ayağı ve başıyla sevimli kaplumbağa!',
    'A domed hexagonal shell with 4 flippers and head!',
    (() => {
      const V0 = polyVerts(6, 0, 0, 0);
      return [
        { tr: 'Altıgen kabuk duvarını (6 kare) ve kubbe üstünü (6 uzun üçgen) kur.', en: 'Build the hexagonal shell rim and 6-tall-triangle dome.', tiles: [
          ...polyWalls(6, 0, 0, 0, C.g, C.t), ...polyCone(6, 0, 1, 0, 'uzun', C.g, C.y),
        ] },
        { tr: 'Öne baş, arkaya kuyruk ve yanlara 4 ayak üçgeni ekle!', en: 'Attach head, tail, and 4 triangular turtle flippers!', tiles: [
          tri('eskenar', V0[0], V0[1], add(mul(add(V0[0], V0[1]), 0.5), mul(nrm(add(V0[0], V0[1])), H_EQ_2D)), C.y),
          tri('eskenar', V0[1], V0[2], add(mul(add(V0[1], V0[2]), 0.5), mul(nrm(add(V0[1], V0[2])), H_EQ_2D)), C.g),
          tri('eskenar', V0[2], V0[3], add(mul(add(V0[2], V0[3]), 0.5), mul(nrm(add(V0[2], V0[3])), H_EQ_2D)), C.g),
          tri('eskenar', V0[3], V0[4], add(mul(add(V0[3], V0[4]), 0.5), mul(nrm(add(V0[3], V0[4])), H_EQ_2D)), C.o),
          tri('eskenar', V0[4], V0[5], add(mul(add(V0[4], V0[5]), 0.5), mul(nrm(add(V0[4], V0[5])), H_EQ_2D)), C.g),
          tri('eskenar', V0[5], V0[0], add(mul(add(V0[5], V0[0]), 0.5), mul(nrm(add(V0[5], V0[0])), H_EQ_2D)), C.g),
        ] },
      ];
    })()),

  // 8. 3D Swan (72)
  M('kugu_3d', '3D Zarif Kuğu', '3D Graceful Swan', 2, false,
    'İki yana açılan kanatları ve yüksek boynuyla gölde yüzen kuğu!',
    'Spreading wings and a tall arched neck create a swimming swan!',
    [
      { tr: '2 karelik gövdeyi ve kuyruk üçgenini kur.', en: 'Build the 2-square body and pointed tail.', tiles: [
        ...floorGrid(0, 0, 0, 2, 1, C.t), ...rectWalls(0, 0, 0, 2, 1, C.b, C.t), ...floorGrid(0, 1, 0, 2, 1, C.b),
        tri('dik', [0, 1, 0.5], [1, 1, 0.5], [0, 2, 0.5], C.t),
      ] },
      { tr: 'Öne 2 katlı zarif boyun ve turuncu gagayı çık.', en: 'Raise the 2-story neck and orange beak.', tiles: [
        ...tube(1, 1, 0, C.t), ...tube(1, 2, 0, C.b), sq([1, 3, 0], X, Z, C.b),
        tri('eskenar', [2, 2, 0], [2, 2, 1], [2 + H_EQ_2D, 2.5, 0.5], C.o),
      ] },
      { tr: 'İki yana uzun üçgenlerle geniş kuğu kanatları aç!', en: 'Unfold wide tall-triangle wings on both sides!', tiles: [
        tri('uzun', [0, 1, 0], [1, 1, 0], [0.5, 1 + H_TALL_2D, 0], C.p),
        tri('uzun', [0, 1, 1], [1, 1, 1], [0.5, 1 + H_TALL_2D, 1], C.p),
      ] },
    ].map((s, i) => i === 1 ? {
      ...s,
      tiles: [
        ...tube(1, 1, 0, C.t), ...tube(1, 2, 0, C.b), sq([1, 3, 0], X, Z, C.b),
        tri('eskenar', [2, 2, 0], [2, 2, 1], [2 + H_EQ_2D, 2, 0.5], C.o),
      ],
    } : s)),

  // 9. 3D Giraffe (72)
  M('zurafa_3d', '3D Uzun Zürafa', '3D Tall Giraffe', 2, false,
    'Sarı-turuncu benekli gövde ve 3 kat göğe uzanan ince boyun!',
    'Spotted yellow-orange body with a soaring 3-story neck!',
    [
      { tr: 'Ön ve arka bacakları (8 kare) ve 2 karelik gövdeyi kur.', en: 'Build front and rear legs plus the 2-square body.', tiles: [
        ...tube(0, 0, 0, C.y), ...tube(2, 0, 0, C.y),
        ...floorGrid(0, 1, 0, 3, 1, C.o), ...rectWalls(0, 1, 0, 3, 1, C.y, C.o), ...floorGrid(0, 2, 0, 3, 1, C.y),
      ] },
      { tr: 'Ön tarafa 3 katlı çok uzun boyun ve 2 kulak üçgeni tak!', en: 'Raise the 3-story giraffe neck and add 2 ears!', tiles: [
        ...tube(2, 2, 0, C.o), ...tube(2, 3, 0, C.y), ...tube(2, 4, 0, C.o), sq([2, 5, 0], X, Z, C.y),
        tri('eskenar', [2, 5, 0], [3, 5, 0], [2.5, 5 + H_EQ_2D, 0], C.o),
        tri('eskenar', [2, 5, 1], [3, 5, 1], [2.5, 5 + H_EQ_2D, 1], C.o),
      ] },
    ]),

  // 10. 3D Elephant (72)
  M('fil_3d', '3D Büyük Fil', '3D Mighty Elephant', 3, false,
    'Geniş gövde, iki dev kulak karesi ve öne uzanan kıvrık hortum!',
    'Bulky body, huge flapping square ears, and long trunk!',
    [
      { tr: '4 köşe ayağını ve 2×2 geniş gövdeyi kur.', en: 'Build the sturdy legs and wide 2×2 body.', tiles: [
        ...tube(0, 0, 0, C.b), ...tube(2, 0, 0, C.b),
        ...floorGrid(0, 1, 0, 3, 1, C.p), ...rectWalls(0, 1, 0, 3, 1, C.b, C.p), ...floorGrid(0, 2, 0, 3, 1, C.b),
      ] },
      { tr: 'Öne kafa küpü, iki yana dev kulaklar ve hortum ekle!', en: 'Add the head cube, big square ears, and trunk!', tiles: [
        ...tube(2, 2, 0, C.b), sq([2, 3, 0], X, Z, C.b),
        sq([2, 2, -1], X, Y, C.p), sq([2, 2, 2], X, Y, C.p),
        sq([3, 2, 0], X, Z, C.t), sq([4, 1, 0], Z, Y, C.t),
      ] },
    ]),

  // 11. 3D Brachiosaurus (72)
  M('dinozor', 'Uzun Boyunlu Dinozor', 'Brachiosaurus', 3, false,
    'Uzun boyun, sırt dikenleri ve sivri kuyruk: bloklardan dev dinozor!',
    'Long neck, back spikes, and pointed tail make a classic dinosaur!',
    [
      { tr: 'Ön ve arka bacakları (8 kare) ve 3 karelik gövdeyi kur.', en: 'Build the legs and 3-square-long dino body.', tiles: [
        ...tube(0, 0, 0, C.g), ...tube(2, 0, 0, C.g),
        ...floorGrid(0, 1, 0, 3, 1, C.g), ...rectWalls(0, 1, 0, 3, 1, C.g, C.y), ...floorGrid(0, 2, 0, 3, 1, C.g),
      ] },
      { tr: 'Öne 2 katlı uzun boyun ve sırt dikenlerini çık.', en: 'Raise the 2-story neck and triangular back spikes.', tiles: [
        ...tube(2, 2, 0, C.g), ...tube(2, 3, 0, C.y), sq([2, 4, 0], X, Z, C.g),
        tri('eskenar', [0, 2, 0.5], [1, 2, 0.5], [0.5, 2 + H_EQ_2D, 0.5], C.o),
        tri('eskenar', [1, 2, 0.5], [2, 2, 0.5], [1.5, 2 + H_EQ_2D, 0.5], C.r),
      ] },
      { tr: 'Arkaya 4 uzun üçgenle sivri kuyruk tak!', en: 'Attach a 4-tall-triangle pointed tail!', tiles: [
        tri('uzun', [0, 1, 0], [0, 1, 1], [-H_TALL_PYR, 1.5, 0.5], C.g),
        tri('uzun', [0, 2, 0], [0, 2, 1], [-H_TALL_PYR, 1.5, 0.5], C.g),
        tri('uzun', [0, 1, 0], [0, 2, 0], [-H_TALL_PYR, 1.5, 0.5], C.y),
        tri('uzun', [0, 1, 1], [0, 2, 1], [-H_TALL_PYR, 1.5, 0.5], C.y),
      ] },
    ]),

  // 12. 3D Stegosaurus (72)
  M('stegosaurus', '3D Stegosaurus', '3D Stegosaurus', 3, false,
    'Sırtı boyunca çift sıra üçgen plakalarıyla meşhur zırhlı dinozor!',
    'Famous armored dino with a double row of triangular back plates!',
    [
      { tr: '4 bacak yerine iki güçlü ayak ve 4 karelik uzun gövde kur.', en: 'Build strong legs and a 4-square armored body.', tiles: [
        ...tube(0, 0, 0, C.t), ...tube(3, 0, 0, C.t),
        ...floorGrid(0, 1, 0, 4, 1, C.g), ...rectWalls(0, 1, 0, 4, 1, C.g, C.t), ...floorGrid(0, 2, 0, 4, 1, C.g),
      ] },
      { tr: 'Sırtın iki kenarına 8 eşkenar üçgen zırh plakası diz!', en: 'Line both edges of the back with 8 armored plates!', tiles: [
        tri('eskenar', [0, 2, 0], [1, 2, 0], [0.5, 2 + H_EQ_2D, 0], C.o),
        tri('eskenar', [1, 2, 0], [2, 2, 0], [1.5, 2 + H_EQ_2D, 0], C.y),
        tri('eskenar', [2, 2, 0], [3, 2, 0], [2.5, 2 + H_EQ_2D, 0], C.o),
        tri('eskenar', [3, 2, 0], [4, 2, 0], [3.5, 2 + H_EQ_2D, 0], C.y),
        tri('eskenar', [0, 2, 1], [1, 2, 1], [0.5, 2 + H_EQ_2D, 1], C.o),
        tri('eskenar', [1, 2, 1], [2, 2, 1], [1.5, 2 + H_EQ_2D, 1], C.y),
        tri('eskenar', [2, 2, 1], [3, 2, 1], [2.5, 2 + H_EQ_2D, 1], C.o),
        tri('eskenar', [3, 2, 1], [4, 2, 1], [3.5, 2 + H_EQ_2D, 1], C.y),
      ] },
      { tr: 'Arkaya sivri kuyruk ve öne küçük baş ekle.', en: 'Add a spiked tail and small head at the front.', tiles: [
        tri('uzun', [0, 1, 0], [0, 1, 1], [-H_TALL_PYR, 1.5, 0.5], C.g),
        tri('uzun', [0, 2, 0], [0, 2, 1], [-H_TALL_PYR, 1.5, 0.5], C.g),
        tri('eskenar', [4, 1, 0], [4, 1, 1], [4 + H_EQ_PYR, 1.5, 0.5], C.t),
        tri('eskenar', [4, 2, 0], [4, 2, 1], [4 + H_EQ_PYR, 1.5, 0.5], C.t),
      ] },
    ]),

  // 13. 3D Triceratops (72)
  M('triceratops', '3D Triceratops', '3D Triceratops', 3, false,
    'Geniş yaka kalkanı ve 3 boynuzuyla tarih öncesi kahraman!',
    'Wide protective neck frill and 3 fierce triangular horns!',
    [
      { tr: 'Güçlü gövdeyi ve bacakları kur.', en: 'Build the sturdy legs and 3-square body.', tiles: [
        ...tube(0, 0, 0, C.o), ...tube(2, 0, 0, C.o),
        ...floorGrid(0, 1, 0, 3, 1, C.r), ...rectWalls(0, 1, 0, 3, 1, C.o, C.r), ...floorGrid(0, 2, 0, 3, 1, C.o),
      ] },
      { tr: 'Öne kafa, 3 karelik geniş yaka kalkanı ve 3 boynuz üçgeni tak!', en: 'Attach the head, wide frill shield, and 3 horns!', tiles: [
        ...tube(3, 1, 0, C.r), sq([3, 2, 0], X, Z, C.r),
        sq([3, 2, -1], Z, Y, C.y), sq([3, 2, 0], Z, Y, C.y), sq([3, 2, 1], Z, Y, C.y),
        tri('uzun', [4, 2, 0], [4, 2, 1], [4 + H_TALL_2D, 2, 0.5], C.y),
        tri('eskenar', [4, 1, 0], [4, 2, 0], [4 + H_EQ_2D, 1.5, 0], C.y),
        tri('eskenar', [4, 1, 1], [4, 2, 1], [4 + H_EQ_2D, 1.5, 1], C.y),
      ] },
    ]),

  // 14. 3D T-Rex (108)
  M('trex', '3D Dev T-Rex', '3D Mighty T-Rex', 3, false,
    'İki dev ayak üzerinde dik duran, kocaman çeneli dinozorlar kralı!',
    'King of the dinosaurs standing upright on twin legs with huge jaws!',
    [
      { tr: '2 güçlü arka bacak (2\'şer kat yüksek) kur.', en: 'Build 2 tall rear T-Rex legs (2 stories each).', tiles: [
        ...tube(1, 0, 0, C.g), ...tube(1, 1, 0, C.g),
        ...tube(1, 0, 2, C.g), ...tube(1, 1, 2, C.g),
      ] },
      { tr: 'Gövdeyi 2×3 genişliğinde bacakların üstüne kur.', en: 'Build the broad torso across the legs.', tiles: [
        ...floorGrid(1, 2, 0, 2, 3, C.g, C.y), ...rectWalls(1, 2, 0, 2, 3, C.g, C.t), ...floorGrid(1, 3, 0, 2, 3, C.g),
      ] },
      { tr: 'Öne büyük T-Rex başını ve arkaya uzun denge kuyruğunu ekle!', en: 'Add the giant T-Rex head and balancing tail!', tiles: [
        ...tube(2, 3, 1, C.g), ...tube(3, 3, 1, C.r), sq([2, 4, 1], X, Z, C.g), sq([3, 4, 1], X, Z, C.g),
        ...tube(0, 2, 1, C.g),
        tri('uzun', [0, 2, 1], [0, 2, 2], [-H_TALL_PYR, 2.5, 1.5], C.g),
        tri('uzun', [0, 3, 1], [0, 3, 2], [-H_TALL_PYR, 2.5, 1.5], C.g),
        tri('uzun', [0, 2, 1], [0, 3, 1], [-H_TALL_PYR, 2.5, 1.5], C.y),
        tri('uzun', [0, 2, 2], [0, 3, 2], [-H_TALL_PYR, 2.5, 1.5], C.y),
      ] },
    ]),

  // 15. 3D Mega Mecha Robot (108)
  M('dev_robot', 'Dev Mecha Robot', 'Mega Mecha Robot', 3, false,
    'İki katlı dev bacaklar, omuz zırhları ve roket sırt çantasıyla süper kahraman robotu!',
    'Two-story legs, armored shoulders, and a twin-fin jetpack!',
    [
      { tr: 'İki katlı dev sol ve sağ bacakları kur (16 kare).', en: 'Build 2-story left and right mecha legs (16 squares).', tiles: [
        ...tube(0, 0, 0, C.b), ...tube(0, 1, 0, C.p), ...tube(2, 0, 0, C.b), ...tube(2, 1, 0, C.p),
      ] },
      { tr: '3 kare genişliğinde 2 katlı zırhlı gövdeyi çık.', en: 'Build the 2-story armored mecha torso.', tiles: [
        ...floorGrid(0, 2, 0, 3, 1, C.y), ...rectWalls(0, 2, 0, 3, 1, C.r, C.o),
        ...rectWalls(0, 3, 0, 3, 1, C.b, C.p), ...floorGrid(0, 4, 0, 3, 1, C.y),
      ] },
      { tr: 'Kafa küpü, omuz kanatları, kalkan kollar ve taç üçgeni tak!', en: 'Add the head, wing shoulders, arms, and crest!', tiles: [
        ...tube(1, 4, 0, C.t), sq([1, 5, 0], X, Z, C.t),
        tri('uzun', [0, 4, 0.5], [1, 4, 0.5], [-0.5, 4 + H_TALL_2D, 0.5], C.r),
        tri('uzun', [2, 4, 0.5], [3, 4, 0.5], [3.5, 4 + H_TALL_2D, 0.5], C.r),
        sq([-1, 2, 0], X, Y, C.o), sq([-1, 3, 0], X, Y, C.y),
        sq([3, 2, 0], X, Y, C.o), sq([3, 3, 0], X, Y, C.y),
      ] },
    ].map((s, i) => i === 2 ? {
      ...s,
      tiles: [
        ...tube(1, 4, 0, C.t), sq([1, 5, 0], X, Z, C.t),
        tri('uzun', [0, 4, 0.5], [1, 4, 0.5], [0.5, 4 + H_TALL_2D, 0.5], C.r),
        tri('uzun', [2, 4, 0.5], [3, 4, 0.5], [2.5, 4 + H_TALL_2D, 0.5], C.r),
        sq([-1, 2, 0], X, Y, C.o), sq([-1, 3, 0], X, Y, C.y),
        sq([3, 2, 0], X, Y, C.o), sq([3, 3, 0], X, Y, C.y),
      ],
    } : s)),

  // 16. 3D Winged Dragon (144)
  M('ejderha', 'Kanatlı 3D Ejderha', '3D Winged Dragon', 3, false,
    '2×72 setin efsane yaratığı! Dev açılan ejderha kanatları, uzun boyun ve ateş kuyruğu!',
    'Mythical 2×72 masterpiece with soaring wings, long neck, and fiery tail!',
    [
      { tr: 'Ön ve arka bacakları (16 kare) ve 4 karelik ejderha gövdesini kur.', en: 'Build 4 dragon legs and the 4-square-long body.', tiles: [
        ...tube(0, 0, 0, C.r), ...tube(3, 0, 0, C.r),
        ...floorGrid(0, 1, 0, 4, 1, C.r), ...rectWalls(0, 1, 0, 4, 1, C.r, C.o), ...floorGrid(0, 2, 0, 4, 1, C.r),
      ] },
      { tr: 'Öne 3 katlı ejderha boynu, başı ve boynuzlarını yükselt.', en: 'Raise the 3-story dragon neck, head, and horns.', tiles: [
        ...tube(3, 2, 0, C.o), ...tube(3, 3, 0, C.r), ...tube(4, 3, 0, C.r), sq([4, 4, 0], X, Z, C.r),
        tri('eskenar', [3, 4, 0], [4, 4, 0], [3.5, 4 + H_EQ_2D, 0], C.y),
        tri('eskenar', [3, 4, 1], [4, 4, 1], [3.5, 4 + H_EQ_2D, 1], C.y),
      ] },
      { tr: 'İki yana 4\'er kare + 4\'er uzun üçgenle dev ejderha kanatları aç!', en: 'Spread giant wings from squares and tall triangles!', tiles: [
        sq([1, 2, -1], X, Z, C.p), sq([2, 2, -1], X, Z, C.p), sq([1, 2, -2], X, Z, C.r), sq([2, 2, -2], X, Z, C.r),
        sq([1, 2, 1], X, Z, C.p), sq([2, 2, 1], X, Z, C.p), sq([1, 2, 2], X, Z, C.r), sq([2, 2, 2], X, Z, C.r),
        tri('uzun', [1, 2, -2], [2, 2, -2], [1.5, 2, -2 - H_TALL_2D], C.o),
        tri('uzun', [2, 2, -2], [3, 2, -2], [2.5, 2, -2 - H_TALL_2D], C.y),
        tri('uzun', [1, 2, 3], [2, 2, 3], [1.5, 2, 3 + H_TALL_2D], C.o),
        tri('uzun', [2, 2, 3], [3, 2, 3], [2.5, 2, 3 + H_TALL_2D], C.y),
      ] },
      { tr: 'Arkaya 4 uzun üçgenle ateş kuyruğunu tamamla!', en: 'Finish with a 4-tall-triangle dragon tail!', tiles: [
        tri('uzun', [0, 1, 0], [0, 1, 1], [-H_TALL_PYR, 1.5, 0.5], C.o),
        tri('uzun', [0, 2, 0], [0, 2, 1], [-H_TALL_PYR, 1.5, 0.5], C.r),
        tri('uzun', [0, 1, 0], [0, 2, 0], [-H_TALL_PYR, 1.5, 0.5], C.y),
        tri('uzun', [0, 1, 1], [0, 2, 1], [-H_TALL_PYR, 1.5, 0.5], C.y),
      ] },
    ]),

  // ================= 2D FLAT COLORFUL MOSAICS (20) =================
  // 17. Flower (36)
  M('cicek', 'Çiçek Mozaiği', 'Flower Mosaic', 1, true,
    '2D düz desenler, 3 yaş çocukların kenar eşleştirme ve örüntü becerisini geliştirir.',
    'Flat 2D mosaics help young kids practice edge matching and patterns.',
    (() => {
      const V = polyVerts(6, 0, 0, 0);
      const center = Array.from({ length: 6 }, (_, i) => tri('eskenar', [0, 0, 0], V[i], V[(i + 1) % 6], C.y));
      const petals = Array.from({ length: 6 }, (_, i) => {
        const a = V[i], b = V[(i + 1) % 6];
        return sq(a, sub(b, a), nrm(add(a, b)), i % 2 === 0 ? C.r : C.k);
      });
      return [
        { tr: '6 eşkenar üçgeni ortada birleştirip sarı çiçek göbeği yap.', en: 'Join 6 equilateral triangles into a yellow center.', tiles: center },
        { tr: '6 kenara kare yaprakları diz. Çiçeğin açtı!', en: 'Attach 6 square petals all around!', tiles: petals },
      ];
    })()),

  // 18. 6-Pointed Star (72)
  M('yildiz', '6 Kollu Yıldız', '6-Pointed Star', 1, true,
    'Altı eşkenar üçgen + altı uzun üçgenle göz alıcı simetrik yıldız!',
    'Six equilateral triangles plus six tall points form a dazzling star!',
    (() => {
      const V = polyVerts(6, 0, 0, 0);
      const inner = Array.from({ length: 6 }, (_, i) => tri('eskenar', [0, 0, 0], V[i], V[(i + 1) % 6], i % 2 ? C.o : C.y));
      const tips = Array.from({ length: 6 }, (_, i) => {
        const a = V[i], b = V[(i + 1) % 6], mid = mul(add(a, b), 0.5);
        return tri('uzun', a, b, add(mid, mul(nrm(mid), H_TALL_2D)), i % 2 ? C.b : C.p);
      });
      return [
        { tr: '6 eşkenar üçgenle altıgen merkezi kur.', en: 'Form the hexagon center from 6 equilateral triangles.', tiles: inner },
        { tr: 'Her kenara 1 uzun üçgen ekleyip yıldızı parlat!', en: 'Add 6 tall triangle points around the hexagon!', tiles: tips },
      ];
    })()),

  // 19. Butterfly (36)
  M('kelebek', 'Kelebek', 'Butterfly', 1, true,
    'Sol ve sağ kanatlar tam ayna simetrisidir.',
    'Left and right wings demonstrate perfect mirror symmetry.',
    [
      { tr: 'Ortaya 2 kare gövde ve iki yana 4 kare kanat diz.', en: 'Place 2 body squares and 4 square wings.', tiles: mosaicGrid(['PBP', 'BOP'], { B: C.y, O: C.o, P: C.p }) },
      { tr: 'Kanat uçlarını 4 eşkenar üçgenle süsle!', en: 'Decorate the wingtips with 4 equilateral triangles!', tiles: [
        tri('eskenar', [0, 0, 0], [0, 0, 1], [-H_EQ_2D, 0, 0.5], C.r),
        tri('eskenar', [0, 0, 1], [0, 0, 2], [-H_EQ_2D, 0, 1.5], C.k),
        tri('eskenar', [3, 0, 0], [3, 0, 1], [3 + H_EQ_2D, 0, 0.5], C.r),
        tri('eskenar', [3, 0, 1], [3, 0, 2], [3 + H_EQ_2D, 0, 1.5], C.k),
      ] },
    ]),

  // 20. Whale (36)
  M('balina', 'Mavi Balina', 'Blue Whale', 1, true,
    'Mavi karelerle dev balina gövdesi ve üçgenlerle kuyruk yüzgeci!',
    'Blue squares for the whale body and triangles for the tail fluke!',
    splitSteps(
      mosaicGrid(['.BBB.', 'BBBB.', 'BBBB.'], {}, [
        tri('dik', [0, 0, 0], [1, 0, 0], [1, 0, 1], C.t),
        tri('eskenar', [4, 0, 1], [4, 0, 2], [4 + H_EQ_2D, 0, 1.5], C.b),
        tri('eskenar', [4, 0, 0], [4, 0, 1], [4 + H_EQ_2D, 0, 0.5], C.t),
        tri('eskenar', [1, 0, 0], [2, 0, 0], [1.5, 0, -H_EQ_2D], C.t),
      ]),
      [['Balinanın mavi gövdesini yere diz.', 'Lay the blue whale body on the floor.'],
       ['Kuyruk yüzgecini ve su fıskiyesini üçgenlerle tamamla!', 'Add the tail fluke and water spout with triangles!']]
    )),

  // 21. Shark (36)
  M('kopekbaligi', 'Köpekbalığı', 'Shark', 2, true,
    'Üstteki dik üçgen sırt yüzgeci ve sivri burunla okyanus avcısı!',
    'Sharp dorsal fin and pointed snout make an unmistakable shark!',
    splitSteps(
      mosaicGrid(['.BBBB', 'BBBB.'], {}, [
        tri('uzun', [0, 0, 1], [0, 0, 2], [-H_TALL_2D, 0, 1.5], C.b),
        tri('dik', [2, 0, 0], [3, 0, 0], [2, 0, -1], C.p),
        tri('eskenar', [5, 0, 0], [5, 0, 1], [5 + H_EQ_2D, 0, 0.5], C.t),
        tri('dik', [1, 0, 2], [2, 0, 2], [2, 0, 3], C.t),
      ]),
      [['Köpekbalığının gövde karelerini diz.', 'Lay out the shark body squares.'],
       ['Sivri burun, sırt yüzgeci ve kuyruğu üçgenlerle tak!', 'Add the snout, dorsal fin, and tail!']]
    )),

  // 22. Tropical Fish (36)
  M('tropikal_balik', 'Tropikal Balık', 'Tropical Fish', 1, true,
    'Rengârenk kareler ve üçgen yüzgeçlerle akvaryum balığı!',
    'Bright squares and triangular fins create a vibrant reef fish!',
    [
      { tr: '2×2 gövdeyi renkli karelerle kur.', en: 'Lay a 2×2 colorful fish body.', tiles: mosaicGrid(['YO', 'OY']) },
      { tr: 'Öne burun, üste-alta yüzgeç ve arkaya kuyruk üçgenleri ekle!', en: 'Add snout, top/bottom fins, and tail triangles!', tiles: [
        tri('eskenar', [0, 0, 0], [0, 0, 1], [-H_EQ_2D, 0, 0.5], C.r),
        tri('eskenar', [0, 0, 1], [0, 0, 2], [-H_EQ_2D, 0, 1.5], C.r),
        tri('eskenar', [2, 0, 0], [2, 0, 1], [2 + H_EQ_2D, 0, 0.5], C.b),
        tri('eskenar', [2, 0, 1], [2, 0, 2], [2 + H_EQ_2D, 0, 1.5], C.b),
        tri('eskenar', [0, 0, 0], [1, 0, 0], [0.5, 0, -H_EQ_2D], C.k),
        tri('eskenar', [1, 0, 2], [2, 0, 2], [1.5, 0, 2 + H_EQ_2D], C.k),
      ] },
    ]),

  // 23. Octopus (72)
  M('ahtapot', 'Mor Ahtapot', 'Purple Octopus', 2, true,
    'Büyük kafa ve aşağı uzanan renkli dokunaçlarıyla denizlerin neşeli ahtapotu!',
    'Big round head and trailing tentacles across the floor!',
    splitSteps(
      mosaicGrid(['.PPP.', 'PPPPP', '.PPP.', 'P.P.P', 'K.P.K']),
      [['Ahtapotun büyük mor başını diz.', 'Build the big purple octopus head.'],
       ['Aşağı uzanan uzun dokunaçları ekle!', 'Extend the trailing tentacles downward!']]
    )),

  // 24. Crab (36)
  M('yengec', 'Kırmızı Yengeç', 'Red Crab', 1, true,
    'Geniş kırmızı kabuk ve iki yanda kıskaçlarla plaj yengeci!',
    'Wide red shell with snapping triangle claws on both sides!',
    [
      { tr: '3×2 kırmızı yengeç kabuğunu yere diz.', en: 'Lay a 3×2 red crab shell.', tiles: mosaicGrid(['RRR', 'ROR']) },
      { tr: 'İki yana kıskaçlar ve bacak üçgenlerini ekle!', en: 'Attach side claws and triangular legs!', tiles: [
        tri('eskenar', [0, 0, 0], [0, 0, 1], [-H_EQ_2D, 0, 0.5], C.o),
        tri('eskenar', [3, 0, 0], [3, 0, 1], [3 + H_EQ_2D, 0, 0.5], C.o),
        tri('eskenar', [0, 0, 1], [0, 0, 2], [-H_EQ_2D, 0, 1.5], C.r),
        tri('eskenar', [3, 0, 1], [3, 0, 2], [3 + H_EQ_2D, 0, 1.5], C.r),
        tri('eskenar', [0, 0, 0], [1, 0, 0], [0.5, 0, -H_EQ_2D], C.y),
        tri('eskenar', [2, 0, 0], [3, 0, 0], [2.5, 0, -H_EQ_2D], C.y),
      ] },
    ]),

  // 25. Bunny Rabbit (36)
  M('tavsan', 'Uzun Kulaklı Tavşan', 'Floppy-Ear Bunny', 1, true,
    'Uzun üçgenler tavşanın upuzun kulakları için birebir!',
    'Tall isosceles triangles make the cutest long bunny ears!',
    [
      { tr: '2×2 kareyle tavşanın başını ve 2 kareyle gövdesini kur.', en: 'Build the bunny head and body from squares.', tiles: mosaicGrid(['KK', 'KK', 'PP']) },
      { tr: 'Tepesine 2 uzun üçgen kulak ve yana ponpon kuyruk ekle!', en: 'Add 2 tall triangle ears and a cotton tail!', tiles: [
        tri('uzun', [0, 0, 0], [1, 0, 0], [0.5, 0, -H_TALL_2D], C.k),
        tri('uzun', [1, 0, 0], [2, 0, 0], [1.5, 0, -H_TALL_2D], C.k),
        tri('eskenar', [2, 0, 2], [2, 0, 3], [2 + H_EQ_2D, 0, 2.5], C.y),
      ] },
    ]),

  // 26. Fox Face (36)
  M('tilki_yuzu', 'Sevimli Tilki Yüzü', 'Cute Fox Face', 1, true,
    'PolySnap maskotumuz sevimli tilkinin mozaik portresi!',
    'A colorful flat mosaic portrait of our PolySnap fox mascot!',
    [
      { tr: '3×2 turuncu-sarı tilki yüzünü diz.', en: 'Lay out the 3×2 orange fox face.', tiles: mosaicGrid(['OOO', 'OYO']) },
      { tr: 'Üste 2 sivri tilki kulağı ve alta çene üçgenini tak!', en: 'Attach 2 pointed ears and the triangular snout!', tiles: [
        tri('eskenar', [0, 0, 0], [1, 0, 0], [0.5, 0, -H_EQ_2D], C.o),
        tri('eskenar', [2, 0, 0], [3, 0, 0], [2.5, 0, -H_EQ_2D], C.o),
        tri('eskenar', [1, 0, 2], [2, 0, 2], [1.5, 0, 2 + H_EQ_2D], C.r),
        tri('dik', [0, 0, 2], [1, 0, 2], [1, 0, 3], C.y),
        tri('dik', [3, 0, 2], [2, 0, 2], [2, 0, 3], C.y),
      ] },
    ]),

  // 27. Lion with Mane (72)
  M('aslan', 'Yeleli Aslan', 'Mane Lion', 2, true,
    'Sarı yüzün etrafında 8 üçgenden oluşan görkemli aslan yelesi!',
    'Eight warm triangles radiate around the face like a royal lion mane!',
    [
      { tr: '2×2 sarı aslan yüzünü ortaya yerleştir.', en: 'Place a 2×2 sunny yellow face in the center.', tiles: mosaicGrid(['YY', 'YY']) },
      { tr: '4 kenarın tamamına 8 turuncu eşkenar üçgen yele diz!', en: 'Ring all 4 sides with 8 orange mane triangles!', tiles: [
        tri('eskenar', [0, 0, 0], [1, 0, 0], [0.5, 0, -H_EQ_2D], C.o),
        tri('eskenar', [1, 0, 0], [2, 0, 0], [1.5, 0, -H_EQ_2D], C.r),
        tri('eskenar', [0, 0, 2], [1, 0, 2], [0.5, 0, 2 + H_EQ_2D], C.r),
        tri('eskenar', [1, 0, 2], [2, 0, 2], [1.5, 0, 2 + H_EQ_2D], C.o),
        tri('eskenar', [0, 0, 0], [0, 0, 1], [-H_EQ_2D, 0, 0.5], C.r),
        tri('eskenar', [0, 0, 1], [0, 0, 2], [-H_EQ_2D, 0, 1.5], C.o),
        tri('eskenar', [2, 0, 0], [2, 0, 1], [2 + H_EQ_2D, 0, 0.5], C.o),
        tri('eskenar', [2, 0, 1], [2, 0, 2], [2 + H_EQ_2D, 0, 1.5], C.r),
      ] },
    ]),

  // 28. Owl (36)
  M('baykus', 'Bilge Baykuş', 'Wise Owl', 2, true,
    'İri gözleri, sivri kulakları ve yan kanatlarıyla gece kuşu!',
    'Big eyes, ear tufts, and folded wings create a wise owl!',
    [
      { tr: '2×3 gövdeyi mor ve sarı karelerle kur.', en: 'Build the 2×3 purple and yellow owl body.', tiles: mosaicGrid(['YY', 'PP', 'PO']) },
      { tr: 'Kulak tutamları, yan kanatlar ve ayak üçgenlerini ekle!', en: 'Add ear tufts, wings, and feet triangles!', tiles: [
        tri('eskenar', [0, 0, 0], [1, 0, 0], [0.5, 0, -H_EQ_2D], C.p),
        tri('eskenar', [1, 0, 0], [2, 0, 0], [1.5, 0, -H_EQ_2D], C.p),
        tri('dik', [0, 0, 1], [0, 0, 2], [-1, 0, 2], C.b),
        tri('dik', [2, 0, 1], [2, 0, 2], [3, 0, 2], C.b),
        tri('eskenar', [0, 0, 3], [1, 0, 3], [0.5, 0, 3 + H_EQ_2D], C.o),
        tri('eskenar', [1, 0, 3], [2, 0, 3], [1.5, 0, 3 + H_EQ_2D], C.o),
      ] },
    ]),

  // 29. Peacock (72)
  M('tavus_kusu', 'Tavus Kuşu', 'Peacock', 2, true,
    'Yarım daire şeklinde açılan uzun üçgen tüyleriyle göz kamaştırır!',
    'Fanning tall triangles create a dazzling peacock tail display!',
    (() => {
      const V = polyVerts(8, 0, 0, 0);
      const fan = [4, 5, 6, 7].map((i) => {
        const a = V[i], b = V[(i + 1) % 8], mid = mul(add(a, b), 0.5);
        return tri('uzun', a, b, add(mid, mul(nrm(mid), H_TALL_2D)), PAL[i % PAL.length]);
      });
      return [
        { tr: 'Mavi-turkuaz gövdeyi ve kuyruk yayını diz.', en: 'Lay the turquoise peacock body.', tiles: mosaicGrid(['.T.', 'BGB', '.B.'], {}, [], -1.5, 0) },
        { tr: 'Üstüne yelpaze gibi açılan uzun üçgen kuyruk tüylerini ekle!', en: 'Fan out tall triangle tail feathers behind the body!', tiles: fan },
      ];
    })()),

  // 30. Ladybug (36)
  M('ugur_bocegi', 'Uğur Böceği', 'Ladybug', 1, true,
    'Kırmızı kanatlar ve siyah/mor kafa ile şans getiren uğur böceği!',
    'Red spotted wings and cute head form a lucky ladybug!',
    [
      { tr: '2×2 kırmızı kabuğu diz ve üstüne kafa üçgenleri ekle.', en: 'Lay a 2×2 red shell with head and wing triangles.', tiles: [
        ...mosaicGrid(['RR', 'RR']),
        tri('eskenar', [0, 0, 0], [1, 0, 0], [0.5, 0, -H_EQ_2D], C.p),
        tri('eskenar', [1, 0, 0], [2, 0, 0], [1.5, 0, -H_EQ_2D], C.p),
        tri('dik', [0, 0, 0], [0, 0, 1], [-1, 0, 1], C.r),
        tri('dik', [2, 0, 0], [2, 0, 1], [3, 0, 1], C.r),
      ] },
    ]),

  // 31. Dragonfly (36)
  M('yusufcuk', 'Yusufçuk', 'Dragonfly', 1, true,
    'İnce uzun gövde ve 4 uzun üçgen şeffaf kanat!',
    'Slender body with 4 long translucent wings!',
    [
      { tr: '4 kareyi dikey çizgi halinde gövde olarak diz.', en: 'Place 4 squares in a vertical line for the body.', tiles: mosaicGrid(['T', 'B', 'T', 'B']) },
      { tr: 'İki yana 4 uzun üçgenle şeffaf kanatları uzat!', en: 'Spread 4 tall-triangle wings on both sides!', tiles: [
        tri('uzun', [0, 0, 0], [0, 0, 1], [-H_TALL_2D, 0, 0.5], C.p),
        tri('uzun', [1, 0, 0], [1, 0, 1], [1 + H_TALL_2D, 0, 0.5], C.p),
        tri('uzun', [0, 0, 1], [0, 0, 2], [-H_TALL_2D, 0, 1.5], C.t),
        tri('uzun', [1, 0, 1], [1, 0, 2], [1 + H_TALL_2D, 0, 1.5], C.t),
      ] },
    ]),

  // 32. Fractal Snowflake (72)
  M('kar_tanesi', '6 Kollu Kar Tanesi', '6-Point Snowflake', 2, true,
    'Doğa geometrisinin harikası: 6 kollu simetrik kar kristali!',
    'Nature\'s geometry: a dazzling 6-fold symmetrical snow crystal!',
    (() => {
      const V = polyVerts(6, 0, 0, 0);
      const center = Array.from({ length: 6 }, (_, i) => tri('eskenar', [0, 0, 0], V[i], V[(i + 1) % 6], C.t));
      const arms = [];
      const tips = [];
      for (let i = 0; i < 6; i++) {
        const a = V[i], b = V[(i + 1) % 6], e = sub(b, a), out = nrm(add(a, b));
        arms.push(sq(a, e, out, C.b));
        const a2 = add(a, out), b2 = add(b, out);
        tips.push(tri('uzun', a2, b2, add(mul(add(a2, b2), 0.5), mul(out, H_TALL_2D)), C.p));
      }
      return [
        { tr: '6 eşkenar üçgenle altıgen kristal göbeğini kur.', en: 'Form the central hexagon with 6 equilateral triangles.', tiles: center },
        { tr: 'Her kenara 1 mavi kare kol ekle.', en: 'Extend 6 blue square crystal arms.', tiles: arms },
        { tr: 'Kolların ucuna 6 uzun üçgen buz kristali tak!', en: 'Finish each arm with a tall crystal point!', tiles: tips },
      ];
    })()),

  // 33. Rainbow Arch (36)
  M('gokkusagi', 'Gökkuşağı Kemeri', 'Rainbow Arch', 1, true,
    'Gökkuşağının tüm renklerini sırayla dizen neşeli kemer!',
    'Arrange all rainbow colors in a cheerful floor arch!',
    splitSteps(
      mosaicGrid(['.RRRR.', 'ROYYOR', 'OG..GO', 'GB..BG', 'BP..PB']),
      [['Kırmızı ve turuncu üst kemeri diz.', 'Lay the red and orange top arc.'],
       ['Sarı, yeşil, mavi ve mor ayaklarla gökkuşağını tamamla!', 'Complete the rainbow with yellow, green, blue, and purple!']]
    )),

  // 34. Bright Sun (72)
  M('gunes', 'Parlayan Güneş', 'Radiant Sun', 1, true,
    '2×2 altın kare göbek etrafında 8 uzun güneş ışını!',
    'A warm 2×2 golden center radiating 8 tall sunbeams!',
    [
      { tr: 'Ortaya 2×2 sarı kare yerleştir.', en: 'Lay a 2×2 yellow square core.', tiles: mosaicGrid(['YY', 'YY']) },
      { tr: 'Dört kenara 8 uzun üçgenle güneş ışınlarını diz!', en: 'Radiate 8 tall sunbeam triangles all around!', tiles: [
        tri('uzun', [0, 0, 0], [1, 0, 0], [0.5, 0, -H_TALL_2D], C.o),
        tri('uzun', [1, 0, 0], [2, 0, 0], [1.5, 0, -H_TALL_2D], C.y),
        tri('uzun', [0, 0, 2], [1, 0, 2], [0.5, 0, 2 + H_TALL_2D], C.y),
        tri('uzun', [1, 0, 2], [2, 0, 2], [1.5, 0, 2 + H_TALL_2D], C.o),
        tri('uzun', [0, 0, 0], [0, 0, 1], [-H_TALL_2D, 0, 0.5], C.y),
        tri('uzun', [0, 0, 1], [0, 0, 2], [-H_TALL_2D, 0, 1.5], C.o),
        tri('uzun', [2, 0, 0], [2, 0, 1], [2 + H_TALL_2D, 0, 0.5], C.o),
        tri('uzun', [2, 0, 1], [2, 0, 2], [2 + H_TALL_2D, 0, 1.5], C.y),
      ] },
    ]),

  // 35. Palm Tree (36)
  M('palmiye', 'Tropik Palmiye', 'Tropical Palm Tree', 1, true,
    'Kıvrımlı gövde ve 4 uzun yeşil palmiye yaprağıyla yaz esintisi!',
    'Curved trunk topped with 4 sweeping green palm fronds!',
    [
      { tr: '4 kareyle gövdeyi ve 2 kareyle kum adasını diz.', en: 'Lay the sandy beach and 4-square trunk.', tiles: mosaicGrid(['..O..', '..O..', '.O...', '.O...', 'YYY..']) },
      { tr: 'Tepeye 4 uzun yeşil üçgenle palmiye yapraklarını aç!', en: 'Spread 4 tall green triangles as palm leaves!', tiles: [
        tri('uzun', [2, 0, 0], [3, 0, 0], [2.5, 0, -H_TALL_2D], C.g),
        tri('uzun', [2, 0, 0], [2, 0, 1], [2 - H_TALL_2D, 0, 0.5], C.g),
        tri('uzun', [3, 0, 0], [3, 0, 1], [3 + H_TALL_2D, 0, 0.5], C.g),
        tri('eskenar', [3, 0, 1], [3, 0, 2], [3 + H_EQ_2D, 0, 1.5], C.t),
      ] },
    ]),

  // 36. Desert Cactus (36)
  M('kaktus', 'Çöl Kaktüsü', 'Desert Cactus', 1, true,
    'İki kolu yukarı bakan sevimli yeşil kaktüs ve tepesinde kırmızı çiçek!',
    'A cheerful green saguaro cactus with a red flower on top!',
    [
      { tr: 'Yeşil kaktüs gövdesini ve iki kolunu yere diz.', en: 'Arrange the green trunk and twin cactus arms.', tiles: mosaicGrid(['..G..', 'G.G.G', 'GGGGG', '..G..', '.OOO.']) },
      { tr: 'Tepeye kırmızı çiçek üçgenini kondur!', en: 'Top the cactus with a bright red blossom triangle!', tiles: [
        tri('eskenar', [2, 0, 0], [3, 0, 0], [2.5, 0, -H_EQ_2D], C.r),
      ] },
    ]),
];
