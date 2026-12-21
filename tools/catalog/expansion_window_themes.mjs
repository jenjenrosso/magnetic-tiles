import { X, Y, sq, tri, cleanSteps, H_EQ_2D, H_TALL_2D, C } from './geom.mjs';

const wSq = (x, y, col) => sq([x, y, 0], X, Y, col);
const wTriUp = (x, y, col) => tri('eskenar', [x, y, 0], [x + 1, y, 0], [x + 0.5, y + H_EQ_2D, 0], col);
const wTriDn = (x, y, col) => tri('eskenar', [x + 0.5, y + H_EQ_2D, 0], [x + 1.5, y + H_EQ_2D, 0], [x + 1, y, 0], col);
const wTriL = (x, y, col) => tri('eskenar', [x, y, 0], [x, y + 1, 0], [x - H_EQ_2D, y + 0.5, 0], col);
const wTriR = (x, y, col) => tri('eskenar', [x + 1, y, 0], [x + 1, y + 1, 0], [x + 1 + H_EQ_2D, y + 0.5, 0], col);
const wSpire = (x, y, col) => tri('uzun', [x, y, 0], [x + 1, y, 0], [x + 0.5, y + H_TALL_2D, 0], col);

function eqBand(x0, y, n, colors) {
  const tiles = [];
  for (let i = 0; i < n; i++) {
    tiles.push(wTriUp(x0 + i, y, colors[i % colors.length]));
    if (i < n - 1) tiles.push(wTriDn(x0 + i, y, colors[(i + 2) % colors.length]));
  }
  return tiles;
}

const mk = (id, nameTr, nameEn, category, level, tipTr, tipEn, steps) => ({
  id, nameTr, nameEn, category, level, is2D: true, tipTr, tipEn, steps: cleanSteps(steps),
});

