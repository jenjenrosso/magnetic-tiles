// 72-piece vehicles expansion pack (20 models).
import {
  X, Y, Z, C, PAL, H_EQ_2D, H_EQ_PYR, L_TALL, H_TALL_2D, H_TALL_PYR,
  add, sub, mul, nrm, sq, tri, tube, rectWalls, floorGrid, pyr, gableX,
  polyVerts, polyWalls, polyCone, cleanSteps, rotY,
} from './geom.mjs';
import {
  mk72, stack, railX, railZ, hexFloor, cone, ring, gableAll, wallX, wallZ, deck,
  vSq, hSq,
} from './expansion_kit.mjs';

const V = (id, nameTr, nameEn, level, is2D, tipTr, tipEn, steps) =>
  mk72('arac', id, nameTr, nameEn, level, is2D, tipTr, tipEn, steps);

// A stylized wheel face (vertical square in the XY plane).
const wheel = (x, y, z, col = C.p) => wallX(x, y, z, col);

export const EXPANSION_VEHICLE_MODELS = [
  // 1. Excavator
  V('x72_ekskavator', 'Paletli Ekskavatör', 'Tracked Excavator', 2, false,
    'İki palet bandı, döner kabin ve kepçeli bom kolu: kazı makinesinin gücü kaldıraçta!',
    'Twin tracks, a rotating cab, and a bucket boom: the power of an excavator comes from leverage!',
    [
      { tr: 'İki palet bandını 6\'şar kareyle 2 kat çıkar (12 kare).', en: 'Build two track belts, 2 courses each (12 squares).', tiles: [...railX(0, 0, 0, 3, C.p), ...railX(0, 0, 1, 3, C.p), ...railX(0, 1, 0, 3, C.o), ...railX(0, 1, 1, 3, C.o)] },
      { tr: 'Paletlerin üstüne 3×2 güverte ve 4 duvarlı kabini kur.', en: 'Set a 3×2 deck on the tracks and build the 4-wall cab.', tiles: [...floorGrid(0, 2, 0, 3, 2, C.y, C.o), ...tube(0.5, 2, 0.5, C.y)] },
      { tr: 'Kabin tavanını kapat ve arka ağırlık karesini ekle.', en: 'Close the cab roof and add the counterweight square.', tiles: [deck(0.5, 3, 0.5, C.b), wallX(0, 2, 0.5, C.p)] },
      { tr: 'Öne 2 katlı bom kolunu dik, ucuna 2 dik üçgen kepçe tak!', en: 'Raise a 2-story boom and snap a 2-triangle bucket on the end!', tiles: [
        wallX(1.5, 2, 0.5, C.y), wallX(1.5, 3, 0.5, C.y),
        tri('dik', [2.5, 2, 0.5], [2.5, 1, 0.5], [3.5, 1, 0.5], C.p),
        tri('dik', [2.5, 2, 0.5], [3.5, 2, 0.5], [3.5, 1, 0.5], C.p),
      ] },
      { tr: 'Kabine 2 üçgen pencere ekle.', en: 'Add 2 window triangles to the cab.', tiles: [
        tri('eskenar', [1.5, 2, 0.5], [1.5, 2, 1.5], [1.5 + H_EQ_2D, 2, 1], C.t),
        tri('eskenar', [0.5, 2, 1.5], [1.5, 2, 1.5], [1, 2 + H_EQ_2D, 1.5], C.t),
      ] },
    ]),

  // 2. Cement Mixer
  V('x72_beton_mikseri', 'Beton Mikseri', 'Cement Mixer', 2, false,
    'Dönen altıgen tambur ve beton oluğu; inşaat sahasının vazgeçilmez devi!',
    'A spinning hexagonal drum and a pour chute: the indispensable giant of the building site!',
    [
      { tr: '4 karelik şasiyi diz ve 4 tekerleği tak.', en: 'Lay the 4-square chassis and fit 4 wheels.', tiles: [...floorGrid(0, 0, 0, 4, 1, C.p), wheel(0.5, 0, 0), wheel(2.5, 0, 0), wheel(0.5, 0, 1, C.b), wheel(2.5, 0, 1, C.b)] },
      { tr: 'Öne 6 duvarlı sürücü kabinini ve 2 kare çatısını kur.', en: 'Build the 6-wall driver cab and a 2-square roof.', tiles: [...rectWalls(0, 1, 0, 2, 1, C.y, C.o), deck(0, 2, 0, C.y), deck(1, 2, 0, C.o)] },
      { tr: 'Arka platforma altıgen tambur duvarlarını 6 kareyle diz.', en: 'Arrange the hexagonal drum walls with 6 squares.', tiles: ring(6, 2.5, 1, 0.5, C.t, C.b) },
      { tr: 'Tamburu 6 eşkenar üçgenle ön yüzden kapat.', en: 'Close the drum front with 6 equilateral triangles.', tiles: hexFloor(2.5, 1, 0.5, C.b, C.t) },
      { tr: 'Arkaya beton oluğunu 2 kare ve 1 dik üçgenle uzat!', en: 'Extend the concrete chute with 2 squares and a right triangle!', tiles: [
        sq([3, 0.5, 0.2], [0.8, -0.6, 0], [0, 0, 1], C.o), sq([2.4, 0, 0.2], [0.8, 0.6, 0], [0, 0, 1], C.y),
        tri('dik', [3, 1, 0], [3, 0, 0], [4, 0, 0], C.p),
      ] },
    ]),

  // 3. Forklift
  V('x72_forklift', 'Forklift', 'Forklift', 2, false,
    'Dar gövde, yüksek direk ve çatallar: ağır paleti dengede tutmak mühendislik işi!',
    'A narrow body, a tall mast, and forks: keeping a heavy pallet balanced is engineering!',
    [
      { tr: '2×1 gövde zeminini, 6 duvarı ve tavanı kur.', en: 'Build the 2×1 body floor, 6 walls, and roof.', tiles: [...floorGrid(0, 0, 0, 2, 1, C.y), ...rectWalls(0, 0, 0, 2, 1, C.y, C.o), deck(0, 1, 0, C.o), deck(1, 1, 0, C.o)] },
      { tr: 'Öne 2 katlı yük direğini dik (4 kare).', en: 'Stand the 2-story load mast at the front (4 squares).', tiles: [wallX(2, 0, 0, C.p), wallX(2, 1, 0, C.p), wallX(2, 0, 1, C.p), wallX(2, 1, 1, C.p)] },
      { tr: 'Dört tekerleği ve sürücü korkuluk çatısını ekle.', en: 'Add four wheels and the driver overhead guard.', tiles: [wheel(0.5, 0, 0), wheel(0.5, 0, 1), wheel(1.5, 0, 0), wheel(1.5, 0, 1), deck(0, 2, 0, C.b), tri('dik', [0, 1, 0], [0, 2, 0], [1, 1, 0], C.b)] },
      { tr: 'Çatalları öne uzat ve taşıdığın kutuyu yerleştir!', en: 'Extend the forks and load the crate!', tiles: [
        sq([2, 0.2, 0.2], X, Z, C.p), sq([2, 0.2, 0.7], X, Z, C.p),
        ...tube(3, 0.2, 0.2, C.y),
      ] },
    ]),

  // 4. Ambulance
  V('x72_ambulans', 'Ambulans', 'Ambulance', 2, false,
    'Işıklı siren, kırmızı haç ve hızlı müdahale için açılır arka kapı!',
    'A beacon siren, red cross, and a rear door ready for rapid response!',
    [
      { tr: '3×1 gövde zeminini ve 8 duvarı kur.', en: 'Build the 3×1 body floor and 8 walls.', tiles: [...floorGrid(0, 0, 0, 3, 1, C.b), ...rectWalls(0, 0, 0, 3, 1, C.b, C.t)] },
      { tr: 'Tavanı 3 kareyle kapat, öne eğimli ön cam ekle.', en: 'Close the roof with 3 squares and add the sloped windshield.', tiles: [deck(0, 1, 0, C.b), deck(1, 1, 0, C.b), deck(2, 1, 0, C.b), tri('dik', [0, 0, 0], [0, 1, 0], [-1, 0, 0], C.t), tri('dik', [0, 0, 1], [0, 1, 1], [-1, 0, 1], C.t)] },
      { tr: 'Dört tekerleği tak.', en: 'Fit the four wheels.', tiles: [wheel(0.5, 0, 0), wheel(1.5, 0, 0), wheel(0.5, 0, 1), wheel(1.5, 0, 1)] },
      { tr: 'Gövdeye 5 kareden kırmızı haç tabelasını monte et.', en: 'Mount a red cross sign from 5 squares.', tiles: [
        wallX(1.5, 1, 1.02, C.r), wallX(1.5, 2, 1.02, C.r), wallX(0.5, 1, 1.02, C.r),
        wallX(2.5, 1, 1.02, C.r), wallX(1.5, 0, 1.02, C.r),
      ] },
      { tr: 'Ön köşelere 2 eşkenar siren ışığı ekle!', en: 'Add 2 equilateral beacon lights at the front!', tiles: [
        tri('eskenar', [0, 1, 0], [0, 1, 1], [-H_EQ_2D, 1, 0.5], C.r),
        tri('eskenar', [1, 1, 0], [1, 1, 1], [1 + H_EQ_2D, 1, 0.5], C.y),
      ] },
    ]),

  // 5. Police Car
  V('x72_polis_araci', 'Polis Arabası', 'Police Car', 2, false,
    'Mavi-kırmızı ışıklı bar, güçlü ızgara ve hızlı takip için alçak gövde!',
    'A blue-red light bar, a sturdy grille, and a low body built for pursuit!',
    [
      { tr: '3×1 gövde zeminini ve 8 duvarı kur.', en: 'Build the 3×1 body floor and 8 walls.', tiles: [...floorGrid(0, 0, 0, 3, 1, C.b), ...rectWalls(0, 0, 0, 3, 1, C.b, C.p)] },
      { tr: 'Tavanı 3 kareyle kapat ve ön kaputu ekle.', en: 'Close the roof with 3 squares and add the hood.', tiles: [deck(0, 1, 0, C.b), deck(1, 1, 0, C.b), deck(2, 1, 0, C.b), tri('dik', [0, 0, 0], [0, 1, 0], [-1, 0, 0], C.y), tri('dik', [0, 0, 1], [0, 1, 1], [-1, 0, 1], C.y)] },
      { tr: 'Dört tekerleği ve ön ızgarayı tak.', en: 'Fit four wheels and the front grille.', tiles: [wheel(0.5, 0, 0), wheel(1.5, 0, 0), wheel(0.5, 0, 1), wheel(1.5, 0, 1), wallX(0, 0, 0.5, C.y)] },
      { tr: 'Tepede 2 kare ışık barı ve 2 üçgen flaş ekle!', en: 'Add a 2-square light bar and 2 flash triangles on top!', tiles: [
        sq([0.5, 1, 0.2], X, Z, C.r), sq([1.5, 1, 0.2], X, Z, C.b),
        tri('eskenar', [0.5, 1, 0], [1.5, 1, 0], [1, 1 + H_EQ_2D, 0], C.t),
        tri('eskenar', [1.5, 1, 1], [2.5, 1, 1], [2, 1 + H_EQ_2D, 1], C.t),
      ] },
    ]),

  // 6. Garbage Truck
  V('x72_cop_kamyonu', 'Çöp Kamyonu', 'Garbage Truck', 3, false,
    'Açılır kapaklı büyük hazne ve yan yükleyici kol: şehri temiz tutan makine!',
    'A big bin with an opening lid and a side loader arm: the machine that keeps cities clean!',
    [
      { tr: '4 karelik şasiyi ve 4 tekerleği kur.', en: 'Build the 4-square chassis and 4 wheels.', tiles: [...floorGrid(0, 0, 0, 4, 1, C.p), wheel(0.5, 0, 0), wheel(0.5, 0, 1), wheel(2.5, 0, 0), wheel(2.5, 0, 1)] },
      { tr: 'Öne 6 duvarlı kabini ve 2 kare çatısını yerleştir.', en: 'Place the 6-wall cab and its 2-square roof.', tiles: [...rectWalls(0, 1, 0, 2, 1, C.g, C.t), deck(0, 2, 0, C.g), deck(1, 2, 0, C.t)] },
      { tr: 'Arkaya 3 kare tabanlı, 6 duvarlı çöp haznesini kur.', en: 'Build the 3-square garbage bin with 6 walls.', tiles: [...floorGrid(1, 1, 0, 3, 1, C.y), ...rectWalls(1, 1, 0, 3, 1, C.y, C.o)] },
      { tr: 'Haznenin kapağını 3 kareyle ört.', en: 'Cover the bin lid with 3 squares.', tiles: floorGrid(1, 2, 0, 3, 1, C.o, C.y) },
      { tr: 'Yan tarafa yükleyici kolu ve çöp kovasını tak!', en: 'Attach the loader arm and garbage bin on the side!', tiles: [
        wallZ(2, 1, 1, C.p), wallZ(2, 2, 1, C.p),
        sq([2.2, 2.2, 2], X, Z, C.b), tri('dik', [2, 1, 1], [2, 2, 1], [3, 1, 1], C.r),
      ] },
    ]),

  // 7. Hot Air Balloon
  V('x72_sicak_hava_balonu', 'Sıcak Hava Balonu', 'Hot Air Balloon', 2, false,
    'Beşgen renkli balon, sıcak hava brülörü ve hasır sepet: yerçekimine meydan okuyan yolculuk!',
    'A pentagonal rainbow balloon, a hot-air burner, and a wicker basket: a journey defying gravity!',
    [
      { tr: 'Sepeti 4 duvar ve 1 tabanla kur.', en: 'Build the basket with 4 walls and 1 floor.', tiles: [...tube(0, 0, 0, C.o), deck(0, 0, 0, C.o)] },
      { tr: 'Sepetin dört köşesinden 4 dik üçgen halat ger.', en: 'Stretch 4 right-triangle ropes from the basket corners.', tiles: [
        tri('dik', [0, 1, 0], [1, 1, 0], [0, 2, 0], C.y), tri('dik', [1, 1, 0], [1, 2, 0], [0, 2, 0], C.y),
        tri('dik', [0, 1, 1], [1, 1, 1], [1, 2, 1], C.y), tri('dik', [1, 1, 1], [1, 2, 1], [0, 2, 1], C.y),
      ] },
      { tr: 'Beşgen balon kuşağını 5 kareyle çevir.', en: 'Ring the pentagonal balloon equator with 5 squares.', tiles: ring(5, 0.5, 3, 0.5, C.r, C.y) },
      { tr: 'Üst yarıyı 5 uzun üçgenle sivri tepe yap.', en: 'Cap the top half with 5 tall triangles.', tiles: cone(5, 0.5, 3, 0.5, 'uzun', C.r, C.y) },
      { tr: 'Alt yarıyı 5 eşkenar üçgenle sepet yönüne daralt.', en: 'Taper the lower half toward the basket with 5 equilateral triangles.', tiles: polyCone(5, 0.5, 3, 0.5, 'eskenar', C.b, C.p, 0, true) },
    ]),

  // 8. Zeppelin
  V('x72_zeplin', 'Zeplin Hava Gemisi', 'Zeppelin Airship', 3, false,
    'Dört kare uzunluğunda dev gövde, sivri burun, kuyruk kanatları ve altında yolcu gondolu!',
    'A four-square-long body with a pointed nose, tail fins, and a passenger gondola below!',
    [
      { tr: 'Alt gondolayı 2 taban, 4 duvar ve 2 tavanla kur (8 kare).', en: 'Build the gondola with 2 floor, 4 walls, and 2 roof squares.', tiles: [...floorGrid(0.5, 0, 0, 2, 1, C.y), ...rectWalls(0.5, 0, 0, 2, 1, C.y, C.o), deck(0.5, 1, 0, C.o), deck(1.5, 1, 0, C.o)] },
      { tr: 'Ana gövdenin alt katını 4 taban ve 10 duvarla kur.', en: 'Build the main hull: 4 floor squares and 10 walls.', tiles: [...floorGrid(0, 2, 0, 4, 1, C.b), ...rectWalls(0, 2, 0, 4, 1, C.b, C.t)] },
      { tr: 'Gövde tavanını 4 kareyle kapat.', en: 'Close the hull roof with 4 squares.', tiles: floorGrid(0, 3, 0, 4, 1, C.t, C.b) },
      { tr: 'Ön burnu 2 uzun üçgenle sivrilt.', en: 'Sharpen the nose with 2 tall triangles.', tiles: [
        tri('uzun', [0, 2, 0], [0, 2, 1], [-H_TALL_2D, 2, 0.5], C.y),
        tri('uzun', [0, 3, 0], [0, 3, 1], [-H_TALL_2D, 3, 0.5], C.y),
      ] },
      { tr: 'Kuyruğa 4 dik üçgen kanat ve 2 bayrak ekle!', en: 'Add 4 right-triangle tail fins and 2 pennants!', tiles: [
        tri('dik', [4, 2, 0], [4, 3, 0], [5, 2, 0], C.r), tri('dik', [4, 2, 1], [4, 3, 1], [5, 2, 1], C.r),
        tri('dik', [4, 3, 0], [4, 3, 1], [4, 4, 0], C.r), tri('dik', [4, 2, 0], [4, 2, 1], [4, 1, 0], C.r),
        tri('eskenar', [1, 4, 0], [2, 4, 0], [1.5, 4 + H_EQ_2D, 0], C.g),
        tri('eskenar', [2, 4, 1], [3, 4, 1], [2.5, 4 + H_EQ_2D, 1], C.g),
      ] },
    ]),

  // 9. Cable Car
  V('x72_teleferik_kabini', 'Teleferik Kabini', 'Cable Car Cabin', 2, false,
    'Dağ istasyonunda yükselen direk, çelik halat ve sallanan yolcu kabini!',
    'A mountain pylon, a steel cable, and a swinging passenger cabin!',
    [
      { tr: '2 katlı teleferik direğini kur (8 kare).', en: 'Build the 2-story cable pylon (8 squares).', tiles: stack(0, 0, 0, 2, C.p) },
      { tr: 'Direğin tepesine 2 karelik halat kolunu tak.', en: 'Attach the 2-square cable arm to the pylon top.', tiles: [deck(0, 2, 0, C.y), deck(1, 2, 0, C.y)] },
      { tr: '4 karelik halatı yana doğru uzat.', en: 'Run the 4-square cable sideways.', tiles: [wallX(1, 3, 0, C.o), wallX(2, 3, 0, C.o), wallX(3, 3, 0, C.o), wallX(4, 3, 0, C.o)] },
      { tr: 'Halatın altına 2×1 kabin gövdesini ve tavanını kur (8 kare).', en: 'Hang the 2×1 cabin body and roof (8 squares).', tiles: [...floorGrid(2, 2, 0, 2, 1, C.b), ...rectWalls(2, 2, 0, 2, 1, C.b, C.t), deck(2, 3, 0, C.t), deck(3, 3, 0, C.t)] },
      { tr: 'Kabin ile halatı 2 dik üçgenle bağla, tekerlekleri ekle!', en: 'Link cabin and cable with 2 right triangles, then add wheels!', tiles: [
        tri('dik', [2, 3, 0], [3, 3, 0], [2, 4, 0], C.y), tri('dik', [3, 3, 1], [4, 3, 1], [3, 4, 1], C.y),
        sq([3, 3.5, 0], [Math.SQRT1_2, Math.SQRT1_2, 0], [-Math.SQRT1_2, Math.SQRT1_2, 0], C.r),
      ] },
    ]),

  // 10. Catamaran
  V('x72_katamaran', 'Katamaran Yelkenlisi', 'Catamaran Sailboat', 2, false,
    'İki ince gövde üzerinde geniş güverte ve çift yelken: denizin en dengeli teknesi!',
    'A wide deck on twin hulls with double sails: the most balanced boat at sea!',
    [
      { tr: 'İki paralel gövdeyi 3\'er taban + 4\'er duvarla kur (14 kare).', en: 'Build two parallel hulls with 3 floors + 4 walls each (14 squares).', tiles: [
        ...floorGrid(0, 0, 0, 3, 1, C.b), ...rectWalls(0, 0, 0, 3, 1, C.b, C.t),
        ...floorGrid(0, 0, 2, 3, 1, C.b), ...rectWalls(0, 0, 2, 3, 1, C.b, C.t),
      ] },
      { tr: 'Gövdeleri 3×2 güverteyle birleştir (6 kare).', en: 'Join the hulls with a 3×2 deck (6 squares).', tiles: floorGrid(0, 1, 0, 3, 2, C.y, C.o) },
      { tr: 'Ortaya 2 katlı direği dik.', en: 'Raise the 2-story mast in the center.', tiles: [wallZ(1, 1, 1, C.p), wallZ(1, 2, 1, C.p)] },
      { tr: 'İki yana 2 uzun üçgen yelken ger.', en: 'Stretch 2 tall triangle sails.', tiles: [
        tri('uzun', [1, 1, 1], [1, 1, 2], [1 + H_TALL_2D, 1, 1.5], C.y),
        tri('uzun', [1, 1, 0], [1, 1, 1], [1 - H_TALL_2D, 1, 0.5], C.r),
      ] },
      { tr: 'Güvertenin iki yanına korkuluk ekle!', en: 'Add rails along both sides of the deck!', tiles: [wallX(0, 1, 0, C.t), wallX(0, 1, 2, C.t)] },
    ]),

  // 11. Ferry
  V('x72_feribot', 'Şehir Feribotu', 'City Ferry', 3, false,
    '3×2 geniş gövde, üst yolcu kabini, baca ve araç rampasıyla tam bir liman feribotu!',
    'A 3×2 hull with an upper passenger cabin, funnel, and car ramp: a complete harbour ferry!',
    [
      { tr: '3×2 gövdenin zeminini ve 10 duvarını kur.', en: 'Build the 3×2 hull floor and 10 walls.', tiles: [...floorGrid(0, 0, 0, 3, 2, C.b), ...rectWalls(0, 0, 0, 3, 2, C.b, C.t)] },
      { tr: 'Güverteyi 6 kareyle kapat.', en: 'Close the deck with 6 squares.', tiles: floorGrid(0, 1, 0, 3, 2, C.o, C.y) },
      { tr: 'Ortaya 4 duvarlı yolcu kabinini ve tavanını kur.', en: 'Build the 4-wall passenger cabin and roof.', tiles: [...tube(0.5, 1, 0.5, C.y), deck(0.5, 2, 0.5, C.g)] },
      { tr: 'Kabin yanına bacayı ve korkulukları ekle.', en: 'Add the funnel and railings beside the cabin.', tiles: [...tube(2, 1, 0.5, C.r), ...railX(0, 1, 2, 3, C.p)] },
      { tr: 'Öne araç rampasını 2 dik üçgenle indir, 2 bayrak dik!', en: 'Lower the car ramp with 2 right triangles and raise 2 flags!', tiles: [
        tri('dik', [0, 0, 0], [0, 1, 0], [-1, 0, 0], C.g), tri('dik', [0, 0, 1], [0, 1, 1], [-1, 0, 1], C.g),
        tri('eskenar', [1.5, 2, 0.5], [1.5, 2, 1.5], [1.5 + H_EQ_2D, 2, 1], C.r),
        tri('eskenar', [3, 1, 2], [3, 1, 3], [3 + H_EQ_2D, 1, 2.5], C.y),
      ] },
    ]),

  // 12. Hovercraft
  V('x72_hovercraft', 'Hovercraft', 'Hovercraft', 3, false,
    'Havayla şişen etek, dev itici fan ve her arazide süzülen gövde!',
    'An air-filled skirt, a giant thrust fan, and a hull that glides over any surface!',
    [
      { tr: '3×2 etek duvarlarını 10 kareyle çevir.', en: 'Wrap the 3×2 skirt with 10 walls.', tiles: rectWalls(0, 0, 0, 3, 2, C.p, C.b) },
      { tr: 'Güverteyi 6 kareyle kapat.', en: 'Close the deck with 6 squares.', tiles: floorGrid(0, 1, 0, 3, 2, C.t, C.b) },
      { tr: 'Öne 4 duvarlı kokpiti kur ve tavanını ekle.', en: 'Build the 4-wall cockpit and add its roof.', tiles: [...tube(0.5, 1, 0.5, C.y), deck(0.5, 2, 0.5, C.y)] },
      { tr: 'Arkaya fan yuvasını 4 kareyle kur.', en: 'Build the fan housing with 4 squares.', tiles: tube(2, 1, 1, C.o) },
      { tr: 'Fanı 2 üçgen + 2 kareyle döndür, dümenleri tak!', en: 'Spin the fan with 2 triangles + 2 squares and add rudders!', tiles: [
        tri('eskenar', [2, 1, 1], [2, 1, 2], [2 + H_EQ_2D, 1, 1.5], C.t),
        tri('eskenar', [3, 1, 2], [3, 1, 1], [3 - H_EQ_2D, 1, 1.5], C.t),
        sq([2.5, 1, 1], X, Y, C.b), sq([2.5, 1, 2], X, Y, C.b),
        tri('dik', [2, 0, 2], [3, 0, 2], [2, 1, 2], C.r), tri('dik', [3, 0, 1], [3, 1, 1], [2, 1, 1], C.r),
      ] },
    ]),

  // 13. Drone
  V('x72_drone', 'Kameralı Drone', 'Camera Drone', 2, false,
    'Dört pervane, merkez gövde ve altındaki kamera: gökyüzünden çekim yapan küçük robot!',
    'Four rotors, a central body, and a camera below: the little robot that films from the sky!',
    [
      { tr: 'Merkez gövdeyi 4 duvar + 1 tavanla kur.', en: 'Build the central body with 4 walls + 1 roof.', tiles: [...tube(0, 0, 0, C.p), deck(0, 1, 0, C.p)] },
      { tr: 'Dört kare kolu artı şeklinde uzat.', en: 'Extend 4 square arms in a plus shape.', tiles: [deck(-1, 1, 0, C.b), deck(1, 1, 0, C.b), deck(0, 1, -1, C.b), deck(0, 1, 1, C.b)] },
      { tr: 'Dört pervaneyi 45° döndürerek kolların ucuna tak.', en: 'Mount 4 rotors at 45° on the arm tips.', tiles: [hSq([-1.5, 2, -0.5], Math.PI / 4, C.t), hSq([0.5, 2, 1.5], Math.PI / 4, C.t), hSq([1.5, 2, 0.5], Math.PI / 4, C.t), hSq([-0.5, 2, -1.5], Math.PI / 4, C.t)] },
      { tr: 'Alt kamera ve anteni ekle.', en: 'Add the underside camera and antenna.', tiles: [wallZ(0, -0.5, 0.5, C.r), tri('eskenar', [0, 1, 0], [0, 1, 1], [-H_EQ_2D, 1, 0.5], C.y)] },
      { tr: 'Dört iniş ayağını dikey dik üçgenlerle tak!', en: 'Add 4 landing legs as upright right triangles!', tiles: [
        tri('dik', [0, 0, 0], [0, 1, 0], [-1, 0, 0], C.o), tri('dik', [1, 0, 0], [1, 1, 0], [2, 0, 0], C.o),
        tri('dik', [0, 0, 1], [0, 1, 1], [-1, 0, 1], C.o), tri('dik', [1, 0, 1], [1, 1, 1], [2, 0, 1], C.o),
      ] },
    ]),

  // 14. Robot Dog
  V('x72_robot_kopek', 'Robot Köpek', 'Robot Dog', 2, false,
    'Kutu gövde, dört robot bacak, anten kulaklar ve kuyruk: en sadık robot arkadaş!',
    'A boxy body, four robot legs, antenna ears, and a tail: the most loyal robot friend!',
    [
      { tr: '2×1 gövdeyi 2 taban + 6 duvar + 2 tavanla kur (10 kare).', en: 'Build the 2×1 body: 2 floor + 6 walls + 2 roof (10 squares).', tiles: [...floorGrid(0, 0, 0, 2, 1, C.b), ...rectWalls(0, 0, 0, 2, 1, C.b, C.t), deck(0, 1, 0, C.b), deck(1, 1, 0, C.t)] },
      { tr: 'Dört bacağı 2\'şer kareyle gövdenin altına dik.', en: 'Stand 4 legs of 2 squares under the body.', tiles: [wallX(0, -1, 0, C.p), wallX(0, -2, 0, C.p), wallX(1, -1, 0, C.p), wallX(1, -2, 0, C.p), wallZ(0, -1, 1, C.p), wallZ(1, -1, 1, C.p), wallX(0, -1, 1, C.p), wallX(1, -1, 1, C.p)] },
      { tr: 'Öne kafa küpünü ve tavanını yerleştir.', en: 'Place the head cube and its roof at the front.', tiles: [...tube(1, 1, 0, C.y), deck(1, 2, 0, C.y)] },
      { tr: 'İki anten kulağı ve arkaya dik kuyruk tak!', en: 'Attach 2 antenna ears and an upright tail!', tiles: [
        tri('eskenar', [1, 2, 0], [2, 2, 0], [1.5, 2 + H_EQ_2D, 0], C.r),
        tri('eskenar', [1, 2, 1], [2, 2, 1], [1.5, 2 + H_EQ_2D, 1], C.r),
        wallZ(-0.5, 0, 0.5, C.o),
      ] },
    ]),

  // 15. Space Capsule
  V('x72_uzay_kapsulu', 'Uzay Kapsülü', 'Space Capsule', 2, false,
    'Altıgen kapsül, paraşüt ve iniş ayakları: astronotların güvenli dönüş aracı!',
    'A hexagonal capsule, parachute, and landing legs: the astronauts\' safe ride home!',
    [
      { tr: 'Altıgen tabanı 6 eşkenar üçgenle oluştur.', en: 'Form the hexagonal base with 6 equilateral triangles.', tiles: hexFloor(0, 0, 0, C.t, C.b) },
      { tr: 'Altı kapsül duvarını yükselt.', en: 'Raise the six capsule walls.', tiles: ring(6, 0, 0, 0, C.b, C.t) },
      { tr: 'Üstüne 6 uzun üçgenle ısı kalkanı konisini kapat.', en: 'Close the heat-shield cone with 6 tall triangles.', tiles: cone(6, 0, 1, 0, 'uzun', C.r, C.y) },
      { tr: 'Dört iniş ayağını dikey dik üçgenlerle aç.', en: 'Open 4 landing legs as upright right triangles.', tiles: [
        tri('dik', [0, 0, 0], [0, 1, 0], [-1, 0, 0], C.p), tri('dik', [1, 0, 0], [1, 1, 0], [2, 0, 0], C.p),
        tri('dik', [0, 0, 1], [0, 1, 1], [-1, 0, 1], C.p), tri('dik', [1, 0, 1], [1, 1, 1], [2, 0, 1], C.p),
      ] },
      { tr: 'Tepeye paraşütü 4 üçgenle aç ve pencere ekle!', en: 'Deploy the 4-triangle parachute and add a porthole!', tiles: [
        tri('eskenar', [0, 2.2, 0], [1, 2.2, 0], [0.5, 2.2 + H_EQ_2D, 0], C.k),
        tri('eskenar', [0, 2.2, 1], [1, 2.2, 1], [0.5, 2.2 + H_EQ_2D, 1], C.k),
        tri('eskenar', [0, 2.2, 0], [0, 2.2, 1], [-H_EQ_2D, 2.2, 0.5], C.k),
        tri('eskenar', [1, 2.2, 0], [1, 2.2, 1], [1 + H_EQ_2D, 2.2, 0.5], C.k),
        wallX(0.5, 0.5, 1, C.y),
      ] },
    ]),

  // 16. Twin-hull Spaceship
  V('x72_cift_govdeli_uzay_gemisi', 'Çift Gövdeli Uzay Gemisi', 'Twin-Hull Spaceship', 3, false,
    'İki paralel gövde, merkez köprü, çift motor ve dört kanat: galaksiler arası yolculuk!',
    'Twin parallel hulls, a central bridge, double engines, and four wings: interstellar travel!',
    [
      { tr: 'İki gövdeyi 2\'şer taban + 3\'er duvarla kur (10 kare).', en: 'Build the twin hulls with 2 floors + 3 walls each (10 squares).', tiles: [
        ...floorGrid(0, 0, 0, 2, 1, C.p), ...rectWalls(0, 0, 0, 2, 1, C.p, C.b, { openFront: true }),
        ...floorGrid(0, 0, 3, 2, 1, C.p), ...rectWalls(0, 0, 3, 2, 1, C.p, C.b, { openFront: true }),
      ] },
      { tr: 'Gövdelerin ortasına köprü kutusunu kur (4 duvar + 1 tavan).', en: 'Build the bridge box between the hulls (4 walls + 1 roof).', tiles: [...tube(0.5, 0, 1.5, C.y), deck(0.5, 1, 1.5, C.t)] },
      { tr: 'Arkalara 2 motor tüpü yerleştir (8 kare).', en: 'Place 2 engine tubes at the rear (8 squares).', tiles: [...tube(0, 0, 1.5, C.r), ...tube(1, 0, 1.5, C.r)] },
      { tr: 'Dört yana dik üçgen kanatları tak.', en: 'Attach 4 right-triangle wings.', tiles: [
        tri('dik', [0, 0, 0], [0, 1, 0], [-1, 0, 0], C.y), tri('dik', [2, 0, 0], [2, 1, 0], [3, 0, 0], C.y),
        tri('dik', [0, 0, 4], [0, 1, 4], [-1, 0, 4], C.y), tri('dik', [2, 0, 4], [2, 1, 4], [3, 0, 4], C.y),
      ] },
      { tr: 'Köprüye anten ve iki lazer üçgeni ekle!', en: 'Add an antenna and two laser triangles to the bridge!', tiles: [
        wallZ(1, 1, 1.5, C.o),
        tri('eskenar', [1, 0, 0], [2, 0, 0], [1.5, 0, -H_EQ_2D], C.t),
        tri('eskenar', [1, 0, 4], [2, 0, 4], [1.5, 0, 4 + H_EQ_2D], C.t),
      ] },
    ]),

  // 17. Monster Truck
  V('x72_canavar_kamyon', 'Canavar Kamyon', 'Monster Truck', 3, false,
    'Dev tekerlekler, yüksek süspansiyon ve gürültülü egzoz: arenanın kralı!',
    'Giant wheels, tall suspension, and a roaring exhaust: the king of the arena!',
    [
      { tr: '4 karelik şasiyi diz.', en: 'Lay the 4-square chassis.', tiles: floorGrid(0, 0, 0, 4, 1, C.p) },
      { tr: 'Öne 6 duvarlı kabini ve 2 kare tavanı kur.', en: 'Build the 6-wall cab and 2-square roof.', tiles: [...rectWalls(0, 1, 0, 2, 1, C.b, C.t), deck(0, 2, 0, C.b), deck(1, 2, 0, C.t)] },
      { tr: 'Arkaya 2 kare kasayı ekle.', en: 'Add the 2-square cargo bed.', tiles: [deck(2, 1, 0, C.y), deck(3, 1, 0, C.y)] },
      { tr: 'Dört dev tekerleği 2\'şer kareyle gövdenin dışına kur (8 kare).', en: 'Build four giant wheels, 2 squares each, outside the body (8 squares).', tiles: [wheel(-0.5, 0, 0, C.o), wheel(-0.5, 1, 0, C.p), wheel(3.5, 0, 0, C.o), wheel(3.5, 1, 0, C.p), wheel(-0.5, 0, 1, C.o), wheel(-0.5, 1, 1, C.p), wheel(3.5, 0, 1, C.o), wheel(3.5, 1, 1, C.p)] },
      { tr: 'Süspansiyonları 4 dik üçgenle bağla, egzoz ve bayrak ekle!', en: 'Link the suspension with 4 right triangles, add exhaust and flag!', tiles: [
        tri('dik', [0, 0, 0], [0, 1, 0], [1, 0, 0], C.y), tri('dik', [3, 0, 0], [3, 1, 0], [2, 0, 0], C.y),
        tri('dik', [0, 0, 1], [0, 1, 1], [1, 0, 1], C.y), tri('dik', [3, 0, 1], [3, 1, 1], [2, 0, 1], C.y),
        wallZ(1, 2, 1, C.o),
        tri('eskenar', [1, 2, 1], [1, 2, 2], [1 + H_EQ_2D, 2, 1.5], C.r),
      ] },
    ]),

  // 18. Snow Plow
  V('x72_kar_kureme_araci', 'Kar Küreme Aracı', 'Snow Plow', 3, false,
    'Geniş kar bıçağı, sarı ikaz ışığı ve zincirli tekerlekler: kışın yol açan kahraman!',
    'A wide snow blade, amber warning light, and chained wheels: the hero of winter roads!',
    [
      { tr: '4 karelik şasiyi ve 4 tekerleği kur.', en: 'Build the 4-square chassis and 4 wheels.', tiles: [...floorGrid(0, 0, 0, 4, 1, C.p), wheel(0.5, 0, 0), wheel(1.5, 0, 0), wheel(0.5, 0, 1), wheel(1.5, 0, 1)] },
      { tr: 'Öne 6 duvarlı kabini ve 2 kare tavanı yerleştir.', en: 'Place the 6-wall cab and 2-square roof.', tiles: [...rectWalls(0, 1, 0, 2, 1, C.y, C.o), deck(0, 2, 0, C.y), deck(1, 2, 0, C.o)] },
      { tr: 'Arkaya 2 kare kar kasasını ekle.', en: 'Add the 2-square salt bed.', tiles: [deck(2, 1, 0, C.t), deck(3, 1, 0, C.t)] },
      { tr: 'Öne eğik kar bıçağını 3 kareyle tak.', en: 'Mount the angled snow blade with 3 squares.', tiles: [
        sq([-1, 0, 0], [0.8, 0.6, 0], [0, 0, 1], C.b), sq([-1.8, 0.6, 0], [0.8, 0.6, 0], [0, 0, 1], C.t), sq([-2.6, 1.2, 0], [0.8, 0.6, 0], [0, 0, 1], C.b),
      ] },
      { tr: 'Bıçağı 4 dik üçgenle gövdeye bağla, ikaz üçgenlerini ekle!', en: 'Brace the blade with 4 right triangles and add warning triangles!', tiles: [
        tri('dik', [0, 0, 0], [0, 1, 0], [-1, 0, 0], C.o), tri('dik', [0, 1, 0], [0, 1, 1], [-1, 1, 0], C.o),
        tri('dik', [0, 0, 1], [0, 1, 1], [-1, 0, 1], C.o), tri('dik', [0, 2, 0], [0, 2, 1], [-1, 2, 0], C.o),
        tri('eskenar', [0, 2, 0], [1, 2, 0], [0.5, 2 + H_EQ_2D, 0], C.y),
        tri('eskenar', [1, 2, 1], [2, 2, 1], [1.5, 2 + H_EQ_2D, 1], C.y),
      ] },
    ]),

  // 19. Limousine
  V('x72_limuzin', 'Uzun Limuzin', 'Stretch Limousine', 2, false,
    'Beş kare uzunluğunda şık gövde, geniş camlar ve önde dalgalanan bayrak!',
    'An elegant five-square body, wide windows, and a pennant waving at the front!',
    [
      { tr: '5 karelik zemini diz ve 10 duvar karesini yükselt.', en: 'Lay the 5-square floor and raise 10 walls.', tiles: [...floorGrid(0, 0, 0, 5, 1, C.p), ...rectWalls(0, 0, 0, 5, 1, C.p, C.b)] },
      { tr: 'Tavanı 5 kareyle kapat.', en: 'Close the roof with 5 squares.', tiles: floorGrid(0, 1, 0, 5, 1, C.b, C.p) },
      { tr: 'Dört tekerleği tak.', en: 'Fit the four wheels.', tiles: [wheel(1, 0, 0), wheel(3, 0, 0), wheel(1, 0, 1), wheel(3, 0, 1)] },
      { tr: 'Ön ve arka tamponları 2 kareyle ekle.', en: 'Add front and rear bumpers with 2 squares.', tiles: [wallX(0, 0, 0.5, C.y), wallX(4, 0, 0.5, C.r)] },
      { tr: 'Öne direk ve 2 üçgen bayrak koy!', en: 'Put a flagpole and 2 triangle pennants at the front!', tiles: [
        wallZ(0.2, 1, 0.5, C.y),
        tri('eskenar', [0.2, 2, 0.5], [0.2, 2, 1.5], [0.2 + H_EQ_2D, 2, 1], C.r),
        tri('eskenar', [0.2, 2, 0.5], [0.2, 2, -0.5], [0.2 + H_EQ_2D, 2, 0], C.y),
      ] },
    ]),

  // 20. Racing Boat
  V('x72_yaris_teknesi', 'Yarış Teknesi', 'Racing Boat', 3, false,
    'Sivri pruva, kokpit siperi ve arka pervane: su üstünde tam gaz!',
    'A sharp bow, a cockpit shield, and a rear propeller: full throttle on water!',
    [
      { tr: '4 karelik tekne zeminini ve 8 yan duvarı kur.', en: 'Build the 4-square hull floor and 8 side walls.', tiles: [...floorGrid(0, 0, 0, 4, 1, C.b), ...rectWalls(0, 0, 0, 4, 1, C.b, C.t)] },
      { tr: 'Güverteyi 4 kareyle kapat.', en: 'Close the deck with 4 squares.', tiles: floorGrid(0, 1, 0, 4, 1, C.y, C.o) },
      { tr: 'Kokpiti 2 kareyle kur, önüne 2 dik üçgen siper ekle.', en: 'Build the cockpit with 2 squares and 2 right-triangle shields.', tiles: [
        ...tube(1, 1, 0, C.r), tri('dik', [1, 1, 0], [2, 1, 0], [1, 2, 0], C.t), tri('dik', [1, 1, 1], [2, 1, 1], [1, 2, 1], C.t),
      ] },
      { tr: 'Arkaya 2 kare spoyler ve motoru ekle.', en: 'Add the 2-square spoiler and engine.', tiles: [deck(3, 1, 0, C.r), wallX(4, 0, 0.5, C.p)] },
      { tr: 'Pervaneyi 2 büyük üçgenle tak!', en: 'Fit the propeller with 2 full triangles!', tiles: [
        tri('eskenar', [5, 0, 0.5], [5, 1, 0.5], [5 + H_EQ_2D, 0.5, 0.5], C.t),
        tri('eskenar', [5, 0, 0.5], [5, 1, 0.5], [5 - H_EQ_2D, 0.5, 0.5], C.t),
      ] },
    ]),
];
