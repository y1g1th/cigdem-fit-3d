import { CouncilPersona } from '../types/fitness';

export const COUNCIL_PERSONAS: CouncilPersona[] = [
  {
    id: 'physio_coach',
    name: 'Prof. Dr. Defne Kaya',
    title: 'Kadın Egzersiz Fizyolojisi & Kuvvet Koçu (CSCS)',
    specialty: 'Günlük 30 Dk Tüm Vücut Periodizasyonu & Toparlanma Dengesi',
    avatarCode: 'DK',
    accentColor: '#f43f5e',
    keyDecisions: [
      'Her gün 30 dakikalık (tam 1800 sn) Tüm Vücut antrenmanı yapılabilmesi için eklem yorgunluğunu önleyen 7 Günlük Dalgalı Odak Sistemi kuruldu: her gün 5 temel hareket kalıbı (Squat/Lunge, Hinge/Kalça, Üst İtiş, Üst Çekiş, Core) yer alır, ancak günün odak bölgesi ve şiddeti döngüsel değişir.',
      '4 dk Dinamik Isınma + 22 dk Ana Tüm Vücut Bloğu + 4 dk Esneme/Nefes formülüyle zaman kaybı olmadan maksimum verim hedeflendi.',
      'Günlük enerjiye göre Nazik, Dengeli ve Enerjik olmak üzere 3 yoğunluk modu tanımlandı.'
    ],
    architecturalImpact: 'dailyProgramGenerator.ts içindeki 7 günlük dalgalı dönemleme algoritmasını ve 30 dk zaman matematiğini tasarladı.'
  },
  {
    id: 'anatomist_pt',
    name: 'Dr. Selin Arslan',
    title: 'Klinik Anatomist & Fizyoterapist (DPT)',
    specialty: 'Ekipman Envanter Doğruluğu, Postür & Eklem Güvenliği',
    avatarCode: 'SA',
    accentColor: '#2dd4bf',
    keyDecisions: [
      'Çiğdem’in gerçek ev ekipmanına %100 sadık kalındı: 1 kg dambılın YALNIZCA 1 ADET olduğu kuralı kod düzeyinde kilitlendi (asla çift 1 kg önerilmez); 2 kg × 2 adet, 4 kg × 2 adet ve 5/15/25/35 direnç bantları biyomekanik yüküne göre eşleştirildi.',
      'Masa başı duruşunu düzelten kürek kemiği (Serratus/Romboid) ve derin kor (TVA) hareketleri her güne dengeli yerleştirildi.',
      'Her hareket için Birincil (%85-98), Sinerjist (%60-84) ve Stabilizatör kas EMG haritası çıkarıldı.'
    ],
    architecturalImpact: 'equipmentInventory.ts ve cigdemExercises.ts içindeki 33 hareketin anatomik aktivasyon reçetelerini doğruladı.'
  },
  {
    id: 'ux_director',
    name: 'Leyla Sönmez',
    title: 'Lüks Wellness UX/UI Tasarım Direktörü',
    specialty: 'Sıcak Kişiselleştirilmiş Arayüz & Masaüstü/Mobil Ergonomi',
    avatarCode: 'LS',
    accentColor: '#f59e0b',
    keyDecisions: [
      'Soğuk klinik temalar yerine kadifemsi koyu mürdüm (#0c0a14) üzerinde Gül-Mercan, Şampanya Altını ve Mint vurgularla davetkâr bir kişisel stüdyo atmosferi oluşturuldu.',
      'Windows geniş ekranda 3 sütunlu stüdyo (Program | 3B Anatomi | 3B Hareket Koçu), Android telefonda ise tek elle rahat kullanılan 4 sekmeli alt navigasyon kuruldu.',
      'Listedeki herhangi bir harekete tıklandığında hem nereyi çalıştırdığı hem nasıl yapıldığı aynı anda görünür kılındı.'
    ],
    architecturalImpact: 'App.tsx, TopWellnessHeader, DailyWorkoutSidebar ve mobil/masaüstü duyarlı düzeni yönetti.'
  },
  {
    id: 'tech_artist',
    name: 'Kaan Demir',
    title: 'Baş 3B WebGL & Biyomekanik Teknik Sanatçısı',
    specialty: '177 Gerçek Kadın Kası & Canlı Dambıl/Bant Animasyonu',
    avatarCode: 'KD',
    accentColor: '#a855f7',
    keyDecisions: [
      'Önceki projedeki gerçek 1.66 m kadın silüeti (human_female.glb) ve 242 kemikli kadın iskeleti (skeleton_female.glb) üzerine BodyParts3D kaynaklı 177 gerçek BT kası eklem kapsülü harmanlaması ve BVH deri-içi sınırlandırmasıyla (muscles_female.glb) birebir oturtuldu.',
      'İkinci 3B sahnede kadın oranlarında eklemli bir 3B antrenör figürü; elinde gerçek 1/2/4 kg dambıllar ve eklem noktaları arasında gerçek zamanlı gerilen 3B 5/15/25/35 direnç bantlarıyla hareketi 360° gösterir hale getirildi.'
    ],
    architecturalImpact: 'tools/buildFemaleMuscles.mjs, FemaleAnatomySceneManager.ts ve FemaleMotionStage.tsx modüllerini inşa etti.'
  },
  {
    id: 'platform_arch',
    name: 'Murat Yılmaz',
    title: 'Çapraz Platform Sistem Mimarı',
    specialty: 'Windows Yerel EXE & Çevrimdışı Android APK',
    avatarCode: 'MY',
    accentColor: '#38bdf8',
    keyDecisions: [
      'Windows’ta sıfır kurulumla çalışan CigdemFit3D.exe başlatıcısı, sabit 5190 portlu gömülü HTTP sunucusuyla localStorage geçmişini koruyacak şekilde tasarlandı.',
      'Android için Capacitor + Gradle ile tüm 3B .glb modelleri paketin içine gömülerek internet bağlantısı olmadan bile çalışan imzalı Cigdem-Fit-3D.apk üretildi.'
    ],
    architecturalImpact: 'windows/CigdemFitLauncher.cs, capacitor.config.ts ve Android Release APK derleme hattını kurdu.'
  },
  {
    id: 'behavior_psych',
    name: 'Uzm. Psk. Ceren Yıldız',
    title: 'Davranış Tasarımı & Alışkanlık Uzmanı',
    specialty: 'Sesli Rehberli 30 Dk Sayaç & Sürdürülebilir Motivasyon',
    avatarCode: 'CY',
    accentColor: '#ec4899',
    keyDecisions: [
      'Çiğdem’in süreye bakıp stres yaşamaması için yumuşak stüdyo tonlu Web Audio sesli geri sayımı ve dinlenme aralarında "Sıradaki Ekipmanı Hazırla" önizleme kartı eklendi.',
      'Tamamlanan her gün localStorage üzerinde günlük seri (streak) olarak saklanarak somut ilerleme hissi sağlandı.'
    ],
    architecturalImpact: 'GuidedWorkoutModal.tsx canlı antrenman oynatıcısını ve günlük seri mekanizmasını tasarladı.'
  }
];

export const COUNCIL_CONSENSUS_SUMMARY =
  '6 kişilik Uzman Heyeti oybirliğiyle; Çiğdem’in evdeki gerçek ekipman envanterine (1×1 kg, 2×2 kg, 2×4 kg dambıl ve 5/15/25/35 direnç bantları) %100 sadık kalan, her gün tam 30 dakikalık eklem dostu Tüm Vücut programı üreten, seçilen her harekette 177 gerçek kaslı 3B Kadın Anatomisini ve canlı dambıl/bantlı 3B Kadın Hareket Koçunu aynı anda gösteren, hem Windows masaüstü (.exe) hem çevrimdışı Android (.apk) olarak çalışan kişisel bir stüdyo inşa edilmesine karar vermiştir.';
