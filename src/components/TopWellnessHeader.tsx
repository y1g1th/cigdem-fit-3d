import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  Backpack,
  Columns3,
  Flame,
  Play,
  Settings,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';
import { EnergyMode } from '../types/fitness';

interface TopWellnessHeaderProps {
  selectedDayIndex: number;
  onSelectDay: (day: number) => void;
  energyMode: EnergyMode;
  onChangeEnergy: (mode: EnergyMode) => void;
  streakCount: number;
  todayCompleted: boolean;
  studioSplitMode: boolean;
  onToggleStudioSplitMode: () => void;
  onOpenEquipment: () => void;
  onOpenCouncil: () => void;
  onOpenIphoneGuide: () => void;
  onStartGuided: () => void;
}

const DAY_PILLS = [
  { day: 1, short: 'Pzt', full: 'Pazartesi' },
  { day: 2, short: 'Sal', full: 'Salı' },
  { day: 3, short: 'Çar', full: 'Çarşamba' },
  { day: 4, short: 'Per', full: 'Perşembe' },
  { day: 5, short: 'Cum', full: 'Cuma' },
  { day: 6, short: 'Cmt', full: 'Cumartesi' },
  { day: 0, short: 'Paz', full: 'Pazar' },
];

const ENERGY_LABELS: Array<{ id: EnergyMode; label: string }> = [
  { id: 'gentle', label: 'Nazik' },
  { id: 'balanced', label: 'Dengeli' },
  { id: 'energetic', label: 'Enerjik' },
];

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Günaydın Çiğdem';
  if (h < 18) return 'İyi Günler Çiğdem';
  return 'İyi Akşamlar Çiğdem';
}

