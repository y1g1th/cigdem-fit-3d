import React from 'react';
import { Award, Backpack, Flame, Play, Smartphone, Sparkles } from 'lucide-react';
import { EnergyMode } from '../types/fitness';

interface TopWellnessHeaderProps {
  selectedDayIndex: number;
  onSelectDay: (day: number) => void;
  energyMode: EnergyMode;
  onChangeEnergy: (mode: EnergyMode) => void;
  streakCount: number;
  todayCompleted: boolean;
  onOpenEquipment: () => void;
  onOpenCouncil: () => void;
  onOpenIphoneGuide: () => void;
  onStartGuided: () => void;
}

const DAY_PILLS = [
  { day: 1, short: 'Pzt' },
  { day: 2, short: 'Sal' },
  { day: 3, short: 'Çar' },
  { day: 4, short: 'Per' },
  { day: 5, short: 'Cum' },
  { day: 6, short: 'Cmt' },
  { day: 0, short: 'Paz' },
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
  onOpenEquipment,
  onOpenCouncil,
  onOpenIphoneGuide,
  onStartGuided,
}) => {
  return (
    <header className="safe-pt safe-px shrink-0 w-full max-w-full overflow-x-hidden border-b border-white/10 bg-[#120e21]/95 backdrop-blur-xl py-2 flex flex-wrap items-center justify-between gap-2 z-20">
      {/* Brand & Personal Greeting */}
      <div className="flex items-center gap-2 min-w-0 flex-1 sm:flex-initial">
        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-rose-500 via-pink-500 to-amber-400 p-[1.5px] shrink-0 shadow-lg shadow-rose-500/25">
          <div className="w-full h-full rounded-[10px] bg-[#140e22] flex items-center justify-center font-black text-xs text-rose-200">
            ÇF
          </div>
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <h1 className="text-sm sm:text-base font-bold text-white tracking-tight truncate">
              {getGreeting()}
            </h1>
            <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
          </div>
          <p className="text-[10px] sm:text-[11px] text-rose-200/75 truncate">
            Çiğdem Fit 3D · 30 Dk Tüm Vücut & Anatomi
          </p>
        </div>
      </div>

      {/* Actions (compact on mobile, full on desktop) */}
      <div className="flex items-center gap-1.5 shrink-0 sm:order-3">
        <div
          className={`hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-xs font-semibold ${
            todayCompleted
              ? 'bg-teal-500/15 border-teal-400/40 text-teal-200'
              : 'bg-white/5 border-white/10 text-amber-200'
          }`}
          title="Tamamlanan gün serisi"
        >
          <Flame className="w-3.5 h-3.5 text-amber-400" />
          <span>{streakCount} Gün</span>
        </div>

        <button
          type="button"
          onClick={onOpenEquipment}
          className="inline-flex items-center gap-1.5 px-2 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-200 transition"
          title="Ekipmanım"
        >
          <Backpack className="w-3.5 h-3.5 text-teal-300" />
          <span className="hidden xl:inline">Ekipmanım</span>
        </button>

        <button
          type="button"
          onClick={onOpenCouncil}
          className="inline-flex items-center gap-1.5 px-2 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-200 transition"
          title="Uzman Heyeti"
        >
          <Award className="w-3.5 h-3.5 text-purple-300" />
          <span className="hidden xl:inline">Uzman Heyeti</span>
        </button>

        <button
          type="button"
          onClick={onOpenIphoneGuide}
          className="inline-flex items-center gap-1.5 px-2 py-1.5 rounded-xl bg-white/5 hover:bg-rose-500/20 border border-white/10 hover:border-rose-400/35 text-xs font-medium text-slate-200 transition"
          title="iPhone Kurulumu"
        >
          <Smartphone className="w-3.5 h-3.5 text-rose-300" />
          <span className="hidden xl:inline">iPhone</span>
        </button>

        <button
          type="button"
          onClick={onStartGuided}
          className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-rose-500 via-pink-500 to-amber-500 hover:brightness-110 text-xs font-bold text-white shadow-lg shadow-rose-500/30 transition"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>30 Dk Başlat</span>
        </button>
      </div>

      {/* Day Pills & Energy Mode */}
      <div className="w-full sm:w-auto sm:order-2 flex items-center justify-between sm:justify-start gap-2">
        <div className="w-full sm:w-auto grid grid-cols-7 sm:flex items-center bg-black/35 border border-white/10 rounded-xl p-0.5">
          {DAY_PILLS.map((d) => (
            <button
              key={d.day}
              type="button"
              onClick={() => onSelectDay(d.day)}
              className={`px-1 sm:px-2 py-1 rounded-lg text-[10px] sm:text-[11px] font-semibold text-center transition ${
                selectedDayIndex === d.day
                  ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {d.short}
            </button>
          ))}
        </div>

        <div className="hidden sm:flex items-center bg-black/35 border border-white/10 rounded-xl p-0.5">
          {ENERGY_LABELS.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => onChangeEnergy(m.id)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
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
    </header>
  );
};