export const EXPANSION_WINDOW_THEMES = [
  // --- Hayvanlar (6) ---
  mk('wt_owl', 'Pencere Baykuşu', 'Window Owl', 'hayvan', 1,
    'Dikey pencerede 2x3 gövdeye iki kulak üçgeni ve yan kanatlar ekle.',
    'Build a 2x3 owl body on the window with ear tufts and side wings.',
    [
      { tr: 'Gövde', en: 'Body', tiles: [wSq(0, 0, C.o), wSq(1, 0, C.o), wSq(0, 1, C.y), wSq(1, 1, C.y), wSq(0, 2, C.o), wSq(1, 2, C.o)] },
      { tr: 'Kulak & Kanat', en: 'Ears & Wings', tiles: [wTriUp(0, 3, C.p), wTriUp(1, 3, C.p), wTriL(0, 1, C.b), wTriR(1, 1, C.b)] },
    ]),
  mk('wt_fish', 'Vitray Balık', 'Stained-Glass Fish', 'hayvan', 1,
    'Renkli karelerden balık gövdesi ve üçgen kuyruk-yüzgeç diz.',
    'Create a colorful square fish with triangle tail and fins.',
    [
      { tr: 'Gövde', en: 'Body', tiles: [wSq(0, 0, C.b), wSq(1, 0, C.t), wSq(2, 0, C.y), wSq(1, 1, C.o)] },
      { tr: 'Yüzgeç & Kuyruk', en: 'Fins & Tail', tiles: [wTriL(0, 0, C.r), wTriR(2, 0, C.k), wTriUp(1, 2, C.t)] },
    ]),
  mk('wt_giraffe', 'Pencere Zürafası', 'Window Giraffe', 'hayvan', 1,
    'Uzun sarı-turuncu boynu yukarı uzatıp üçgen başlık tak.',
    'Stack a tall yellow-orange neck upward and cap with a triangle.',
    [
      { tr: 'Gövde & Boyun', en: 'Body & Neck', tiles: [wSq(0, 0, C.y), wSq(1, 0, C.o), wSq(1, 1, C.y), wSq(1, 2, C.o), wSq(1, 3, C.y), wSq(1, 4, C.o)] },
      { tr: 'Kuyruk & Baş', en: 'Tail & Head', tiles: [wTriL(0, 0, C.o), wTriUp(1, 5, C.y), wTriR(1, 4, C.o)] },
    ]),
  mk('wt_dino', 'Vitray Dinozor', 'Stained-Glass Dino', 'hayvan', 1,
    'Yeşil kare gövde boyunca sırt üçgenleri ve uzun kuyruk oluştur.',
    'Line green triangle spikes along a vertical window dinosaur.',
    [
      { tr: 'Dino Gövdesi', en: 'Dino Body', tiles: [wSq(0, 0, C.g), wSq(1, 0, C.g), wSq(2, 0, C.t), wSq(2, 1, C.g), wSq(2, 2, C.t)] },
      { tr: 'Sırt & Kuyruk', en: 'Spikes & Tail', tiles: [wTriL(0, 0, C.y), wTriUp(0, 1, C.o), wTriUp(1, 1, C.o), wTriUp(2, 3, C.y)] },
    ]),
  mk('wt_duck', 'Pencere Ördeği', 'Window Duck', 'hayvan', 1,
    'Sarı gövdeye sol gaga ve sağ kuyruk üçgeni ekle.',
    'Add a beak and tail triangles to a sunny yellow duck.',
    [
      { tr: 'Ördek Gövdesi', en: 'Duck Body', tiles: [wSq(0, 0, C.y), wSq(1, 0, C.y), wSq(2, 0, C.y), wSq(0, 1, C.y)] },
      { tr: 'Gaga & Kuyruk', en: 'Beak & Tail', tiles: [wTriL(0, 1, C.o), wTriR(2, 0, C.y), wTriUp(0, 2, C.o)] },
    ]),
  mk('wt_dog', 'Sevimli Köpek', 'Window Puppy', 'hayvan', 1,
    'Kahverengi-sarı köpek siluetine kulaklar ve kuyruk ekle.',
    'Add ears and a tail to a playful square puppy silhouette.',
    [
      { tr: 'Gövde & Baş', en: 'Body & Head', tiles: [wSq(0, 0, C.o), wSq(1, 0, C.y), wSq(2, 0, C.o), wSq(2, 1, C.o), wSq(2, 2, C.y)] },
      { tr: 'Kulak & Kuyruk', en: 'Ears & Tail', tiles: [wTriL(0, 0, C.y), wTriUp(2, 3, C.o), wTriR(2, 2, C.o)] },
    ]),

  // --- Harfler & Rakamlar (6) ---
  mk('wt_letter_A', 'A Harfi Vitrayı', 'Letter A Mosaic', 'egitim', 1,
    'İki sütun ve üst bağlantıyla büyük A harfi oluştur.',
    'Form a tall stained-glass letter A with two columns and a spire.',
    [
      { tr: 'A Harfi Kareler', en: 'Letter A Squares', tiles: [wSq(0, 0, C.r), wSq(0, 1, C.o), wSq(0, 2, C.r), wSq(1, 1, C.y), wSq(1, 2, C.y), wSq(2, 0, C.r), wSq(2, 1, C.o), wSq(2, 2, C.r)] },
      { tr: 'Tepe Üçgeni', en: 'Top Peak', tiles: [wSpire(1, 3, C.r)] },
    ]),
  mk('wt_letter_M', 'M Harfi Vitrayı', 'Letter M Mosaic', 'egitim', 1,
    'İki dikey direğin arasına M harfinin orta sütununu yerleştir.',
    'Build the letter M with two tall bars and a central bridge.',
    [
      { tr: 'M Harfi', en: 'Letter M', tiles: [wSq(0, 0, C.b), wSq(0, 1, C.t), wSq(0, 2, C.b), wSq(1, 2, C.y), wSq(2, 0, C.b), wSq(2, 1, C.t), wSq(2, 2, C.b)] },
      { tr: 'Köşe Üçgenler', en: 'Corner Peaks', tiles: [wTriUp(0, 3, C.p), wTriUp(2, 3, C.p)] },
    ]),
  mk('wt_letter_S', 'S Harfi Vitrayı', 'Letter S Mosaic', 'egitim', 1,
    'Kıvrımlı S harfini parlak renklerle dikey yüzeye diz.',
    'Trace a glowing curved letter S on a window or fridge.',
    [
      { tr: 'S Harfi', en: 'Letter S', tiles: [wSq(0, 0, C.g), wSq(1, 0, C.g), wSq(1, 1, C.y), wSq(0, 2, C.t), wSq(1, 2, C.t), wSq(0, 3, C.b), wSq(0, 4, C.p), wSq(1, 4, C.p)] },
    ]),
  mk('wt_digit_2', '2 Rakamı Vitrayı', 'Digit 2 Mosaic', 'egitim', 1,
    'Renkli karelerle 2 rakamını dikey oluştur.',
    'Arrange colorful squares to form the digit 2.',
    [
      { tr: '2 Rakamı', en: 'Digit 2', tiles: [wSq(0, 0, C.b), wSq(1, 0, C.b), wSq(2, 0, C.b), wSq(0, 1, C.t), wSq(0, 2, C.y), wSq(1, 2, C.y), wSq(2, 2, C.y), wSq(2, 3, C.o), wSq(0, 4, C.r), wSq(1, 4, C.r), wSq(2, 4, C.r)] },
    ]),
  mk('wt_digit_3', '3 Rakamı Vitrayı', 'Digit 3 Mosaic', 'egitim', 1,
    'Sağ sütun boyunca üç yatay kol ile 3 rakamı yap.',
    'Build digit 3 using a right spine and three horizontal arms.',
    [
      { tr: '3 Rakamı', en: 'Digit 3', tiles: [wSq(0, 0, C.p), wSq(1, 0, C.p), wSq(2, 0, C.p), wSq(2, 1, C.k), wSq(0, 2, C.y), wSq(1, 2, C.y), wSq(2, 2, C.y), wSq(2, 3, C.o), wSq(0, 4, C.r), wSq(1, 4, C.r), wSq(2, 4, C.r)] },
    ]),
  mk('wt_digit_7', '7 Rakamı Vitrayı', 'Digit 7 Mosaic', 'egitim', 1,
    'Üstte üç yatay kare ve sağda aşağı uzanan sütunla 7 rakamı oluştur.',
    'Form digit 7 with three top squares and a tall right column.',
    [
      { tr: '7 Rakamı', en: 'Digit 7', tiles: [wSq(2, 0, C.t), wSq(2, 1, C.b), wSq(2, 2, C.b), wSq(2, 3, C.p), wSq(0, 4, C.y), wSq(1, 4, C.o), wSq(2, 4, C.r)] },
      { tr: 'Tepe Süsü', en: 'Top Accent', tiles: [wTriUp(0, 5, C.r), wTriUp(2, 5, C.r)] },
    ]),

  // --- Mevsimler (6) ---
  mk('wt_spring_flower', 'İlkbahar Çiçeği', 'Spring Flower', 'hayvan', 1,
    'Yeşil sap üstünde sarı merkez ve dört yönden pembe yaprak üçgeni diz.',
    'Top a green stem with a yellow center and four pink triangle petals.',
    [
      { tr: 'Sap & Merkez', en: 'Stem & Center', tiles: [wSq(1, 0, C.g), wSq(1, 1, C.g), wSq(1, 2, C.y)] },
      { tr: 'Yapraklar', en: 'Petals', tiles: [wTriUp(1, 3, C.k), wTriL(1, 2, C.k), wTriR(1, 2, C.k), wTriL(1, 0, C.g), wTriR(1, 0, C.g)] },
    ]),
  mk('wt_summer_sun', 'Yaz Güneşi Vitrayı', 'Summer Sun Mosaic', 'egitim', 1,
    '2x2 sarı güneş merkezinin dört kenarına turuncu ışın üçgenleri ekle.',
    'Surround a 2x2 sunny core with bright orange ray triangles.',
    [
      { tr: 'Güneş Merkezi', en: 'Sun Core', tiles: [wSq(0, 0, C.y), wSq(1, 0, C.o), wSq(0, 1, C.o), wSq(1, 1, C.y)] },
      { tr: 'Işınlar', en: 'Sun Rays', tiles: [wTriUp(0, 2, C.y), wTriUp(1, 2, C.y), wTriL(0, 0, C.o), wTriL(0, 1, C.y), wTriR(1, 0, C.y), wTriR(1, 1, C.o)] },
    ]),
  mk('wt_autumn_leaf', 'Sonbahar Yaprağı', 'Autumn Leaf Mosaic', 'hayvan', 1,
    'Turuncu-kırmızı-sarı karelerle sonbahar yaprağı ve sivri uçlar oluştur.',
    'Create a warm orange-and-red autumn leaf with pointed triangle tips.',
    [
      { tr: 'Yaprak Gövdesi', en: 'Leaf Body', tiles: [wSq(1, 0, C.o), wSq(0, 1, C.r), wSq(1, 1, C.y), wSq(2, 1, C.r), wSq(1, 2, C.o)] },
      { tr: 'Sivri Uçlar', en: 'Leaf Tips', tiles: [wSpire(1, 3, C.r), wTriL(0, 1, C.o), wTriR(2, 1, C.o)] },
    ]),
  mk('wt_winter_snowman', 'Kış Kardan Adamı', 'Winter Snowman', 'oyun', 1,
    'Alt alta üç kardan topu ve üstte mor şapka üçgeni kur.',
    'Stack three bright squares and top with a tall winter hat spire.',
    [
      { tr: 'Kardan Gövde', en: 'Snowman Body', tiles: [wSq(0, 0, C.t), wSq(1, 0, C.b), wSq(0, 1, C.b), wSq(1, 1, C.t), wSq(0, 2, C.t), wSq(1, 2, C.b)] },
      { tr: 'Atkı & Şapka', en: 'Scarf & Hat', tiles: [wTriL(0, 1, C.r), wTriR(1, 1, C.r), wSpire(0, 3, C.p), wSpire(1, 3, C.p)] },
    ]),
  mk('wt_rain_cloud', 'Yağmur Bulutu', 'Rainy Cloud Mosaic', 'egitim', 1,
    'Mavi-turkuaz bulut gövdesinin üstüne üçgen dalga tepesi ekle.',
    'Top a blue-and-turquoise cloud panel with a wavy triangle crest.',
    [
      { tr: 'Bulut Gövdesi', en: 'Cloud Body', tiles: [wSq(0, 0, C.b), wSq(1, 0, C.t), wSq(2, 0, C.b), wSq(3, 0, C.t)] },
      { tr: 'Üst Kıvrımlar', en: 'Cloud Crest', tiles: eqBand(0, 1, 4, [C.b, C.t, C.b, C.t]) },
    ]),
  mk('wt_rainbow_pine', 'Gökkuşağı Çam Ağacı', 'Rainbow Pine Tree', 'oyun', 1,
    'Katmanlı renkli üçgen dallarla ışıklı dört mevsim ağacı kur.',
    'Build a glowing four-season pine tree with layered colorful triangles.',
    [
      { tr: 'Gövde & Alt Dal', en: 'Trunk & Base', tiles: [wSq(1, 0, C.o), wSq(0, 1, C.g), wSq(1, 1, C.t), wSq(2, 1, C.g)] },
      { tr: 'Renkli Dallar', en: 'Color Branches', tiles: [...eqBand(0, 2, 3, [C.r, C.y, C.p]), wSpire(1, 2 + H_EQ_2D, C.y)] },
    ]),
];
