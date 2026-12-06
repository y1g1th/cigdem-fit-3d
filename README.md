# Çiğdem Fit 3D — Kişisel 3B Kadın Anatomisi & Akıllı Günlük Ev Antrenörü

**Çiğdem Fit 3D**, Çiğdem’in evdeki gerçek ekipman envanterine göre her gün **30 dakikalık (4 dk Isınma + 22 dk Ana Tüm Vücut + 4 dk Soğuma)** program oluşturan, listeden herhangi bir harekete tıklandığında hem **177 gerçek kaslı 3B Kadın Anatomisi** üzerinde *nereyi çalıştırdığını*, hem de **3B Kadın Hareket Koçu** üzerinde dambıl ve gerilen direnç bantlarıyla *nasıl yapıldığını* gösteren Windows + Android stüdyo uygulamasıdır.

## 1. Windows’ta Çalıştırma
- **`CigdemFit3D.exe`** dosyasına çift tıklamanız yeterlidir (gömülü yerel sunucuyu `127.0.0.1:5190` üzerinde başlatır ve adres çubuksuz yerel masaüstü penceresinde açar).
- Alternatif olarak **`BASLAT.bat`** dosyasını da kullanabilirsiniz.

## 2. Android Telefona Kurulum (Çevrimdışı APK)
- Proje kökündeki **`Cigdem-Fit-3D.apk`** dosyasını telefonunuza aktarıp (USB / Google Drive / WhatsApp / Dosya Yöneticisi) dokunarak kurun.
- Tüm 3B modeller (`human_female.glb`, `muscles_female.glb`, `skeleton_female.glb`) APK içine gömülüdür; **internet bağlantısı olmadan %100 çevrimdışı** çalışır.

## 3. iPhone (iOS) Kurulumu & Kullanımı
1. **Ev Wi-Fi Üzerinden Anında Açma (`IPHONE_BAGLAN.bat`)**:
   - Windows bilgisayarda proje kökündeki **`IPHONE_BAGLAN.bat`** dosyasına çift tıklayın.
   - Açılan sayfadaki QR kodu iPhone **Kamera** ile okutup Safari’de açın ve **Paylaş → "Ana Ekrana Ekle"** adımıyla ana ekrana tam ekran ikon olarak sabitleyin.
2. **Kalıcı Çevrimdışı iPhone Uygulaması (HTTPS PWA)**:
   - Canlı iPhone uygulaması adresi: **`https://y1g1th.github.io/cigdem-fit-3d/`** ([`.github/workflows/deploy-iphone-pwa.yml`](./.github/workflows/deploy-iphone-pwa.yml) üzerinden otomatik yayınlanır). Safari’den bir kez *"Ana Ekrana Ekle"* yapıldığında Service Worker (`sw.js`) tüm 3B kas/iskelet modellerini iPhone’a indirir ve sonraki açılışlarda internet olmadan da tam ekran çalışır.
3. **Native iOS Uygulaması (`ios/` Xcode & `Cigdem-Fit-3D-iOS.ipa`)**:
   - Capacitor tabanlı iOS Xcode projesi **`ios/`** klasöründe hazırdır; Mac bilgisayarda doğrudan imzalanıp iPhone’a kurulabilir veya [`.github/workflows/build-ios-ipa.yml`](./.github/workflows/build-ios-ipa.yml) ile macOS runner üzerinde otomatik üretilen `Cigdem-Fit-3D-iOS.ipa` paketi **Sideloadly / AltStore** ile Windows’tan yüklenebilir.

## 4. Ev Ekipman Envanteri (Sıfır Hayali Ekipman)
- **1 kg Dambıl × 1 Adet** *(yalnızca 1 adet — ısınma, omuz rotator manşeti, Halo, Dead Bug ve tek kol dönüşümlü hareketler)*
- **2 kg Dambıl × 2 Adet** *(omuz yana açış, Arnold Press, arka omuz, kol ve hamle kombinasyonları)*
- **4 kg Dambıl × 2 Adet** *(Goblet/Front Squat, RDL, Bent-Over Row, köprüde göğüs pres, tek kol valiz yürüyüşü)*
- **Direnç Bantları: 5, 15, 25, 35 Seviye** *(ısınma/esnemeden yüksek gerilimli kalça köprüsü ve squat kombinasyonlarına kadar)*

## 4. Çift 3B Stüdyo & Canlı 30 Dk Sayaç
- **3B Kadın Anatomisi (Nereyi Çalıştırıyor?)**: Her harekette birincil (Mercan), yardımcı (Altın) ve dengeleyici (Turkuaz) kaslar tekrar temposuyla canlı parlar; silüet şeffaflığı ayarlanabilir ve 177 kasın üzerine tıklanarak detay incelenebilir.
- **3B Hareket Koçu (Nasıl Yapılır?)**: 3B kadın figürü elinde `1/2/4 kg` dambıllar ve gerçek zamanlı esneyen `5/15/25/35` direnç bantlarıyla hareketi 360° gösterir; ağır çekim ve nefes koçu içerir.
- **30 Dk Canlı Başlat**: Sesli sinyaller ve dinlenme aralarında sıradaki ekipman hatırlatıcısı ile tüm antrenmanı baştan sona yönetir.

## Lisans & Atıflar
3B anatomi varlıkları **MPFB / MakeHuman (CC0)** ve **BodyParts3D / OrganUI (CC BY-SA 2.1 Japan)** açık kaynak veri setlerinden türetilmiştir. Detaylar için [`public/models/ATTRIBUTION.md`](./public/models/ATTRIBUTION.md) dosyasına bakınız.
