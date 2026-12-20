import {
  X, Y, Z, C, H_EQ_2D, H_EQ_PYR, L_TALL, H_TALL_2D, H_TALL_PYR,
  sq, tri, tube, rectWalls, floorGrid, pyr, polyWalls, polyCone, cleanSteps,
} from './geom.mjs';

const M = (id, nameTr, nameEn, level, is2D, tipTr, tipEn, steps) => ({
  id, nameTr, nameEn, category: 'arac', level, is2D, tipTr, tipEn,
  steps: cleanSteps(steps),
});

export const VEHICLE_MODELS = [
  // 1. Car Garage (36)
  M('garaj', 'Araba Garajı', 'Car Garage', 1, false,
    'Önü açık 2×2 garaja oyuncak arabalar ve 7,5×14 cm manyetik araçlar rahatça sığar.',
    'An open-front 2×2 garage built to park toy cars and magnetic vehicles.',
    [
      { tr: '2×2 zemin ve arka/yan duvarları kur.', en: 'Lay a 2×2 floor with back and side walls.', tiles: [
        ...floorGrid(0, 0, 0, 2, 2, C.b, C.g), ...rectWalls(0, 0, 0, 2, 2, C.r, C.o, { openFront: true }),
      ] },
      { tr: 'Üstünü 4 kare tavanla kapat ve giriş sütunları ekle.', en: 'Cover with 4 roof squares and add entrance triangles.', tiles: [
        ...floorGrid(0, 1, 0, 2, 2, C.p, C.b),
        tri('dik', [0, 0, 2], [0, 1, 2], [-1, 0, 2], C.y), tri('dik', [2, 0, 2], [2, 1, 2], [3, 0, 2], C.y),
      ] },
    ]),

  // 2. Space Rocket (36)
  M('roket', 'Uzay Roketi', 'Space Rocket', 2, false,
    '4 dik üçgen kanadı köşelere simetrik takarak roketi dengede tutun.',
    'Attach 4 right-triangle fins symmetrically so the rocket stands firm.',
    [
      { tr: '2 katlı 1×1 roket gövdesini kur (8 kare).', en: 'Build the 2-story rocket fuselage (8 squares).', tiles: [
        ...tube(0, 0, 0, C.b), ...tube(0, 1, 0, C.p),
      ] },
      { tr: 'Üstüne 4 uzun üçgenle sivri burun konisini tak.', en: 'Cap with 4 tall triangles for the nose cone.', tiles: pyr(0, 2, 0, 'uzun', [C.r, C.y, C.r, C.y]) },
      { tr: '4 yana dik üçgen roket kanatlarını ekle!', en: 'Snap 4 right-triangle fins around the base!', tiles: [
        tri('dik', [0, 0, 0], [0, 1, 0], [-1, 0, 0], C.o), tri('dik', [1, 0, 0], [1, 1, 0], [2, 0, 0], C.o),
        tri('dik', [0, 0, 1], [0, 1, 1], [-1, 0, 1], C.o), tri('dik', [1, 0, 1], [1, 1, 1], [2, 0, 1], C.o),
      ] },
    ]),

  // 3. Formula 1 Race Car (36)
  M('formula1', 'Formula 1 Yarış Arabası', 'Formula 1 Racer', 1, false,
    'Alçak aerodinamik gövde, sivri burun ve arka rüzgârlık!',
    'A sleek low race car with pointed nose and rear spoiler!',
    [
      { tr: '3 kareyi arka arkaya şasi olarak diz.', en: 'Lay 3 squares in a row for the chassis.', tiles: floorGrid(0, 0, 0, 3, 1, C.r) },
      { tr: 'Ortaya sürücü kokpitini ve ön sivri burnu ekle.', en: 'Build the cockpit and pointed nose.', tiles: [
        ...tube(1, 0, 0, C.r),
        tri('dik', [0, 0, 0], [1, 0, 0], [1, 1, 0], C.y), tri('dik', [0, 0, 1], [1, 0, 1], [1, 1, 1], C.y),
      ] },
      { tr: 'Arkaya yüksek rüzgârlık (kanat) ve ön tampon ekle!', en: 'Add the rear spoiler wing and front wing!', tiles: [
        sq([3, 0, 0], Z, Y, C.r), sq([2, 1, 0], X, Z, C.y),
        tri('eskenar', [0, 0, 0], [0, 0, 1], [-H_EQ_2D, 0, 0.5], C.y),
      ] },
    ]),

  // 4. Speedboat (36)
  M('surat_teknesi', 'Sürat Teknesi', 'Speedboat', 1, false,
    'Sivri pruvası ve eğimli ön camıyla dalgaları yaran hızlı tekne!',
    'A sharp-bowed speedboat ready to slice through waves!',
    [
      { tr: '2 kare taban ve yan bordaları kur.', en: 'Build a 2-square hull base and side walls.', tiles: [
        ...floorGrid(0, 0, 0, 2, 1, C.b), ...rectWalls(0, 0, 0, 2, 1, C.t, C.b, { openRight: true }),
      ] },
      { tr: 'Ön burun için 2 uzun üçgeni birleştir ve rüzgârlık ekle.', en: 'Join 2 tall triangles into a sharp bow and add windshield.', tiles: [
        tri('uzun', [2, 0, 0], [2, 0, 1], [2 + H_TALL_2D, 0, 0.5], C.r),
        tri('dik', [1, 1, 0], [2, 1, 0], [1, 2, 0], C.y), tri('dik', [1, 1, 1], [2, 1, 1], [1, 2, 1], C.y),
        sq([0, 1, 0], X, Z, C.y),
      ] },
    ]),

  // 5. Sailboat (36)
  M('yelkenli', 'Yelkenli Gemi', 'Sailboat', 2, false,
    'Karelerden sağlam tekne gövdesi, uzun üçgenlerden yüksek rüzgâr yelkenleri!',
    'Squares form the sturdy hull while tall triangles become billowing sails!',
    [
      { tr: '3 kare taban, yan duvarlar ve güverteyi kur.', en: 'Build the 3-square hull and deck.', tiles: [
        ...floorGrid(0, 0, 0, 3, 1, C.b), ...rectWalls(0, 0, 0, 3, 1, C.r, C.o), ...floorGrid(0, 1, 0, 3, 1, C.g),
      ] },
      { tr: 'İki uca pruva üçgenleri ve ortaya 2 uzun yelken dik!', en: 'Add bow triangles and raise 2 tall sails on deck!', tiles: [
        tri('eskenar', [0, 0, 0], [0, 0, 1], [-H_EQ_2D, 0, 0.5], C.o),
        tri('eskenar', [3, 0, 0], [3, 0, 1], [3 + H_EQ_2D, 0, 0.5], C.o),
        tri('uzun', [0.5, 1, 0.5], [1.5, 1, 0.5], [1, 1 + H_TALL_2D, 0.5], C.y),
        tri('uzun', [1.5, 1, 0.5], [2.5, 1, 0.5], [2, 1 + H_TALL_2D, 0.5], C.p),
      ] },
    ]),

  // 6. Dump Truck (36)
  M('kamyon', 'Damperli Kamyon', 'Dump Truck', 2, false,
    'Açık arka kasaya küçük oyuncaklar doldurup taşıyabilirsiniz.',
    'The open rear bed is great for hauling small toys.',
    [
      { tr: '3 karelik taban ve ön şoför kabinini kur.', en: 'Lay a 3-square chassis and build the front cab.', tiles: [
        ...floorGrid(0, 0, 0, 3, 1, C.y), ...tube(0, 0, 0, C.r), sq([0, 1, 0], X, Z, C.r),
      ] },
      { tr: 'Arka kasanın 3 duvarını ve ön kaput üçgenlerini tak.', en: 'Add dump bed walls and sloped hood triangles.', tiles: [
        sq([1, 0, 0], X, Y, C.b), sq([2, 0, 0], X, Y, C.b), sq([1, 0, 1], X, Y, C.b), sq([2, 0, 1], X, Y, C.b),
        sq([3, 0, 0], Z, Y, C.o),
        tri('dik', [0, 0, 0], [0, 1, 0], [-1, 0, 0], C.o), tri('dik', [0, 0, 1], [0, 1, 1], [-1, 0, 1], C.o),
      ] },
    ]),

  // 7. School Bus (36/72)
  M('okul_otobusu', 'Sarı Okul Otobüsü', 'Yellow School Bus', 2, false,
    '4 kare uzunluğunda tam bir sarı okul otobüsü!',
    'A cheerful 4-square-long classic yellow school bus!',
    [
      { tr: '4 kareyi arka arkaya diz ve tüm yan duvarları yükselt.', en: 'Lay 4 floor squares and raise all side walls.', tiles: [
        ...floorGrid(0, 0, 0, 4, 1, C.y), ...rectWalls(0, 0, 0, 4, 1, C.y, C.o),
      ] },
      { tr: 'Tavanı 4 kareyle kapat ve ön motor kaputunu ekle.', en: 'Close the roof with 4 squares and add the front hood.', tiles: [
        ...floorGrid(0, 1, 0, 4, 1, C.y, C.o),
        tri('dik', [0, 0, 0], [0, 1, 0], [-1, 0, 0], C.o), tri('dik', [0, 0, 1], [0, 1, 1], [-1, 0, 1], C.o),
      ] },
    ]),

  // 8. London Double-Decker Bus (72)
  M('londra_otobusu', 'Çift Katlı Londra Otobüsü', 'London Double-Decker Bus', 2, false,
    'İki katlı kıpkırmızı Londra otobüsü: üst kat yolcuları şehri izliyor!',
    'An iconic two-story red London bus with an upper sightseeing deck!',
    [
      { tr: 'Alt katı 3 kare uzunluğunda kur (taban + duvarlar + ara tavan).', en: 'Build the 3-square lower deck and floor slab.', tiles: [
        ...floorGrid(0, 0, 0, 3, 1, C.r), ...rectWalls(0, 0, 0, 3, 1, C.r, C.r), ...floorGrid(0, 1, 0, 3, 1, C.o),
      ] },
      { tr: 'Üst katı 3 kare uzunluğunda yükselt ve tavanı kapat.', en: 'Build the 2nd story and roof.', tiles: [
        ...rectWalls(0, 1, 0, 3, 1, C.r, C.r), ...floorGrid(0, 2, 0, 3, 1, C.r),
      ] },
    ]),

  // 9. Camper Van (72)
  M('karavan', 'Tatil Karavanı', 'Camper Van', 2, false,
    'Üstünde kamp çadırı olan uzun tatil karavanı!',
    'A road-trip camper van with a rooftop pop-up tent!',
    [
      { tr: '3 karelik karavan gövdesi ve tavanını kur.', en: 'Build the 3-square van body and roof.', tiles: [
        ...floorGrid(0, 0, 0, 3, 1, C.t), ...rectWalls(0, 0, 0, 3, 1, C.t, C.b), ...floorGrid(0, 1, 0, 3, 1, C.y),
      ] },
      { tr: 'Ön rüzgârlığı ve üstteki mini kamp çadırını ekle!', en: 'Add the sloped windshield and rooftop tent!', tiles: [
        tri('dik', [0, 0, 0], [0, 1, 0], [-1, 0, 0], C.b), tri('dik', [0, 0, 1], [0, 1, 1], [-1, 0, 1], C.b),
        sq([1, 1, 0], X, [0, H_EQ_2D, 0.5], C.o), sq([1, 1, 1], X, [0, H_EQ_2D, -0.5], C.o),
        tri('eskenar', [1, 1, 0], [1, 1, 1], [1, 1 + H_EQ_2D, 0.5], C.y),
        tri('eskenar', [2, 1, 0], [2, 1, 1], [2, 1 + H_EQ_2D, 0.5], C.y),
      ] },
    ]),

  // 10. Bulldozer (36)
  M('buldozer', 'Şantiye Buldozeri', 'Bulldozer', 2, false,
    'Önünde açılı kepçesi olan güçlü sarı iş makinesi!',
    'A sturdy yellow construction bulldozer with an angled front blade!',
    [
      { tr: '2 karelik gövde ve yüksek operatör kabinini kur.', en: 'Build the 2-square body and raised cab.', tiles: [
        ...floorGrid(0, 0, 0, 2, 1, C.y), ...rectWalls(0, 0, 0, 2, 1, C.y, C.o),
        ...floorGrid(0, 1, 0, 2, 1, C.y), ...tube(1, 1, 0, C.o), sq([1, 2, 0], X, Z, C.y),
      ] },
      { tr: 'Öne kepçe kolları (2 dik üçgen) ve kepçe bıçağını tak!', en: 'Attach 2 right-triangle arms and the front blade!', tiles: [
        tri('dik', [0, 0, 0], [0, 1, 0], [-1, 0, 0], C.r), tri('dik', [0, 0, 1], [0, 1, 1], [-1, 0, 1], C.r),
        sq([-1, 0, 0], Y, Z, C.o),
      ] },
    ]),

  // 11. Tractor & Trailer (72)
  M('traktor', 'Traktör ve Römork', 'Tractor & Trailer', 2, false,
    'Yüksek kabinli yeşil traktör ve arkasında yük taşıyan açık römorku!',
    'A green farm tractor pulling an open cargo trailer!',
    [
      { tr: 'Yeşil traktörün motorunu ve 2 katlı kabinini kur.', en: 'Build the green tractor engine and tall cab.', tiles: [
        ...floorGrid(0, 0, 0, 2, 1, C.g), ...rectWalls(0, 0, 0, 2, 1, C.g, C.y), ...floorGrid(0, 1, 0, 2, 1, C.g),
        ...tube(1, 1, 0, C.g), sq([1, 2, 0], X, Z, C.y),
      ] },
      { tr: '1 kare bağlantı plakası ve 2 karelik açık römorku arkaya ekle.', en: 'Link a 2-square open trailer behind the tractor.', tiles: [
        sq([2, 0, 0], X, Z, C.o),
        ...floorGrid(3, 0, 0, 2, 1, C.r), ...rectWalls(3, 0, 0, 2, 1, C.r, C.o),
      ] },
    ]),

  // 12. Fire Truck with Ladder (72)
  M('itfaiye_kamyonu', 'Merdivenli İtfaiye Kamyonu', 'Ladder Fire Truck', 2, false,
    'Göğe uzanan kurtarma merdivenli kırmızı itfaiye aracı!',
    'A red fire engine with an extending rescue ladder!',
    [
      { tr: '3 karelik kırmızı kamyon gövdesini kur.', en: 'Build the 3-square red fire truck body.', tiles: [
        ...floorGrid(0, 0, 0, 3, 1, C.r), ...rectWalls(0, 0, 0, 3, 1, C.r, C.o), ...floorGrid(0, 1, 0, 3, 1, C.r),
      ] },
      { tr: 'Öne yüksek kabin, arkaya 2 uzun üçgenli yükselen merdiven ekle!', en: 'Add the cab and a raised ladder from 2 tall triangles!', tiles: [
        ...tube(0, 1, 0, C.r), sq([0, 2, 0], X, Z, C.y),
        tri('dik', [2, 1, 0], [3, 1, 0], [2, 2, 0], C.y), tri('dik', [2, 1, 1], [3, 1, 1], [2, 2, 1], C.y),
        sq([2, 1, 0], [-1 / Math.SQRT2, 1 / Math.SQRT2, 0], Z, C.y),
      ] },
    ]),

  // 13. Steam Train (36/72)
  M('tren', 'Buharlı Tren', 'Steam Train', 2, false,
    'Öndeki uzun kazan, yüksek baca ve arkadaki makinist kabiniyle klasik lokomotif.',
    'Classic locomotive silhouette with boiler, smokestack, and rear cab.',
    [
      { tr: '3 karelik gövde ve kazan üstünü kur.', en: 'Build the 3-square boiler and chassis.', tiles: [
        ...floorGrid(0, 0, 0, 3, 1, C.b), ...rectWalls(0, 0, 0, 3, 1, C.r, C.y), ...floorGrid(0, 1, 0, 2, 1, C.o),
      ] },
      { tr: 'Arka makinist kabinini 2. kata yükselt.', en: 'Raise the rear engineer cab.', tiles: [
        ...tube(2, 1, 0, C.y), sq([2, 2, 0], X, Z, C.r),
      ] },
      { tr: 'Ön tarafa baca piramidi ve ray temizleyici tampon ekle.', en: 'Add the smokestack pyramid and front cowcatcher.', tiles: [
        ...pyr(0, 1, 0, 'eskenar', C.p),
        tri('dik', [0, 0, 0], [0, 1, 0], [-1, 0, 0], C.y), tri('dik', [0, 0, 1], [0, 1, 1], [-1, 0, 1], C.y),
      ] },
    ]),

  // 14. Jet Plane (36)
  M('ucak', 'Jet Uçağı', 'Jet Plane', 2, false,
    'Dik üçgenler geriye kıvrık ok kanatlar ve kuyruk yüzgeci oluşturur.',
    'Right triangles create swept-back delta wings and a tail fin.',
    [
      { tr: '3 karelik uçak gövdesini kur.', en: 'Build the 3-square fuselage.', tiles: [
        ...floorGrid(0, 0, 0, 3, 1, C.b), ...rectWalls(0, 0, 0, 3, 1, C.r, C.y), ...floorGrid(0, 1, 0, 3, 1, C.b),
      ] },
      { tr: 'Ön tarafa 4 eşkenar üçgenle sivri burun konisi tak.', en: 'Attach a 4-triangle nose cone.', tiles: [
        tri('eskenar', [3, 0, 0], [3, 0, 1], [3 + H_EQ_PYR, 0.5, 0.5], C.y),
        tri('eskenar', [3, 1, 0], [3, 1, 1], [3 + H_EQ_PYR, 0.5, 0.5], C.y),
        tri('eskenar', [3, 0, 0], [3, 1, 0], [3 + H_EQ_PYR, 0.5, 0.5], C.o),
        tri('eskenar', [3, 0, 1], [3, 1, 1], [3 + H_EQ_PYR, 0.5, 0.5], C.o),
      ] },
      { tr: 'İki yana kanatları ve arkaya kuyruk kanadını ekle!', en: 'Attach the swept wings and vertical tail fin!', tiles: [
        sq([1, 0, -1], X, Z, C.g), sq([1, 0, 1], X, Z, C.g),
        tri('dik', [1, 0, -1], [2, 0, -1], [1, 0, -2], C.p),
        tri('dik', [1, 0, 2], [2, 0, 2], [1, 0, 3], C.p),
        tri('dik', [0, 1, 0.5], [1, 1, 0.5], [0, 2, 0.5], C.r),
      ] },
    ]),

  // 15. Helicopter (72)
  M('helikopter', 'Kurtarma Helikopteri', 'Rescue Helicopter', 2, false,
    'Geniş kabin, ince kuyruk ve tepeye 4 uzun üçgenden dönen pervane kanatları!',
    'Roomy cabin, long tail boom, and 4 tall-triangle rotor blades!',
    [
      { tr: '2 karelik helikopter kabinini kur.', en: 'Build the 2-square helicopter cabin.', tiles: [
        ...floorGrid(0, 0, 0, 2, 1, C.r), ...rectWalls(0, 0, 0, 2, 1, C.r, C.y), ...floorGrid(0, 1, 0, 2, 1, C.r),
      ] },
      { tr: 'Arkaya 2 karelik ince kuyruk ve dikey kuyruk pervanesi ekle.', en: 'Extend the 2-square tail boom and vertical tail fin.', tiles: [
        sq([2, 0.5, 0.5], X, [0, 0.5, 0], C.y), sq([3, 0.5, 0.5], X, [0, 0.5, 0], C.y),
        tri('dik', [3, 1, 0.5], [4, 1, 0.5], [4, 2, 0.5], C.o),
      ] },
      { tr: 'Tavana 4 uzun üçgenle dev ana pervaneyi yerleştir!', en: 'Mount 4 tall triangles as the main overhead rotor!', tiles: [
        tri('uzun', [0.5, 1, 0], [0.5, 1, 1], [0.5 - H_TALL_2D, 1, 0.5], C.b),
        tri('uzun', [1.5, 1, 0], [1.5, 1, 1], [1.5 + H_TALL_2D, 1, 0.5], C.b),
        tri('uzun', [0.5, 1, 0], [1.5, 1, 0], [1, 1, -H_TALL_2D], C.t),
        tri('uzun', [0.5, 1, 1], [1.5, 1, 1], [1, 1, 1 + H_TALL_2D], C.t),
      ] },
    ].map((s, idx) => idx === 1 ? {
      ...s,
      // Keep exact 1x1 squares for tail boom
      tiles: [
        sq([2, 0, 0.5], X, Y, C.y), sq([3, 0, 0.5], X, Y, C.y),
        tri('dik', [3, 1, 0.5], [4, 1, 0.5], [4, 2, 0.5], C.o),
      ],
    } : s)),

  // 16. Biplane (72)
  M('biplan', 'Çift Kanatlı Klasik Uçak', 'Classic Biplane', 2, false,
    'Alt ve üst çift kanat yapısıyla nostaljik pervaneli uçak!',
    'A vintage twin-wing biplane with upper and lower wing decks!',
    [
      { tr: '3 karelik uçak gövdesini kur.', en: 'Build the 3-square fuselage.', tiles: [
        ...floorGrid(0, 0, 0, 3, 1, C.y), ...rectWalls(0, 0, 0, 3, 1, C.r, C.y), ...floorGrid(0, 1, 0, 3, 1, C.r),
      ] },
      { tr: 'Alt kanatları (4 kare) ve dik kanat desteklerini ekle.', en: 'Attach the lower wings and wing struts.', tiles: [
        sq([1, 0, -1], X, Z, C.b), sq([1, 0, -2], X, Z, C.b),
        sq([1, 0, 1], X, Z, C.b), sq([1, 0, 2], X, Z, C.b),
        sq([1, 0, -2], X, Y, C.o), sq([1, 0, 3], X, Y, C.o),
      ] },
      { tr: 'Üst kanadı (5 kare) ve kuyruk yüzgecini yerleştir!', en: 'Place the full upper wing span and tail fin!', tiles: [
        sq([1, 1, -2], X, Z, C.y), sq([1, 1, -1], X, Z, C.y), sq([1, 1, 1], X, Z, C.y), sq([1, 1, 2], X, Z, C.y),
        tri('dik', [0, 1, 0.5], [1, 1, 0.5], [0, 2, 0.5], C.r),
      ] },
    ]),

  // 17. Submarine (72)
  M('denizalti', 'Sarı Denizaltı', 'Yellow Submarine', 2, false,
    'Sivri iki ucu, periskop kulesi ve dalış kanatlarıyla okyanus kâşifi!',
    'Pointed bow and stern, conning tower, and dive fins for ocean quests!',
    [
      { tr: '3 karelik sarı denizaltı gövdesini kur.', en: 'Build the 3-square yellow hull.', tiles: [
        ...floorGrid(0, 0, 0, 3, 1, C.y), ...rectWalls(0, 0, 0, 3, 1, C.y, C.o), ...floorGrid(0, 1, 0, 3, 1, C.y),
      ] },
      { tr: 'Ön ve arka uçlara 4\'er eşkenar üçgenle hidrodinamik burun tak.', en: 'Streamline both ends with 4-triangle cones.', tiles: [
        tri('eskenar', [0, 0, 0], [0, 0, 1], [-H_EQ_PYR, 0.5, 0.5], C.o),
        tri('eskenar', [0, 1, 0], [0, 1, 1], [-H_EQ_PYR, 0.5, 0.5], C.o),
        tri('eskenar', [0, 0, 0], [0, 1, 0], [-H_EQ_PYR, 0.5, 0.5], C.y),
        tri('eskenar', [0, 0, 1], [0, 1, 1], [-H_EQ_PYR, 0.5, 0.5], C.y),
        tri('eskenar', [3, 0, 0], [3, 0, 1], [3 + H_EQ_PYR, 0.5, 0.5], C.o),
        tri('eskenar', [3, 1, 0], [3, 1, 1], [3 + H_EQ_PYR, 0.5, 0.5], C.o),
        tri('eskenar', [3, 0, 0], [3, 1, 0], [3 + H_EQ_PYR, 0.5, 0.5], C.y),
        tri('eskenar', [3, 0, 1], [3, 1, 1], [3 + H_EQ_PYR, 0.5, 0.5], C.y),
      ] },
      { tr: 'Ortaya periskop kulesi ve yanlara dalış yüzgeçleri ekle.', en: 'Add the conning tower and side dive planes.', tiles: [
        ...tube(1, 1, 0, C.r), sq([1, 2, 0], X, Z, C.r),
        tri('dik', [1, 0, 0], [2, 0, 0], [1, 0, -1], C.b), tri('dik', [1, 0, 1], [2, 0, 1], [1, 0, 2], C.b),
      ] },
    ]),

  // 18. UFO / Flying Saucer (72)
  M('ufo', 'UFO / Uçan Daire', 'Flying Saucer UFO', 2, false,
    'Altıgen çift koni formu ve 3 iniş ayağıyla uzaylı gemisi!',
    'A hexagonal double-cone saucer resting on landing fins!',
    [
      { tr: 'Altıgen duvar halkasını kur (6 kare).', en: 'Build the 6-square saucer rim.', tiles: polyWalls(6, 0, 1, 0, C.p, C.t) },
      { tr: 'Üstüne 6 uzun üçgenle kubbe, altına ters 6 uzun üçgen ekle.', en: 'Top with 6 tall triangles and mirror 6 below.', tiles: [
        ...polyCone(6, 0, 2, 0, 'uzun', C.g, C.t),
        ...polyCone(6, 0, 1, 0, 'uzun', C.b, C.p, 0, true),
      ] },
    ]),

  // 19. Solar Satellite (36/72)
  M('uydu', 'Güneş Panelli Uydu', 'Solar Satellite', 2, false,
    'Küp uydu gövdesi, iki yanda uzun mavi güneş panelleri ve çanak anten!',
    'Cube satellite core with twin blue solar arrays and dish cone!',
    [
      { tr: 'Merkez uydu küpünü kur (6 kare).', en: 'Build the central cube body (6 squares).', tiles: [
        sq([0, 0, 0], X, Z, C.y), ...tube(0, 0, 0, C.o), sq([0, 1, 0], X, Z, C.y),
      ] },
      { tr: 'Sol ve sağa 3\'er mavi kare güneş paneli uzat.', en: 'Extend 3-square blue solar wings on both sides.', tiles: [
        ...floorGrid(-3, 0.5, 0, 3, 1, C.b, C.t), ...floorGrid(1, 0.5, 0, 3, 1, C.b, C.t),
      ] },
      { tr: 'Üstüne 4 eşkenar üçgenle iletişim antenini tak!', en: 'Mount a 4-triangle communications dish on top!', tiles: pyr(0, 1, 0, 'eskenar', C.p) },
    ]),

  // 20. Mars Rover (72)
  M('mars_gezgini', 'Mars Gezgini (Rover)', 'Mars Rover', 2, false,
    '6 tekerlekli geniş gövde, güneş kanatları ve yüksek kamera direği!',
    'Wide planetary rover with side solar panels and a tall camera mast!',
    [
      { tr: '2×2 geniş rover şasisi ve duvarlarını kur.', en: 'Build the wide 2×2 rover body.', tiles: [
        ...floorGrid(0, 0, 0, 2, 2, C.o), ...rectWalls(0, 0, 0, 2, 2, C.y, C.o), ...floorGrid(0, 1, 0, 2, 2, C.y),
      ] },
      { tr: 'Sol ve sağa 2\'şer kare güneş paneli aç.', en: 'Unfold 2-square solar panels on both sides.', tiles: [
        sq([-1, 1, 0], X, Z, C.b), sq([-1, 1, 1], X, Z, C.b),
        sq([2, 1, 0], X, Z, C.b), sq([2, 1, 1], X, Z, C.b),
      ] },
      { tr: 'Ön üste kamera kulesi ve sensör üçgenlerini yerleştir.', en: 'Add the camera mast and triangular sensors.', tiles: [
        ...tube(0.5, 1, 0.5, C.r), sq([0.5, 2, 0.5], X, Z, C.r),
        tri('eskenar', [0.5, 2, 0.5], [1.5, 2, 0.5], [1, 2 + H_EQ_2D, 0.5], C.t),
      ] },
    ]),

  // 21. Starfighter (72)
  M('uzay_savascisi', 'Uzay Savaşçısı', 'Starfighter', 2, false,
    'Uzun üçgen sivri burun ve 4 agresif delta kanadıyla galaksi gemisi!',
    'Pointed tall-triangle nose and 4 sharp delta wings!',
    [
      { tr: '3 karelik gövde tüpünü kur.', en: 'Build the 3-square central fuselage.', tiles: [
        ...floorGrid(0, 0, 0, 3, 1, C.p), ...rectWalls(0, 0, 0, 3, 1, C.b, C.p), ...floorGrid(0, 1, 0, 3, 1, C.b),
      ] },
      { tr: 'Öne 4 uzun üçgenle süper sivri burun tak.', en: 'Build a sleek nose cone from 4 tall triangles.', tiles: [
        tri('uzun', [3, 0, 0], [3, 0, 1], [3 + H_TALL_PYR, 0.5, 0.5], C.r),
        tri('uzun', [3, 1, 0], [3, 1, 1], [3 + H_TALL_PYR, 0.5, 0.5], C.r),
        tri('uzun', [3, 0, 0], [3, 1, 0], [3 + H_TALL_PYR, 0.5, 0.5], C.y),
        tri('uzun', [3, 0, 1], [3, 1, 1], [3 + H_TALL_PYR, 0.5, 0.5], C.y),
      ] },
      { tr: 'İki yana geniş delta kanatlar ve ikiz kuyruk dik!', en: 'Attach swept delta wings and twin tail fins!', tiles: [
        sq([0, 0, -1], X, Z, C.t), sq([1, 0, -1], X, Z, C.t),
        sq([0, 0, 1], X, Z, C.t), sq([1, 0, 1], X, Z, C.t),
        tri('dik', [0, 0, -1], [1, 0, -1], [0, 0, -2], C.r), tri('dik', [0, 0, 2], [1, 0, 2], [0, 0, 3], C.r),
        tri('dik', [0, 1, 0], [1, 1, 0], [0, 2, 0], C.y), tri('dik', [0, 1, 1], [1, 1, 1], [0, 2, 1], C.y),
      ] },
    ]),

  // 22. Space Shuttle (72)
  M('uzay_mekigi', 'Uzay Mekiği', 'Space Shuttle', 3, false,
    'Geniş delta kanatları ve yüksek kuyruk yüzgeciyle gerçek uzay mekiği!',
    'Wide delta wings and tall vertical stabilizer like a real Space Shuttle!',
    [
      { tr: '4 karelik uzun mekik gövdesini kur.', en: 'Build the 4-square orbiter fuselage.', tiles: [
        ...floorGrid(0, 0, 0, 4, 1, C.b), ...rectWalls(0, 0, 0, 4, 1, C.t, C.b), ...floorGrid(0, 1, 0, 4, 1, C.t),
      ] },
      { tr: 'Öne sivri burun konisini tak (4 eşkenar üçgen).', en: 'Attach the 4-triangle nose cone.', tiles: [
        tri('eskenar', [4, 0, 0], [4, 0, 1], [4 + H_EQ_PYR, 0.5, 0.5], C.y),
        tri('eskenar', [4, 1, 0], [4, 1, 1], [4 + H_EQ_PYR, 0.5, 0.5], C.y),
        tri('eskenar', [4, 0, 0], [4, 1, 0], [4 + H_EQ_PYR, 0.5, 0.5], C.o),
        tri('eskenar', [4, 0, 1], [4, 1, 1], [4 + H_EQ_PYR, 0.5, 0.5], C.o),
      ] },
      { tr: 'İki yana büyük delta kanatlar ve arkaya 2 dik üçgenli dev kuyruk ekle!', en: 'Add wide delta wings and a towering tail fin!', tiles: [
        sq([0, 0, -1], X, Z, C.b), sq([1, 0, -1], X, Z, C.b), sq([0, 0, -2], X, Z, C.p),
        sq([0, 0, 1], X, Z, C.b), sq([1, 0, 1], X, Z, C.b), sq([0, 0, 2], X, Z, C.p),
        tri('dik', [1, 0, -1], [2, 0, -1], [1, 0, -2], C.r), tri('dik', [1, 0, 2], [2, 0, 2], [1, 0, 3], C.r),
        sq([0, 1, 0.5], X, Y, C.r), tri('dik', [0, 2, 0.5], [1, 2, 0.5], [0, 3, 0.5], C.y),
      ] },
    ]),

  // 23. Mega Space Rocket (72)
  M('dev_roket', 'Dev Uzay Roketi', 'Mega Space Rocket', 3, false,
    '2×2 genişliğindeki 1. kademeden göğe uzanan 3 katlı üst kademe roket!',
    'Wide 2×2 booster stage launching a 3-story upper rocket!',
    [
      { tr: '2×2 taban, 1. kademe duvarları ve tavanı kur.', en: 'Build the wide 2×2 first booster stage.', tiles: [
        ...floorGrid(0, 0, 0, 2, 2, C.p), ...rectWalls(0, 0, 0, 2, 2, C.b, C.g), ...floorGrid(0, 1, 0, 2, 2, C.y),
      ] },
      { tr: 'Ortasına 3 katlı üst roket gövdesini çık (12 kare).', en: 'Stack 3 floors of the centered upper stage (12 squares).', tiles: [
        ...tube(0.5, 1, 0.5, C.r), ...tube(0.5, 2, 0.5, C.b), ...tube(0.5, 3, 0.5, C.p),
      ] },
      { tr: 'Tepeye 4 uzun üçgen burun ve alt köşelere 4 dik üçgen kanat tak!', en: 'Add the tall nose cone and 4 booster fins!', tiles: [
        ...pyr(0.5, 4, 0.5, 'uzun', C.r),
        tri('dik', [0, 0, 0], [0, 1, 0], [-1, 0, 0], C.o), tri('dik', [2, 0, 0], [2, 1, 0], [3, 0, 0], C.o),
        tri('dik', [0, 0, 2], [0, 1, 2], [-1, 0, 2], C.o), tri('dik', [2, 0, 2], [2, 1, 2], [3, 0, 2], C.o),
      ] },
    ]),

  // 24. Grand Galleon (72)
  M('korsan_gemisi', 'Büyük Kalyon', 'Grand Galleon', 3, false,
    'Çift direkli, kaptan köşklü dev tarihi yelkenli!',
    'A twin-masted historic galleon with raised captain\'s cabin!',
    [
      { tr: '4 kare uzunluğunda gemi gövdesi ve güverteyi kur.', en: 'Build the 4-square hull and main deck.', tiles: [
        ...floorGrid(0, 0, 0, 4, 1, C.b), ...rectWalls(0, 0, 0, 4, 1, C.o, C.r), ...floorGrid(0, 1, 0, 4, 1, C.y),
      ] },
      { tr: 'Arka kaptan köşkünü ve ön sivri pruvayı ekle.', en: 'Add the raised stern cabin and pointed bow.', tiles: [
        ...tube(3, 1, 0, C.p), sq([3, 2, 0], X, Z, C.p),
        tri('eskenar', [0, 0, 0], [0, 0, 1], [-H_EQ_PYR, 0.5, 0.5], C.r),
        tri('eskenar', [0, 1, 0], [0, 1, 1], [-H_EQ_PYR, 0.5, 0.5], C.r),
        tri('eskenar', [0, 0, 0], [0, 1, 0], [-H_EQ_PYR, 0.5, 0.5], C.y),
        tri('eskenar', [0, 0, 1], [0, 1, 1], [-H_EQ_PYR, 0.5, 0.5], C.y),
      ] },
      { tr: 'Güverteye 4 uzun üçgenle çift direkli yelkenleri dik!', en: 'Raise 4 tall triangles as twin sails!', tiles: [
        tri('uzun', [0.2, 1, 0.5], [1.2, 1, 0.5], [0.7, 1 + H_TALL_2D, 0.5], C.b),
        tri('uzun', [1.2, 1, 0.5], [2.2, 1, 0.5], [1.7, 1 + H_TALL_2D, 0.5], C.g),
        tri('uzun', [0.7, 1, 0], [0.7, 1, 1], [0.7, 1 + H_TALL_2D, 0.5], C.y),
        tri('uzun', [1.7, 1, 0], [1.7, 1, 1], [1.7, 1 + H_TALL_2D, 0.5], C.r),
      ] },
    ]),

  // 25. Jumbo Passenger Jet (108)
  M('jumbo_jet', 'Jumbo Yolcu Uçağı', 'Jumbo Passenger Jet', 3, false,
    '5 kare uzunluğunda geniş yolcu uçağı, uzun kanatlar ve ikiz motorlar!',
    'A 5-square airliner with long swept wings and high tail!',
    [
      { tr: '5 karelik uzun uçak gövdesini kur.', en: 'Build the 5-square airliner fuselage.', tiles: [
        ...floorGrid(0, 0, 0, 5, 1, C.b), ...rectWalls(0, 0, 0, 5, 1, C.t, C.b), ...floorGrid(0, 1, 0, 5, 1, C.b),
      ] },
      { tr: 'Öne 4 eşkenar üçgen burun ve arkaya yüksek kuyruk ekle.', en: 'Attach the nose cone and tall tail stabilizer.', tiles: [
        tri('eskenar', [5, 0, 0], [5, 0, 1], [5 + H_EQ_PYR, 0.5, 0.5], C.y),
        tri('eskenar', [5, 1, 0], [5, 1, 1], [5 + H_EQ_PYR, 0.5, 0.5], C.y),
        tri('eskenar', [5, 0, 0], [5, 1, 0], [5 + H_EQ_PYR, 0.5, 0.5], C.o),
        tri('eskenar', [5, 0, 1], [5, 1, 1], [5 + H_EQ_PYR, 0.5, 0.5], C.o),
        sq([0, 1, 0.5], X, Y, C.r), tri('dik', [0, 2, 0.5], [1, 2, 0.5], [0, 3, 0.5], C.r),
      ] },
      { tr: 'İki yana 3\'er karelik dev kanatlar ve kuyruk kanatları uzat!', en: 'Extend 3-square wings and horizontal tailplanes!', tiles: [
        sq([2, 0, -1], X, Z, C.g), sq([2, 0, -2], X, Z, C.g), sq([2, 0, -3], X, Z, C.t),
        sq([2, 0, 1], X, Z, C.g), sq([2, 0, 2], X, Z, C.g), sq([2, 0, 3], X, Z, C.t),
        tri('dik', [2, 0, -3], [3, 0, -3], [2, 0, -4], C.y), tri('dik', [2, 0, 4], [3, 0, 4], [2, 0, 5], C.y),
        tri('dik', [0, 0, 0], [1, 0, 0], [0, 0, -1], C.p), tri('dik', [0, 0, 1], [1, 0, 1], [0, 0, 2], C.p),
      ] },
    ]),

  // 26. Mega Space Station (108)
  M('uzay_istasyonu', 'Dev Uzay İstasyonu', 'Mega Space Station', 3, false,
    'Ortada 3 katlı komuta üssü, dört yanda laboratuvarlar ve dev güneş kanatları!',
    'Central 3-story command core, 4 docking labs, and sprawling solar wings!',
    [
      { tr: 'Merkez komuta kulesini 3 katlı kur (12 kare).', en: 'Build the 3-story central command core (12 squares).', tiles: [
        ...tube(1, 0, 1, C.b), ...tube(1, 1, 1, C.p), ...tube(1, 2, 1, C.y),
      ] },
      { tr: 'Sol, sağ, ön ve arka modülleri 2\'şer kat ekle (24 kare).', en: 'Attach 2-story lab and docking pods on all 4 sides.', tiles: [
        sq([0, 0, 1], X, Y, C.g), sq([0, 0, 1], Z, Y, C.b), sq([0, 0, 2], X, Y, C.g),
        sq([0, 1, 1], X, Y, C.b), sq([0, 1, 1], Z, Y, C.g), sq([0, 1, 2], X, Y, C.b),
        sq([2, 0, 1], X, Y, C.g), sq([3, 0, 1], Z, Y, C.b), sq([2, 0, 2], X, Y, C.g),
        sq([2, 1, 1], X, Y, C.b), sq([3, 1, 1], Z, Y, C.g), sq([2, 1, 2], X, Y, C.b),
        sq([1, 0, 0], X, Y, C.o), sq([1, 0, 0], Z, Y, C.r), sq([2, 0, 0], Z, Y, C.r),
        sq([1, 1, 0], X, Y, C.r), sq([1, 1, 0], Z, Y, C.o), sq([2, 1, 0], Z, Y, C.o),
        sq([1, 0, 3], X, Y, C.o), sq([1, 0, 2], Z, Y, C.r), sq([2, 0, 2], Z, Y, C.r),
        sq([1, 1, 3], X, Y, C.r), sq([1, 1, 2], Z, Y, C.o), sq([2, 1, 2], Z, Y, C.o),
      ] },
      { tr: 'Sol ve sağa 8 karelik güneş panelleri ve 12 uzun üçgen anten ekle!', en: 'Extend solar arrays and crown modules with 12 tall spires!', tiles: [
        ...floorGrid(-2, 1, 0, 2, 2, C.b, C.p), ...floorGrid(3, 1, 0, 2, 2, C.b, C.p),
        ...pyr(1, 3, 1, 'uzun', C.r), ...pyr(0, 2, 1, 'uzun', C.t), ...pyr(2, 2, 1, 'uzun', C.t),
        ...pyr(1, 2, 0, 'eskenar', C.y), ...pyr(1, 2, 2, 'eskenar', C.y),
      ] },
    ]),

  // ================= 144 PIECE (72 + 72) GRAND VEHICLES & SPACE =================
  // 27. 3-Car Express Train (144)
  M('uzun_ekspres_tren', '3 Vagonlu Ekspres Tren', '3-Car Express Train', 3, false,
    'Lokomotif + kömür vagonu + 2 yolcu vagonuyla odanın bir ucundan diğerine uzanan dev tren!',
    'Locomotive, tender, and 2 passenger coaches stretching across the room!',
    [
      { tr: 'Ön lokomotifi (3 kare + kabin + baca) kur.', en: 'Build the front steam locomotive.', tiles: [
        ...floorGrid(0, 0, 0, 3, 1, C.r), ...rectWalls(0, 0, 0, 3, 1, C.r, C.o), ...floorGrid(0, 1, 0, 2, 1, C.r),
        ...tube(2, 1, 0, C.y), sq([2, 2, 0], X, Z, C.r), ...pyr(0, 1, 0, 'eskenar', C.p),
      ] },
      { tr: '1. vagon (açık kömür vagonu) ve bağlantı plakasını ekle.', en: 'Attach the open coal tender behind the locomotive.', tiles: [
        sq([3, 0, 0], X, Z, C.o), ...floorGrid(4, 0, 0, 2, 1, C.p), ...rectWalls(4, 0, 0, 2, 1, C.p, C.b),
      ] },
      { tr: '2. ve 3. kapalı yolcu vagonlarını arka arkaya bağla!', en: 'Couple 2 enclosed passenger coaches at the back!', tiles: [
        sq([6, 0, 0], X, Z, C.o), ...floorGrid(7, 0, 0, 2, 1, C.b), ...rectWalls(7, 0, 0, 2, 1, C.b, C.t), ...floorGrid(7, 1, 0, 2, 1, C.t),
        sq([9, 0, 0], X, Z, C.o), ...floorGrid(10, 0, 0, 2, 1, C.g), ...rectWalls(10, 0, 0, 2, 1, C.g, C.y), ...floorGrid(10, 1, 0, 2, 1, C.y),
      ] },
    ]),

  // 28. Aircraft Carrier (144)
  M('ucak_gemisi', 'Dev Uçak Gemisi', 'Grand Aircraft Carrier', 3, false,
    '6×2 genişliğinde uçuş pisti ve yanındaki 3 katlı radar adasıyla efsane savaş gemisi!',
    'A sprawling 6×2 flight deck with a 3-story island bridge tower!',
    [
      { tr: '6×2 gemi tabanını (12 kare) ve dış gövde duvarlarını (16 kare) kur.', en: 'Build the 6×2 hull base and outer walls.', tiles: [
        ...floorGrid(0, 0, 0, 6, 2, C.b), ...rectWalls(0, 0, 0, 6, 2, C.b, C.p),
      ] },
      { tr: 'Üstüne 6×2 uçuş pistini (12 kare) yerleştir.', en: 'Lay the full 6×2 flight deck.', tiles: floorGrid(0, 1, 0, 6, 2, C.t, C.b) },
      { tr: 'Sağ arka kenara 3 katlı radar kontrol adasını çık.', en: 'Raise the 3-story island control tower on the starboard side.', tiles: [
        ...tube(4, 1, 0, C.p), ...tube(4, 2, 0, C.y), ...tube(4, 3, 0, C.r), ...pyr(4, 4, 0, 'uzun', C.o),
      ] },
      { tr: 'Pruva rampa üçgenlerini ve pist üstüne 2 mini jet ekle!', en: 'Add ski-jump bow triangles and 2 mini deck jets!', tiles: [
        tri('dik', [0, 1, 0], [0, 2, 0], [-1, 1, 0], C.y), tri('dik', [0, 1, 2], [0, 2, 2], [-1, 1, 2], C.y),
        tri('eskenar', [1, 1, 0.5], [1, 1, 1.5], [0.134, 1, 1], C.r),
        tri('eskenar', [2.5, 1, 0.5], [2.5, 1, 1.5], [1.634, 1, 1], C.o),
      ] },
    ]),

  // 29. Launchpad Mega Rocket (144)
  M('firlatma_rampasi', 'Fırlatma Rampası & Roket', 'Launchpad & Mega Rocket', 3, false,
    'Roketin hemen yanında yükselen 4 katlı servis kulesi ve yakıt köprüsü!',
    'A 4-story launch gantry tower and fueling arm beside a mega rocket!',
    [
      { tr: '4×2 fırlatma platformunu ser.', en: 'Lay the 4×2 launchpad foundation.', tiles: floorGrid(0, 0, 0, 4, 2, C.p, C.b) },
      { tr: 'Sol tarafa 4 katlı servis kulesini (gantry) kur.', en: 'Build the 4-story gantry tower on the left.', tiles: [
        ...tube(0, 0, 0.5, C.r), ...tube(0, 1, 0.5, C.o), ...tube(0, 2, 0.5, C.r), ...tube(0, 3, 0.5, C.o),
        sq([1, 3, 0.5], X, Z, C.y),
      ] },
      { tr: 'Sağ tarafa 2×2 kademeli dev roketi yükselt.', en: 'Build the multi-stage mega rocket on the right.', tiles: [
        ...rectWalls(2, 0, 0, 2, 2, C.b, C.t), ...floorGrid(2, 1, 0, 2, 2, C.y),
        ...tube(2.5, 1, 0.5, C.r), ...tube(2.5, 2, 0.5, C.b), ...tube(2.5, 3, 0.5, C.p),
        ...pyr(2.5, 4, 0.5, 'uzun', C.y),
      ] },
      { tr: 'Rokete 4 kanat ve kuleye 4 destek üçgeni ekle!', en: 'Snap 4 rocket fins and 4 tower braces!', tiles: [
        tri('dik', [2, 0, 0], [2, 1, 0], [1, 0, 0], C.o), tri('dik', [4, 0, 0], [4, 1, 0], [5, 0, 0], C.o),
        tri('dik', [2, 0, 2], [2, 1, 2], [1, 0, 2], C.o), tri('dik', [4, 0, 2], [4, 1, 2], [5, 0, 2], C.o),
      ] },
    ]),

  // 30. Lunar Base (144)
  M('ay_ussu', 'Ay Üssü (Lunar Base)', 'Lunar Base', 3, false,
    'İki altıgen yaşam kubbesi, onları bağlayan hava tüneli ve güneş tarlası!',
    'Twin hexagonal habitat domes linked by an airlock tunnel and solar farm!',
    [
      { tr: 'Sol yaşam kubbesini altıgen duvar + 6 uzun üçgenle kur.', en: 'Build the left hexagonal habitat dome.', tiles: [
        ...polyWalls(6, 0, 0, 0, C.b, C.t), ...polyCone(6, 0, 1, 0, 'uzun', C.p, C.b),
      ] },
      { tr: 'Sağ tarafa 2. yaşam kubbesini aynı şekilde kur.', en: 'Build the twin habitat dome on the right.', tiles: [
        ...polyWalls(6, 4, 0, 0, C.g, C.t), ...polyCone(6, 4, 1, 0, 'uzun', C.y, C.g),
      ] },
      { tr: 'İki kubbeyi 2 karelik basınç tüneliyle bağla ve arkaya güneş panelleri ekle!', en: 'Connect the domes with a 2-square airlock tunnel and solar array!', tiles: [
        ...floorGrid(1, 0, -0.5, 2, 1, C.y), ...rectWalls(1, 0, -0.5, 2, 1, C.o, C.o, { openLeft: true, openRight: true }),
        ...floorGrid(1, 1, -0.5, 2, 1, C.y),
        ...floorGrid(0, 0, 2, 4, 2, C.b, C.p),
      ] },
    ]),
];
