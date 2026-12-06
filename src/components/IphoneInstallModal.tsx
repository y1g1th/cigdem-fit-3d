import React, { useMemo } from 'react';
import { CheckCircle2, Globe, Laptop, Share, Smartphone, X } from 'lucide-react';

interface IphoneInstallModalProps {
  open: boolean;
  onClose: () => void;
}

export const IphoneInstallModal: React.FC<IphoneInstallModalProps> = ({ open, onClose }) => {
  const envInfo = useMemo(() => {
    if (typeof window === 'undefined') {
      return { isIos: false, isStandalone: false };
    }
    const ua = navigator.userAgent || '';
    const isIos =
      /iPhone|iPad|iPod/i.test(ua) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const navStandalone = (navigator as unknown as { standalone?: boolean }).standalone === true;
    const isStandalone =
      navStandalone || window.matchMedia?.('(display-mode: standalone)').matches === true;
    return { isIos, isStandalone };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
      <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl border border-white/15 bg-[#151026] shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-4 py-3 border-b border-white/10 bg-[#151026]/95 backdrop-blur-md">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-rose-500/20 border border-rose-400/35 flex items-center justify-center">
              <Smartphone className="w-4 h-4 text-rose-300" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-white">iPhone (iOS) Kurulum Rehberi</h2>
              <p className="text-[11px] text-slate-400">
                Çiğdem Fit 3D’yi iPhone’a tam ekran ve çevrimdışı ekleyin
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-slate-300"
            aria-label="Kapat"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-3 text-xs">
          {/* Live Status Banner */}
          {envInfo.isStandalone ? (
            <div className="rounded-xl border border-teal-400/40 bg-teal-500/15 px-3.5 py-2.5 flex items-center gap-2.5 text-teal-100">
              <CheckCircle2 className="w-4 h-4 text-teal-300 shrink-0" />
              <div>
                <div className="font-bold">iPhone Tam Ekran Uygulama Modu Aktif</div>
                <div className="text-[11px] text-teal-200/80">
                  Uygulama şu an Safari çubukları olmadan bağımsız modda çalışıyor.
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-rose-400/25 bg-rose-500/10 px-3.5 py-2.5 text-rose-100/90 leading-relaxed">
              {envInfo.isIos ? (
                <span>
                  iPhone Safari algılandı! Aşağıdaki <strong>“Ana Ekrana Ekle”</strong> adımıyla
                  uygulamayı 10 saniyede ana ekranınıza tam ekran ikon olarak ekleyebilirsiniz.
                </span>
              ) : (
                <span>
                  Bilgisayardan iPhone’a aktarmak için 3 hazır yol sunulmuştur: aynı Wi-Fi
                  üzerinden QR kodla anında açma, HTTPS kalıcı PWA veya native Xcode /{' '}
                  <code className="px-1 py-0.5 rounded bg-black/40 text-amber-200">.ipa</code>.
                </span>
              )}
            </div>
          )}

          {/* Method 1: Safari Add to Home Screen */}
          <div className="rounded-xl border border-amber-400/25 bg-black/25 p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-bold text-amber-200">
                <Share className="w-4 h-4 text-amber-300 shrink-0" />
                <span>1. Safari ile “Ana Ekrana Ekle” (Önerilen · Süresiz)</span>
              </div>
              <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-[10px] font-semibold text-amber-200">
                Sertifikasız
              </span>
            </div>
            <ol className="list-decimal list-inside space-y-1 text-slate-300 leading-relaxed">
              <li>
                Uygulamayı iPhone’da <strong>Safari</strong> ile açın (HTTPS adresi veya{' '}
                <code className="text-rose-200">IPHONE_BAGLAN.bat</code> QR bağlantısı).
              </li>
              <li>
                Ekranın altındaki <strong>Paylaş (yukarı ok)</strong> simgesine dokunun.
              </li>
              <li>
                Menüden <strong>“Ana Ekrana Ekle”</strong> (<em>Add to Home Screen</em>) → sağ üstten{' '}
                <strong>Ekle</strong>’ye dokunun.
              </li>
              <li>
                Ana ekrana plum-pembe <strong>ÇF</strong> ikonu eklenir. HTTPS üzerinden
                eklendiğinde 3B kas &amp; iskelet modelleri iPhone önbelleğine kaydedilip{' '}
                <strong>çevrimdışı</strong> çalışır.
              </li>
            </ol>
          </div>

          {/* Method 2: Instant Windows LAN QR Pairing */}
          <div className="rounded-xl border border-teal-400/25 bg-black/25 p-3.5 space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-teal-200">
              <Laptop className="w-4 h-4 text-teal-300 shrink-0" />
              <span>2. Windows’tan Anında Wi-Fi QR Eşleştirme</span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              Bilgisayardaki proje klasöründe{' '}
              <code className="px-1.5 py-0.5 rounded bg-black/50 text-teal-200">
                IPHONE_BAGLAN.bat
              </code>{' '}
              dosyasına çift tıklayın. Açılan QR kodu iPhone kamerasına okuttuğunuzda uygulama aynı
              Wi-Fi ağından saniyeler içinde Safari’de açılır.
            </p>
          </div>

          {/* Method 3: Native Capacitor iOS / .ipa */}
          <div className="rounded-xl border border-purple-400/25 bg-black/25 p-3.5 space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-purple-200">
              <Globe className="w-4 h-4 text-purple-300 shrink-0" />
              <span>3. Native iOS Uygulaması (Xcode / .ipa · %100 Çevrimdışı)</span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              Projede hazır <strong>Capacitor iOS</strong> (
              <code className="text-purple-200">ios/</code>) projesi ve otomatik macOS bulut derleme
              iş akışı (
              <code className="text-purple-200">.github/workflows/build-ios-ipa.yml</code>) yer
              alır. Üretilen{' '}
              <code className="text-purple-200">Cigdem-Fit-3D-iOS.ipa</code> dosyası Mac üzerinde
              Xcode ile veya Windows’tan Sideloadly / AltStore ile doğrudan iPhone’a kurulabilir.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
