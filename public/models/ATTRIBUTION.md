# 3D Kadın Anatomi Modelleri — Lisans ve Atıf

**Çiğdem Fit 3D** aşağıdaki açık kaynak 3B anatomi varlıklarını birleştirir:

## 1. Dış Kadın Silüeti (`human_female.glb` — 1.66 m)
- **Kaynak**: MPFB / MakeHuman 2 (MakeHuman Community) CC0 insan vücudu & yüz/saç varlıkları.
- **Lisans**: [CC0 1.0 Universal (Kamu Malı)](https://creativecommons.org/publicdomain/zero/1.0/).
- **Not**: `anatomia-3d` projesinde 1.66 m standart kadın duruşuna kalibre edilmiştir.

## 2. 242 Kemikli Kadın İskeleti (`skeleton_female.glb`) & 177 Kadın Kası (`muscles_female.glb`)
- **Orijinal Veri Seti**: **BodyParts3D**, © The Database Center for Life Science (DBCLS), release 3.0 (20110915), polygon reduction 95%.
- **Lisans**: [CC Attribution-Share Alike 2.1 Japan](https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en).
- **STL / GLB Düzenlemeleri**:
  - [Kevin-Mattheus-Moerman/BodyParts3D](https://github.com/Kevin-Mattheus-Moerman/BodyParts3D) (`f0eeb6e`)
  - [organui/muscles-3d](https://github.com/organui/muscles-3d) (177 kas & tendon)
  - [organui/skeleton-3d](https://github.com/organui/skeleton-3d) (242 kemik, kıkırdak & disk)
- **Atıf**: Mitsuhashi et al., "BodyParts3D: 3D structure database for anatomical concepts", *Nucleic Acids Research* 37 (2009), D782–D785. DOI: `10.1093/nar/gkn613`.
- **Değişiklik Bildirimi**: `skeleton_female.glb` ve `muscles_female.glb`, `human_female.glb` (1.66 m) kadın antropometrik eklem koordinatlarına (`landmarks_female.json` ve `bodyFit_female.json`) ve dış deri kabuğuna (`BVH SkinContainment`) matematiksel olarak hizalanmış türev çalışmalardır ve aynı CC BY-SA 2.1 Japan lisansı altında paylaşılır.
