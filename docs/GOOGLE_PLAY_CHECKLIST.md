# PolySnap — Google Play Yayın Kontrol Listesi (Kişisel Hesap — 2026)

Bu uygulama **Google Play Families Policy** ve **Android 16 (API 36)** gereksinimlerine uygun olarak geliştirilmiştir.

## 1. Hazır Marka & Mağaza Varlıkları
- **Marka adı:** `PolySnap`
- **Paket adı (`applicationId`):** `com.polysnap.app`
- **Mağaza ikonu (512×512 PNG):** `docs/play-store-icon-512.png`
- **10 ülke/dil için başlık ve açıklamalar:** [docs/GOOGLE_PLAY_STORE_LISTINGS.md](GOOGLE_PLAY_STORE_LISTINGS.md)
- **Gizlilik Politikası:** [docs/privacy-policy.html](privacy-policy.html) *(içindeki destek e-postasını doldurup GitHub Pages üzerinden yayınlayın)*

## 2. İmzalı Release AAB (Android App Bundle) Oluşturma
1. İmzalama anahtarı oluşturun (güvenli yerde yedekleyin, git'e eklemeyin!):
   ```bash
   keytool -genkey -v -keystore polysnap-upload.jks -keyalg RSA -keysize 2048 -validity 10000 -alias upload
   ```
2. Android Studio'da **Build → Generate Signed Bundle / APK → Android App Bundle (`.aab`)** ile imzalı release paketini alın.
3. Play App Signing seçeneğini açık bırakın.

## 3. Google Play Console Formları
- **Hedef API:** `targetSdk = 36` (31 Ağustos 2026 sonrası zorunluluk karşılanıyor).
- **Hedef Kitle (Target Audience):** `5 yaş ve altı`, `6-8`, `9-12` (ve isteğe bağlı ebeveynler).
- **Veri Güvenliği (Data Safety):** "Uygulamanız gerekli kullanıcı verisi türlerinden herhangi birini topluyor veya paylaşıyor mu?" → **Hayır** (internet izni ve SDK yok).
- **Reklam Beyanı:** "Uygulamam reklam içermiyor."
- **İçerik Derecelendirmesi (IARC):** Tüm yaşlar (PEGI 3 / Everyone).
- **Gizlilik Politikası URL'si:** GitHub Pages'te yayınladığınız `privacy-policy.html` adresi.
- **Çeviriler (Store Presence → Translations):** `GOOGLE_PLAY_STORE_LISTINGS.md` içindeki 10 ülke/dil metinlerini ekleyin (ör. TR: `PolySnap: 200+ Blok Tasarımı`, EN: `PolySnap: 200+ 3D Tile Builds`).

## 4. Kişisel Hesap Kapalı Test Şartı (12 Test Kullanıcısı × 14 Gün)
1. AAB'yi **Kapalı Test (Closed Testing)** kanalına yükleyin.
2. En az **15-16 gerçek Android kullanıcısını** (tampon bırakmak için) e-posta listesine ekleyin ve katılım linkinden indirmelerini sağlayın.
3. En az **12 kişi 14 gün boyunca kesintisiz** katılımı koruyup uygulamayı denedikten sonra **Üretim Erişimi (Production Access)** başvurusunu yapın.
4. Onay sonrası (genellikle 3–7 gün) uygulamayı tüm ülkelere yayınlayın.
