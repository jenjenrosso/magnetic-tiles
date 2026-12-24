import {
  X, Y, Z, C, PAL, H_EQ_2D, H_EQ_PYR, L_TALL, H_TALL_2D, H_TALL_PYR,
  add, sub, mul, nrm, sq, tri, tube, rectWalls, floorGrid, pyr, polyVerts, polyWalls, polyCone,
  mosaicGrid, splitSteps, cleanSteps,
} from './geom.mjs';

const M = (id, nameTr, nameEn, level, is2D, tipTr, tipEn, steps) => ({
  id, nameTr, nameEn, category: 'oyun', level, is2D, tipTr, tipEn,
  steps: cleanSteps(steps),
});

export const PLAY_THEME_MODELS = [
  // ================= PLAYABLE TRACKS & GAMES (7) =================
  // 1. Ramp Bridge (36)
  M('kopru', 'Rampalı Araba Köprüsü', 'Ramp Car Bridge', 2, false,
    'Oyuncak arabaların üstünden geçebileceği çift rampalı köprü!',
    'A dual-ramp bridge for toy cars to drive right over!',
    [
      { tr: 'Sol ve sağ köprü ayaklarını 1 kare boşlukla kur.', en: 'Build left and right piers with a 1-square span.', tiles: [
        sq([0, 0, 0], Z, Y, C.b), sq([0, 0, 0], X, Y, C.g), sq([0, 0, 1], X, Y, C.g),
        sq([3, 0, 0], Z, Y, C.b), sq([2, 0, 0], X, Y, C.g), sq([2, 0, 1], X, Y, C.g),
      ] },
      { tr: 'Üst yolu 3 kareyle birleştir ve iki uca eğimli çift kare rampa ekle.', en: 'Span the top road and attach two-square sloped ramps at both ends.', tiles: [
        ...floorGrid(0, 1, 0, 3, 1, C.y, C.o),
        sq([0, 1, 0], [-Math.sqrt(3) / 2, -0.5, 0], Z, C.p),
        sq([-Math.sqrt(3) / 2, 0.5, 0], [-Math.sqrt(3) / 2, -0.5, 0], Z, C.r),
        sq([3, 1, 0], [Math.sqrt(3) / 2, -0.5, 0], Z, C.p),
        sq([3 + Math.sqrt(3) / 2, 0.5, 0], [Math.sqrt(3) / 2, -0.5, 0], Z, C.r),
      ] },
    ]),

  // 2. Desktop Marble Maze (72)
  M('labirent', 'Masaüstü Bilye Labirenti', 'Desktop Marble Maze', 2, false,
    'Bir misket veya pinpon topu koy, labirentten çıkışa ulaştır!',
    'Drop in a marble or ping-pong ball and guide it through the maze!',
    [
      { tr: '4×4 taban plakası için 16 kareyi yere diz.', en: 'Lay a 4×4 floor grid of 16 squares.', tiles: floorGrid(0, 0, 0, 4, 4, C.b, C.t) },
      { tr: 'Dış duvarları (giriş ve çıkış kapısı açık) çevir.', en: 'Build outer maze walls leaving entry and exit gaps.', tiles: [
        ...rectWalls(0, 0, 0, 4, 4, C.y, C.o, { doorX: 3 }),
      ].filter((t) => !(t.pts[0][0] === 0 && t.pts[0][2] === 0 && t.pts[1][0] === 1 && t.pts[1][2] === 0)) },
      { tr: 'İçine zikzak engel duvarları yerleştir!', en: 'Insert zigzag interior baffle walls!', tiles: [
        sq([1, 0, 0], Z, Y, C.r), sq([1, 0, 1], Z, Y, C.r), sq([1, 0, 2], Z, Y, C.r),
        sq([2, 0, 1], Z, Y, C.p), sq([2, 0, 2], Z, Y, C.p), sq([2, 0, 3], Z, Y, C.p),
        sq([3, 0, 0], Z, Y, C.g), sq([3, 0, 1], Z, Y, C.g),
      ] },
    ]),

  // 3. Domino Spiral Track (72)
  M('domino_parkuru', 'Domino Devirme Parkuru', 'Domino Chain Track', 1, false,
    'Kareleri dik ama birbirine dokunmadan sırala — ilkine dokun, hepsi sırayla devrilsin!',
    'Stand squares upright in a curved row — tap the first and watch them cascade!',
    [
      { tr: 'İlk 8 kareyi hafif aralıklarla S-kıvrımı şeklinde dik yerleştir.', en: 'Stand 8 squares spaced along the first S-curve.', tiles: [
        sq([0, 0, 0], Z, Y, C.r), sq([0.8, 0, 0.2], Z, Y, C.o), sq([1.6, 0, 0.5], Z, Y, C.y), sq([2.4, 0, 0.9], Z, Y, C.g),
        sq([3.2, 0, 1.3], Z, Y, C.t), sq([4.0, 0, 1.6], Z, Y, C.b), sq([4.8, 0, 1.8], Z, Y, C.p), sq([5.6, 0, 1.8], Z, Y, C.k),
      ] },
      { tr: 'Sonuna piramit hedef kulesi kur ve ilk kareye dokun!', en: 'Place a finish pyramid at the end and tip the first tile!', tiles: [
        ...tube(6.4, 0, 1.8, C.y), ...pyr(6.4, 1, 1.8, 'eskenar', C.r),
      ] },
    ]),

  // 4. Mini Soccer Pitch (72)
  M('futbol_sahasi', 'Mini Futbol Sahası & Kaleler', 'Mini Soccer Pitch & Goals', 2, false,
    'Kağıt top veya pinpon topuyla parmak futbolu oynamak için tam saha!',
    'Play tabletop finger soccer with a ping-pong or paper ball!',
    [
      { tr: '4×2 yeşil çim sahayı yere diz (8 kare).', en: 'Lay a 4×2 green turf pitch (8 squares).', tiles: floorGrid(0, 0, 0, 4, 2, C.g, C.t) },
      { tr: 'Sol ve sağ uçların dışına 2 kale kutusunu ekle.', en: 'Attach twin goal boxes outside both ends of the field.', tiles: [
        ...floorGrid(-1, 0, 0, 1, 2, C.g),
        sq([-1, 0, 0], Z, Y, C.r), sq([-1, 0, 1], Z, Y, C.r),
        sq([-1, 0, 0], X, Y, C.r), sq([-1, 0, 2], X, Y, C.r),
        sq([-1, 1, 0], X, Z, C.y), sq([-1, 1, 1], X, Z, C.y),
        ...floorGrid(4, 0, 0, 1, 2, C.g),
        sq([5, 0, 0], Z, Y, C.b), sq([5, 0, 1], Z, Y, C.b),
        sq([4, 0, 0], X, Y, C.b), sq([4, 0, 2], X, Y, C.b),
        sq([4, 1, 0], X, Z, C.y), sq([4, 1, 1], X, Z, C.y),
      ] },
      { tr: 'Kenar reklam panolarını dikerek topun dışarı kaçmasını önle.', en: 'Add sideline boards to keep the ball in play.', tiles: [
        sq([1, 0, 0], X, Y, C.y), sq([2, 0, 0], X, Y, C.o),
        sq([1, 0, 2], X, Y, C.y), sq([2, 0, 2], X, Y, C.o),
      ] },
    ]),

  // 5. Bowling Alley (72)
  M('bowling_pisti', 'Mini Bowling Pisti', 'Mini Bowling Alley', 1, false,
    '5 karelik kulvar ve sonunda 3 piramit labut: topu yuvarla ve hepsini devir!',
    'Roll a ball down the 5-square lane to knock down the 3 pyramid pins!',
    [
      { tr: '5 karelik düz kulvar ve yan korkuluk duvarlarını diz.', en: 'Lay the 5-square bowling lane with bumper walls.', tiles: [
        ...floorGrid(0, 0, 0, 5, 1, C.y, C.o),
        sq([0, 0, 0], X, Y, C.b), sq([1, 0, 0], X, Y, C.b), sq([2, 0, 0], X, Y, C.b), sq([3, 0, 0], X, Y, C.b),
        sq([0, 0, 1], X, Y, C.b), sq([1, 0, 1], X, Y, C.b), sq([2, 0, 1], X, Y, C.b), sq([3, 0, 1], X, Y, C.b),
      ] },
      { tr: 'Pistin sonuna taban kareleri ve 3 sivri üçgen labut dik!', en: 'Set up the pin deck and 3 tall pyramid pins at the end of the lane!', tiles: [
        ...floorGrid(5, 0, -1, 1, 3, C.t),
        ...pyr(5, 0, -1, 'eskenar', C.p),
        ...pyr(5, 0, 0, 'uzun', C.r),
        ...pyr(5, 0, 1, 'eskenar', C.g),
      ] },
    ]),

  // 6. Race Track & Tunnel (108)
  M('yaris_pisti', 'Tünelli Yarış Pisti', 'Race Track & Tunnel', 3, false,
    'Dikdörtgen pist, kapalı tünel geçidi ve başlangıç/bitiş takı!',
    'Full loop racetrack with a covered tunnel and start/finish arch!',
    [
      { tr: 'Dikdörtgen yarış pisti yolunu 14 kareyle yere kur.', en: 'Lay the 14-square oval road loop on the floor.', tiles: [
        ...floorGrid(0, 0, 0, 5, 1, C.b, C.t), ...floorGrid(0, 0, 3, 5, 1, C.b, C.t),
        sq([0, 0, 1], X, Z, C.t), sq([0, 0, 2], X, Z, C.b),
        sq([4, 0, 1], X, Z, C.t), sq([4, 0, 2], X, Z, C.b),
      ] },
      { tr: 'Arka düzlüğe 3 kare uzunluğunda kapalı yarış tüneli kur.', en: 'Build a 3-square covered racing tunnel on the back straight.', tiles: [
        sq([1, 0, 0], X, Y, C.r), sq([2, 0, 0], X, Y, C.o), sq([3, 0, 0], X, Y, C.r),
        sq([1, 0, 1], X, Y, C.r), sq([2, 0, 1], X, Y, C.o), sq([3, 0, 1], X, Y, C.r),
        ...floorGrid(1, 1, 0, 3, 1, C.y),
      ] },
      { tr: 'Ön düzlüğe başlangıç/bitiş kemerini ve bayrak üçgenlerini dik!', en: 'Erect the start/finish gantry arch with checkered triangles!', tiles: [
        sq([2, 0, 3], X, Y, C.p), sq([2, 0, 4], X, Y, C.p), sq([2, 1, 3], X, Z, C.y),
        tri('eskenar', [2, 1, 3], [3, 1, 3], [2.5, 1 + H_EQ_2D, 3], C.r),
        tri('eskenar', [2, 1, 4], [3, 1, 4], [2.5, 1 + H_EQ_2D, 4], C.r),
      ] },
    ]),

  // 7. Multi-Level Zigzag Ball Ramp (108)
  M('top_rampasi', 'Çok Katlı Top Kaydırağı', 'Multi-Level Ball Slide', 3, false,
    '3 kat yüksekten eğimli rampalarla inen eğlenceli top parkuru!',
    'Drop a ball from the 3rd floor and watch it zip down the sloped ramps!',
    [
      { tr: 'Sol yüksek kuleyi 3 katlı, sağ orta kuleyi 2 katlı, alt çıkışı 1 katlı kur.', en: 'Build 3-story, 2-story, and 1-story support towers.', tiles: [
        ...tube(0, 0, 0, C.r), ...tube(0, 1, 0, C.o), ...tube(0, 2, 0, C.y),
        ...tube(2, 0, 0, C.g), ...tube(2, 1, 0, C.t),
        ...tube(4, 0, 0, C.b),
      ] },
      { tr: 'Kulelerin arasına eğimli kaydırak karelerini ve yan korkuluk üçgenlerini ekle!', en: 'Bridge the drops with angled slide squares and side guard triangles!', tiles: [
        sq([1, 3, 0], [1 / Math.SQRT2, -1 / Math.SQRT2, 0], Z, C.p),
        sq([3, 2, 0], [1 / Math.SQRT2, -1 / Math.SQRT2, 0], Z, C.p),
        sq([5, 1, 0], [1 / Math.SQRT2, -1 / Math.SQRT2, 0], Z, C.p),
        tri('dik', [1, 2, 0], [1, 3, 0], [2, 2, 0], C.y), tri('dik', [1, 2, 1], [1, 3, 1], [2, 2, 1], C.y),
        tri('dik', [3, 1, 0], [3, 2, 0], [4, 1, 0], C.g), tri('dik', [3, 1, 1], [3, 2, 1], [4, 1, 1], C.g),
      ] },
    ]),

  // ================= FURNITURE, PROPS & WEARABLES (13) =================
  // 8. Royal Throne (36)
  M('koltuk', 'Kral Tahtı', 'Royal Throne', 1, false,
    'Oyuncak figürler ve ayıcıklar için yüksek sırtlıklı kraliyet tahtı!',
    'A high-backed royal throne for action figures and plushies!',
    [
      { tr: 'Küp oturak (6 kare) ve 2 karelik yüksek sırtlık yap.', en: 'Build the cube seat and 2-square backrest.', tiles: [
        sq([0, 0, 0], X, Z, C.p), ...tube(0, 0, 0, C.r), sq([0, 1, 0], X, Z, C.o),
        sq([0, 1, 0], X, Y, C.p), sq([0, 2, 0], X, Y, C.r),
      ] },
      { tr: 'İki yana dik üçgen kolçaklar ve tepeye taç üçgeni ekle.', en: 'Add right-triangle armrests and a crown peak.', tiles: [
        tri('dik', [0, 1, 0], [0, 2, 0], [0, 1, 1], C.y), tri('dik', [1, 1, 0], [1, 2, 0], [1, 1, 1], C.y),
        tri('eskenar', [0, 3, 0], [1, 3, 0], [0.5, 3 + H_EQ_2D, 0], C.y),
      ] },
    ]),

  // 9. Table & 2 Chairs (36)
  M('masa_sandalye', 'Masa & 2 Sandalye Takımı', 'Table & 2 Chairs Set', 1, false,
    'Bebek evinin yemek odası için şirin masa ve iki sandalye!',
    'A cute dining table with matching chairs for doll play!',
    [
      { tr: '2 kare üst tabla ve 2 yan ayakla masayı kur.', en: 'Build the 2-square table top and side legs.', tiles: [
        sq([1, 0, 0], Z, Y, C.o), sq([3, 0, 0], Z, Y, C.o), ...floorGrid(1, 1, 0, 2, 1, C.y),
      ] },
      { tr: 'Sol ve sağa birer mini sandalye yerleştir.', en: 'Place a cute chair on each side of the table.', tiles: [
        sq([0, 0, 0], X, Z, C.b), sq([0, 0, 0], Z, Y, C.b), sq([0, 1, 0], Z, Y, C.p),
        sq([3, 0, 0], X, Z, C.g), sq([4, 0, 0], Z, Y, C.g), sq([4, 1, 0], Z, Y, C.t),
      ] },
    ]),

  // 10. Bunk Bed (36)
  M('ranza', 'İki Katlı Ranza', 'Double Bunk Bed', 2, false,
    'Oyuncak bebeklerin uyuyabileceği iki katlı renkli ranza!',
    'A cozy two-tier bunk bed for toy dolls!',
    [
      { tr: 'Alt yatak (2 kare) ve baş/ayak duvarlarını kur.', en: 'Build the lower bunk and end posts.', tiles: [
        ...floorGrid(0, 0, 0, 2, 1, C.k), sq([0, 0, 0], Z, Y, C.p), sq([2, 0, 0], Z, Y, C.p),
        sq([0, 0, 0], X, Y, C.b), sq([1, 0, 0], X, Y, C.b),
      ] },
      { tr: 'Üst yatağı (2 kare) ve güvenlik korkuluklarını ekle!', en: 'Add the upper bunk and safety guardrails!', tiles: [
        ...floorGrid(0, 1, 0, 2, 1, C.t), sq([0, 1, 0], Z, Y, C.p), sq([2, 1, 0], Z, Y, C.p),
        sq([0, 1, 0], X, Y, C.y), sq([1, 1, 0], X, Y, C.y),
      ] },
    ]),

  // 11. Grand Piano (36)
  M('piyano', 'Kuyruklu Piyano', 'Grand Piano', 2, false,
    'Kapağı açık duran şık kuyruklu konser piyanosu ve taburesi!',
    'A concert grand piano with propped-open lid and bench!',
    [
      { tr: '2×2 piyano gövdesini ve klavye tablasını kur.', en: 'Build the piano body and keyboard shelf.', tiles: [
        ...rectWalls(0, 0, 0, 2, 2, C.p, C.b, { openFront: true }), ...floorGrid(0, 1, 0, 2, 2, C.p),
        sq([0, 1, 2], X, Z, C.y), sq([1, 1, 2], X, Z, C.y),
      ] },
      { tr: 'Üstüne açılı açık kapak ve destek dik üçgeni yerleştir!', en: 'Prop the grand lid open with a right-triangle stay!', tiles: [
        tri('dik', [0, 1, 0], [0, 2, 0], [0, 1, 1], C.o),
        sq([0, 1, 1], X, [0, 1 / Math.SQRT2, -1 / Math.SQRT2], C.r),
        sq([1, 1, 1], X, [0, 1 / Math.SQRT2, -1 / Math.SQRT2], C.r),
      ] },
    ]),

  // 12. Treasure Chest (36)
  M('hazine_sandigi', 'Hazine Sandığı', 'Treasure Chest', 1, false,
    'İçine küçük hazinelerini saklayıp kapağını açıp kapatabilirsin!',
    'Hide little treasures inside and hinge the lid open and shut!',
    [
      { tr: '2 karelik sandık tabanı ve 6 duvarını kur.', en: 'Build the 2-square chest base and walls.', tiles: [
        ...floorGrid(0, 0, 0, 2, 1, C.o), ...rectWalls(0, 0, 0, 2, 1, C.o, C.y),
      ] },
      { tr: 'Arka kenardan 45° açık duran hazine kapağını tak!', en: 'Hinge the treasure lid half-open along the back edge!', tiles: [
        sq([0, 1, 0], X, [0, 1 / Math.SQRT2, 1 / Math.SQRT2], C.y),
        sq([1, 1, 0], X, [0, 1 / Math.SQRT2, 1 / Math.SQRT2], C.y),
      ] },
    ]),

  // 13. Desk Organizer (36)
  M('kalemlik', 'Renkli Masa Kalemliği', 'Colorful Desk Organizer', 1, false,
    'Boya kalemlerini ve makasını düzenlemek için kendi masana gerçek kalemlik yap!',
    'A practical twin-compartment organizer for real crayons and pencils!',
    [
      { tr: '2 kare taban ve 2 ayrı bölmeli duvarları kur (ortada ayırıcıyla).', en: 'Build 2 side-by-side compartments with a divider.', tiles: [
        ...floorGrid(0, 0, 0, 2, 1, C.t), ...rectWalls(0, 0, 0, 2, 1, C.b, C.p), sq([1, 0, 0], Z, Y, C.y),
      ] },
      { tr: 'Sol bölmeyi 2 kat yükselterek uzun cetvel/kalem cebi yap.', en: 'Raise the left compartment 2 levels tall for long pencils.', tiles: tube(0, 1, 0, C.g) },
    ]),

  // 14. Night Lamp Lantern (36)
  M('gece_feneri', 'LED Mumlu Gece Feneri', 'Glowing Night Lantern', 2, false,
    'İçine pilli küçük LED mum koyunca odanın duvarlarına gökkuşağı vitray desenleri yansıtır!',
    'Drop a battery LED tealight inside to project stained-glass rainbows on the walls!',
    [
      { tr: 'Altıgen taban ve rengârenk 6 fener duvarını birleştir.', en: 'Ring 6 rainbow squares into a hexagonal lantern.', tiles: polyWalls(6, 0, 0, 0, C.y, C.k) },
      { tr: 'Üstüne 6 eşkenar/uzun üçgenle kubbe çatıyı yerleştir (1 kenarı açık bırakıp LED mumu içine koy!).', en: 'Add the tall-triangle lantern roof!', tiles: polyCone(6, 0, 1, 0, 'uzun', C.o, C.r) },
    ]),

  // 15. Wearable Royal Crown (36)
  M('kral_taci', 'Giyilebilir Kral Tacı', 'Wearable Royal Crown', 1, false,
    'Altıgen halka başa tam oturur! Üstüne üçgen mücevherler ekleyip hemen takabilirsin!',
    'A 6-square ring fits like a real crown — top with triangle jewels and wear it!',
    (() => {
      const V = polyVerts(6, 0, 1, 0);
      const spikes = Array.from({ length: 6 }, (_, i) => {
        const a = V[i], b = V[(i + 1) % 6];
        return tri('eskenar', a, b, add(mul(add(a, b), 0.5), [0, H_EQ_2D, 0]), i % 2 ? C.y : C.o);
      });
      return [
        { tr: '6 altın sarı kareyi altıgen çember halinde birleştir.', en: 'Join 6 golden squares into a hexagonal crown band.', tiles: polyWalls(6, 0, 0, 0, C.y, C.o) },
        { tr: 'Üst kenara 6 eşkenar üçgenle taç uçlarını diz!', en: 'Ring the top edge with 6 jewel crown points!', tiles: spikes },
      ];
    })()),

  // 16. Knight Shield & Sword (36)
  M('kalkan_kilic', 'Şövalye Kalkanı & Kılıcı', 'Knight Shield & Sword', 1, true,
    'Renkli kalkan ve uzun üçgen uçlu parlayan şövalye kılıcı!',
    'A bright heraldic shield paired with a tall-tipped knight\'s sword!',
    [
      { tr: '2×2 kare ve alt üçgenlerle şövalye kalkanını kur.', en: 'Build the 2×2 shield with pointed triangular bottom.', tiles: [
        ...mosaicGrid(['BR', 'RB']),
        tri('eskenar', [0, 0, 2], [1, 0, 2], [0.5, 0, 2 + H_EQ_2D], C.y),
        tri('eskenar', [1, 0, 2], [2, 0, 2], [1.5, 0, 2 + H_EQ_2D], C.y),
      ] },
      { tr: 'Yanına 3 kare namlu + kabza + uzun üçgen uçlu kılıcı diz!', en: 'Assemble the sword with hilt, 3-square blade, and tall tip!', tiles: [
        ...mosaicGrid(['.T.', '.T.', '.T.', 'YYY', '.O.'], {}, [], 3, -1),
        tri('uzun', [4, 0, -1], [5, 0, -1], [4.5, 0, -1 - H_TALL_2D], C.t),
      ] },
    ]),

  // 17. Electric Guitar (36)
  M('gitar', 'Rock Gitarı', 'Electric Guitar', 1, true,
    'Üçgen köşeli gitar gövdesi ve uzun sapıyla minik rock yıldızlarına!',
    'A bright guitar body and long neck for budding rock stars!',
    [
      { tr: '2×2 gitar gövdesini ve 3 karelik sapını diz.', en: 'Lay the 2×2 guitar body and 3-square neck.', tiles: mosaicGrid(['.O.', '.O.', '.O.', 'RR.', 'RR.']) },
      { tr: 'Gövdeye yan üçgenler ve sap ucuna akort başı ekle!', en: 'Add guitar body fins and headstock triangle!', tiles: [
        tri('dik', [0, 0, 3], [0, 0, 4], [-1, 0, 4], C.y),
        tri('dik', [2, 0, 3], [2, 0, 4], [3, 0, 4], C.y),
        tri('eskenar', [1, 0, 0], [2, 0, 0], [1.5, 0, -H_EQ_2D], C.p),
      ] },
    ]),

  // 18. Champion Trophy Cup (36)
  M('kupa', 'Şampiyonluk Kupası', 'Champion Trophy Cup', 2, false,
    'Altın sarı taban, geniş kupa kâsesi ve iki yanda üçgen kulplar!',
    'A golden trophy chalice with side handles for tournament winners!',
    [
      { tr: '1 kare taban ve 1×1 gövde ayağını kur.', en: 'Build the trophy pedestal base.', tiles: [
        sq([0, 0, 0], X, Z, C.o), ...tube(0, 0, 0, C.o), sq([0, 1, 0], X, Z, C.y),
      ] },
      { tr: 'Üstüne 2×1 geniş altın kupa kâsesi ve yan kulpları tak!', en: 'Add the wide golden cup and two side handles!', tiles: [
        ...rectWalls(-0.5, 1, 0, 2, 1, C.y, C.y),
        tri('dik', [-0.5, 1, 0], [-0.5, 2, 0], [-1.5, 2, 0], C.o),
        tri('dik', [1.5, 1, 0], [1.5, 2, 0], [2.5, 2, 0], C.o),
      ] },
    ]),

  // 19. Birthday Cake with Candles (72)
  M('pasta', 'Mumlu Doğum Günü Pastası', 'Birthday Cake with Candles', 2, false,
    'İki katlı renkli pasta ve tepesinde parlak sarı mum alevi!',
    'A festive two-tier cake topped with glowing candle flames!',
    [
      { tr: 'Alt katı 2×2 pembe-sarı karelerle kur (12 kare).', en: 'Build the 2×2 bottom cake tier.', tiles: [
        ...rectWalls(0, 0, 0, 2, 2, C.k, C.p), ...floorGrid(0, 1, 0, 2, 2, C.k),
      ] },
      { tr: 'Üstüne 1×1 ikinci pasta katını ve uzun sarı mumu yerleştir!', en: 'Stack the upper cake tier and tall glowing candle!', tiles: [
        ...tube(0.5, 1, 0.5, C.y), sq([0.5, 2, 0.5], X, Z, C.r), ...pyr(0.5, 2, 0.5, 'uzun', C.o),
      ] },
    ]),

  // 20. 3D Heart Sculpture (36)
  M('kalp', 'Parlayan Kalp', 'Glowing Heart', 1, true,
    'Sevdiklerinize hediye edebileceğiniz kocaman kırmızı-pembe kalp!',
    'A bright red and pink geometric heart mosaic to gift someone special!',
    [
      { tr: 'Kalbin kırmızı karelerini yere diz.', en: 'Arrange the red heart squares flat.', tiles: mosaicGrid(['.R.R.', 'RRRRR', '.RRR.', '..R..']) },
      { tr: 'Alt ve üst köşeleri dik üçgenlerle kalp gibi yumuşat!', en: 'Shape the heart curves with right triangles!', tiles: [
        tri('dik', [0, 0, 2], [1, 0, 2], [1, 0, 3], C.k),
        tri('dik', [5, 0, 2], [4, 0, 2], [4, 0, 3], C.k),
        tri('dik', [1, 0, 3], [2, 0, 3], [2, 0, 4], C.r),
        tri('dik', [4, 0, 3], [3, 0, 3], [3, 0, 4], C.r),
      ] },
    ]),

  // ================= HOLIDAYS, SEASONS & CULTURE (10) =================
  // 21. Giant 3-Tier Christmas Tree (108)
  M('yilbasi_agaci', 'Dev 3 Katlı Yılbaşı Ağacı', 'Giant 3-Tier Christmas Tree', 3, false,
    'Kademeli yükselen dev 3 katlı çam ağacı, kırmızı süsler ve altın yıldız!',
    'A soaring 3-tier holiday tree trimmed with bright ornaments!',
    [
      { tr: '2×2 gövde ve 3×3 alt yeşil etek katını kur.', en: 'Build the trunk and wide 3×3 lower branch tier.', tiles: [
        ...tube(1, 0, 1, C.o), ...floorGrid(0, 1, 0, 3, 3, C.g), ...rectWalls(0, 1, 0, 3, 3, C.g, C.g),
      ] },
      { tr: '2×2 orta katı ve 1×1 üst katı yükselt.', en: 'Stack the 2×2 middle tier and 1×1 upper tier.', tiles: [
        ...floorGrid(0.5, 2, 0.5, 2, 2, C.g), ...rectWalls(0.5, 2, 0.5, 2, 2, C.g, C.t),
        ...floorGrid(0.5, 3, 0.5, 2, 2, C.g), ...tube(1, 3, 1, C.g),
      ] },
      { tr: 'Tepeye 4 uzun yeşil üçgen ve her kata süs üçgenleri tak!', en: 'Crown with 4 tall green triangles and colorful ornaments!', tiles: [
        ...pyr(1, 4, 1, 'uzun', [C.g, C.y, C.g, C.r]),
        tri('eskenar', [0, 2, 0], [1, 2, 0], [0.5, 2 + H_EQ_2D, 0], C.r),
        tri('eskenar', [2, 2, 0], [3, 2, 0], [2.5, 2 + H_EQ_2D, 0], C.y),
        tri('eskenar', [0, 2, 3], [1, 2, 3], [0.5, 2 + H_EQ_2D, 3], C.y),
        tri('eskenar', [2, 2, 3], [3, 2, 3], [2.5, 2 + H_EQ_2D, 3], C.r),
      ] },
    ]),

  // 22. Santa Sleigh (36)
  M('kizak', 'Kış Kızağı', 'Winter Sleigh', 2, false,
    'Önü yukarı kıvrık kırmızı kızak — içine minik hediye küpü koyabilirsin!',
    'A red winter sleigh ready to carry tiny gift cubes!',
    [
      { tr: '2 karelik kızak tabanı ve yan korkulukları kur.', en: 'Build the 2-square sleigh floor and side rails.', tiles: [
        ...floorGrid(0, 0, 0, 2, 1, C.r), sq([0, 0, 0], X, Y, C.r), sq([1, 0, 0], X, Y, C.r),
        sq([0, 0, 1], X, Y, C.r), sq([1, 0, 1], X, Y, C.r), sq([0, 0, 0], Z, Y, C.y),
      ] },
      { tr: 'Öne kıvrık kızak burunları ve altın süs üçgenleri ekle.', en: 'Add upturned front runners and golden trim!', tiles: [
        tri('dik', [2, 0, 0], [2, 1, 0], [3, 0, 0], C.y), tri('dik', [2, 0, 1], [2, 1, 1], [3, 0, 1], C.y),
        tri('eskenar', [0, 1, 0], [0, 1, 1], [0, 1 + H_EQ_2D, 0.5], C.y),
      ] },
    ]),

  // 23. Gift Box with Bow (36)
  M('hediye_kutusu', 'Fiyonklu Hediye Paketi', 'Gift Box with Bow', 1, false,
    'Kocaman kurdeleli hediye kutusu — üstünde iki üçgenden kelebek fiyonk!',
    'A bright gift cube topped with a cheerful triangle ribbon bow!',
    [
      { tr: '2×2 büyük hediye kutusunu kur (taban + duvarlar + kapak).', en: 'Build the 2×2 gift box and lid.', tiles: [
        ...rectWalls(0, 0, 0, 2, 2, C.k, C.p), ...floorGrid(0, 1, 0, 2, 2, C.k, C.p),
      ] },
      { tr: 'Tepesine 4 sarı üçgenle büyük hediye fiyongu tak!', en: 'Top the box with a 4-triangle golden ribbon bow!', tiles: [
        tri('eskenar', [0.5, 1, 1], [1.5, 1, 1], [0.5, 1 + H_EQ_2D, 1], C.y),
        tri('eskenar', [1, 1, 0.5], [1, 1, 1.5], [1, 1 + H_EQ_2D, 0.5], C.y),
      ].filter(() => false).concat([
        tri('eskenar', [0, 1, 1], [1, 1, 1], [0.5, 1 + H_EQ_2D, 1], C.y),
        tri('eskenar', [1, 1, 1], [2, 1, 1], [1.5, 1 + H_EQ_2D, 1], C.y),
        tri('eskenar', [1, 1, 0], [1, 1, 1], [1, 1 + H_EQ_2D, 0.5], C.o),
        tri('eskenar', [1, 1, 1], [1, 1, 2], [1, 1 + H_EQ_2D, 1.5], C.o),
      ]) },
    ]),

  // 24. Shooting Star (36)
  M('kuyruklu_yildiz', 'Kuyruklu Yıldız', 'Shooting Star', 1, true,
    'Parlayan yıldız başı ve arkasında gökkuşağı ışıklı kuyruk!',
    'A sparkling star head trailing a rainbow comet tail!',
    [
      { tr: 'Sarı kare göbek ve 4 uzun üçgenle yıldız başını yap.', en: 'Build the glowing star head.', tiles: [
        sq([0, 0, 0], X, Z, C.y),
        tri('uzun', [0, 0, 0], [1, 0, 0], [0.5, 0, -H_TALL_2D], C.y),
        tri('uzun', [0, 0, 1], [1, 0, 1], [0.5, 0, 1 + H_TALL_2D], C.y),
        tri('uzun', [0, 0, 0], [0, 0, 1], [-H_TALL_2D, 0, 0.5], C.o),
      ] },
      { tr: 'Sağa doğru renkli kuyruk karelerini uzat!', en: 'Extend the colorful comet tail to the right!', tiles: [
        sq([1, 0, 0], X, Z, C.o), sq([2, 0, 0], X, Z, C.r), sq([3, 0, 0], X, Z, C.p), sq([4, 0, 0], X, Z, C.b),
      ] },
    ]),

  // 25. Crescent & Star Mosaic (72)
  M('ay_yildiz', 'Ay-Yıldız Mozaiği', 'Crescent & Star Mosaic', 2, true,
    'Kırmızı-sarı renklerle hilal ve parlak yıldız mozaiği!',
    'A striking crescent moon and bright star floor mosaic!',
    [
      { tr: 'Solda hilal ay şeklini kırmızı ve sarı karelerle diz.', en: 'Arrange the crescent moon arc on the left.', tiles: mosaicGrid(['.RR', 'R..', 'R..', '.RR']) },
      { tr: 'Sağa yıldızı 1 kare + 4 eşkenar üçgenle yerleştir!', en: 'Place the 4-pointed star on the right!', tiles: [
        sq([3, 0, 1.5], X, Z, C.y),
        tri('eskenar', [3, 0, 1.5], [4, 0, 1.5], [3.5, 0, 1.5 - H_EQ_2D], C.y),
        tri('eskenar', [3, 0, 2.5], [4, 0, 2.5], [3.5, 0, 2.5 + H_EQ_2D], C.y),
        tri('eskenar', [3, 0, 1.5], [3, 0, 2.5], [3 - H_EQ_2D, 0, 2], C.y),
        tri('eskenar', [4, 0, 1.5], [4, 0, 2.5], [4 + H_EQ_2D, 0, 2], C.y),
      ] },
    ]),

  // 26. Ramadan / Oriental Lantern (72)
  M('kandil_feneri', 'Osmanlı Kandil Feneri', 'Oriental Hanging Lantern', 2, false,
    'İki katlı sekizgen gövde ve sivri kubbesiyle zarif geleneksel fener!',
    'An ornate two-tier lantern with pointed dome!',
    [
      { tr: '2 katlı 4 kare gövdeyi sıcak altın ve mor renklerle kur.', en: 'Stack a 2-story golden and purple lantern shaft.', tiles: [
        ...tube(0, 0, 0, [C.y, C.p, C.y, C.p]), ...tube(0, 1, 0, [C.o, C.r, C.o, C.r]),
      ] },
      { tr: 'Üstüne 4 uzun üçgen kubbe, altına 4 eşkenar üçgen taban ekle.', en: 'Crown with 4 tall dome triangles and 4 base trim triangles.', tiles: [
        ...pyr(0, 2, 0, 'uzun', C.y),
        tri('eskenar', [0, 0, 0], [1, 0, 0], [0.5, 0, -H_EQ_2D], C.o),
        tri('eskenar', [0, 0, 1], [1, 0, 1], [0.5, 0, 1 + H_EQ_2D], C.o),
        tri('eskenar', [0, 0, 0], [0, 0, 1], [-H_EQ_2D, 0, 0.5], C.o),
        tri('eskenar', [1, 0, 0], [1, 0, 1], [1 + H_EQ_2D, 0, 0.5], C.o),
      ] },
    ]),

  // 27. Pumpkin (36)
  M('bal_kabagi', 'Sonbahar Bal Kabağı', 'Autumn Pumpkin', 1, true,
    'Turuncu yuvarlatılmış kabak ve tepesinde yeşil sap!',
    'A plump orange pumpkin topped with a green leaf stem!',
    [
      { tr: '3×2 turuncu gövdeyi ve yeşil sapı diz.', en: 'Lay the 3×2 orange pumpkin and green stem.', tiles: mosaicGrid(['.G.', 'OOO', 'OOO']) },
      { tr: 'Dört köşeyi dik üçgenlerle yuvarla!', en: 'Round all 4 corners with right triangles!', tiles: [
        tri('dik', [0, 0, 1], [0, 0, 2], [-1, 0, 2], C.o),
        tri('dik', [3, 0, 1], [3, 0, 2], [4, 0, 2], C.o),
        tri('dik', [0, 0, 3], [0, 0, 2], [-1, 0, 2], C.y),
        tri('dik', [3, 0, 3], [3, 0, 2], [4, 0, 2], C.y),
      ] },
    ]),

  // 28. Ice Cream Cone (36)
  M('dondurma', 'Çift Toplu Dondurma', 'Double-Scoop Ice Cream', 1, true,
    'Uzun üçgen külah üstünde renkli dondurma topları!',
    'A tall waffle cone piled with colorful scoops of ice cream!',
    [
      { tr: 'Alt külahı uzun üçgenle koy, üstüne 2×2 dondurma karelerini diz.', en: 'Place the tall triangle cone and colorful scoops above.', tiles: [
        tri('uzun', [0, 0, 2], [1, 0, 2], [0.5, 0, 2 + H_TALL_2D], C.o),
        ...mosaicGrid(['KP', 'YK']),
      ] },
      { tr: 'Tepesine kırmızı kiraz üçgenini kondur!', en: 'Top it off with a bright red cherry triangle!', tiles: [
        tri('eskenar', [0, 0, 0], [1, 0, 0], [0.5, 0, -H_EQ_2D], C.r),
      ] },
    ]),

  // 29. Watermelon Slice (36)
  M('karpuz', 'Karpuz Dilimi', 'Watermelon Slice', 1, true,
    'Yeşil kabuklu sulu kırmızı karpuz dilimi — yazın en tatlı mozaiği!',
    'Juicy red slice with bright green rind!',
    [
      { tr: 'Alt sıraya 4 yeşil kabuk karesini diz.', en: 'Lay 4 green rind squares along the bottom.', tiles: mosaicGrid(['GGGG'], {}, [], 0, 1) },
      { tr: 'Üstüne kırmızı dilimi 2 kare + 4 üçgenle oluştur!', en: 'Build the juicy red slice on top!', tiles: [
        sq([1, 0, 0], X, Z, C.r), sq([2, 0, 0], X, Z, C.r),
        tri('dik', [0, 0, 1], [1, 0, 1], [1, 0, 0], C.r),
        tri('dik', [4, 0, 1], [3, 0, 1], [3, 0, 0], C.r),
        tri('eskenar', [1, 0, 0], [2, 0, 0], [1.5, 0, -H_EQ_2D], C.k),
        tri('eskenar', [2, 0, 0], [3, 0, 0], [2.5, 0, -H_EQ_2D], C.k),
      ] },
    ]),

  // 30. Colorful Kite (36)
  M('ucurtma', 'Rüzgâr Uçurtması', 'Colorful Kite', 1, true,
    'Eşkenar üçgen üst, uzun üçgen alt gövde ve renkli fiyonk kuyruk!',
    'Classic kite silhouette with colorful fluttering tail bows!',
    [
      { tr: '2 kare ve 4 üçgenle uçurtma gövdesini oluştur.', en: 'Form the kite diamond from squares and triangles.', tiles: [
        sq([0, 0, 0], X, Z, C.b), sq([1, 0, 0], X, Z, C.y),
        tri('eskenar', [0, 0, 0], [1, 0, 0], [0.5, 0, -H_EQ_2D], C.r),
        tri('eskenar', [1, 0, 0], [2, 0, 0], [1.5, 0, -H_EQ_2D], C.p),
        tri('uzun', [0, 0, 1], [1, 0, 1], [0.5, 0, 1 + H_TALL_2D], C.g),
        tri('uzun', [1, 0, 1], [2, 0, 1], [1.5, 0, 1 + H_TALL_2D], C.o),
      ] },
      { tr: 'İki yana rüzgârda uçuşan renkli fiyonk üçgenleri ekle!', en: 'Attach colorful side bow triangles!', tiles: [
        tri('eskenar', [0, 0, 0], [0, 0, 1], [-H_EQ_2D, 0, 0.5], C.k),
        tri('eskenar', [2, 0, 0], [2, 0, 1], [2 + H_EQ_2D, 0, 0.5], C.t),
      ] },
    ]),
];
