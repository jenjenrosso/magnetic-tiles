// 72-piece architecture expansion pack (25 models).
import {
  X, Y, Z, C, PAL, H_EQ_2D, H_EQ_PYR, L_TALL, H_TALL_2D, H_TALL_PYR,
  add, sub, mul, nrm, sq, tri, tube, rectWalls, floorGrid, pyr, gableX,
  polyVerts, polyWalls, polyCone, cleanSteps,
} from './geom.mjs';
import {
  mk72, stack, railX, railZ, hexFloor, cone, ring, gableAll, wallX, wallZ, deck,
  vSq, hSq,
} from './expansion_kit.mjs';

const A = (id, nameTr, nameEn, level, is2D, tipTr, tipEn, steps) =>
  mk72('mimari', id, nameTr, nameEn, level, is2D, tipTr, tipEn, steps);

// Two mirrored tall triangles form one sail-like shell.
const shell = (x, y, z, c1 = C.y, c2 = C.r) => [
  tri('uzun', [x, y, z], [x, y, z + 1], [x + H_TALL_2D, y, z + 0.5], c1),
  tri('uzun', [x, y, z], [x, y, z + 1], [x - H_TALL_2D, y, z + 0.5], c2),
];

export const EXPANSION_ARCH_MODELS = [
  // 1. Anıtkabir
  A('x72_anitkabir', 'Anıtkabir Anıt Mezarı', 'Anitkabir Mausoleum', 3, false,
    'Geniş bir teras, sütunlu tören alanı ve kat kat yükselen anıt gövdesiyle Atatürk\'ün ebedi istirahatgâhına saygı duruşu.',
    'A ceremonial terrace, a colonnade, and a rising memorial block honour Atatürk\'s eternal resting place.',
    [
      { tr: 'Zemine 3×2 taş terası ser.', en: 'Lay the 3×2 stone terrace.', tiles: floorGrid(0, 0, 0, 3, 2, C.y, C.o) },
      { tr: 'Tören salonunun 10 duvar karesini yükselt.', en: 'Raise the 10 walls of the ceremony hall.', tiles: rectWalls(0, 0, 0, 3, 2, C.y, C.o) },
      { tr: 'Ön cepheye 3 sütun diz ve üstlerine kiriş koy.', en: 'Stand 3 columns along the front and add the lintel.', tiles: [...stack(0, 1, 0, 1, C.y), ...stack(1, 1, 0, 1, C.y), ...stack(2, 1, 0, 1, C.y), deck(0, 2, 0, C.o)] },
      { tr: 'Çatı plakasını 6 kareyle kapat, alınlıklara 4 üçgen yerleştir.', en: 'Close the roof with 6 squares and set 4 gable triangles.', tiles: [...floorGrid(0, 2, 0, 3, 2, C.o, C.y), tri('eskenar', [0, 2, 0], [1, 2, 0], [0.5, 2 + H_EQ_2D, 0], C.y), tri('eskenar', [2, 2, 0], [3, 2, 0], [2.5, 2 + H_EQ_2D, 0], C.y), tri('eskenar', [0, 2, 2], [1, 2, 2], [0.5, 2 + H_EQ_2D, 2], C.y), tri('eskenar', [2, 2, 2], [3, 2, 2], [2.5, 2 + H_EQ_2D, 2], C.y)] },
      { tr: 'Giriş merdivenini 2 kare ve 4 dik üçgenle tamamla!', en: 'Finish the entrance stair with 2 squares and 4 right triangles!', tiles: [
        sq([0.5, 0, 2], X, Z, C.y), sq([1.5, 0, 2], X, Z, C.y),
        tri('dik', [0, 0, 2], [1, 0, 2], [0, 0, 3], C.o), tri('dik', [1, 0, 2], [2, 0, 2], [2, 0, 3], C.o),
        tri('dik', [1, 0, 2], [2, 0, 2], [1, 0, 3], C.o), tri('dik', [2, 0, 2], [3, 0, 2], [3, 0, 3], C.o),
      ] },
    ]),

  // 2. Trojan Horse
  A('x72_truva_ati', 'Truva Atı', 'Trojan Horse', 3, false,
    'Yunan efsanesindeki tahta at: gövde, dört bacak, uzun boyun ve dalgalanan yele!',
    'The legendary wooden horse with a boxy body, four legs, a long neck, and a flowing mane!',
    [
      { tr: 'Dört bacağı 6 kareyle kur (ön ikisi çift duvar).', en: 'Build the four legs with 6 squares.', tiles: [
        wallX(0, 0, 0, C.o), wallZ(0, 0, 0, C.o), wallX(2, 0, 0, C.o), wallZ(2, 0, 1, C.o),
        wallX(0, 0, 1, C.o), wallX(2, 0, 0.5, C.o),
      ] },
      { tr: 'Gövdenin alt katını 3 taban + 8 duvarla kur.', en: 'Build the lower body with 3 floor squares and 8 walls.', tiles: [...floorGrid(0, 1, 0, 3, 1, C.y), ...rectWalls(0, 1, 0, 3, 1, C.o, C.y)] },
      { tr: 'Üst katı 3 taban, 6 yan duvar ve 3 çatı ile tamamla.', en: 'Add the upper deck, 6 side walls, and 3 roof squares.', tiles: [...floorGrid(0, 2, 0, 3, 1, C.y), sq([0, 2, 0], X, Y, C.o), sq([1, 2, 0], X, Y, C.o), sq([2, 2, 0], X, Y, C.o), sq([0, 2, 1], X, Y, C.o), sq([1, 2, 1], X, Y, C.o), sq([2, 2, 1], X, Y, C.o), ...floorGrid(0, 3, 0, 3, 1, C.y)] },
      { tr: 'Boyun ve başı 5 kareyle öne doğru uzat.', en: 'Extend the neck and head forward with 5 squares.', tiles: [...tube(2, 3, 0, C.y), ...tube(2, 4, 0, C.y), deck(2, 5, 0, C.y)] },
      { tr: 'Yele için 4 üçgen, kuyruk için 1 uzun üçgen ekle!', en: 'Add a 4-triangle mane and a tall triangle tail!', tiles: [
        tri('eskenar', [3, 3, 0], [3, 3, 1], [3 + H_EQ_2D, 3, 0.5], C.r),
        tri('eskenar', [3, 4, 0], [3, 4, 1], [3 + H_EQ_2D, 4, 0.5], C.r),
        tri('eskenar', [2, 4, 0], [2, 4, 1], [2 - H_EQ_2D, 4, 0.5], C.r),
        tri('eskenar', [2, 5, 0], [2, 5, 1], [2 - H_EQ_2D, 5, 0.5], C.r),
        tri('uzun', [0, 2, 0], [0, 2, 1], [-H_TALL_2D, 2, 0.5], C.p),
      ] },
    ]),

  // 3. Sydney Opera House
  A('x72_sydney_opera', 'Sidney Opera Binası', 'Sydney Opera House', 3, false,
    'Liman kıyısındaki ikonik beyaz yelken kabuklar; her kabuk iki uzun üçgenin sırt sırta birleşmesiyle doğar.',
    'The iconic harbour sails: each shell is born from two tall triangles joined back to back.',
    [
      { tr: '4×2 rıhtım zeminini ve 12 duvarı kur.', en: 'Build the 4×2 quay floor and 12 walls.', tiles: [...floorGrid(0, 0, 0, 4, 2, C.t, C.b), ...rectWalls(0, 0, 0, 4, 2, C.b, C.t)] },
      { tr: 'Rıhtım güvertesini 8 kareyle kapat.', en: 'Close the quay deck with 8 squares.', tiles: floorGrid(0, 1, 0, 4, 2, C.t, C.b) },
      { tr: 'İç salona 2 kare sütun grubu yerleştir.', en: 'Place 2 column clusters inside the hall.', tiles: [...tube(0.5, 1, 0.5, C.y), ...tube(2.5, 1, 0.5, C.y)] },
      { tr: 'Sahneye 4 büyük yelken kabuğu (8 uzun üçgen) diz!', en: 'Array 4 grand sail shells (8 tall triangles)!', tiles: [
        ...shell(0.5, 1, 1, C.y, C.r), ...shell(2, 1, 1, C.y, C.r), ...shell(3, 1, 1, C.y, C.r), ...shell(1.5, 1, 0, C.y, C.r),
      ] },
      { tr: 'Ön terasa 4 küçük eşkenar üçgen bayrak ekle.', en: 'Add 4 small equilateral pennants to the forecourt.', tiles: [
        tri('eskenar', [0, 1, 0], [1, 1, 0], [0.5, 1 + H_EQ_2D, 0], C.p),
        tri('eskenar', [3, 1, 0], [4, 1, 0], [3.5, 1 + H_EQ_2D, 0], C.p),
        tri('eskenar', [0, 1, 2], [1, 1, 2], [0.5, 1 + H_EQ_2D, 2], C.p),
        tri('eskenar', [3, 1, 2], [4, 1, 2], [3.5, 1 + H_EQ_2D, 2], C.p),
      ] },
    ]),

  // 4. Stonehenge
  A('x72_stonehenge', 'Stonehenge Taş Çemberi', 'Stonehenge Circle', 3, false,
    'Yüzlerce yıllık gizemli taş çember: dikilitaşlar ve üzerlerine yatay lentolar!',
    'The ancient mystery circle: upright megaliths capped with horizontal lintels!',
    [
      { tr: 'Dış çemberin 8 dikilitaşını diz.', en: 'Set the 8 outer upright stones.', tiles: polyWalls(8, 0, 0, 0, C.p, C.t) },
      { tr: 'İkinci taş sırasını 8 kareyle yükselt.', en: 'Raise the second stone course with 8 squares.', tiles: polyWalls(8, 0, 1, 0, C.p, C.t) },
      { tr: 'İçeri 4 büyük üçlütaş (2 ayak + 1 lento) kur.', en: 'Build 4 great trilithons (2 posts + 1 lintel) inside.', tiles: [
        wallZ(0, 0, 2, C.y), wallZ(1, 0, 2, C.y), deck(0, 1, 2, C.y),
        wallZ(3, 0, 2, C.y), wallZ(4, 0, 2, C.y), deck(3, 1, 2, C.y),
        wallZ(2, 0, 0, C.g), wallZ(2, 0, -1, C.g), deck(2, 1, -1, C.g),
        wallZ(-1, 0, 1, C.g), wallZ(-2, 0, 1, C.g), deck(-2, 1, 1, C.g),
      ] },
      { tr: 'Ortaya sunak taşını ve yanına devrilmiş bir taşı koy.', en: 'Place the altar stone and a fallen megalith.', tiles: [deck(0, 0, 0.5, C.o), sq([1.5, 0, -0.5], X, Y, C.o)] },
    ]),

  // 5. Statue of Liberty
  A('x72_ozgurluk_heykeli', 'Özgürlük Heykeli', 'Statue of Liberty', 2, false,
    'Kaide, yükselen heykel gövdesi, taç dikenleri ve meşale: özgürlüğün simgesi.',
    'A pedestal, a rising figure, crown spikes, and a torch: the symbol of liberty.',
    [
      { tr: '2×2 kaide zeminini ve 8 duvarı kur.', en: 'Build the 2×2 pedestal floor and 8 walls.', tiles: [...floorGrid(0, 0, 0, 2, 2, C.g, C.t), ...rectWalls(0, 0, 0, 2, 2, C.g, C.t)] },
      { tr: 'Kaide güvertesini kapat ve üstüne dar kaide kutusunu koy.', en: 'Close the pedestal deck and add the narrow upper base.', tiles: [...floorGrid(0, 1, 0, 2, 2, C.t, C.g), ...tube(0.5, 1, 0.5, C.y), deck(0.5, 2, 0.5, C.o)] },
      { tr: 'Heykelin iki katlı gövdesini 8 kareyle yükselt.', en: 'Raise the two-story figure with 8 squares.', tiles: [...tube(0.5, 2, 0.5, C.t), ...tube(0.5, 3, 0.5, C.t)] },
      { tr: 'Kafa kutusu ve 4 eşkenar taç ışını ekle.', en: 'Add the head cube and 4 equilateral crown rays.', tiles: [
        ...tube(0.5, 4, 0.5, C.g), deck(0.5, 5, 0.5, C.g),
        tri('eskenar', [0.5, 5, 0.5], [1.5, 5, 0.5], [1, 5 + H_EQ_2D, 0.5], C.y),
        tri('eskenar', [0.5, 5, 0.5], [0.5, 5, 1.5], [0.5, 5 + H_EQ_2D, 1], C.y),
        tri('eskenar', [0.5, 5, 0.5], [0.5, 5, -0.5], [0.5, 5 + H_EQ_2D, 0], C.y),
        tri('eskenar', [1.5, 5, 1.5], [1.5, 5, 0.5], [1.5, 5 + H_EQ_2D, 1], C.y),
      ] },
      { tr: 'Sağ kola meşale, sol kola anayasa levhasını tak!', en: 'Add the torch arm and the tablet of law!', tiles: [
        sq([1.5, 3, 0.5], Y, Z, C.o), sq([1.5, 4, 0.5], Y, Z, C.y),
        tri('eskenar', [1.5, 5, 0.5], [1.5, 5, 1.5], [1.5, 5 + H_EQ_2D, 1], C.r),
        wallZ(-0.5, 3, 0.5, C.p),
      ] },
    ]),

  // 6. Circus Tent
  A('x72_sirk_cadiri', 'Sirk Çadırı', 'Circus Tent', 2, false,
    'Sekizgen dev top çadır, çizgili koni tepesi ve kapıda sirk bayrakları!',
    'A grand 8-sided big top with a striped cone roof and circus pennants at the gate!',
    [
      { tr: 'Sekizgen çadır duvarlarını 8 kareyle kur.', en: 'Build the octagonal tent walls with 8 squares.', tiles: ring(8, 0, 0, 0, C.r, C.y) },
      { tr: 'Üstüne 8 uzun üçgenle zirve çatısını kapat.', en: 'Crown it with 8 tall triangles.', tiles: cone(8, 0, 1, 0, 'uzun', C.r, C.y) },
      { tr: 'Giriş kapısını 2 kare ve 2 dik üçgenle aç.', en: 'Open the entrance with 2 squares and 2 right triangles.', tiles: [
        wallX(3, 0, -1, C.b), wallX(4, 0, -1, C.b),
        tri('dik', [3, 0, -1], [3, 1, -1], [3, 0, -2], C.y), tri('dik', [5, 0, -1], [5, 1, -1], [5, 0, -2], C.y),
      ] },
      { tr: 'Çevresine 6 karelik seyirci bariyeri diz.', en: 'Place a 6-square visitor barrier around it.', tiles: [
        wallX(-1, 0, 2, C.t), wallX(0, 0, 2, C.t), wallX(1, 0, 2, C.t),
        wallZ(-1, 0, -1, C.t), wallZ(-1, 0, 0, C.t), wallZ(-1, 0, 1, C.t),
      ] },
      { tr: 'Tepeye bayrak direği ve 5 renkli flama ekle!', en: 'Top it with a flagpole and 5 colorful pennants!', tiles: [
        sq([0.5, 1 + Math.sqrt(L_TALL * L_TALL - 0.5), 0.5], Y, Z, C.p),
        tri('eskenar', [0, 1, 0], [1, 1, 0], [0.5, 1 + H_EQ_2D, 0], C.b),
        tri('eskenar', [0, 1, 1], [1, 1, 1], [0.5, 1 + H_EQ_2D, 1], C.g),
        tri('eskenar', [0, 1, 0], [0, 1, 1], [-H_EQ_2D, 1, 0.5], C.k),
        tri('eskenar', [1, 1, 0], [1, 1, 1], [1 + H_EQ_2D, 1, 0.5], C.k),
      ] },
    ]),

  // 7. Wizard Tower
  A('x72_buyucu_kulesi', 'Büyücü Kulesi', 'Wizard Tower', 2, false,
    'Geniş bir büyücü akademisi üzerinde yükselen 3 katlı ince kule ve sivri büyücü şapkası!',
    'A 3-story slim tower rising from a wizard academy, crowned by a pointed hat!',
    [
      { tr: '2×2 akademi tabanını ve 8 duvarı kur.', en: 'Build the 2×2 academy base and 8 walls.', tiles: [...floorGrid(0, 0, 0, 2, 2, C.p, C.b), ...rectWalls(0, 0, 0, 2, 2, C.p, C.b)] },
      { tr: 'Akademi güvertesini kapat, ortaya 2 katlı kuleyi çık.', en: 'Close the academy deck and raise the 2-story tower.', tiles: [...floorGrid(0, 1, 0, 2, 2, C.b, C.p), ...stack(0.5, 1, 0.5, 2, C.y)] },
      { tr: 'Kulenin 3. katını ve 4 yana balkon karesini ekle.', en: 'Add the 3rd story and 4 balcony squares.', tiles: [
        ...stack(0.5, 3, 0.5, 1, C.o),
        deck(-0.5, 3, 0.5, C.t), deck(1.5, 3, 0.5, C.t), deck(0.5, 3, -0.5, C.t), deck(0.5, 3, 1.5, C.t),
      ] },
      { tr: 'Tepeye 4 uzun üçgenle sivri şapka koy!', en: 'Crown with a 4-triangle pointed hat!', tiles: [...pyr(0.5, 4, 0.5, 'uzun', [C.p, C.r, C.p, C.r]), sq([1.5, 3, 0.5], Y, Z, C.y), tri('eskenar', [1.5, 4, 0.5], [1.5, 4, 1.5], [1.5, 4 + H_EQ_2D, 1], C.k)] },
      { tr: 'Cepheye 2 büyülü pencere üçgeni yerleştir.', en: 'Place 2 magic window triangles on the facade.', tiles: [
        tri('eskenar', [0.5, 2, 1.5], [1.5, 2, 1.5], [1, 2 + H_EQ_2D, 1.5], C.t),
        tri('eskenar', [0, 2, 0.5], [0, 2, 1.5], [-H_EQ_2D, 2, 1], C.t),
      ] },
    ]),

  // 8. Pirate Fortress
  A('x72_korsan_kalesi', 'Korsan Kalesi', 'Pirate Fortress', 3, false,
    'Taş surlar, dört köşe burcu, korsan bayrağı ve limana bakan toplar!',
    'Stone curtain walls, corner bastions, a pirate flag, and cannons facing the bay!',
    [
      { tr: '3×3 sur duvarlarını 12 kareyle çevir.', en: 'Ring the 3×3 curtain walls with 12 squares.', tiles: rectWalls(0, 0, 0, 3, 3, C.p, C.t) },
      { tr: 'Ön iki köşeye 2 katlı burçları kur (8 kare).', en: 'Raise 2-story bastions at the front corners (8 squares).', tiles: [...stack(0, 0, 0, 2, C.y), ...stack(2, 0, 0, 2, C.y)] },
      { tr: 'Arka iki köşeye 2 katlı burçları kur (8 kare).', en: 'Raise the rear corner bastions (8 squares).', tiles: [...stack(0, 0, 2, 2, C.y), ...stack(2, 0, 2, 2, C.y)] },
      { tr: 'Ön burçlara 8 eşkenar üçgenle sivri çatı tak.', en: 'Cap the front bastions with 8 equilateral triangles.', tiles: [...pyr(0, 2, 0, 'eskenar', C.r), ...pyr(2, 2, 0, 'eskenar', C.r)] },
      { tr: 'Kapı kemerini 2 kare + 2 dik üçgenle yap, bayrağı dik!', en: 'Build the gate arch with 2 squares + 2 right triangles, then raise the flag!', tiles: [
        wallX(1, 0, 3, C.o), wallX(1, 1, 3, C.o),
        tri('dik', [1, 0, 3], [1, 1, 3], [0, 0, 3], C.y), tri('dik', [2, 0, 3], [2, 1, 3], [3, 0, 3], C.y),
        sq([2.5, 2, 2.5], Y, Z, C.y),
        tri('eskenar', [2.5, 3, 2.5], [2.5, 3, 1.5], [2.5 + H_EQ_2D, 3, 2], C.r),
        tri('eskenar', [1, 2, 0], [1, 2, 1], [1 + H_EQ_2D, 2, 0.5], C.g),
      ] },
    ]),

  // 9. Library
  A('x72_kutuphane', 'Şehir Kütüphanesi', 'City Library', 2, false,
    'Sütunlu giriş, geniş okuma salonu ve tepesinde açık kitap heykeli!',
    'A columned entrance, a wide reading hall, and an open-book sculpture on top!',
    [
      { tr: '3×2 kütüphane zeminini ve önü açık 10 duvarı kur.', en: 'Build the 3×2 library floor and open-front walls.', tiles: [...floorGrid(0, 0, 0, 3, 2, C.g, C.t), ...rectWalls(0, 0, 0, 3, 2, C.b, C.p, { openFront: true })] },
      { tr: 'Ara katı kapat ve ön cepheye 2 sütun dik.', en: 'Close the mid deck and stand 2 columns at the front.', tiles: [...floorGrid(0, 1, 0, 3, 2, C.t, C.g), ...stack(0, 1, 0, 1, C.y), ...stack(2, 1, 0, 1, C.y)] },
      { tr: 'Üst salonun 3 duvarını çevir ve çatıyı 4 kareyle kapat.', en: 'Wrap 3 upper hall walls and close the roof with 4 squares.', tiles: [...rectWalls(0, 1, 1, 3, 1, C.b, C.p), ...floorGrid(0, 2, 0, 2, 2, C.b, C.t)] },
      { tr: 'Ön alınlığa 4 üçgen, çatıya açık kitap heykeli ekle!', en: 'Add 4 gable triangles and the open-book sculpture!', tiles: [
        tri('eskenar', [0, 2, 2], [1, 2, 2], [0.5, 2 + H_EQ_2D, 2], C.y),
        tri('eskenar', [1, 2, 2], [2, 2, 2], [1.5, 2 + H_EQ_2D, 2], C.y),
        tri('eskenar', [2, 2, 2], [3, 2, 2], [2.5, 2 + H_EQ_2D, 2], C.y),
        tri('eskenar', [0, 2, 0], [1, 2, 0], [0.5, 2 + H_EQ_2D, 0], C.o),
        sq([1.5, 2, 0.5], X, [0, H_EQ_2D, 0.5], C.y), sq([1.5, 2, 0.5], X, [0, H_EQ_2D, -0.5], C.y),
      ] },
      { tr: 'Girişe 1 kare basamak ve 2 dik üçgen kenar ekle.', en: 'Add 1 entrance step and 2 right-triangle sides.', tiles: [
        sq([1, 0, 2], X, Z, C.y),
        tri('dik', [0, 0, 2], [0, 1, 2], [-1, 0, 2], C.o), tri('dik', [3, 0, 2], [3, 1, 2], [4, 0, 2], C.o),
      ] },
    ]),

  // 10. Hospital
  A('x72_hastane', 'Şehir Hastanesi', 'City Hospital', 2, false,
    'Acil giriş rampası, çatıda helikopter pisti ve kule üzerinde kırmızı haç!',
    'An emergency ramp, a rooftop helipad, and a red cross on the tower!',
    [
      { tr: '3×2 hastane zeminini ve 10 duvarı kur.', en: 'Build the 3×2 hospital floor and 10 walls.', tiles: [...floorGrid(0, 0, 0, 3, 2, C.t, C.b), ...rectWalls(0, 0, 0, 3, 2, C.t, C.b)] },
      { tr: 'Birinci katı kapat, ortaya kontrol kulesini çık.', en: 'Close the first floor and raise the control tower.', tiles: [...floorGrid(0, 1, 0, 3, 2, C.b, C.t), ...stack(0.5, 1, 0.5, 1, C.y), deck(0.5, 2, 0.5, C.y)] },
      { tr: 'Çatıya helikopter pistini 4 kareyle işaretle.', en: 'Mark the rooftop helipad with 4 squares.', tiles: [deck(1.5, 2, 0.5, C.g), deck(2.5, 2, 0.5, C.g), deck(2, 2, 0, C.g), deck(2, 2, 1, C.g)] },
      { tr: 'Kuleye kırmızı haç ve 2 ambulans sireni ekle.', en: 'Add the red cross and 2 ambulance beacons.', tiles: [
        wallZ(0.5, 3, 0.5, C.r), wallZ(0.5, 4, 0.5, C.r), wallZ(1.5, 3.5, 0.5, C.r), wallX(0.5, 3.5, 0.5, C.r),
        tri('eskenar', [0.5, 2, 1.5], [1.5, 2, 1.5], [1, 2 + H_EQ_2D, 1.5], C.y),
        tri('eskenar', [1.5, 2, 1.5], [2.5, 2, 1.5], [2, 2 + H_EQ_2D, 1.5], C.y),
      ] },
      { tr: 'Acil girişe 2 dik üçgen rampa ve 1 kare yol ekle.', en: 'Add a 2-triangle emergency ramp and 1 road square.', tiles: [
        tri('dik', [0, 0, 2], [0, 1, 2], [-1, 0, 2], C.y), tri('dik', [0, 0, 2], [0, 0, 3], [-1, 0, 2], C.y),
        sq([-1, 0, 2], X, Z, C.g),
      ] },
    ]),

  // 11. Police Station
  A('x72_polis_merkezi', 'Polis Merkezi', 'Police Station', 2, false,
    'Devriye aracı gölgeliği, gözetleme kulesi ve yanıp sönen mavi ışıklar!',
    'A patrol-car canopy, a watch tower, and flashing blue lights!',
    [
      { tr: '2×2 karakol zeminini ve 8 duvarı kur.', en: 'Build the 2×2 station floor and 8 walls.', tiles: [...floorGrid(0, 0, 0, 2, 2, C.b, C.p), ...rectWalls(0, 0, 0, 2, 2, C.b, C.p)] },
      { tr: 'Çatıyı kapat, ortaya gözetleme kulesini çıkar.', en: 'Close the roof and raise the watch tower.', tiles: [...floorGrid(0, 1, 0, 2, 2, C.p, C.b), ...stack(0.5, 1, 0.5, 1, C.y), deck(0.5, 2, 0.5, C.y)] },
      { tr: 'Kule üstüne mavi ışık karesi ve 2 üçgen ışın ekle.', en: 'Add the blue light cube and 2 beacon triangles.', tiles: [
        deck(0.5, 3, 0.5, C.t),
        tri('eskenar', [0.5, 2.5, 1.5], [1.5, 2.5, 1.5], [1, 2.5 + H_EQ_2D, 1.5], C.b),
        tri('eskenar', [0, 2.5, 0.5], [0, 2.5, 1.5], [-H_EQ_2D, 2.5, 1], C.b),
      ] },
      { tr: 'Önüne 4 kare gölgelik ve 2 sütun kur.', en: 'Build a 4-square canopy on 2 pillars.', tiles: [deck(0, 1, 2, C.y), deck(1, 1, 2, C.y), deck(0, 1, 3, C.y), deck(1, 1, 3, C.y), wallZ(0, 0, 3, C.p), wallZ(2, 0, 3, C.p)] },
      { tr: 'Bahçeye direk ve bayrak ekle!', en: 'Add a flagpole and flag to the yard!', tiles: [sq([2.5, 0, 2.5], Y, Z, C.y), tri('eskenar', [2.5, 1, 2.5], [2.5, 1, 1.5], [2.5 + H_EQ_2D, 1, 2], C.r)] },
    ]),

  // 12. Double-arch Stone Bridge
  A('x72_cift_kemerli_kopru', 'Çift Kemerli Taş Köprü', 'Double-Arch Stone Bridge', 3, false,
    'İki büyük kemer gözlü, ayaklı ve korkuluklu tarihi taş köprü; her ikiz kenarı (1,1,√2) dik üçgenlerle birleşir.',
    'A historic two-arch bridge: each span closes with right triangles whose edges are exactly (1, 1, √2).',
    [
      { tr: '3 ayak üzerine 6 dikey kare diz (y=0 ve y=1).', en: 'Stand 6 vertical squares for the 3 piers (y=0 and y=1).', tiles: [
        wallX(0, 0, 0, C.p), wallX(0, 1, 0, C.p),
        wallX(3, 0, 0, C.p), wallX(3, 1, 0, C.p),
        wallX(6, 0, 0, C.p), wallX(6, 1, 0, C.p),
      ] },
      { tr: 'Köprü güvertesini 6 kareyle iki yakanın arasına kur.', en: 'Span the 6-square roadway between the banks.', tiles: floorGrid(0, 2, 0, 6, 1, C.y, C.o) },
      { tr: 'İki kemer gözüne 6 dik üçgen yerleştir.', en: 'Set 6 right triangles into the two arch openings.', tiles: [
        tri('dik', [0, 0, 0], [1, 0, 0], [0, 1, 0], C.y), tri('dik', [2, 0, 0], [3, 0, 0], [3, 1, 0], C.y),
        tri('dik', [3, 0, 0], [4, 0, 0], [3, 1, 0], C.y), tri('dik', [5, 0, 0], [6, 0, 0], [6, 1, 0], C.y),
        tri('dik', [0, 0, 1], [1, 0, 1], [0, 1, 1], C.y), tri('dik', [5, 0, 1], [6, 0, 1], [6, 1, 1], C.y),
      ] },
      { tr: 'Yol kenarına 4 korkuluk karesi ve 2 bayrak üçgeni ekle.', en: 'Add 4 railing squares and 2 flag triangles.', tiles: [
        wallX(1, 2, 1, C.r), wallX(2, 2, 1, C.r), wallX(4, 2, 1, C.r), wallX(5, 2, 1, C.r),
        tri('eskenar', [0, 2, 1], [1, 2, 1], [0.5, 2 + H_EQ_2D, 1], C.g),
        tri('eskenar', [6, 2, 0], [6, 2, 1], [6 + H_EQ_2D, 2, 0.5], C.g),
      ] },
      { tr: 'Yakalara 2 dik üçgen rampa ekle!', en: 'Add 2 right-triangle approach ramps!', tiles: [
        tri('dik', [0, 0, 0], [0, 1, 0], [-1, 0, 0], C.g), tri('dik', [6, 0, 1], [6, 1, 1], [7, 0, 1], C.g),
      ] },
    ]),

  // 13. Windmill House
  A('x72_degirmen_evi', 'Değirmen Evi', 'Windmill House', 2, false,
    'Kır evine yaslanmış iki katlı yel değirmeni kulesi ve dönen 4 kanat!',
    'A two-story windmill tower leaning on a cottage, with 4 turning sails!',
    [
      { tr: '2×1 kır evinin zeminini ve 6 duvarını kur.', en: 'Build the 2×1 cottage floor and 6 walls.', tiles: [...floorGrid(0, 0, 0, 2, 1, C.g, C.y), ...rectWalls(0, 0, 0, 2, 1, C.o, C.y)] },
      { tr: 'Ev çatısını 2 taban + 2 eğim + 2 üçgenle kapat.', en: 'Close the cottage with 2 deck squares, 2 slopes, and 2 triangles.', tiles: [...floorGrid(0, 1, 0, 2, 1, C.r, C.o), ...gableAll(0, 1, 0, 2, [C.r, C.r], [C.r, C.o])] },
      { tr: 'Yanına 2 katlı değirmen kulesini kur (8 kare).', en: 'Raise the 2-story windmill tower beside it (8 squares).', tiles: stack(2, 0, 0, 2, C.t) },
      { tr: 'Kule tepesine 4 eşkenar üçgen koni tak.', en: 'Cap the tower with a 4-triangle cone.', tiles: pyr(2, 2, 0, 'eskenar', C.p) },
      { tr: 'Ön yüze 4 döner yelken kanadı ve göbek karesi ekle!', en: 'Add 4 pinwheel sails and a hub square!', tiles: [
        vSq([2.5, 1.5, 1.02], 0, C.y), vSq([2.5, 1.5, 1.02], Math.PI / 2, C.r),
        vSq([2.5, 1.5, 1.02], Math.PI, C.y), vSq([2.5, 1.5, 1.02], (3 * Math.PI) / 2, C.r),
        sq([2.5, 1.5, 1.02], [Math.SQRT1_2, Math.SQRT1_2, 0], [-Math.SQRT1_2, Math.SQRT1_2, 0], C.o),
      ] },
    ]),

  // 14. Greek Temple
  A('x72_yunan_tapinagi', 'Antik Yunan Tapınağı', 'Ancient Greek Temple', 3, false,
    '3×2 stylobat, dört sütun ve alınlık üçgenleriyle Parthenon\'a selam!',
    'A 3×2 stylobate honoured with four columns and pediment triangles, in the spirit of the Parthenon!',
    [
      { tr: '3×2 tapınak zeminini ve 10 duvarı kur.', en: 'Build the 3×2 temple floor and 10 walls.', tiles: [...floorGrid(0, 0, 0, 3, 2, C.y, C.o), ...rectWalls(0, 0, 0, 3, 2, C.y, C.o)] },
      { tr: 'Kutsal alan güvertesini 6 kareyle kapat.', en: 'Close the sacred inner floor with 6 squares.', tiles: floorGrid(0, 1, 0, 3, 2, C.o, C.y) },
      { tr: 'Ön cepheye 2 sütun dik, üstlerine kiriş koy.', en: 'Stand 2 columns in front and set the lintel.', tiles: [...stack(0, 1, 0, 1, C.y), ...stack(2, 1, 0, 1, C.y), deck(0, 2, 0, C.o), deck(1, 2, 0, C.o), deck(2, 2, 0, C.o)] },
      { tr: 'Arka duvarı 3 kareyle yükselt, çatı plakasını 6 kareyle kapat.', en: 'Raise 3 rear wall squares and close the roof with 6 squares.', tiles: [wallX(0, 1, 2, C.y), wallX(1, 1, 2, C.y), wallX(2, 1, 2, C.y), ...floorGrid(0, 2, 0, 3, 2, C.b, C.t)] },
      { tr: 'Ön ve arka alınlıklara 4 üçgen, girişe 2 dik üçgen basamak ekle!', en: 'Add 4 pediment triangles and 2 right-triangle steps!', tiles: [
        tri('eskenar', [0, 2, 2], [1, 2, 2], [0.5, 2 + H_EQ_2D, 2], C.r), tri('eskenar', [1, 2, 2], [2, 2, 2], [1.5, 2 + H_EQ_2D, 2], C.r),
        tri('eskenar', [2, 2, 2], [3, 2, 2], [2.5, 2 + H_EQ_2D, 2], C.r),
        tri('eskenar', [0, 2, 0], [1, 2, 0], [0.5, 2 + H_EQ_2D, 0], C.b),
        tri('dik', [0, 0, 0], [0, 1, 0], [-1, 0, 0], C.y), tri('dik', [3, 0, 0], [3, 1, 0], [4, 0, 0], C.y),
      ] },
    ]),

  // 15. Submarine Base
  A('x72_denizalti_ussu', 'Denizaltı Üssü', 'Submarine Base', 3, false,
    'Altıgen kubbe hangar, içinde minik denizaltı ve vinç iskelesi!',
    'A hexagonal dome hangar sheltering a mini submarine, with a crane dock!',
    [
      { tr: 'İskele zeminini 3 kareyle kur, 4 korkuluk ekle.', en: 'Build a 3-square dock floor and 4 rails.', tiles: [...floorGrid(0, 0, 0, 3, 1, C.t, C.b), ...railX(0, 0, 1, 3, C.p)] },
      { tr: 'Altıgen hangar duvarlarını 6 kareyle diz.', en: 'Arrange the hexagonal hangar walls with 6 squares.', tiles: ring(6, 0, 0, 0, C.b, C.t) },
      { tr: 'Hangarı 6 uzun üçgenle kubbe gibi ört.', en: 'Cover the hangar with 6 tall triangles.', tiles: cone(6, 0, 1, 0, 'uzun', C.b, C.t) },
      { tr: 'Denizaltı gövdesini kur: 2 taban, 6 duvar, 2 tavan.', en: 'Build the submarine hull: 2 floor, 6 walls, 2 roof.', tiles: [...floorGrid(1, 0, 0, 2, 1, C.y), ...rectWalls(1, 0, 0, 2, 1, C.y, C.o), ...floorGrid(1, 1, 0, 2, 1, C.y)] },
      { tr: 'Denizaltı kulesi, periskop, pervane ve vinci ekle!', en: 'Add the sail, periscope, propeller, and crane!', tiles: [
        ...tube(1.5, 1, 0, C.o), sq([1.5, 2, 0.5], Y, Z, C.y),
        tri('eskenar', [1, 0, 0], [1, 0, 1], [1 - H_EQ_2D, 0, 0.5], C.p),
        wallX(2, 0, 0.5, C.r), wallX(2, 1, 0.5, C.r), deck(2, 2, 0.5, C.r),
        tri('dik', [3, 1, 0], [3, 2, 0], [2, 2, 0], C.y),
      ] },
    ]),

  // 16. Lighthouse Pier
  A('x72_fenerli_iskele', 'Fenerli İskele', 'Lighthouse Pier', 2, false,
    'Ahşap iskele, dört ayak ve ucunda kırmızı-beyaz fener kulesi!',
    'A wooden pier on four posts ending in a red-and-white lighthouse!',
    [
      { tr: '5 karelik iskele güvertesini diz.', en: 'Lay the 5-square pier deck.', tiles: floorGrid(0, 0, 0, 5, 1, C.o, C.y) },
      { tr: 'İskelenin iki yanına 4 korkuluk koy.', en: 'Add 4 railing squares along the pier.', tiles: [...railX(0, 0, 1, 2, C.p), ...railX(3, 0, 1, 2, C.p)] },
      { tr: 'Dört ahşap ayağı 4 kareyle denize indir.', en: 'Sink 4 wooden posts below the deck.', tiles: [wallZ(0.5, -1, 0, C.o), wallZ(2.5, -1, 0, C.o), wallZ(4.5, -1, 0, C.o), wallX(1, -1, 0.5, C.o)] },
      { tr: 'Uçtaki fenere 2 katlı kuleyi kur (8 kare).', en: 'Build the 2-story lighthouse at the end (8 squares).', tiles: [...stack(4, 0, 0, 2, C.r)] },
      { tr: 'Tepeye 4 eşkenar üçgen çatı, 4 dik üçgen dalga ve ışık karesi ekle!', en: 'Add a 4-triangle roof, 4 wave triangles, and the lantern square!', tiles: [
        ...pyr(4, 2, 0, 'eskenar', C.y),
        tri('dik', [0, 0, 0], [0, 1, 0], [-1, 0, 0], C.b), tri('dik', [0, 0, 1], [0, 1, 1], [-1, 0, 1], C.b),
        tri('dik', [3, 0, 0], [3, 1, 0], [4, 0, 0], C.b), tri('dik', [3, 0, 1], [3, 1, 1], [4, 0, 1], C.b),
        deck(4.5, 2, 0.5, C.y),
      ] },
    ]),

  // 17. Ski Chalet
  A('x72_kayak_dag_evi', 'Kayak Dağ Evi', 'Ski Chalet', 2, false,
    'Çift beşik çatılı sıcak dağ kulübesi: balkon, baca ve karlı zirve!',
    'A cozy mountain chalet with a double-pitched roof, balcony, chimney, and snowy peak!',
    [
      { tr: '2×2 dağ evi zeminini ve 8 duvarı kur.', en: 'Build the 2×2 chalet floor and 8 walls.', tiles: [...floorGrid(0, 0, 0, 2, 2, C.o, C.y), ...rectWalls(0, 0, 0, 2, 2, C.o, C.y)] },
      { tr: 'Ara katı kapat, öne 4 kare balkon ve 4 korkuluk ekle.', en: 'Close the mid floor and add a 4-square balcony with rails.', tiles: [...floorGrid(0, 1, 0, 2, 2, C.y, C.o), deck(0, 1, 2, C.p), deck(1, 1, 2, C.p), wallX(0, 1, 3, C.p), wallX(1, 1, 3, C.p)] },
      { tr: 'İki beşik çatıyı 8 eğim karesi ve 4 alınlık üçgeniyle kur.', en: 'Build the double-pitched roof with 8 slopes and 4 gable triangles.', tiles: [...gableAll(0, 1, 0, 2, [C.r, C.r], [C.r, C.t]), ...gableAll(0, 1, 1, 2, [C.r, C.r], [C.r, C.t])] },
      { tr: 'Yan duvara 2 katlı bacayı ve duman üçgenini ekle!', en: 'Add the 2-story chimney and a smoke triangle!', tiles: [
        ...stack(1.5, 1, 1.5, 1, C.p), deck(1.5, 2, 1.5, C.p),
        tri('eskenar', [1.5, 2, 1.5], [1.5, 2, 2.5], [1.5, 2 + H_EQ_2D, 2], C.t),
      ] },
    ]),

  // 18. Zoo Gate
  A('x72_hayvanat_bahcesi_kapisi', 'Hayvanat Bahçesi Kapısı', 'Zoo Gate', 2, false,
    'Fil silüetli kemerli giriş, bilet kulübesi ve uzun çitle çevrili hayvanat bahçesi kapısı!',
    'An arched entrance with an elephant silhouette, a ticket booth, and a long fence!',
    [
      { tr: 'İki giriş sütununu 2 katlı kur (16 kare).', en: 'Build the two entrance pillars, 2 stories each (16 squares).', tiles: [...stack(0, 0, 0, 2, C.y), ...stack(2, 0, 0, 2, C.y)] },
      { tr: 'Sütunların arasına 3 kare kiriş ve 2 dik üçgen kemer ekle.', en: 'Span 3 lintel squares and 2 right-triangle arch braces.', tiles: [
        wallX(0, 2, 0, C.o), wallX(1, 2, 0, C.o), wallX(2, 2, 0, C.o),
        tri('dik', [0, 1, 0], [1, 1, 0], [0, 2, 0], C.o), tri('dik', [2, 1, 0], [2, 2, 0], [1, 2, 0], C.o),
      ] },
      { tr: 'Bahçe çitini 8 kareyle iki yana uzat.', en: 'Extend the zoo fence with 8 squares.', tiles: [
        wallX(-2, 0, 0, C.g), wallX(-1, 0, 0, C.g), wallZ(-2, 0, 0, C.g), wallZ(-2, 0, 1, C.g),
        wallX(3, 0, 0, C.g), wallX(4, 0, 0, C.g), wallZ(5, 0, 0, C.g), wallZ(5, 0, 1, C.g),
      ] },
      { tr: 'Yan tarafa bilet kulübesini ve piramit çatısını kur.', en: 'Build the ticket booth and its pyramid roof.', tiles: [...tube(3, 0, 2, C.t), ...pyr(3, 1, 2, 'eskenar', C.r)] },
      { tr: 'Giriş kemerine 5 üçgenle fil silüeti yerleştir!', en: 'Place an elephant silhouette with 5 triangles!', tiles: [
        tri('eskenar', [0.5, 2, 0], [1.5, 2, 0], [1, 2 + H_EQ_2D, 0], C.p),
        tri('eskenar', [1, 2, 0], [2, 2, 0], [1.5, 2 + H_EQ_2D, 0], C.p),
        tri('eskenar', [0.5, 0, 0], [1.5, 0, 0], [1, H_EQ_2D, 0], C.g),
        tri('eskenar', [1.5, 0, 0], [2.5, 0, 0], [2, H_EQ_2D, 0], C.g),
        tri('eskenar', [2, 0, 0], [3, 0, 0], [2.5, H_EQ_2D, 0], C.g),
      ] },
    ]),

  // 19. Bell Tower
  A('x72_can_kulesi', 'Çan Kulesi', 'Bell Tower', 2, false,
    'Dört katlı taş kule, asılı bronz çan ve uzun üçgenlerden sivri külah!',
    'A four-story stone tower with a hanging bronze bell and a tall-triangle spire!',
    [
      { tr: 'İlk iki katı 8 kareyle yükselt.', en: 'Raise the first two stories with 8 squares.', tiles: stack(0, 0, 0, 2, C.p) },
      { tr: 'Üçüncü ve dördüncü katı 8 kareyle tamamla.', en: 'Complete stories three and four with 8 squares.', tiles: stack(0, 2, 0, 2, C.p) },
      { tr: 'Çan odasının çevresine balkon kareleri diz.', en: 'Ring the bell chamber with balcony squares.', tiles: [...railX(0, 4, -1, 1, C.y), ...railX(1, 4, -1, 1, C.y), ...railZ(-1, 4, 0, 1, C.y), ...railZ(2, 4, 0, 1, C.y)] },
      { tr: 'Ortaya asılı çanı ve üstüne 4 uzun üçgen külahı tak!', en: 'Hang the bell and crown it with a 4-triangle spire!', tiles: [
        tri('eskenar', [0.5, 3.5, 0.5], [1.5, 3.5, 0.5], [1, 3.5 - H_EQ_2D, 0.5], C.y), deck(0.5, 4, 0.5, C.o),
        ...pyr(0, 4, 0, 'uzun', C.r),
      ] },
      { tr: 'Kuleye saat karesi ekle!', en: 'Add the clock face!', tiles: [
        wallZ(1, 3, 0, C.y), wallZ(1, 2.5, 0, C.o), tri('dik', [1, 2, 0], [1, 3, 0], [1, 3, 1], C.b),
      ] },
    ]),

  // 20. Castle Drawbridge
  A('x72_kale_koprusu', 'Kale Asma Köprüsü', 'Castle Drawbridge', 3, false,
    'İki burç arasında açılır köprü, zincirler ve kapı kemeri!',
    'A drawbridge between twin bastions, with chains and a gate arch!',
    [
      { tr: 'İki burcu 2 katlı kur (16 kare).', en: 'Build the twin bastions, 2 stories each (16 squares).', tiles: [...stack(0, 0, 0, 2, C.p), ...stack(2, 0, 0, 2, C.p)] },
      { tr: 'Kapı duvarını 2 kareyle ör, köprü güvertesini 3 kareyle kur.', en: 'Wall the gate with 2 squares and lay a 3-square bridge.', tiles: [wallX(0, 0, 1, C.o), wallX(2, 0, 1, C.o), ...floorGrid(0, 0, 2, 3, 1, C.o, C.y)] },
      { tr: 'Burçlara 8 eşkenar üçgen çatı tak.', en: 'Cap the bastions with 8 equilateral triangles.', tiles: [...pyr(0, 2, 0, 'eskenar', C.r), ...pyr(2, 2, 0, 'eskenar', C.r)] },
      { tr: 'Köprüyü 4 dik üçgen zincirle bağla.', en: 'Link the bridge with 4 right-triangle chains.', tiles: [
        tri('dik', [0, 1, 1], [0, 2, 1], [1, 1, 1], C.y), tri('dik', [3, 1, 1], [3, 2, 1], [2, 1, 1], C.y),
        tri('dik', [0, 1, 3], [0, 2, 3], [1, 1, 3], C.y), tri('dik', [3, 1, 3], [3, 2, 3], [2, 1, 3], C.y),
      ] },
      { tr: 'Burç tepelerine 2 bayrak üçgeni dik!', en: 'Raise 2 flag triangles on the bastions!', tiles: [
        sq([0.5, 2, 0.5], Y, Z, C.y), tri('eskenar', [0.5, 3, 0.5], [0.5, 3, 1.5], [0.5 + H_EQ_2D, 3, 1], C.r),
        sq([2.5, 2, 0.5], Y, Z, C.y), tri('eskenar', [2.5, 3, 0.5], [2.5, 3, 1.5], [2.5 + H_EQ_2D, 3, 1], C.g),
      ] },
    ]),

  // 21. Terraced Modern House
  A('x72_terasli_modern_ev', 'Teraslı Modern Ev', 'Terraced Modern House', 3, false,
    'Üç kademeli çağdaş ev: her kat bir altındakinden küçülür, teraslarda yeşil bahçe!',
    'A three-tier contemporary home: each floor shrinks, and the terraces bloom with greenery!',
    [
      { tr: '1. kat 3×2 gövdeyi 6 zemin + 10 duvarla kur.', en: 'Build the ground floor: 3×2 with 6 floor and 10 wall squares.', tiles: [...floorGrid(0, 0, 0, 3, 2, C.g, C.t), ...rectWalls(0, 0, 0, 3, 2, C.b, C.p)] },
      { tr: '2. katı üstüne 2 kare zemin + 6 duvarla yerleştir.', en: 'Set the second floor with 2 floor squares + 6 walls.', tiles: [...floorGrid(1, 1, 0, 2, 1, C.t, C.g), ...rectWalls(1, 1, 0, 2, 1, C.p, C.b)] },
      { tr: '3. kat kulesini 1 zemin + 4 duvarla çıkar.', en: 'Raise the third-floor tower with 1 floor + 4 walls.', tiles: [deck(1.5, 2, 0.5, C.b), ...tube(1.5, 2, 0.5, C.p)] },
      { tr: 'Cephelere 4 cam pencere karesi yerleştir.', en: 'Place 4 glass window squares on the facades.', tiles: [wallX(0.5, 1, 2, C.y), wallX(2, 0, 2, C.y), wallZ(0, 1, 0.5, C.y), wallZ(3, 0, 1, C.y)] },
      { tr: 'Terasa 4 üçgen çalı ve 2 kare pergola ekle!', en: 'Add 4 triangle shrubs and a 2-square pergola!', tiles: [
        tri('eskenar', [0, 1, 2], [1, 1, 2], [0.5, 1 + H_EQ_2D, 2], C.g),
        tri('eskenar', [2, 1, 2], [3, 1, 2], [2.5, 1 + H_EQ_2D, 2], C.g),
        tri('eskenar', [2, 1, 1], [3, 1, 1], [2.5, 1 + H_EQ_2D, 1], C.g),
        tri('eskenar', [0, 1, -1], [1, 1, -1], [0.5, 1 + H_EQ_2D, -1], C.g),
        deck(0, 2, 1, C.y), deck(1, 2, 1, C.y),
      ] },
    ]),

  // 22. Hexagon Kiosk
  A('x72_altigen_kosk', 'Altıgen Köşk', 'Hexagonal Kiosk', 2, false,
    'Bahçe terası üzerinde altıgen taban, altı sütun ve altıgen külah çatı!',
    'A hexagonal pavilion on a garden terrace with six walls and a conical hex roof!',
    [
      { tr: '2×2 bahçe terasını 4 kareyle ser.', en: 'Lay the 2×2 garden terrace with 4 squares.', tiles: floorGrid(0, 0, 0, 2, 2, C.g, C.t) },
      { tr: 'Altıgen zemini 6 eşkenar üçgenle kur.', en: 'Form the hexagonal floor with 6 equilateral triangles.', tiles: hexFloor(0.5, 1, 0.5, C.y, C.o) },
      { tr: 'Altıgen duvarları 6 kareyle yükselt.', en: 'Raise the hexagonal walls with 6 squares.', tiles: ring(6, 0.5, 1, 0.5, C.b, C.p) },
      { tr: 'Üstüne 6 uzun üçgenle külah çatıyı kapat.', en: 'Close the conical roof with 6 tall triangles.', tiles: cone(6, 0.5, 2, 0.5, 'uzun', C.r, C.y) },
      { tr: 'Terasa 4 korkuluk ve 2 basamak ekle!', en: 'Add 4 terrace rails and 2 steps!', tiles: [
        wallX(2, 0, 0, C.p), wallX(2, 0, 1, C.p), wallZ(0, 0, 2, C.p), wallZ(1, 0, 2, C.p),
        sq([0.5, 0, 2], X, Z, C.y), sq([0.5, 0, 3], X, Z, C.y),
      ] },
    ]),

  // 23. Tower Bridge
  A('x72_kuleli_kopru', 'Kuleli Köprü', 'Tower Bridge', 3, false,
    'Londra\'nın simgesi: iki gotik kule, üst yaya köprüsü ve asma zincirler!',
    'London\'s icon: twin Gothic towers, an upper walkway, and suspension chains!',
    [
      { tr: 'İki kuleyi 2 katlı kur (16 kare).', en: 'Build the twin towers, 2 stories each (16 squares).', tiles: [...stack(0, 0, 0, 2, C.b), ...stack(3, 0, 0, 2, C.b)] },
      { tr: 'Alt yol güvertesini 4 kareyle iki kule arasına ger.', en: 'Span the lower roadway with 4 squares between the towers.', tiles: floorGrid(1, 0, 0, 2, 2, C.o, C.y) },
      { tr: 'Üst yaya köprüsünü 2 kare ve 2 korkulukla bağla.', en: 'Link the upper walkway with 2 squares and 2 rails.', tiles: [deck(1, 1, 0, C.y), deck(2, 1, 0, C.y), wallX(1, 1, 1, C.p), wallX(2, 1, 1, C.p)] },
      { tr: 'Kulelere 8 eşkenar üçgen çatı tak.', en: 'Cap the towers with 8 equilateral triangles.', tiles: [...pyr(0, 2, 0, 'eskenar', C.r), ...pyr(3, 2, 0, 'eskenar', C.r)] },
      { tr: '4 dik üçgen asma zinciri ve 2 bayrağı ekle!', en: 'Add 4 suspension chains and 2 flags!', tiles: [
        tri('dik', [0, 1, 0], [0, 2, 0], [-1, 1, 0], C.y), tri('dik', [3, 1, 0], [3, 2, 0], [4, 1, 0], C.y),
        tri('dik', [0, 1, 2], [0, 2, 2], [-1, 1, 2], C.y), tri('dik', [3, 1, 2], [3, 2, 2], [4, 1, 2], C.y),
        tri('eskenar', [0.5, 3, 0.5], [0.5, 3, 1.5], [0.5 + H_EQ_2D, 3, 1], C.g),
        tri('eskenar', [3.5, 3, 0.5], [3.5, 3, 1.5], [3.5 + H_EQ_2D, 3, 1], C.g),
      ] },
    ]),

  // 24. Hanging Gardens
  A('x72_asma_bahce', 'Asma Bahçe', 'Hanging Gardens', 3, false,
    'Babil\'in efsanevi basamaklı bahçeleri: üç teras, sarkan yeşillik ve su kanalı!',
    'The legendary terraced gardens of Babylon: three tiers, cascading greenery, and a water channel!',
    [
      { tr: 'En alt terası 3×3 duvar ve 9 tabanla kur.', en: 'Build the lowest terrace: 3×3 walls and 9 floor squares.', tiles: [...rectWalls(0, 0, 0, 3, 3, C.o, C.y), ...floorGrid(0, 0, 0, 3, 3, C.g, C.t)] },
      { tr: 'İkinci terası 2×2 duvar ve 4 tabanla üstüne oturt.', en: 'Set the second terrace: 2×2 walls and 4 floor squares.', tiles: [...rectWalls(0.5, 1, 0.5, 2, 2, C.y, C.o), ...floorGrid(0.5, 1, 0.5, 2, 2, C.t, C.g)] },
      { tr: 'En üst terası 1×1 duvar ve 1 tabanla taçlandır.', en: 'Crown the top terrace with 1×1 walls and a floor.', tiles: [...tube(1, 2, 1, C.o), deck(1, 2, 1, C.g)] },
      { tr: 'Her terasa 8 sarkan yeşillik üçgeni ekle.', en: 'Add 8 cascading greenery triangles to the terraces.', tiles: [
        tri('eskenar', [0, 1, 0], [1, 1, 0], [0.5, 1 - H_EQ_2D, 0], C.g),
        tri('eskenar', [2, 1, 0], [3, 1, 0], [2.5, 1 - H_EQ_2D, 0], C.g),
        tri('eskenar', [0, 1, 1], [1, 1, 1], [0.5, 1 - H_EQ_2D, 1], C.g),
        tri('eskenar', [2, 1, 1], [3, 1, 1], [2.5, 1 - H_EQ_2D, 1], C.g),
        tri('eskenar', [0, 1, 2], [1, 1, 2], [0.5, 1 - H_EQ_2D, 2], C.g),
        tri('eskenar', [2, 1, 2], [3, 1, 2], [2.5, 1 - H_EQ_2D, 2], C.g),
        tri('eskenar', [1, 3, 1], [2, 3, 1], [1.5, 3 + H_EQ_2D, 1], C.g),
        tri('eskenar', [0.5, 2, 1], [0.5, 2, 2], [0.5 - H_EQ_2D, 2, 1.5], C.g),
      ] },
      { tr: 'Ön yüze mavi su kanalını 2 kareyle uzat!', en: 'Run the blue water channel with 2 squares!', tiles: [deck(1, 3, 1, C.b), deck(1, 3, 2, C.b)] },
    ]),

  // 25. Caravanserai
  A('x72_kuleli_han', 'Kuleli Han', 'Towered Caravanserai', 3, false,
    'İpek Yolu yolcuları için avlulu han: kapı kulesi, odalar ve çevre surları!',
    'A courtyard inn for Silk Road travellers: a gate tower, guest rooms, and surrounding walls!',
    [
      { tr: '4×3 avlu zeminini 12 kareyle döşe.', en: 'Pave the 4×3 courtyard with 12 squares.', tiles: floorGrid(0, 0, 0, 4, 3, C.y, C.o) },
      { tr: 'Çevre surlarını 14 kareyle ör.', en: 'Wrap the perimeter with 14 wall squares.', tiles: rectWalls(0, 0, 0, 4, 3, C.o, C.y) },
      { tr: 'Giriş kapısına 2 katlı kuleyi kur (8 kare).', en: 'Raise the 2-story gate tower (8 squares).', tiles: stack(1, 0, 3, 2, C.p) },
      { tr: 'Kuleye 2 eğim + 2 üçgen çatıyı tak, avluya 2 oda duvarı ekle.', en: 'Add 2 roof slopes + 2 gable triangles, and 2 room walls in the courtyard.', tiles: [
        wallX(1, 2, 3, C.r), wallX(2, 2, 3, C.r),
        tri('eskenar', [1, 2, 3], [2, 2, 3], [1.5, 2 + H_EQ_2D, 3], C.y),
        tri('eskenar', [1, 2, 4], [2, 2, 4], [1.5, 2 + H_EQ_2D, 4], C.y),
        wallZ(0, 0, 1, C.t), wallZ(0, 0, 2, C.t),
      ] },
      { tr: 'İç avluya 2 üçgen gölgelik ve 2 kare çeşme ekle!', en: 'Add 2 shade triangles and 2 fountain squares to the courtyard!', tiles: [
        tri('eskenar', [2, 0, 1], [3, 0, 1], [2.5, H_EQ_2D, 1], C.g),
        tri('eskenar', [2, 0, 2], [3, 0, 2], [2.5, H_EQ_2D, 2], C.g),
        deck(1, 0, 1, C.b), deck(1, 0, 2, C.t),
      ] },
    ]),
];
