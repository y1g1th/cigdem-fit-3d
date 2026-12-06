import { MuscleGroupId, MuscleGroupRecord } from '../types/fitness';

export const MUSCLE_GROUPS: MuscleGroupRecord[] = [
  {
    id: 'glutes',
    nameTr: 'Kalça Kasları (Gluteus Maks/Med/Min)',
    nameLat: 'Mm. glutei et rotatores profundi',
    zoneLabelTr: 'Alt Gövde & Kalça',
    accentHex: '#f43f5e',
    originTr: 'İlium dış yüzeyi, sakrum ve sakrotüberöz bağ',
    insertionTr: 'Femur gluteal tüberositası ve iliotibial bant (ITB)',
    actionsTr: [
      'Kalçayı geriye itişten dik konuma kilitleme (ekstansiyon)',
      'Tek bacak dengede pelvisi sabit tutma (Gluteus Medius)',
      'Bel omurlarını günlük hayatta aşırı yükten koruma',
    ],
    femaleFitnessNoteTr:
      'Kadın anatomisinde kalça güçlenmesi hem dik duruşu ve yürüyüş estetiğini belirler hem de diz ve bel ağrılarını önleyen birincil kalkandır. 25/35 direnç bantları ile 4 kg dambıllar bu bölgede %85–96 aktivasyon sağlar.',
    defaultCameraPreset: 'posterior',
  },
  {
    id: 'hamstrings',
    nameTr: 'Arka Uyluk (Hamstring Grubu)',
    nameLat: 'M. biceps femoris, semitendinosus, semimembranosus',
    zoneLabelTr: 'Arka Zincir',
    accentHex: '#fb7185',
    originTr: 'İskiyum tüberositası (oturma kemiği) ve femur arka çizgisi',
    insertionTr: 'Tibia iç üst yüzeyi ve fibula başı',
    actionsTr: [
      'Kalça menteşe (RDL) inişinde gövdeyi kontrollü frenleme',
      'Diz bükme ve kalça ekstansiyonuna yardımcı güç üretimi',
    ],
    femaleFitnessNoteTr:
      'Romen Deadlift ve kalça köprüsü hareketleri arka bacağı sıkılaştırırken kalça altı çizgisini (glute-ham tie-in) belirginleştirir.',
    defaultCameraPreset: 'posterior',
  },
  {
    id: 'quadriceps',
    nameTr: 'Ön Uyluk (Kuadriseps)',
    nameLat: 'M. quadriceps femoris et sartorius',
    zoneLabelTr: 'Alt Gövde',
    accentHex: '#f59e0b',
    originTr: 'İlium ön alt dikeni ve femur şaftı',
    insertionTr: 'Patella (diz kapağı) üzerinden tibia tüberositası',
    actionsTr: [
      'Çömelme ve hamle (Lunge) kalkışında dizi uzatma',
      'Merdiven çıkma ve günlük çömelmelerde diz kapağını hizalama',
    ],
    femaleFitnessNoteTr:
      'Goblet Squat ve Split Squat, diz eklemini koruyan VMO kas liflerini güçlendirerek bacaklara form ve günlük dayanıklılık kazandırır.',
    defaultCameraPreset: 'lower_front',
  },
  {
    id: 'adductors',
    nameTr: 'İç Uyluk (Addüktörler)',
    nameLat: 'Mm. adductores, pectineus, gracilis',
    zoneLabelTr: 'Alt Gövde',
    accentHex: '#e11d48',
    originTr: 'Pubis kemiği ve iskium alt kolu',
    insertionTr: 'Femur arka iç hattı (linea aspera)',
    actionsTr: [
      'Bacakları içe çekme ve pelvik tabanla uyumlu merkezleme',
      'Geniş duruşlu Sumo Squat çıkışında kalçaya destek verme',
    ],
    femaleFitnessNoteTr:
      'Sumo Squat ve 25 direnç bandıyla yapılan sıkıştırma/köprü hareketleri iç bacak sıkılığını pelvik dengeyle birlikte geliştirir.',
    defaultCameraPreset: 'lower_front',
  },
  {
    id: 'calves_shins',
    nameTr: 'Baldır & Ayak Bileği Stabilizatörleri',
    nameLat: 'Mm. triceps surae et tibialis anterior',
    zoneLabelTr: 'Alt Gövde',
    accentHex: '#fb923c',
    originTr: 'Femur alt kondilleri, tibia ve fibula',
    insertionTr: 'Aşil tendonu ile topuk kemiği (kalkaneus)',
    actionsTr: [
      'Parmak ucuna yükselme ve yerden itiş gücü üretme',
      'Tek ayak dengesinde ayak bileği ve diz hizasını koruma',
    ],
    femaleFitnessNoteTr:
      'Güçlü baldır ve ayak bileği kasları dolaşımı (venöz dönüşü) hızlandırır ve bacaklardaki gün sonu yorgunluğunu azaltır.',
    defaultCameraPreset: 'lower_back',
  },
  {
    id: 'hip_flexors',
    nameTr: 'Kalça Fleksörleri (İliopsoas & TFL)',
    nameLat: 'M. iliopsoas et tensor fasciae latae',
    zoneLabelTr: 'Alt Gövde & Merkez',
    accentHex: '#ec4899',
    originTr: 'Alt omurlar, iliak fossa ve ASIS',
    insertionTr: 'Femur trokanter minor ve iliotibial bant',
    actionsTr: [
      'Uyluğu gövdeye çekme ve adım atma kontrolü',
      'Dead Bug ve yürüyüş sırasında kalça-bel uyumunu sağlama',
    ],
    femaleFitnessNoteTr:
      'Masa başı oturmayla kısalan kalça fleksörlerini hem kontrollü güçlendirir hem de soğuma esnemesiyle rahatlatırız.',
    defaultCameraPreset: 'anterior',
  },
  {
    id: 'erector_spinae',
    nameTr: 'Bel & Omurga Dikleştiriciler',
    nameLat: 'M. erector spinae et multifidus',
    zoneLabelTr: 'Arka Zincir & Postür',
    accentHex: '#f97316',
    originTr: 'Sakrum, iliak krest ve omur çıkıntıları',
    insertionTr: 'Kaburga açıları ve üst omurlar',
    actionsTr: [
      'Öne eğilme ve ağırlık taşımada omurgayı nötr ve dik tutma',
      'Bel ağrılarına karşı derin omurga desteği sağlama',
    ],
    femaleFitnessNoteTr:
      'Doğru formda yapılan 2×4 kg RDL ve Bird-Dog, beli yormadan tam tersine bele doğal bir kas korsesi örer.',
    defaultCameraPreset: 'posterior',
  },
  {
    id: 'abs_core',
    nameTr: 'Ön Karın & Derin Kor (TVA / Diyafram)',
    nameLat: 'M. rectus abdominis et transversus abdominis',
    zoneLabelTr: 'Merkez / Core',
    accentHex: '#2dd4bf',
    originTr: 'Kaburga kıkırdakları, ksifoid ve iliak krest',
    insertionTr: 'Pubis kemiği ve linea alba orta hattı',
    actionsTr: [
      'Karın iç basıncını dengeleyerek beli koruma',
      'Gövdeyi öne bükme ve kol-bacak hareketlerinde merkezi sabitleme',
    ],
    femaleFitnessNoteTr:
      'Klasik mekik yerine nefes kontrollü Dead Bug ve 1 kg Halo ile derin karın korsesi (Transversus Abdominis) çok daha güvenli ve ince bel dostu çalışır.',
    defaultCameraPreset: 'anterior',
  },
  {
    id: 'obliques',
    nameTr: 'Yan Karın (İç ve Dış Oblikler)',
    nameLat: 'M. obliquus externus et internus abdominis',
    zoneLabelTr: 'Merkez / Core',
    accentHex: '#14b8a6',
    originTr: 'Alt kaburgalar ve iliak krest',
    insertionTr: 'Linea alba ve pelvik ön hat',
    actionsTr: [
      'Gövdenin istenmeyen yana bükülmesini ve dönmesini engelleme',
      'Bel çevresini yanlardan toparlayıp sabitleme',
    ],
    femaleFitnessNoteTr:
      'Tek elde 4 kg Suitcase Carry ve 15 Bant Pallof Press bel yanlarını kalınlaştırmadan sıkılaştırır.',
    defaultCameraPreset: 'anterior',
  },
  {
    id: 'lats',
    nameTr: 'Kanat & Geniş Sırt (Latissimus Dorsi)',
    nameLat: 'M. latissimus dorsi',
    zoneLabelTr: 'Sırt & Postür',
    accentHex: '#a855f7',
    originTr: 'Alt torasik/lomber omurlar ve torakolumbar fasya',
    insertionTr: 'Humerus üst ön oluğu',
    actionsTr: [
      'Kolu gövdeye doğru çekme (Row ve Pulldown)',
      'Omuzları aşağı ve geriye yerleştirerek zarif dik duruş sağlama',
    ],
    femaleFitnessNoteTr:
      'Lat kasları güçlendikçe omuzlar öne yuvarlanmayı bırakır, sırt çizgisi sıkılaşır ve bel daha ince görünür.',
    defaultCameraPreset: 'upper_back',
  },
  {
    id: 'upper_back_traps',
    nameTr: 'Üst Sırt, Romboidler & Trapez',
    nameLat: 'M. trapezius et mm. rhomboidei',
    zoneLabelTr: 'Sırt & Postür',
    accentHex: '#8b5cf6',
    originTr: 'Oksipital kemik, C7–T12 omurlar',
    insertionTr: 'Skapula (kürek kemiği) iç kenarı ve klavikula',
    actionsTr: [
      'Kürek kemiklerini birbirine yaklaştırma (retraksiyon)',
      'Boyun ve kürek kemiği arası gerginliği azaltma',
    ],
    femaleFitnessNoteTr:
      '5 ve 15 bantlı Face Pull / Band Pull-Apart hareketleri boyun-sırt ağrılarını hafifletip dik duruşu anında iyileştirir.',
    defaultCameraPreset: 'upper_back',
  },
  {
    id: 'deltoids',
    nameTr: 'Omuz Kasları (Ön, Yan, Arka Deltoid)',
    nameLat: 'M. deltoideus',
    zoneLabelTr: 'Üst Gövde & Omuz',
    accentHex: '#c084fc',
    originTr: 'Klavikula dış ucu, akromion ve skapula dikeni',
    insertionTr: 'Humerus deltoid tüberositası',
    actionsTr: [
      'Kolu öne, yana ve baş üzerine kaldırma',
      'Üst vücut silüetine dengeli ve zarif omuz hattı kazandırma',
    ],
    femaleFitnessNoteTr:
      '2 kg çift dambıl veya 1 kg tek dambıl ile yapılan kontrollü omuz açışları boynu kasmadan net ve estetik omuz formu verir.',
    defaultCameraPreset: 'upper_front',
  },
  {
    id: 'rotator_cuff_serratus',
    nameTr: 'Omuz Koruyucu Manşet & Serratus Anterior',
    nameLat: 'Mm. rotatorii et m. serratus anterior',
    zoneLabelTr: 'Omuz Sağlığı & Postür',
    accentHex: '#38bdf8',
    originTr: 'Skapula çukurları ve üst kaburgalar',
    insertionTr: 'Humerus başı ve skapula iç kenarı',
    actionsTr: [
      'Omuz eklemini yuvasında merkezleme ve baş üstü itişlerde koruma',
      'Kürek kemiğinin göğüs kafesine pürüzsüz yapışmasını sağlama',
    ],
    femaleFitnessNoteTr:
      '1 kg tek dambıl ve 5 seviye direnç bandı omuz manşetini güçlendirmenin en güvenli klinik yöntemidir.',
    defaultCameraPreset: 'upper_front',
  },
  {
    id: 'chest',
    nameTr: 'Göğüs Kasları (Pektoralis Majör & Minör)',
    nameLat: 'Mm. pectorales',
    zoneLabelTr: 'Üst İtiş',
    accentHex: '#f472b6',
    originTr: 'Sternum (göğüs kemiği), klavikula ve üst kaburgalar',
    insertionTr: 'Humerus üst ön oluğu ve korakoid çıkıntı',
    actionsTr: [
      'Kolları önde birleştirme ve göğüs hizasından ileri/yukarı itme',
      'Üst gövde itiş kuvvetini ve duruş dengesini destekleme',
    ],
    femaleFitnessNoteTr:
      'Yerde 2×4 kg Floor Press ve 15/25 Bantlı Göğüs Açış göğüs kafesi çevresini toparlar ve itiş gücünü artırır.',
    defaultCameraPreset: 'upper_front',
  },
  {
    id: 'biceps_triceps',
    nameTr: 'Kol Kasları (Biceps & Triceps)',
    nameLat: 'M. biceps brachii et m. triceps brachii',
    zoneLabelTr: 'Üst Gövde & Kol',
    accentHex: '#e879f9',
    originTr: 'Skapula ve humerus gövdesi',
    insertionTr: 'Radius (ön kol) ve ulna dirsek çıkıntısı (olekranon)',
    actionsTr: [
      'Dirsek bükme (Biceps) ve kolu geriye/yukarı uzatma (Triceps)',
      'Kol arka ve ön hattını sıkılaştırma',
    ],
    femaleFitnessNoteTr:
      'Kol arka bölgesini hedefleyen 4 kg tek dambıl Overhead Triceps ve 2×2 kg Biceps Curl sarkmayı önleyip sıkı kol hattı oluşturur.',
    defaultCameraPreset: 'upper_front',
  },
  {
    id: 'forearms_grip',
    nameTr: 'Ön Kol & Kavrama Stabilizatörleri',
    nameLat: 'Mm. antebrachii',
    zoneLabelTr: 'Kol & Kavrama',
    accentHex: '#60a5fa',
    originTr: 'Humerus epikondilleri ve ön kol kemikleri',
    insertionTr: 'El bileği ve parmak kemikleri',
    actionsTr: [
      'Dambıl ve direnç bandını el bileğini bükmeden güvenle kavrama',
      'Günlük taşıma işlerinde el ve bilek yorgunluğunu önleme',
    ],
    femaleFitnessNoteTr:
      'El bileğini düz tutarak dambıl kavramak ön kolu güçlendirirken bilek hassasiyetini korur.',
    defaultCameraPreset: 'anterior',
  },
];

export const MUSCLE_GROUP_MAP: Record<MuscleGroupId, MuscleGroupRecord> = MUSCLE_GROUPS.reduce(
  (acc, g) => {
    acc[g.id] = g;
    return acc;
  },
  {} as Record<MuscleGroupId, MuscleGroupRecord>
);
