# PolySnap — 208 Özgün Manyetik Blok Tasarımı (3D & 2D Adım Adım Kılavuz)

7,5 cm standart manyetik yapı blokları (**36, 72, 108, 144 ve 180 parça setler**) için hazırlanmış, %100 çevrimdışı, reklamsız, bağımsız Android uygulaması.

## Özellikler
- **208 geometrik olarak doğrulanmış tasarım (135 adet 3D + 73 adet 2D):**
  - **Mimari & Dünya Anıtları (45):** Eyfel Kulesi, Galata Kulesi, Kız Kulesi, Tac Mahal, Giza Piramitleri & Sfenks, Kolezyum, Pagoda, 3 Katlı Bebek Evi, Buz Sarayı, Büyük Şato...
  - **Araçlar & Uzay (30):** Fırlatma Rampalı Dev Roket, Ay Üssü, Uçak Gemisi, Uzay Mekiği, 3 Vagonlu Ekspres Tren, Helikopter, Denizaltı, Formula 1...
  - **Hayvanlar, Dinozorlar & Doğa (36):** 3D T-Rex, Stegosaurus, Kanatlı Ejderha, Zürafa, Fil, Kaplumbağa + 20 renkli 2D mozaik.
  - **İleri Geometri & STEAM (25):** 20 Yüzlü İkosahedron, 26 Yüzlü Küre (Rombiküboktahedron), Küboktahedron, Fraktal Sierpinski Piramitleri, Burgu Kuleler, Sihirli Açınımlar.
  - **Oyun Parkurları, Eşyalar & Temalar (30):** Bilye Labirenti, Çok Katlı Top Kaydırağı, Yarış Pisti, Giyilebilir Kral Tacı, LED Mumlu Gece Feneri...
  - **Eğitim (42):** 0–9 rakamlar ve Türkçe + global alfabe (A–Z).
- **Saf vektör 3D çizim motoru:** Gerçek parça ölçülerinden (kare `7,5×7,5`, eşkenar `7×7×7`, dik üçgen `7×7×9,5`, uzun üçgen `14×14×7,5 cm`) anlık yarı saydam çizim ve 360° döndürme.
- **Google Play Families uyumlu:** `com.polysnap.app`, `targetSdk = 36`, sıfır izin (internet yok, reklam kimliği yok), ebeveyn kilidi.

## Geliştirme ve Derleme
```bash
# 1. 208 modeli yeniden üret ve matematiksel olarak doğrula
node tools/generate_models.mjs

# 2. Birim testlerini çalıştır
./gradlew testDebugUnitTest

# 3. Debug APK oluştur
./gradlew assembleDebug
```

## Google Play Yayın Dosyaları
- Mağaza ikonu (512×512 PNG): `docs/play-store-icon-512.png`
- 10 ülke/dil için mağaza başlık ve açıklamaları: [docs/GOOGLE_PLAY_STORE_LISTINGS.md](docs/GOOGLE_PLAY_STORE_LISTINGS.md)
- Gizlilik Politikası (TR/EN): [docs/privacy-policy.html](docs/privacy-policy.html)
- Yayın kontrol listesi (12 test kullanıcısı × 14 gün): [docs/GOOGLE_PLAY_CHECKLIST.md](docs/GOOGLE_PLAY_CHECKLIST.md)
