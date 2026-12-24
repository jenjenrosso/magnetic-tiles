import {
  X, Y, Z, C, PAL, H_EQ_2D, H_EQ_PYR, L_TALL, H_TALL_2D, H_TALL_PYR,
  add, sub, mul, nrm, sq, tri, tube, rectWalls, floorGrid, pyr, gableX,
  polyVerts, polyWalls, polyCone, cleanSteps,
} from './geom.mjs';

const M = (id, nameTr, nameEn, level, is2D, tipTr, tipEn, steps) => ({
  id, nameTr, nameEn, category: 'mimari', level, is2D, tipTr, tipEn,
  steps: cleanSteps(steps),
});

export const ARCHITECTURE_MODELS = [
  // 1. Camping Tent (36)
  M('cadir', 'Kamp Çadırı', 'Camping Tent', 1, false,
    'Üçgen prizma formundaki çadır, mimaride üçgenin neden en sağlam şekil olduğunu gösterir.',
    'This triangular prism tent shows why triangles are the strongest shape in architecture.',
    (() => {
      const g = gableX(0, 0, 0, 1, [C.y, C.p], [C.r, C.b]);
      return [
        { tr: 'Zemine 1 kare koy.', en: 'Place 1 square as the floor.', tiles: [sq([0, 0, 0], X, Z, C.g)] },
        { tr: 'İki kareyi çatı gibi birleştir.', en: 'Lean 2 squares together for the roof.', tiles: [...g.back, ...g.front] },
        { tr: 'Arka ve ön uçları eşkenar üçgenlerle kapat.', en: 'Close both ends with equilateral triangles.', tiles: g.ends },
      ];
    })()),

  // 2. Tiny Cabin (36)
  M('kulube', 'Mini Kulübe', 'Tiny Cabin', 1, false,
    'Küp gövde üzerine piramit çatı ekleyerek ilk 3 boyutlu evini kurabilirsin.',
    'Combine a cube base with a pyramid roof to build your first 3D cabin.',
    [
      { tr: 'Zemine 1 kare koy.', en: 'Place 1 base square.', tiles: [sq([0, 0, 0], X, Z, C.g)] },
      { tr: '4 duvarı karelerle yükselt.', en: 'Raise 4 square walls.', tiles: tube(0, 0, 0, [C.b, C.y, C.b, C.y]) },
      { tr: '4 eşkenar üçgenle piramit çatıyı kapat.', en: 'Cap with a 4-triangle pyramid roof.', tiles: pyr(0, 1, 0, 'eskenar', [C.r, C.o, C.r, C.o]) },
    ]),

  // 3. Spire Tower (36)
  M('sivri_kule', 'Sivri Kule', 'Spire Tower', 1, false,
    'Uzun ikizkenar üçgenler 14 cm kenarlarıyla ince ve zarif çatılar oluşturur.',
    'Tall isosceles triangles (14 cm sides) create dramatic slender spires.',
    [
      { tr: '4 kareyle taban kutusunu kur.', en: 'Build a 4-square tower base.', tiles: tube(0, 0, 0, [C.b, C.g, C.b, C.g]) },
      { tr: 'Üstüne 4 uzun üçgenle sivri çatıyı birleştir.', en: 'Join 4 tall triangles into a pointed spire.', tiles: pyr(0, 1, 0, 'uzun', [C.p, C.r, C.p, C.r]) },
    ]),

  // 4. Tipi Tent (36/72)
  M('tipi_cadir', 'Kızılderili Çadırı', 'Tipi Tent', 1, false,
    '5 uzun üçgen beşgen taban üzerinde yükselerek yüksek bir koni çadır oluşturur.',
    'Five tall triangles rise over a pentagon base to form a classic tipi cone.',
    [
      { tr: '3 uzun üçgeni tepede buluşturup dik tut.', en: 'Stand 3 tall triangles meeting at the peak.', tiles: polyCone(5, 0, 0, 0, 'uzun', C.o, C.y).slice(0, 3) },
      { tr: 'Kalan 2 uzun üçgeni ekleyip koniyi tamamla.', en: 'Add the final 2 tall triangles to complete the tipi.', tiles: polyCone(5, 0, 0, 0, 'uzun', C.o, C.y).slice(3) },
    ]),

  // 5. Torii Gate (36)
  M('torii_kapisi', 'Japon Torii Kapısı', 'Japanese Torii Gate', 1, false,
    'Geleneksel Japon tapınak kapısının simetrik çift sütunu ve üst kirişi.',
    'A symmetrical traditional Japanese shrine gate with twin pillars and top beam.',
    [
      { tr: 'Sol ve sağ ayak için iki 1×1 sütun (2\'şer kat) kur.', en: 'Build two 2-story square pillars with a 2-tile gap.', tiles: [
        ...tube(0, 0, 0, [C.r, C.r, C.r, C.r]), ...tube(3, 0, 0, [C.r, C.r, C.r, C.r]),
      ] },
      { tr: 'Üstten 4 kareyle kırmızı kirişi köprü gibi uzat.', en: 'Span the top with a 4-square red lintel.', tiles: floorGrid(0, 1, 0, 4, 1, C.r, C.o) },
      { tr: 'İki uca yukarı kıvrık dik üçgen süsler ekle!', en: 'Add upward-flared right triangles at both ends!', tiles: [
        tri('dik', [0, 1, 0], [0, 1, 1], [-1, 1, 0], C.o),
        tri('dik', [4, 1, 0], [4, 1, 1], [5, 1, 0], C.o),
      ] },
    ]),

  // 6. Classic House (36)
  M('ev', 'Klasik Ev', 'Classic House', 2, false,
    'İki kare genişliğindeki ev, üçgen alınlıklar sayesinde eğimli kare çatıyı sağlam taşır.',
    'Triangular gable ends support the pitched square roof firmly.',
    (() => {
      const g = gableX(0, 1, 0, 2, [C.g, C.p], [C.r, C.b]);
      return [
        { tr: 'Zemine 2 kareyi yan yana koy.', en: 'Lay 2 floor squares side by side.', tiles: floorGrid(0, 0, 0, 2, 1, C.b, C.g) },
        { tr: 'Arka, yan ve ön duvarları 6 kareyle yükselt.', en: 'Raise all 6 exterior wall squares.', tiles: rectWalls(0, 0, 0, 2, 1, C.r, C.p) },
        { tr: 'Yanlara 2 eşkenar üçgen çatı alınlığı tak.', en: 'Attach 2 equilateral gable triangles.', tiles: g.ends },
        { tr: 'Arka ve ön çatıyı 4 kareyle kapat.', en: 'Close the roof with 4 angled squares.', tiles: [...g.back, ...g.front] },
      ];
    })()),

  // 7. Bakery Cafe (36)
  M('kafe', 'Köşe Kafe', 'Corner Cafe', 2, false,
    'Önü açık vitrinli ve eğimli tenteli şirin bir mahalle kafesi.',
    'A cozy neighborhood cafe with an open storefront and striped awning.',
    [
      { tr: '2×2 zemin ve arka/yan duvarları kur.', en: 'Lay a 2×2 floor with back and side walls.', tiles: [
        ...floorGrid(0, 0, 0, 2, 2, C.y, C.o),
        ...rectWalls(0, 0, 0, 2, 2, C.r, C.p, { openFront: true }),
      ] },
      { tr: 'Tavanı 4 kareyle kapat.', en: 'Add a 4-square flat roof.', tiles: floorGrid(0, 1, 0, 2, 2, C.b, C.t) },
      { tr: 'Ön tarafa 2 dik üçgen destekle düz güneşlik tenteyi tak!', en: 'Attach a flat front awning supported by 2 right-triangle brackets!', tiles: [
        tri('dik', [0, 1, 2], [0, 0, 2], [0, 1, 3], C.r),
        tri('dik', [2, 1, 2], [2, 0, 2], [2, 1, 3], C.r),
        sq([0, 1, 2], X, Z, C.k),
        sq([1, 1, 2], X, Z, C.y),
      ] },
    ]),

  // 8. Lighthouse (36)
  M('deniz_feneri', 'Deniz Feneri', 'Lighthouse', 2, false,
    'Kat kat renk değiştirmek gerçek deniz fenerlerinin kırmızı-beyaz şeritlerini hatırlatır.',
    'Alternating stripe colors on each floor gives the classic lighthouse look.',
    [
      { tr: '1. ve 2. katı 4\'er kareyle çık.', en: 'Stack floors 1 and 2 (8 squares).', tiles: [...tube(0, 0, 0, C.r), ...tube(0, 1, 0, C.y)] },
      { tr: '3. kat fener odasını mavi karelerle ekle.', en: 'Add the blue lantern room on floor 3.', tiles: tube(0, 2, 0, C.b) },
      { tr: '4 eşkenar üçgenle kırmızı çatıyı kapat.', en: 'Cap with 4 red equilateral triangles.', tiles: pyr(0, 3, 0, 'eskenar', C.r) },
      { tr: 'Tabana 4 dik üçgen dalgakıran desteği tak.', en: 'Add 4 right-triangle base supports.', tiles: [
        tri('dik', [0, 0, 0], [0, 1, 0], [-1, 0, 0], C.b), tri('dik', [1, 0, 0], [1, 1, 0], [2, 0, 0], C.b),
        tri('dik', [0, 0, 1], [0, 1, 1], [-1, 0, 1], C.b), tri('dik', [1, 0, 1], [1, 1, 1], [2, 0, 1], C.b),
      ] },
    ]),

  // 9. Farm Barn (36)
  M('ahir', 'Çiftlik Ahırı', 'Farm Barn', 2, false,
    '3 kare uzunluğundaki geniş ahırda hayvan figürleriniz için bolca alan var.',
    'This 3-square-long barn has plenty of room for toy farm animals.',
    (() => {
      const g = gableX(0, 1, 0, 3, [C.y, C.y], [C.r, C.o]);
      return [
        { tr: 'Zemine 3 kare diz ve arka duvarı yükselt.', en: 'Lay 3 floor squares and raise the back wall.', tiles: [
          ...floorGrid(0, 0, 0, 3, 1, C.g), ...rectWalls(0, 0, 0, 3, 1, C.r, C.o, { doorX: 1 }),
        ] },
        { tr: 'İki yana eşkenar üçgen çatı uçlarını tak.', en: 'Attach the 2 equilateral gable ends.', tiles: g.ends },
        { tr: '6 kareyle geniş ahır çatısını kapat.', en: 'Close the roof with 6 angled squares.', tiles: [...g.back, ...g.front] },
      ];
    })()),

  // 10. Arctic Igloo (72)
  M('iglo', 'Kutup İglosu', 'Arctic Igloo', 2, false,
    'Altıgen kubbe ve giriş tüneliyle gerçek bir kutup iglosu mimarisi.',
    'A hexagonal dome with a cozy entrance tunnel mirrors real igloo architecture.',
    (() => {
      const V0 = polyVerts(6, 0, 0, 0);
      const a = V0[5], b = V0[0], edge = sub(b, a), out = nrm(add(a, b));
      return [
        { tr: 'Altıgenin 5 kenarına duvar karelerini dik (bir kenar kapı).', en: 'Build 5 hexagonal walls leaving 1 open doorway.', tiles: polyWalls(6, 0, 0, 0, C.b, C.t, 0, [5]) },
        { tr: 'Üstüne 6 uzun üçgenle iglo kubbesini kapat.', en: 'Close the dome with 6 tall triangles.', tiles: polyCone(6, 0, 1, 0, 'uzun', C.b, C.p) },
        { tr: 'Kapıya 3 kareyle giriş tünelini ekle!', en: 'Attach the 3-square entrance tunnel!', tiles: [sq(a, out, Y, C.t), sq(b, out, Y, C.t), sq(add(a, Y), edge, out, C.b)] },
      ];
    })()),

  // 11. Yurt / Nomad Tent (72)
  M('yurt_otag', 'Otağ / Yurt Çadırı', 'Nomad Yurt', 2, false,
    'Sekizgen duvarlı geniş göçebe çadırı: 8 uzun üçgen tepede tam bir kubbe oluşturur.',
    'An octagonal nomad yurt topped with an 8-triangle conical roof.',
    [
      { tr: 'Sekizgenin 7 kenarına duvar karelerini diz (1 kapı açık).', en: 'Arrange 7 octagonal wall squares (leaving 1 door).', tiles: polyWalls(8, 0, 0, 0, C.y, C.o, 0, [0]) },
      { tr: 'Tepeye 8 uzun üçgenle geniş otağ kubbesini kur!', en: 'Crown it with 8 tall triangles forming a grand yurt dome!', tiles: polyCone(8, 0, 1, 0, 'uzun', C.r, C.y) },
    ]),

  // 12. Hexagon Gazebo (72)
  M('altigen_cardak', 'Altıgen Çardak', 'Hexagon Gazebo', 2, false,
    'Manyetik kenarlar 120° açıyla birleşerek zarif bir altıgen bahçe çardağı oluşturur.',
    'Magnetic edges hinge at 120° to form an elegant hexagonal garden gazebo.',
    (() => {
      const V0 = polyVerts(6, 0, 0, 0);
      const floor = Array.from({ length: 6 }, (_, i) => tri('eskenar', [0, 0, 0], V0[i], V0[(i + 1) % 6], i % 2 ? C.g : C.t));
      return [
        { tr: '6 eşkenar üçgenle altıgen zemini oluştur.', en: 'Lay a 6-triangle hexagonal floor.', tiles: floor },
        { tr: '6 kareyle altıgen duvarları yükselt.', en: 'Raise 6 square walls around the hexagon.', tiles: polyWalls(6, 0, 0, 0, C.b, C.p) },
        { tr: '6 uzun üçgenle kubbeli çatıyı kapat!', en: 'Close the roof with 6 tall triangles!', tiles: polyCone(6, 0, 1, 0, 'uzun', C.r, C.y) },
      ];
    })()),

  // 13. Watchtower (36)
  M('kale_kulesi', 'Gözetleme Kulesi', 'Watchtower', 2, false,
    'Geniş 2×2 tabandan dar 1×1 gözetleme odasına çıkış kuleye büyük sağlamlık verir.',
    'Stepping from a wide 2×2 base to a 1×1 watch room makes the tower rock-solid.',
    [
      { tr: '2×2 genişliğinde alt duvarları (8 kare) ve terası (4 kare) kur.', en: 'Build the 2×2 base walls and 4-square terrace.', tiles: [...rectWalls(0, 0, 0, 2, 2, C.b, C.p), ...floorGrid(0, 1, 0, 2, 2, C.g)] },
      { tr: 'Ortasına 1×1 gözetleme odasını çık ve 4 uzun üçgenle kapat.', en: 'Add the centered watch room and 4-tall-triangle spire.', tiles: [...tube(0.5, 1, 0.5, C.y), ...pyr(0.5, 2, 0.5, 'uzun', C.r)] },
      { tr: 'Teras köşelerine 4 burç üçgeni ekle.', en: 'Place 4 battlement triangles on the terrace.', tiles: [
        tri('eskenar', [0, 1, 0], [1, 1, 0], [0.5, 1 + H_EQ_2D, 0], C.o),
        tri('eskenar', [1, 1, 2], [2, 1, 2], [1.5, 1 + H_EQ_2D, 2], C.o),
        tri('eskenar', [0, 1, 1], [0, 1, 2], [0, 1 + H_EQ_2D, 1.5], C.o),
        tri('eskenar', [2, 1, 0], [2, 1, 1], [2, 1 + H_EQ_2D, 0.5], C.o),
      ] },
    ]),

  // 14. Twin Towers (72)
  M('ikiz_kule', 'İkiz Kuleler', 'Twin Towers', 2, false,
    'İki yüksek kuleyi ortada bir hava köprüsüyle bağlamak yük dağılımını deneyimletir.',
    'Linking twin towers with an elevated skybridge introduces structural balance.',
    [
      { tr: 'Sol ve sağ kulelerin 1. ve 2. katlarını kur (16 kare).', en: 'Build two 2-story towers with a 1-square gap (16 squares).', tiles: [
        ...tube(0, 0, 0, C.b), ...tube(0, 1, 0, C.t), ...tube(2, 0, 0, C.b), ...tube(2, 1, 0, C.t),
      ] },
      { tr: 'İki kuleyi 2. katta hava köprüsüyle bağla.', en: 'Connect them with a 2nd-floor skybridge.', tiles: [
        sq([1, 1, 0], X, Z, C.y), sq([1, 2, 0], X, Z, C.y), sq([1, 1, 0], X, Y, C.o), sq([1, 1, 1], X, Y, C.o),
      ] },
      { tr: 'İki kulenin tepesine sivri uzun üçgen çatılar tak!', en: 'Crown both towers with tall triangle spires!', tiles: [
        ...pyr(0, 2, 0, 'uzun', [C.r, C.y, C.r, C.y]), ...pyr(2, 2, 0, 'uzun', [C.r, C.y, C.r, C.y]),
      ] },
    ]),

  // 15. Castle Gate (72)
  M('kale_kapisi', 'Kale Kapısı', 'Castle Gate', 2, false,
    'İki kule arasındaki kemerli geçit, oyuncak arabalar ve şövalyeler için harika bir geçit olur.',
    'A central gateway between twin towers makes a grand entrance.',
    [
      { tr: 'Sol ve sağ kuleleri 2\'şer katlı kur.', en: 'Build left and right 2-story towers.', tiles: [
        ...tube(0, 0, 0, C.p), ...tube(0, 1, 0, C.b), ...tube(2, 0, 0, C.p), ...tube(2, 1, 0, C.b),
      ] },
      { tr: 'Geçit üstüne köprü katını ekle.', en: 'Bridge the central gateway.', tiles: [
        sq([1, 1, 0], X, Z, C.y), sq([1, 1, 0], X, Y, C.o), sq([1, 1, 1], X, Y, C.o),
      ] },
      { tr: 'İki kuleye piramit çatı ve kapı üstüne burçlar ekle.', en: 'Add pyramid tower roofs and gate battlements.', tiles: [
        ...pyr(0, 2, 0, 'eskenar', C.r), ...pyr(2, 2, 0, 'eskenar', C.r),
        tri('eskenar', [1, 2, 0], [2, 2, 0], [1.5, 2 + H_EQ_2D, 0], C.g),
        tri('eskenar', [1, 2, 1], [2, 2, 1], [1.5, 2 + H_EQ_2D, 1], C.g),
      ] },
    ]),

  // 16. Greenhouse (72)
  M('sera', 'Cam Sera', 'Glass Greenhouse', 2, false,
    'Yarı saydam karolar güneş ışığı altında gerçek bir botanik serası gibi parlar!',
    'Translucent tiles glow in sunlight just like a real botanical conservatory!',
    (() => {
      const g = gableX(0, 1, 0, 4, [C.t, C.t], [C.g, C.t]);
      return [
        { tr: '4 kare uzunluğunda yeşil zemin ve yan duvarları kur.', en: 'Lay a 4-square floor and transparent side walls.', tiles: [
          ...floorGrid(0, 0, 0, 4, 1, C.g, C.t), ...rectWalls(0, 0, 0, 4, 1, C.t, C.g, { doorX: 1 }),
        ] },
        { tr: 'İki uca eşkenar üçgen çatı alınlıklarını tak.', en: 'Place equilateral triangles at both roof ends.', tiles: g.ends },
        { tr: '8 kareyle uzun cam seranın çatısını kapat.', en: 'Cover the greenhouse with 8 angled roof panels.', tiles: [...g.back, ...g.front] },
      ];
    })()),

  // 17. Observatory (72)
  M('gozlemevi', 'Yıldız Gözlemevi', 'Star Observatory', 2, false,
    'Altıgen kubbesi ve gökyüzüne uzanan teleskop çıkıntısıyla gerçek bir rasathane.',
    'A hexagonal dome with a skyward telescope bay for little astronomers.',
    (() => {
      const V1 = polyVerts(6, 0, 1, 0);
      return [
        { tr: 'Altıgen taban duvarlarını 1 kat kur.', en: 'Build the 6-sided lower observatory wall.', tiles: polyWalls(6, 0, 0, 0, C.b, C.p) },
        { tr: '2. katı bir duvar boş bırakarak yükselt (teleskop penceresi).', en: 'Raise floor 2 leaving 1 panel open for the telescope.', tiles: polyWalls(6, 0, 1, 0, C.t, C.b, 0, [0]) },
        { tr: 'Üstüne 6 uzun üçgenle kubbeyi kapat ve teleskop kutusunu ekle.', en: 'Cap with 6 tall triangles and attach the telescope tube.', tiles: [
          ...polyCone(6, 0, 2, 0, 'uzun', C.p, C.b),
          sq(V1[0], sub(V1[1], V1[0]), [0.7, 0.7, 0], C.y),
        ] },
      ];
    })()),

  // 18. Water Tower (72)
  M('su_kulesi', 'Su Kulesi', 'Water Tower', 2, false,
    'İnce ayaklar üzerinde yükselen geniş 2×2 su deposu.',
    'A wide elevated 2×2 water tank resting on sturdy corner legs.',
    [
      { tr: 'Ortada 1×1 genişliğinde 2 katlı taşıyıcı gövde + 4 köşe desteği kur.', en: 'Build a 2-story central support shaft with 4 base buttresses.', tiles: [
        ...tube(0.5, 0, 0.5, C.o), ...tube(0.5, 1, 0.5, C.o),
        tri('dik', [0.5, 0, 0.5], [0.5, 1, 0.5], [-0.5, 0, 0.5], C.r),
        tri('dik', [1.5, 0, 0.5], [1.5, 1, 0.5], [2.5, 0, 0.5], C.r),
        tri('dik', [0.5, 0, 1.5], [0.5, 1, 1.5], [-0.5, 0, 1.5], C.r),
        tri('dik', [1.5, 0, 1.5], [1.5, 1, 1.5], [2.5, 0, 1.5], C.r),
      ] },
      { tr: 'Üstüne 2×2 taban ve 8 karelik su deposu duvarlarını kur.', en: 'Build the wide 2×2 elevated water tank.', tiles: [
        ...floorGrid(0, 2, 0, 2, 2, C.b), ...rectWalls(0, 2, 0, 2, 2, C.b, C.t),
      ] },
      { tr: 'Depo çatısını 4 eşkenar piramitle kapat!', en: 'Cover the tank with 4 roof pyramids!', tiles: [
        ...floorGrid(0, 3, 0, 2, 2, C.t), ...pyr(0.5, 3, 0.5, 'eskenar', C.y),
      ] },
    ]),

  // 19. Windmill (72)
  M('yel_degirmeni', 'Yel Değirmeni', 'Windmill', 2, false,
    'Hollanda yel değirmeni: yüksek kule gövdesi ve ön yüzünde 4 uzun üçgen pervane!',
    'A Dutch windmill with a tall tower and 4 sweeping tall-triangle blades!',
    [
      { tr: '3 katlı değirmen kulesini kur (12 kare).', en: 'Build the 3-story windmill tower (12 squares).', tiles: [
        ...tube(0, 0, 0, C.y), ...tube(0, 1, 0, C.o), ...tube(0, 2, 0, C.r),
      ] },
      { tr: 'Üstüne 4 eşkenar üçgenle çatı ekle.', en: 'Cap the tower with 4 equilateral triangles.', tiles: pyr(0, 3, 0, 'eskenar', C.p) },
      { tr: '3. katın 4 üst kenarına dışa açılan 4 uzun üçgen pervane kanadı tak!', en: 'Attach 4 tall-triangle blades flaring outward from the 4 top edges!', tiles: [
        tri('uzun', [0, 3, 0], [1, 3, 0], [0.5, 3, -H_TALL_2D], C.b),
        tri('uzun', [0, 3, 1], [1, 3, 1], [0.5, 3, 1 + H_TALL_2D], C.b),
        tri('uzun', [0, 3, 0], [0, 3, 1], [-H_TALL_2D, 3, 0.5], C.t),
        tri('uzun', [1, 3, 0], [1, 3, 1], [1 + H_TALL_2D, 3, 0.5], C.t),
      ] },
    ]),

  // 20. Fire Station (72)
  M('itfaiye_istasyonu', 'İtfaiye İstasyonu', 'Fire Station', 2, false,
    'Çift araçlık geniş kırmızı garaj ve yanında gözetleme/alarm kulesi!',
    'A red twin-bay firehouse paired with a tall watchtower!',
    [
      { tr: '2×2 garaj tabanı, arka/yan duvarlar ve tavanı kur.', en: 'Build the 2×2 open-front fire truck bay.', tiles: [
        ...floorGrid(0, 0, 0, 2, 2, C.o), ...rectWalls(0, 0, 0, 2, 2, C.r, C.r, { openFront: true }),
        ...floorGrid(0, 1, 0, 2, 2, C.y),
      ] },
      { tr: 'Sağ yanına 3 katlı kırmızı alarm kulesini yükselt.', en: 'Raise a 3-story red bell tower on the right.', tiles: [
        ...tube(2, 0, 0, C.r), ...tube(2, 1, 0, C.y), ...tube(2, 2, 0, C.r),
      ] },
      { tr: 'Kuleye çatı ve garaj üstüne korkuluk üçgenleri ekle.', en: 'Top the tower with a roof and add front trim triangles.', tiles: [
        ...pyr(2, 3, 0, 'eskenar', C.o),
        tri('eskenar', [0, 1, 2], [1, 1, 2], [0.5, 1 + H_EQ_2D, 2], C.r),
        tri('eskenar', [1, 1, 2], [2, 1, 2], [1.5, 1 + H_EQ_2D, 2], C.r),
      ] },
    ]),

  // 21. Treehouse (72)
  M('agac_evi', 'Ağaç Evi', 'Treehouse', 2, false,
    'Kalın ağaç gövdesi üstünde geniş bir platform ve gizli kulübe!',
    'A sturdy trunk lifting a broad platform and cozy secret cabin!',
    [
      { tr: 'Ortada 2 katlı kalın ağaç gövdesi kur (8 kare).', en: 'Build a 2-story tree trunk (8 squares).', tiles: [
        ...tube(0.5, 0, 0.5, C.o), ...tube(0.5, 1, 0.5, C.o),
      ] },
      { tr: 'Üstüne 2×2 yeşil dal platformu yerleştir.', en: 'Place a 2×2 green branch platform on top.', tiles: floorGrid(0, 2, 0, 2, 2, C.g) },
      { tr: 'Platformun üstüne ahşap kulübe ve eğimli çatı kur.', en: 'Build the treehouse cabin and pitched roof on the platform.', tiles: [
        ...rectWalls(0, 2, 0, 2, 1, C.y, C.o, { doorX: 0 }),
        ...gableX(0, 3, 0, 2, [C.g, C.g], [C.r, C.g]).all,
      ] },
      { tr: 'Gövde etrafına 4 kök dik üçgeni ekle.', en: 'Add 4 right-triangle tree roots at the bottom.', tiles: [
        tri('dik', [0.5, 0, 0.5], [0.5, 1, 0.5], [-0.5, 0, 0.5], C.o),
        tri('dik', [1.5, 0, 0.5], [1.5, 1, 0.5], [2.5, 0, 0.5], C.o),
        tri('dik', [0.5, 0, 1.5], [0.5, 1, 1.5], [-0.5, 0, 1.5], C.o),
        tri('dik', [1.5, 0, 1.5], [1.5, 1, 1.5], [2.5, 0, 1.5], C.o),
      ] },
    ]),

  // 22. Train Station (72)
  M('tren_istasyonu', 'Tren İstasyonu', 'Train Station', 2, false,
    'Geniş kemerli peron çatısı ve saatli giriş kulesi.',
    'A wide covered train platform with an entrance clock tower.',
    (() => {
      const g = gableX(0, 1, 0, 2, [C.y, C.y], [C.b, C.t]);
      return [
        { tr: '3×1 peron zemini ve arka duvarı kur (önü trenler için açık).', en: 'Lay a 3-square platform and back wall (open front for trains).', tiles: [
          ...floorGrid(0, 0, 0, 3, 1, C.y), ...rectWalls(0, 0, 0, 3, 1, C.b, C.p, { openFront: true }),
        ] },
        { tr: 'Peron üstüne beşik çatı ve düz geçiş çatısı yerleştir.', en: 'Add the pitched canopy roof and flat connector deck over the platform.', tiles: [...g.ends, ...g.back, ...g.front, sq([2, 1, 0], X, Z, C.b)] },
        { tr: 'Sağ tarafa 3 katlı saat kulesi ve sivri çatı ekle!', en: 'Build a 3-story clock tower with spire on the right!', tiles: [
          ...tube(3, 0, 0, C.r), ...tube(3, 1, 0, C.y), ...tube(3, 2, 0, C.r),
          ...pyr(3, 3, 0, 'uzun', C.p),
        ] },
      ];
    })()),

  // 23. Stadium (72)
  M('stadyum', 'Açık Hava Stadyumu', 'Open-Air Stadium', 3, false,
    '3×2 yeşil saha etrafında çift katlı tribünler ve köşe projektörleri!',
    'A 3×2 green pitch surrounded by two-tier stands and corner floodlights!',
    [
      { tr: 'Yeşil saha için 3×2 düzeninde 6 kare koy.', en: 'Lay a 3×2 green field of 6 squares.', tiles: floorGrid(0, 0, 0, 3, 2, C.g) },
      { tr: '1. tribün katını 10 kareyle çevir.', en: 'Wrap tier 1 stands around the pitch (10 squares).', tiles: rectWalls(0, 0, 0, 3, 2, C.b, C.y) },
      { tr: 'Uzun kenarlara 2. tribün katını ve 4 köşe ışığını ekle!', en: 'Raise tier 2 on long sides and add 4 corner floodlights!', tiles: [
        sq([0, 1, 0], X, Y, C.r), sq([1, 1, 0], X, Y, C.r), sq([2, 1, 0], X, Y, C.r),
        sq([0, 1, 2], X, Y, C.r), sq([1, 1, 2], X, Y, C.r), sq([2, 1, 2], X, Y, C.r),
        tri('eskenar', [0, 2, 0], [1, 2, 0], [0.5, 2 + H_EQ_2D, 0], C.y),
        tri('eskenar', [2, 2, 0], [3, 2, 0], [2.5, 2 + H_EQ_2D, 0], C.y),
        tri('eskenar', [0, 2, 2], [1, 2, 2], [0.5, 2 + H_EQ_2D, 2], C.y),
        tri('eskenar', [2, 2, 2], [3, 2, 2], [2.5, 2 + H_EQ_2D, 2], C.y),
      ] },
    ]),

  // 24. Two-Story Villa (72)
  M('iki_katli_villa', 'İki Katlı Villa', 'Two-Story Villa', 3, false,
    'Alt kat, ara tavan, üst kat, beşik çatı ve yan veranda: gerçek bir mimari kesit.',
    'Ground floor, slab, upper floor, gable roof, and side porch.',
    (() => {
      const g = gableX(0, 2, 0, 3, [C.p, C.p], [C.r, C.o]);
      return [
        { tr: 'Zemin katı (3 kare taban + duvarlar) ve 1. kat tavanını kur.', en: 'Build the ground floor and second-floor slab.', tiles: [
          ...floorGrid(0, 0, 0, 3, 1, C.g), ...rectWalls(0, 0, 0, 3, 1, C.b, C.p, { doorX: 1 }), ...floorGrid(0, 1, 0, 3, 1, C.o),
        ] },
        { tr: '2. kat duvarlarını yükselt.', en: 'Raise all second-floor walls.', tiles: rectWalls(0, 1, 0, 3, 1, C.r, C.y) },
        { tr: 'Beşik çatıyı 2 üçgen + 6 kareyle kapat.', en: 'Complete the gable roof (2 triangles + 6 squares).', tiles: g.all },
        { tr: 'Sağ yana veranda ve dik üçgen gölgelik ekle.', en: 'Add a side porch with right-triangle awnings.', tiles: [
          sq([3, 0, 0], X, Z, C.g), sq([3, 0, 0], X, Y, C.y),
          tri('dik', [3, 1, 0], [3, 2, 0], [4, 1, 0], C.o), tri('dik', [3, 1, 1], [3, 2, 1], [4, 1, 1], C.o),
        ] },
      ];
    })()),

  // 25. Twin Cottage Street (72)
  M('koy_meydani', 'İki Evli Sokak', 'Twin Cottage Street', 3, false,
    'Yan yana iki renkli ev ve aralarında bahçe çitiyle mini bir mahalle.',
    'Two colorful cottages connected by a garden archway.',
    (() => {
      const g1 = gableX(0, 1, 0, 2, [C.y, C.y], [C.r, C.r]);
      const g2 = gableX(3, 1, 0, 2, [C.p, C.p], [C.b, C.b]);
      return [
        { tr: 'Sol evin duvarlarını ve çatısını kur.', en: 'Build the left cottage walls and roof.', tiles: [...rectWalls(0, 0, 0, 2, 1, C.y, C.o), ...g1.all] },
        { tr: '1 kare bahçe bırakıp sağ evi kur.', en: 'Leave a 1-square garden and build the right cottage.', tiles: [...rectWalls(3, 0, 0, 2, 1, C.g, C.p), ...g2.all] },
        { tr: 'Ortaya bahçe zemini, arka çit ve ön kemer kapısını ekle.', en: 'Connect them with a garden floor, fence, and front arch.', tiles: [
          sq([2, 0, 0], X, Z, C.g), sq([2, 0, 0], X, Y, C.p),
          tri('eskenar', [2, 1, 0], [3, 1, 0], [2.5, 1 + H_EQ_2D, 0], C.y),
        ] },
      ];
    })()),

  // 26. Skyscraper (72)
  M('gokdelen', '5 Katlı Gökdelen', '5-Story Skyscraper', 3, false,
    'Her kat arasına yatay tavan karesi koymak yüksek kulelerin devrilmesini önler.',
    'Inserting floor slabs between levels keeps tall skyscrapers rock-steady.',
    [
      { tr: '1. ve 2. katı ara tavanlarla kur (10 kare).', en: 'Build floors 1 and 2 with stabilizing floor slabs.', tiles: [
        ...tube(0, 0, 0, C.b), sq([0, 1, 0], X, Z, C.b), ...tube(0, 1, 0, C.t), sq([0, 2, 0], X, Z, C.t),
      ] },
      { tr: '3., 4. ve 5. katları çık (14 kare).', en: 'Stack floors 3, 4, and 5.', tiles: [
        ...tube(0, 2, 0, C.g), sq([0, 3, 0], X, Z, C.g),
        ...tube(0, 3, 0, C.y), sq([0, 4, 0], X, Z, C.y), ...tube(0, 4, 0, C.o),
      ] },
      { tr: 'Tepeye 4 uzun üçgenle anten kulesi ve zemine 4 destek tak.', en: 'Add a 4-tall-triangle spire and 4 base buttresses.', tiles: [
        ...pyr(0, 5, 0, 'uzun', C.r),
        tri('dik', [0, 0, 0], [0, 1, 0], [-1, 0, 0], C.p), tri('dik', [1, 0, 0], [1, 1, 0], [2, 0, 0], C.p),
        tri('dik', [0, 0, 1], [0, 1, 1], [-1, 0, 1], C.p), tri('dik', [1, 0, 1], [1, 1, 1], [2, 0, 1], C.p),
      ] },
    ]),

  // 27. Medieval Castle (72)
  M('orta_cag_kalesi', 'Ortaçağ Kalesi', 'Medieval Castle', 3, false,
    '72 parçalık setin yıldız modeli! Önce köşe kulelerini kurup sonra surları birleştirin.',
    'A centerpiece for the 72-piece set! Build the towers first, then link them.',
    [
      { tr: 'Ön sol ve sağ kuleleri 2\'şer kat kur (16 kare).', en: 'Build two 2-story front towers (16 squares).', tiles: [
        ...tube(0, 0, 0, C.b), ...tube(0, 1, 0, C.p), ...tube(2, 0, 0, C.b), ...tube(2, 1, 0, C.p),
      ] },
      { tr: 'Arka ortaya 3 katlı merkez kule ve kapı köprüsünü ekle.', en: 'Build the 3-story central keep and gate bridge.', tiles: [
        ...tube(1, 0, -1, C.y), ...tube(1, 1, -1, C.o), ...tube(1, 2, -1, C.r),
        sq([1, 1, 0], X, Z, C.y), sq([1, 1, 1], X, Y, C.o),
      ] },
      { tr: 'Ön kulelere eşkenar çatılar, merkeze uzun şato çatısı tak.', en: 'Cap front towers with equilateral roofs and keep with tall spire.', tiles: [
        ...pyr(0, 2, 0, 'eskenar', C.r), ...pyr(2, 2, 0, 'eskenar', C.r), ...pyr(1, 3, -1, 'uzun', C.p),
      ] },
      { tr: 'Ön köşelere 4 dik üçgen sur desteği ekle.', en: 'Reinforce corners with 4 right-triangle buttresses.', tiles: [
        tri('dik', [0, 0, 1], [0, 1, 1], [-1, 0, 1], C.b), tri('dik', [3, 0, 1], [3, 1, 1], [4, 0, 1], C.b),
        tri('dik', [0, 0, 0], [0, 1, 0], [-1, 0, 0], C.b), tri('dik', [3, 0, 0], [3, 1, 0], [4, 0, 0], C.b),
      ] },
    ]),

  // 28. Tower Crane (72)
  M('kule_vinc', 'İnşaat Kule Vinci', 'Tower Crane', 3, false,
    'Gerçek şantiye vinci gibi yüksek kule, uzun yatay bom ve arka karşı ağırlık!',
    'A real construction crane with tall mast, horizontal jib, and counterweight!',
    [
      { tr: 'Geniş taban desteği ve 4 katlı vinç kulesini kur.', en: 'Build a braced 4-story crane mast.', tiles: [
        ...tube(0, 0, 0, C.y), ...tube(0, 1, 0, C.o), ...tube(0, 2, 0, C.y), ...tube(0, 3, 0, C.o),
        tri('dik', [0, 0, 0], [0, 1, 0], [-1, 0, 0], C.r), tri('dik', [1, 0, 0], [1, 1, 0], [2, 0, 0], C.r),
        tri('dik', [0, 0, 1], [0, 1, 1], [-1, 0, 1], C.r), tri('dik', [1, 0, 1], [1, 1, 1], [2, 0, 1], C.r),
      ] },
      { tr: '4. kat hizasında sağa 3 karelik vinç kolu ve sola 1 karelik karşı ağırlık uzat.', en: 'Extend the 3-square horizontal boom right and 1-square counterweight left.', tiles: [
        ...floorGrid(-1, 4, 0, 5, 1, C.y, C.o),
        sq([-1, 3, 0], X, Y, C.r), sq([-1, 3, 1], X, Y, C.r), sq([-1, 3, 0], Z, Y, C.r),
      ] },
      { tr: 'Üst tepeye 4 eşkenar üçgen halat kulesi ve ön kenara yük kancası ekle.', en: 'Add the top pyramid apex and hanging hook triangle on the front edge.', tiles: [
        ...pyr(0, 4, 0, 'eskenar', C.r),
        tri('uzun', [3, 4, 1], [4, 4, 1], [3.5, 4 - H_TALL_2D, 1], C.b),
      ] },
    ]),

  // 29. Standing Ferris Wheel (72)
  M('donme_dolap', 'Lunapark Dönme Dolabı', 'Ferris Wheel', 3, false,
    'Altıgen çember üzerinde renkli kabinleri olan dik lunapark dönme dolabı!',
    'A colorful upright hexagonal Ferris wheel resting firmly on its base!',
    (() => {
      const cy = 1.0 + H_EQ_2D;
      const V = Array.from({ length: 6 }, (_, i) => [0.5 + Math.cos((i * Math.PI) / 3), cy + Math.sin((i * Math.PI) / 3), 0]);
      // Bottom flat edge of hexagon lies at y = 1.0 from x = 0 to x = 1
      const spokes = Array.from({ length: 6 }, (_, i) => tri('eskenar', [0.5, cy, 0], V[i], V[(i + 1) % 6], PAL[i]));
      const cabins = Array.from({ length: 6 }, (_, i) => {
        const a = V[i], b = V[(i + 1) % 6], e = sub(b, a);
        return sq(a, e, [0, 0, 1], PAL[(i + 2) % 6]);
      });
      return [
        { tr: 'Sağlam taban kutusu için 3 kareyi yan yana diz ve ortaya kaide kur.', en: 'Lay a sturdy 3-square base and build the central support cube.', tiles: [
          ...floorGrid(-1, 0, 0, 3, 1, C.b, C.t),
          ...tube(0, 0, 0, C.r),
        ] },
        { tr: '6 eşkenar üçgeni dik birleştirerek dönme dolap tekerini oluştur.', en: 'Join 6 equilateral triangles upright into the wheel hub.', tiles: spokes },
        { tr: 'Tekerin 6 kenarına renkli yolcu kabinlerini tak!', en: 'Attach 6 colorful passenger cabins around the rim!', tiles: cabins },
      ];
    })()),

  // ================= WORLD LANDMARKS (72 / 108 / 144) =================
  // 30. Galata Tower (72)
  M('galata_kulesi', 'Galata Kulesi', 'Galata Tower', 3, false,
    'İstanbul\'un simgesi Galata Kulesi: 6 kenarlı yüksek taş gövde ve ikonik sivri konik külah!',
    'Istanbul\'s iconic Galata Tower: tall hexagonal shaft topped with a steep conical spire!',
    [
      { tr: 'Altıgen tabanı 6 eşkenar üçgenle kur ve 1. katı 6 kareyle çevir.', en: 'Build the hexagonal floor and 1st-story shaft.', tiles: [
        ...polyWalls(6, 0, 0, 0, C.o, C.y),
      ] },
      { tr: '2. ve 3. kat altıgen gövdeyi yükselt (12 kare).', en: 'Stack floors 2 and 3 of the hexagonal tower.', tiles: [
        ...polyWalls(6, 0, 1, 0, C.y, C.o), ...polyWalls(6, 0, 2, 0, C.o, C.y),
      ] },
      { tr: '4. kat seyir terası ve 6 uzun üçgenle meşhur Galata külahını kapat!', en: 'Add the observation tier and crown with 6 tall spire triangles!', tiles: [
        ...polyWalls(6, 0, 3, 0, C.b, C.t), ...polyCone(6, 0, 4, 0, 'uzun', C.p, C.r),
      ] },
    ]),

  // 31. Maiden's Tower / Kız Kulesi (72)
  M('kiz_kulesi', 'Kız Kulesi', 'Maiden\'s Tower', 3, false,
    'Boğaz\'ın ortasındaki minik ada üzerinde yükselen Kız Kulesi!',
    'Istanbul\'s Maiden\'s Tower rising from its tiny Bosphorus island!',
    [
      { tr: 'Mavi deniz adası için 4×2 kare taban diz.', en: 'Lay a 4×2 turquoise island base.', tiles: floorGrid(0, 0, 0, 4, 2, C.b, C.t) },
      { tr: 'Ada ortasına 2×2 alt hisar duvarlarını ve terası kur.', en: 'Build the 2×2 lower fortress walls and terrace.', tiles: [
        ...rectWalls(1, 0, 0, 2, 2, C.y, C.o), ...floorGrid(1, 1, 0, 2, 2, C.y),
      ] },
      { tr: 'Terasın üstüne 2 katlı kule gövdesi ve 4 uzun üçgenle kubbe çatıyı ekle!', en: 'Raise the 2-story tower and 4-tall-triangle spire on the terrace!', tiles: [
        ...tube(1.5, 1, 0.5, C.r), ...tube(1.5, 2, 0.5, C.y), ...pyr(1.5, 3, 0.5, 'uzun', C.p),
      ] },
    ]),

  // 32. Leaning Tower of Pisa (72)
  M('pisa_kulesi', 'Pisa Kulesi', 'Leaning Tower of Pisa', 3, false,
    'Kademeli kaydırılmış 4 katlı altıgen gövdeyle Pisa\'nın meşhur eğik duruşu!',
    'Subtle horizontal offsets on each hexagonal tier mimic Pisa\'s famous lean!',
    [
      { tr: '1. ve 2. kat altıgen halkaları kur.', en: 'Build tiers 1 and 2 of the hexagonal tower.', tiles: [
        ...polyWalls(6, 0, 0, 0, C.y, C.o), ...polyWalls(6, 0.12, 1, 0, C.o, C.y),
      ] },
      { tr: '3. ve 4. katı hafifçe sağa kaydırarak yükselt.', en: 'Stack tiers 3 and 4 with a gentle lean.', tiles: [
        ...polyWalls(6, 0.24, 2, 0, C.y, C.o), ...polyWalls(6, 0.36, 3, 0, C.b, C.t),
      ] },
      { tr: 'Tepeye çan kulesini (4 kare + 4 eşkenar çatı) yerleştir.', en: 'Top it with the belfry cube and pyramid cap.', tiles: [
        ...tube(-0.14, 4, -0.5, C.r), ...pyr(-0.14, 5, -0.5, 'eskenar', C.y),
      ] },
    ]),

  // 33. Big Ben Clock Tower (72)
  M('big_ben', 'Big Ben Saat Kulesi', 'Big Ben Clock Tower', 3, false,
    'Londra\'nın ikonik saat kulesi ve yanındaki parlamento binası.',
    'London\'s iconic clock tower paired with its riverside parliament wing.',
    [
      { tr: 'Saat kulesinin 4 katlı gövdesini ara tavanlarla kur.', en: 'Build the 4-story clock tower shaft.', tiles: [
        ...tube(0, 0, 0, C.o), sq([0, 1, 0], X, Z, C.o), ...tube(0, 1, 0, C.y),
        sq([0, 2, 0], X, Z, C.y), ...tube(0, 2, 0, C.o), ...tube(0, 3, 0, C.b),
      ] },
      { tr: 'Tepeye 4 uzun üçgenle Gotik kule çatısını tak.', en: 'Crown the clock face with 4 tall spire triangles.', tiles: pyr(0, 4, 0, 'uzun', C.p) },
      { tr: 'Sağ yanına 2 karelik parlamento binasını, düz geçiş ve beşik çatısını ekle.', en: 'Attach the 2-square parliament hall with flat connector and gable pavilion on the right.', tiles: (() => {
        const g = gableX(2, 1, 0, 1, [C.r, C.r], [C.p, C.b]);
        return [
          ...rectWalls(1, 0, 0, 2, 1, C.y, C.o, { openLeft: true }),
          sq([1, 1, 0], X, Z, C.b), ...g.ends, ...g.back, ...g.front,
        ];
      })() },
    ]),

  // 34. Japanese Pagoda (108)
  M('pagoda', 'Japon Pagodası', 'Japanese Pagoda', 3, false,
    'Yukarı çıktıkça daralan 3 katlı tapınak ve her katta dışa açılan kıvrımlı saçaklar!',
    'A tiered 3-story temple tapering upward with flared eaves on every level!',
    [
      { tr: '1. katı 3×3 dış duvarlarla kur (12 kare) ve tavanı kapat.', en: 'Build the wide 3×3 ground floor and deck.', tiles: [
        ...rectWalls(0, 0, 0, 3, 3, C.r, C.o), ...floorGrid(0, 1, 0, 3, 3, C.y),
      ] },
      { tr: '2. katı 2×2 daraltarak ortaya yükselt (8 duvar + 4 tavan).', en: 'Step in to a centered 2×2 second story.', tiles: [
        ...rectWalls(0.5, 1, 0.5, 2, 2, C.o, C.r), ...floorGrid(0.5, 2, 0.5, 2, 2, C.y),
      ] },
      { tr: '3. katı 1×1 merkez kule ve uzun sivri çatıyla taçlandır.', en: 'Add the 1×1 top shrine and tall pyramid roof.', tiles: [
        ...tube(1, 2, 1, C.r), ...pyr(1, 3, 1, 'uzun', C.y),
      ] },
      { tr: '1. ve 2. kat köşelerine 8 eşkenar üçgen saçak süsü ekle!', en: 'Flare the eaves with 8 corner equilateral triangles!', tiles: [
        tri('eskenar', [0, 1, 0], [1, 1, 0], [0.5, 1, -H_EQ_2D], C.r),
        tri('eskenar', [2, 1, 0], [3, 1, 0], [2.5, 1, -H_EQ_2D], C.r),
        tri('eskenar', [0, 1, 3], [1, 1, 3], [0.5, 1, 3 + H_EQ_2D], C.r),
        tri('eskenar', [2, 1, 3], [3, 1, 3], [2.5, 1, 3 + H_EQ_2D], C.r),
        tri('eskenar', [0.5, 2, 0.5], [1.5, 2, 0.5], [1, 2, 0.5 - H_EQ_2D], C.o),
        tri('eskenar', [1.5, 2, 0.5], [2.5, 2, 0.5], [2, 2, 0.5 - H_EQ_2D], C.o),
        tri('eskenar', [0.5, 2, 2.5], [1.5, 2, 2.5], [1, 2, 2.5 + H_EQ_2D], C.o),
        tri('eskenar', [1.5, 2, 2.5], [2.5, 2, 2.5], [2, 2, 2.5 + H_EQ_2D], C.o),
      ] },
    ]),

  // 35. Eiffel Tower (108)
  M('eyfel_kulesi', 'Eyfel Kulesi', 'Eiffel Tower', 3, false,
    '4 köşe ayağı, 1. seyir terası, 2. daralan kat ve göğe uzanan ince kule ucu!',
    'Four corner legs supporting a wide 1st deck, mid-tower, and soaring spire!',
    [
      { tr: '4 köşeye 1×1 taban ayaklarını kur (16 kare).', en: 'Build the 4 corner legs (16 squares).', tiles: [
        ...tube(0, 0, 0, C.o), ...tube(2, 0, 0, C.o), ...tube(0, 0, 2, C.o), ...tube(2, 0, 2, C.o),
      ] },
      { tr: 'Ayakların üstüne 3×3 birinci seyir platformunu kur (9 kare).', en: 'Span the legs with a 3×3 observation deck (9 squares).', tiles: floorGrid(0, 1, 0, 3, 3, C.y, C.o) },
      { tr: 'Ortasına 2×2 ikinci katı ve tavanını çık (12 kare).', en: 'Step in to a centered 2×2 middle tier (12 squares).', tiles: [
        ...rectWalls(0.5, 1, 0.5, 2, 2, C.o, C.y), ...floorGrid(0.5, 2, 0.5, 2, 2, C.y),
      ] },
      { tr: 'Merkezden 2 kat ince kule ve 4 uzun üçgenle Eyfel tepesini bitir!', en: 'Raise a 2-story slim upper shaft and 4-tall-triangle spire!', tiles: [
        ...tube(1, 2, 1, C.y), ...tube(1, 3, 1, C.o), ...pyr(1, 4, 1, 'uzun', C.r),
      ] },
      { tr: '4 dış ayağa 8 dik üçgen kemer payandası ekle!', en: 'Add 8 right-triangle arch braces on the legs!', tiles: [
        tri('dik', [0, 0, 0], [0, 1, 0], [-1, 0, 0], C.y), tri('dik', [3, 0, 0], [3, 1, 0], [4, 0, 0], C.y),
        tri('dik', [0, 0, 3], [0, 1, 3], [-1, 0, 3], C.y), tri('dik', [3, 0, 3], [3, 1, 3], [4, 0, 3], C.y),
        tri('dik', [1, 0, 0], [1, 1, 0], [2, 1, 0], C.r), tri('dik', [1, 0, 3], [1, 1, 3], [2, 1, 3], C.r),
      ] },
    ]),

  // 36. Chichen Itza Maya Stepped Pyramid (108)
  M('maya_piramidi', 'Maya Basamaklı Piramidi', 'Maya Stepped Pyramid', 3, false,
    '3 kademeli dev teras ve en üstte antik tapınak odası!',
    'Three grand stepped terraces crowned with an ancient summit temple!',
    [
      { tr: '1. kademe için 4×4 dış duvarları (16 kare) ve üst terası (16 kare) kur.', en: 'Build the 4×4 base terrace walls and top deck.', tiles: [
        ...rectWalls(0, 0, 0, 4, 4, C.o, C.y), ...floorGrid(0, 1, 0, 4, 4, C.y, C.o),
      ] },
      { tr: '2. kademe için ortaya 2×2 katı ve tavanını çık (12 kare).', en: 'Build the centered 2×2 second tier.', tiles: [
        ...rectWalls(1, 1, 1, 2, 2, C.g, C.t), ...floorGrid(1, 2, 1, 2, 2, C.g),
      ] },
      { tr: 'Zirveye 1×1 tapınak odası ve piramit çatıyı ekle.', en: 'Crown the summit with the 1×1 temple and roof.', tiles: [
        ...tube(1.5, 2, 1.5, C.r), ...pyr(1.5, 3, 1.5, 'eskenar', C.y),
      ] },
      { tr: 'Ön ve arka cephelere dik üçgen merdiven korkulukları yerleştir!', en: 'Add right-triangle grand staircase rails aligned to the front and back seams!', tiles: [
        tri('dik', [1, 0, 4], [1, 1, 4], [1, 0, 5], C.r), tri('dik', [3, 0, 4], [3, 1, 4], [3, 0, 5], C.r),
        tri('dik', [1, 0, 0], [1, 1, 0], [1, 0, -1], C.r), tri('dik', [3, 0, 0], [3, 1, 0], [3, 0, -1], C.r),
      ] },
    ]),

  // 37. Bosphorus Suspension Bridge (108)
  M('asma_kopru', 'Boğaziçi Asma Köprüsü', 'Grand Suspension Bridge', 3, false,
    'İki dev 3 katlı kule, 3 karelik uzun asma yol ve giriş rampaları!',
    'Twin 3-story pylons spanning a 3-square roadway with approach ramps!',
    [
      { tr: 'Sol ve sağ köprü kulelerini 3\'er katlı kur (24 kare).', en: 'Build left and right 3-story bridge pylons (24 squares).', tiles: [
        ...tube(0, 0, 0, C.r), ...tube(0, 1, 0, C.o), ...tube(0, 2, 0, C.r),
        ...tube(4, 0, 0, C.r), ...tube(4, 1, 0, C.o), ...tube(4, 2, 0, C.r),
      ] },
      { tr: 'Arasına 3 karelik köprü yolunu ve yan korkulukları yerleştir.', en: 'Span the 3-square roadway and railings between pylons.', tiles: [
        ...floorGrid(1, 1, 0, 3, 1, C.b),
        sq([1, 1, 0], X, Y, C.y), sq([2, 1, 0], X, Y, C.y), sq([3, 1, 0], X, Y, C.y),
        sq([1, 1, 1], X, Y, C.y), sq([2, 1, 1], X, Y, C.y), sq([3, 1, 1], X, Y, C.y),
      ] },
      { tr: 'İki kule tepesine sivri uzun üçgenler ve dış uçlara rampalar ekle!', en: 'Top pylons with tall spires and add approach ramps!', tiles: [
        ...pyr(0, 3, 0, 'uzun', C.y), ...pyr(4, 3, 0, 'uzun', C.y),
        tri('dik', [0, 0, 0], [0, 1, 0], [-1, 0, 0], C.g), tri('dik', [0, 0, 1], [0, 1, 1], [-1, 0, 1], C.g),
        tri('dik', [5, 0, 0], [5, 1, 0], [6, 0, 0], C.g), tri('dik', [5, 0, 1], [5, 1, 1], [6, 0, 1], C.g),
      ] },
    ]),

  // 38. Farm Complex (108)
  M('ciftlik_kompleksi', 'Büyük Çiftlik Kompleksi', 'Grand Farm Complex', 3, false,
    'Büyük ahır, yüksek tahıl silosu ve hayvan ağılı tek bir çiftlikte!',
    'A barn, tall grain silo, and fenced animal corral all in one farm!',
    (() => {
      const g = gableX(0, 1, 0, 2, [C.y, C.y], [C.r, C.o]);
      return [
        { tr: '3 karelik büyük kırmızı ahırı, beşik çatısını ve düz geçiş çatısını kur.', en: 'Build the 3-square red barn, pitched roof, and flat connector deck.', tiles: [
          ...floorGrid(0, 0, 0, 3, 1, C.g), ...rectWalls(0, 0, 0, 3, 1, C.r, C.o, { doorX: 1 }),
          ...g.ends, ...g.back, ...g.front, sq([2, 1, 0], X, Z, C.r),
        ] },
        { tr: 'Sağ yanına 3 katlı yüksek tahıl silosunu kur.', en: 'Raise a 3-story grain silo on the right.', tiles: [
          ...tube(3, 0, 0, C.b), ...tube(3, 1, 0, C.t), ...tube(3, 2, 0, C.b), ...pyr(3, 3, 0, 'uzun', C.y),
        ] },
        { tr: 'Ön bahçeye 3×2 çitli hayvan ağılı ekle!', en: 'Enclose a 3×2 fenced paddock in front!', tiles: [
          ...floorGrid(0, 0, 1, 3, 2, C.g, C.y),
          sq([0, 0, 1], Z, Y, C.o), sq([0, 0, 2], Z, Y, C.o),
          sq([3, 0, 1], Z, Y, C.o), sq([3, 0, 2], Z, Y, C.o),
          sq([0, 0, 3], X, Y, C.o), sq([2, 0, 3], X, Y, C.o),
        ] },
      ];
    })()),

  // 39. Airport Control Tower & Hangar (108)
  M('havaalani', 'Havaalanı Kulesi & Hangar', 'Airport Tower & Hangar', 3, false,
    'Uçaklar için geniş açık hangar ve yanında 4 katlı hava trafik kontrol kulesi!',
    'A wide aircraft hangar beside a 4-story air traffic control tower!',
    [
      { tr: '3×2 geniş uçak hangarını (önü açık) kur.', en: 'Build the open-front 3×2 aircraft hangar.', tiles: [
        ...floorGrid(0, 0, 0, 3, 2, C.b, C.t), ...rectWalls(0, 0, 0, 3, 2, C.b, C.p, { openFront: true }),
        ...floorGrid(0, 1, 0, 3, 2, C.t, C.b),
      ] },
      { tr: 'Sağ tarafa 3 katlı kontrol kulesi gövdesi ve geniş cam kabini çık.', en: 'Build the 3-story control tower and wide glass cab.', tiles: [
        ...tube(3, 0, 0, C.y), ...tube(3, 1, 0, C.o), ...tube(3, 2, 0, C.y),
        ...floorGrid(2.5, 3, -0.5, 2, 2, C.t), ...rectWalls(2.5, 3, -0.5, 2, 2, C.b, C.t),
      ] },
      { tr: 'Kuleye radar piramidi ve hangara yönlendirme üçgenleri ekle.', en: 'Add a radar pyramid roof and runway marker triangles.', tiles: [
        ...floorGrid(2.5, 4, -0.5, 2, 2, C.p), ...pyr(3, 4, 0, 'eskenar', C.r),
        tri('dik', [0, 0, 2], [0, 1, 2], [-1, 0, 2], C.y), tri('dik', [3, 0, 2], [3, 1, 2], [4, 0, 2], C.y),
      ] },
    ]),

  // 40. Grand Fairytale Castle (108)
  M('buyuk_sato', 'Büyük Masal Şatosu', 'Grand Fairytale Castle', 3, false,
    '4 köşe kulesi, sur duvarları ve 3 katlı merkez sarayıyla gerçek bir başyapıt!',
    'Four corner towers, curtain walls, and a soaring 3-story central palace!',
    [
      { tr: 'Ön iki köşe kulesini 2\'şer katlı kur (16 kare).', en: 'Build the 2 front corner towers (16 squares).', tiles: [
        ...tube(0, 0, 2, C.b), ...tube(0, 1, 2, C.p), ...tube(2, 0, 2, C.b), ...tube(2, 1, 2, C.p),
      ] },
      { tr: 'Arka iki köşe kulesini 2\'şer katlı kur (16 kare).', en: 'Build the 2 rear corner towers (16 squares).', tiles: [
        ...tube(0, 0, 0, C.g), ...tube(0, 1, 0, C.b), ...tube(2, 0, 0, C.g), ...tube(2, 1, 0, C.b),
      ] },
      { tr: 'Ortaya 3 katlı merkez sarayı ve sur duvarlarını ekle (20 kare).', en: 'Build the 3-story central keep and linking walls (20 squares).', tiles: [
        ...tube(1, 0, 1, C.y), ...tube(1, 1, 1, C.o), ...tube(1, 2, 1, C.r),
        sq([1, 0, 0], X, Y, C.y), sq([1, 1, 0], X, Y, C.o), sq([1, 1, 3], X, Y, C.o), sq([1, 1, 2], X, Z, C.y),
        sq([0, 0, 1], Z, Y, C.y), sq([0, 1, 1], Z, Y, C.o), sq([3, 0, 1], Z, Y, C.y), sq([3, 1, 1], Z, Y, C.o),
      ] },
      { tr: '4 köşe kulesine eşkenar çatılar, merkeze uzun taç çatı tak!', en: 'Cap all 4 corner towers and crown the central keep!', tiles: [
        ...pyr(0, 2, 0, 'eskenar', C.r), ...pyr(2, 2, 0, 'eskenar', C.r),
        ...pyr(0, 2, 2, 'eskenar', C.r), ...pyr(2, 2, 2, 'eskenar', C.r),
        ...pyr(1, 3, 1, 'uzun', C.p),
      ] },
    ]),

  // ================= 144 PIECE (72 + 72) MASTERPIECE LANDMARKS =================
  // 41. Ice Palace (144)
  M('buz_sarayi', 'Buzlar Ülkesi Sarayı', 'Crystal Ice Palace', 3, false,
    '2×72 set için tasarlandı! 3 yüksek kristal kule ve 12 uzun üçgen buz çatısıyla büyüleyici.',
    'Designed for two 72-piece sets! Three soaring crystal towers with 12 tall ice spires.',
    [
      { tr: 'Ön avluyu 5×2 buz mavisi kareyle ser.', en: 'Lay a 5×2 ice-blue palace courtyard.', tiles: floorGrid(0, 0, 0, 5, 2, C.b, C.t) },
      { tr: 'Sol ve sağ kuleleri 3\'er katlı yükselt (24 kare).', en: 'Build 3-story left and right crystal towers (24 squares).', tiles: [
        ...tube(0, 0, 0, C.t), ...tube(0, 1, 0, C.b), ...tube(0, 2, 0, C.p),
        ...tube(4, 0, 0, C.t), ...tube(4, 1, 0, C.b), ...tube(4, 2, 0, C.p),
      ] },
      { tr: 'Ortaya 4 katlı ana buz kulesini ve 2 katlı saray salonunu ekle.', en: 'Raise the 4-story central tower and 2-story grand hall.', tiles: [
        ...tube(2, 0, 0, C.b), ...tube(2, 1, 0, C.t), ...tube(2, 2, 0, C.p), ...tube(2, 3, 0, C.b),
        sq([1, 0, 0], X, Y, C.t), sq([1, 1, 0], X, Y, C.b), sq([3, 0, 0], X, Y, C.t), sq([3, 1, 0], X, Y, C.b),
        sq([1, 1, 0], X, Z, C.p), sq([3, 1, 0], X, Z, C.p),
      ] },
      { tr: '3 kuleye toplam 12 uzun üçgenle sivri buz kule başları tak!', en: 'Crown all 3 towers with 12 tall ice-crystal triangles!', tiles: [
        ...pyr(0, 3, 0, 'uzun', [C.t, C.b, C.t, C.b]),
        ...pyr(4, 3, 0, 'uzun', [C.t, C.b, C.t, C.b]),
        ...pyr(2, 4, 0, 'uzun', [C.p, C.t, C.p, C.t]),
      ] },
      { tr: 'Ön terasa 8 kristal eşkenar üçgen süsü ekle.', en: 'Add 8 crystal equilateral gables along the front terrace.', tiles: [
        tri('eskenar', [1, 2, 0], [2, 2, 0], [1.5, 2 + H_EQ_2D, 0], C.t),
        tri('eskenar', [3, 2, 0], [4, 2, 0], [3.5, 2 + H_EQ_2D, 0], C.t),
        tri('eskenar', [0, 0, 2], [1, 0, 2], [0.5, H_EQ_2D, 2], C.b),
        tri('eskenar', [4, 0, 2], [5, 0, 2], [4.5, H_EQ_2D, 2], C.b),
      ] },
    ]),

  // 42. 3-Story Open Dollhouse (144)
  M('bebek_evi', '3 Katlı Bebek Evi', '3-Story Dollhouse', 3, false,
    'Önü tamamen açık 9 odalı dev bebek evi! Figürlerle gerçek evcilik oynamak için tasarlandı.',
    'A massive 9-room open-front dollhouse built for real imaginative play!',
    (() => {
      const g = gableX(0, 3, 0, 4, [C.k, C.k], [C.r, C.k]);
      return [
        { tr: 'Zemin kat: 4×2 taban, arka duvar ve 3 oda bölmesini kur.', en: 'Ground floor: 4×2 floor, back wall, and room dividers.', tiles: [
          ...floorGrid(0, 0, 0, 4, 2, C.g, C.y),
          ...rectWalls(0, 0, 0, 4, 2, C.k, C.p, { openFront: true }),
          sq([2, 0, 0], Z, Y, C.y), sq([2, 0, 1], Z, Y, C.y),
        ] },
        { tr: '2. kat döşemesini (8 kare) ve 2. kat duvarlarını çık.', en: 'Build the 2nd-floor slab and walls.', tiles: [
          ...floorGrid(0, 1, 0, 4, 2, C.b, C.t),
          ...rectWalls(0, 1, 0, 4, 2, C.b, C.p, { openFront: true }),
          sq([1, 1, 0], Z, Y, C.t), sq([3, 1, 0], Z, Y, C.t),
        ] },
        { tr: '3. kat döşemesini (8 kare) ve üst kat duvarlarını çık.', en: 'Build the 3rd-floor slab and walls.', tiles: [
          ...floorGrid(0, 2, 0, 4, 2, C.p, C.k),
          ...rectWalls(0, 2, 0, 4, 2, C.y, C.o, { openFront: true }),
        ] },
        { tr: 'Üst tavanı ve çatı katını beşik çatıyla tamamla!', en: 'Add the attic floor and pitched roof!', tiles: [
          ...floorGrid(0, 3, 0, 4, 2, C.r, C.o), ...g.all,
        ] },
      ];
    })()),

  // 43. Taj Mahal (144)
  M('tac_mahal', 'Tac Mahal', 'Taj Mahal', 3, false,
    'Hindistan\'ın beyaz mermer harikası: 4 köşe minaresi, büyük merkez kubbe ve yansıma havuzu!',
    'Four slender corner minarets framing a grand central dome and reflecting pool!',
    [
      { tr: '4 köşeye 3\'er katlı 4 zarif minare dik (48 kare — 2\'şer 2\'şer kur).', en: 'Build 4 three-story corner minarets.', tiles: [
        ...tube(0, 0, 0, C.y), ...tube(0, 1, 0, C.y),
        ...tube(4, 0, 0, C.y), ...tube(4, 1, 0, C.y),
        ...tube(0, 0, 4, C.y), ...tube(0, 1, 4, C.y),
        ...tube(4, 0, 4, C.y), ...tube(4, 1, 4, C.y),
      ] },
      { tr: 'Merkeze 2×2 yüksek saray gövdesini (2 kat) kur.', en: 'Raise the centered 2×2 palace mausoleum (2 stories).', tiles: [
        ...rectWalls(1.5, 0, 1.5, 2, 2, C.t, C.b), ...rectWalls(1.5, 1, 1.5, 2, 2, C.b, C.t),
        ...floorGrid(1.5, 2, 1.5, 2, 2, C.y),
      ] },
      { tr: 'Merkez sarayın üstüne yüksek merkez kubbe kulesini kur!', en: 'Build the soaring central dome tower on top!', tiles: [
        ...tube(2, 2, 2, C.p), ...pyr(2, 3, 2, 'uzun', C.y),
      ] },
      { tr: '4 minare tepesine eşkenar kubbeler ve ön bahçeye mavi havuz ekle!', en: 'Cap all 4 minarets and lay the blue reflecting pool!', tiles: [
        ...pyr(0, 2, 0, 'eskenar', C.o), ...pyr(4, 2, 0, 'eskenar', C.o),
        ...pyr(0, 2, 4, 'eskenar', C.o), ...pyr(4, 2, 4, 'eskenar', C.o),
        sq([2, 0, 4], X, Z, C.b), sq([2, 0, 5], X, Z, C.t),
      ] },
    ]),

  // 44. Colosseum Amphitheater (144)
  M('kolezyum', 'Roma Kolezyumu', 'Roman Colosseum', 3, false,
    '10 kenarlı dev çift katlı arena! İki 72\'lik setle nefes kesici bir antik stadyum.',
    'A monumental 10-sided two-tier amphitheater built with two 72-piece sets.',
    [
      { tr: '10 kareyi çember gibi bağlayıp 1. arena katını oluştur.', en: 'Ring 10 squares into a grand decagon base.', tiles: polyWalls(10, 0, 0, 0, C.o, C.y) },
      { tr: 'Üstüne 10 kareyle 2. katı çık (2 parça eksik bırakarak tarihi yıkık etki ver!).', en: 'Stack 8 squares on tier 2 for the iconic sloped silhouette!', tiles: polyWalls(10, 0, 1, 0, C.y, C.o, 0, [0, 1]) },
      { tr: '3. katı 6 kareyle yükselt.', en: 'Add a 6-square 3rd tier along the tall side.', tiles: polyWalls(10, 0, 2, 0, C.r, C.o, 0, [0, 1, 2, 9]) },
      { tr: 'Arena zeminini ve üst kenar kemer üçgenlerini ekle.', en: 'Lay the arena floor and crown the rim with triangles.', tiles: [
        ...floorGrid(-1, 0, -1, 2, 2, C.g, C.y),
        ...polyVerts(10, 0, 3, 0).slice(3, 9).map((v, i, arr) =>
          i < arr.length - 1 ? tri('eskenar', v, arr[i + 1], add(mul(add(v, arr[i + 1]), 0.5), [0, H_EQ_2D, 0]), C.y) : null
        ).filter(Boolean),
      ] },
    ]),

  // 45. Giza Pyramids & Sphinx (144)
  M('giza_piramitleri', 'Giza Piramitleri & Sfenks', 'Giza Pyramids & Sphinx', 3, false,
    'Antik Mısır\'ın 3 piramidi (büyük, orta, küçük) ve önlerindeki gizemli Sfenks!',
    'Ancient Egypt\'s 3 pyramids (grand, medium, small) guarded by the Sphinx!',
    [
      { tr: 'Büyük piramit için 2×2 taban + 4 piramit + tepe piramidi kur.', en: 'Build the Grand Pyramid (2×2 base + 5 pyramids).', tiles: [
        ...floorGrid(0, 0, 0, 2, 2, C.y),
        ...pyr(0, 0, 0, 'eskenar', C.y), ...pyr(1, 0, 0, 'eskenar', C.o),
        ...pyr(0, 0, 1, 'eskenar', C.o), ...pyr(1, 0, 1, 'eskenar', C.y),
        sq([0.5, H_EQ_PYR, 0.5], X, Z, C.o), ...pyr(0.5, H_EQ_PYR, 0.5, 'eskenar', C.y),
      ] },
      { tr: 'Sağına sivri uzun üçgenli ikinci piramidi kur.', en: 'Build the tall slender second pyramid on the right.', tiles: [
        sq([3, 0, 0], X, Z, C.o), ...pyr(3, 0, 0, 'uzun', C.o),
      ] },
      { tr: 'Önüne küçük piramit ve Sfenks heykelini inşa et!', en: 'Build the small pyramid and guardian Sphinx in front!', tiles: [
        sq([3, 0, 2], X, Z, C.y), ...pyr(3, 0, 2, 'eskenar', C.y),
        ...floorGrid(0, 0, 3, 2, 1, C.o), ...rectWalls(0, 0, 3, 2, 1, C.y, C.o),
        ...floorGrid(0, 1, 3, 2, 1, C.o), ...tube(1, 1, 3, C.y), ...pyr(1, 2, 3, 'eskenar', C.r),
      ] },
    ]),
];