export const TopWellnessHeader: React.FC<TopWellnessHeaderProps> = ({
  selectedDayIndex,
  onSelectDay,
  energyMode,
  onChangeEnergy,
  streakCount,
  todayCompleted,
  studioSplitMode,
  onToggleStudioSplitMode,
  onOpenEquipment,
  onOpenCouncil,
  onOpenIphoneGuide,
  onStartGuided,
}) => {
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!advancedOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setAdvancedOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAdvancedOpen(false);
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [advancedOpen]);

  const activeDay = DAY_PILLS.find((d) => d.day === selectedDayIndex) ?? DAY_PILLS[0];
  const activeEnergy = ENERGY_LABELS.find((e) => e.id === energyMode) ?? ENERGY_LABELS[1];

  return (
    <header className="safe-pt safe-px shrink-0 w-full max-w-full border-b border-white/10 bg-[#120e21]/95 backdrop-blur-xl py-2.5 flex items-center justify-between gap-2 z-30 relative">
      {/* Left: Brand & Compact Active Summary Badge */}
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-rose-500 via-pink-500 to-amber-400 p-[1.5px] shrink-0 shadow-lg shadow-rose-500/25">
          <div className="w-full h-full rounded-[10px] bg-[#140e22] flex items-center justify-center font-black text-xs text-rose-200">
            ÇF
          </div>
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <h1 className="text-sm sm:text-base font-bold text-white tracking-tight truncate">
              Çiğdem Fit 3D
            </h1>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-semibold text-rose-200 whitespace-nowrap">
              <Sparkles className="w-2.5 h-2.5 text-amber-300" />
              {activeDay.short} · {activeEnergy.label}
            </span>
          </div>
          <p className="text-[10px] sm:text-[11px] text-slate-400 truncate hidden sm:block">
            {getGreeting()} · Odak Modu
          </p>
        </div>
      </div>

      {/* Right: Primary Start CTA + Single Advanced Overflow Menu */}
      <div ref={menuRef} className="flex items-center gap-2 shrink-0 relative">
        <button
          type="button"
          onClick={onStartGuided}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-rose-500 via-pink-500 to-amber-500 hover:brightness-110 text-xs font-bold text-white shadow-lg shadow-rose-500/30 transition"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>30 Dk Başlat</span>
        </button>

        <button
          type="button"
          onClick={() => setAdvancedOpen((v) => !v)}
          className={`inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl border text-xs font-semibold transition ${
            advancedOpen
              ? 'bg-rose-500/20 border-rose-400/50 text-white'
              : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-200'
          }`}
          title="Gün, enerji, ekipman, heyet ve iPhone ayarları"
          aria-expanded={advancedOpen}
        >
          <Settings className="w-3.5 h-3.5 text-rose-300" />
          <span className="hidden sm:inline">Gelişmiş</span>
        </button>

        {/* Advanced Settings Popover */}
        {advancedOpen && (
          <div className="absolute right-0 top-full mt-2 w-[310px] sm:w-[340px] max-w-[calc(100vw-1.5rem)] rounded-2xl bg-[#161029]/98 backdrop-blur-2xl border border-white/15 shadow-2xl p-3.5 space-y-3.5 z-50">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <span className="text-xs font-bold text-white">Gelişmiş Ayarlar & Araçlar</span>
              <button
                type="button"
                onClick={() => setAdvancedOpen(false)}
                className="p-1 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Day Selection */}
            <div className="space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Gün Seçimi
              </div>
              <div className="grid grid-cols-7 gap-1 bg-black/40 border border-white/10 rounded-xl p-1">
                {DAY_PILLS.map((d) => (
                  <button
                    key={d.day}
                    type="button"
                    onClick={() => onSelectDay(d.day)}
                    className={`py-1 rounded-lg text-[10px] font-semibold text-center transition ${
                      selectedDayIndex === d.day
                        ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {d.short}
                  </button>
                ))}
              </div>
            </div>

            {/* Energy Mode */}
            <div className="space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Enerji Seviyesi
              </div>
              <div className="grid grid-cols-3 gap-1 bg-black/40 border border-white/10 rounded-xl p-1">
                {ENERGY_LABELS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onChangeEnergy(m.id)}
                    className={`py-1.5 rounded-lg text-[11px] font-semibold transition ${
                      energyMode === m.id
                        ? 'bg-amber-500/25 text-amber-200 border border-amber-400/40'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Desktop 3-Column Studio Option */}
            <button
              type="button"
              onClick={onToggleStudioSplitMode}
              className={`hidden lg:flex w-full items-center justify-between px-3 py-2 rounded-xl border text-xs font-semibold transition ${
                studioSplitMode
                  ? 'bg-purple-500/20 border-purple-400/45 text-purple-100'
                  : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-300'
              }`}
            >
              <span className="flex items-center gap-2">
                <Columns3 className="w-3.5 h-3.5 text-purple-300" />
                Tam Stüdyo (3 Sütun) Görünümü
              </span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-black/40">
                {studioSplitMode ? 'Açık' : 'Kapalı'}
              </span>
            </button>

            {/* Streak & Tool Buttons */}
            <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-white/10">
              <div
                className={`flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl border text-xs font-semibold ${
                  todayCompleted
                    ? 'bg-teal-500/15 border-teal-400/40 text-teal-200'
                    : 'bg-white/5 border-white/10 text-amber-200'
                }`}
              >
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                <span>{streakCount} Gün Seri</span>
              </div>

              <button
                type="button"
                onClick={() => {
                  setAdvancedOpen(false);
                  onOpenEquipment();
                }}
                className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200"
              >
                <Backpack className="w-3.5 h-3.5 text-teal-300" />
                <span>Ekipmanım</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAdvancedOpen(false);
                  onOpenCouncil();
                }}
                className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200"
              >
                <Award className="w-3.5 h-3.5 text-purple-300" />
                <span>Uzman Heyeti</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAdvancedOpen(false);
                  onOpenIphoneGuide();
                }}
                className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl bg-white/5 hover:bg-rose-500/20 border border-white/10 text-xs font-semibold text-rose-200"
              >
                <Smartphone className="w-3.5 h-3.5 text-rose-300" />
                <span>iPhone Kurulumu</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
