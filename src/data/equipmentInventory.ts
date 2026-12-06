import { EquipmentId, EquipmentItemSpec } from '../types/fitness';

export const CIGDEM_EQUIPMENT_INVENTORY: EquipmentItemSpec[] = [
  {
    id: 'db_1kg_single',
    nameTr: '1 kg Dambıl (Yalnızca 1 Adet)',
    shortLabelTr: '1 kg × 1 Tek',
    quantity: 1,
    detailTr: 'Elimizde 1 adet bulunmaktadır. Asla çift 1 kg önerilmez.',
    roleTr: 'Eklem ısınma, omuz rotatör manşet sağlığı, tek kol dönüşümlü izole hareketler ve iki elle Halo / Dead Bug',
    colorHex: '#2dd4bf',
  },
  {
    id: 'db_2kg_pair',
    nameTr: '2 kg Dambıl (2 Adet Çift)',
    shortLabelTr: '2 kg × 2 Çift',
    quantity: 2,
    detailTr: 'Sağ ve sol el için tam 1 çift (toplam 4 kg).',
    roleTr: 'Omuz şekillendirme (lateral/arka açış), Arnold Press, Biceps/Triceps tonlama ve dinamik lunge komboları',
    colorHex: '#fb7185',
  },
  {
    id: 'db_4kg_pair',
    nameTr: '4 kg Dambıl (2 Adet Çift)',
    shortLabelTr: '4 kg × 2 Çift',
    quantity: 2,
    detailTr: 'Tek elde 4 kg veya çift elde toplam 8 kg kuvvet yükü.',
    roleTr: 'Squat, RDL, Kalça Köprüsü, Sırt Çekiş (Row), Göğüs Pres ve tek taraf Core taşıma hareketleri',
    colorHex: '#a855f7',
  },
  {
    id: 'band_5',
    nameTr: '5 Seviye Direnç Bandı (Hafif)',
    shortLabelTr: '5 Bant',
    quantity: 1,
    detailTr: 'En hafif elastik direnç seviyesi.',
    roleTr: 'Omuz açma, kürek kemiği ısınması, Face Pull, postür düzeltme ve soğuma esnemeleri',
    colorHex: '#38bdf8',
  },
  {
    id: 'band_15',
    nameTr: '15 Seviye Direnç Bandı (Orta)',
    shortLabelTr: '15 Bant',
    quantity: 1,
    detailTr: 'Orta şiddette kontrollü tonlama direnci.',
    roleTr: 'Bantlı kol/omuz akışları, yan yürüyüşler, Pallof Core press ve göğüs açışları',
    colorHex: '#f472b6',
  },
  {
    id: 'band_25',
    nameTr: '25 Seviye Direnç Bandı (Güçlü)',
    shortLabelTr: '25 Bant',
    quantity: 1,
    detailTr: 'Güçlü üst sırt ve kalça aktivasyon direnci.',
    roleTr: 'Diz üstü kalça aktivasyonu, yüksek sırt çekişi (Lat Pulldown), köprü ve göğüs itişleri',
    colorHex: '#8b5cf6',
  },
  {
    id: 'band_35',
    nameTr: '35 Seviye Direnç Bandı (Çok Güçlü)',
    shortLabelTr: '35 Bant',
    quantity: 1,
    detailTr: 'Maksimum dirençli alt vücut & hibrit güç bandı.',
    roleTr: 'Bantlı Squat, RDL, yüksek gerilimli Kalça Köprüsü ve 2×4 kg Dambıl ile hibrit güç setleri',
    colorHex: '#f59e0b',
  },
];

export const EQUIPMENT_MAP: Record<EquipmentId, EquipmentItemSpec> = CIGDEM_EQUIPMENT_INVENTORY.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<EquipmentId, EquipmentItemSpec>
);
