import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Clock,
  RefreshCw,
  Shuffle,
  Search,
  SlidersHorizontal,
  ArrowLeft,
} from 'lucide-react';
import {
  CigdemExercise,
  DailySlotItem,
  DailyWorkoutPlan,
} from '../types/fitness';
import { CIGDEM_EXERCISES } from '../data/cigdemExercises';

interface DailyWorkoutSidebarProps {
  plan: DailyWorkoutPlan;
  activeExerciseId: string;
  completedSlotIds: string[];
  onSelectExercise: (ex: CigdemExercise, jumpToMobileStage?: boolean) => void;
  onToggleSlotDone: (slotId: string) => void;
  onSwapSlot: (slotId: string) => void;
  onRegeneratePlan: () => void;
}

export const DailyWorkoutSidebar: React.FC<DailyWorkoutSidebarProps> = ({
  plan,
  activeExerciseId,
  completedSlotIds,
  onSelectExercise,
  onToggleSlotDone,
  onSwapSlot,
  onRegeneratePlan,
}) => {
  const [manageMode, setManageMode] = useState(false);
  const [showLibrary, setShowLibrary] = useState(false);
  const [query, setQuery] = useState('');
  const [equipFilter, setEquipFilter] = useState<string>('all');

  const doneCount = plan.slots.filter((s) => completedSlotIds.includes(s.slotId)).length;
  const progressPct = Math.round((doneCount / Math.max(1, plan.slots.length)) * 100);

  const filteredLibrary = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CIGDEM_EXERCISES.filter((ex) => {
      if (equipFilter !== 'all' && !ex.equipmentIds.includes(equipFilter as never)) {
        return false;
      }
      if (!q) return true;
      return (
        ex.nameTr.toLowerCase().includes(q) ||
        ex.subtitleTr.toLowerCase().includes(q) ||
        ex.pillarLabelTr.toLowerCase().includes(q)
      );
    });
  }, [query, equipFilter]);

  const renderBlock = (title: string, items: DailySlotItem[]) => (
    <div className="space-y-1.5">
      <div className="px-1 text-[10px] font-bold uppercase tracking-wider text-rose-200/75">
        {title}
      </div>

      <div className="space-y-1.5">
        {items.map((slot) => {
          const ex = slot.exercise;
          const isSelected = ex.id === activeExerciseId;
          const isDone = completedSlotIds.includes(slot.slotId);
          const pres = ex.energyPrescriptions[plan.energyMode];

          return (
            <div
              key={slot.slotId}
              className={`rounded-xl border transition-all ${
                isSelected
                  ? 'bg-gradient-to-r from-rose-500/20 via-purple-500/15 to-transparent border-rose-400/60 shadow-lg shadow-rose-500/10'
                  : 'bg-[#19132b]/80 hover:bg-[#211a37] border-white/10'
              }`}
            >
              <div className="flex items-center gap-2.5 p-2.5">
                <button
                  type="button"
                  onClick={() => onToggleSlotDone(slot.slotId)}
                  className="text-slate-400 hover:text-teal-300 shrink-0"
                  title="Tamamlandı olarak işaretle"
                >
                  {isDone ? (
                    <CheckCircle2 className="w-4 h-4 text-teal-400" />
                  ) : (
                    <Circle className="w-4 h-4" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onSelectExercise(ex, true)}
                  className="flex-1 text-left min-w-0"
                >
                  <div
                    className={`text-xs font-bold leading-snug ${
                      isDone ? 'line-through text-slate-400' : 'text-white'
                    }`}
                  >
                    {ex.nameTr}
                  </div>
                  <div className="mt-1">
                    <span className="inline-block text-[10px] font-medium px-2 py-0.5 rounded-md bg-rose-500/15 text-rose-200 border border-rose-400/25">
                      {pres.equipmentLabelTr} · {pres.repsOrTimeTr}
                    </span>
                  </div>
                </button>

                {manageMode && (
                  <button
                    type="button"
                    onClick={() => onSwapSlot(slot.slotId)}
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-purple-500/25 text-slate-300 hover:text-purple-200 transition shrink-0"
                    title="Alternatif hareketle değiştir"
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <aside className="h-full w-full max-w-full flex flex-col bg-[#120e20]/95 border-r border-white/10 overflow-hidden">
      {/* Compact Header & Progress */}
      <div className="p-3 border-b border-white/10 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-xs font-extrabold text-white truncate">
              Günün 30 Dk Programı
            </h2>
            <p className="text-[10px] text-rose-200/80 truncate">{plan.themeTitleTr}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (showLibrary) {
                setShowLibrary(false);
                setManageMode(false);
              } else {
                setManageMode((v) => !v);
              }
            }}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[10px] font-semibold shrink-0 transition ${
              manageMode || showLibrary
                ? 'bg-rose-500/25 border-rose-400/50 text-white'
                : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-300'
            }`}
          >
            {showLibrary ? (
              <>
                <ArrowLeft className="w-3 h-3" />
                <span>Listeye Dön</span>
              </>
            ) : (
              <>
                <SlidersHorizontal className="w-3 h-3" />
                <span>Düzenle / Tümü</span>
              </>
            )}
          </button>
        </div>

        {/* Compact Progress Bar */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[10px]">
            <span className="inline-flex items-center gap-1 text-teal-300 font-semibold">
              <Clock className="w-3 h-3" />
              <span>{Math.round(plan.totalSeconds / 60)} Dk</span>
            </span>
            <span className="text-slate-300 font-medium">
              {doneCount}/{plan.slots.length} Tamamlandı (%{progressPct})
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-black/45 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-rose-500 via-amber-400 to-teal-400 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Optional Management Strip when user explicitly opens Düzenle */}
        {manageMode && !showLibrary && (
          <div className="flex items-center gap-1.5 pt-1">
            <button
              type="button"
              onClick={onRegeneratePlan}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-semibold text-rose-100"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Listeyi Yenile</span>
            </button>
            <button
              type="button"
              onClick={() => setShowLibrary(true)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400/35 text-[11px] font-semibold text-purple-100"
            >
              <Search className="w-3 h-3" />
              <span>Tüm Hareketler ({CIGDEM_EXERCISES.length})</span>
            </button>
          </div>
        )}
      </div>

      {!showLibrary ? (
        <div className="flex-1 overflow-y-auto overflow-x-hidden p-3 space-y-3.5">
          {renderBlock('1. Isınma (4 dk)', plan.slots.filter((s) => s.block === 'warmup'))}
          {renderBlock('2. Ana Blok (22 dk)', plan.slots.filter((s) => s.block === 'main'))}
          {renderBlock('3. Soğuma (4 dk)', plan.slots.filter((s) => s.block === 'cooldown'))}
        </div>
      ) : (
        <div className="flex-1 flex flex-col overflow-hidden p-3 gap-2.5">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Hareket veya kas ara..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-rose-400/50"
            />
          </div>

          <div className="flex flex-wrap gap-1">
            {[
              { id: 'all', label: 'Tümü' },
              { id: 'db_1kg_single', label: '1 kg' },
              { id: 'db_2kg_pair', label: '2 kg' },
              { id: 'db_4kg_pair', label: '4 kg' },
              { id: 'band_5', label: '5 Bant' },
              { id: 'band_15', label: '15 Bant' },
              { id: 'band_25', label: '25 Bant' },
              { id: 'band_35', label: '35 Bant' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setEquipFilter(f.id)}
                className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold border transition ${
                  equipFilter === f.id
                    ? 'bg-rose-500/25 border-rose-400/50 text-rose-100'
                    : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto space-y-1.5 pr-0.5">
            {filteredLibrary.map((ex) => {
              const isSelected = ex.id === activeExerciseId;
              return (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => onSelectExercise(ex, true)}
                  className={`w-full text-left p-2.5 rounded-xl border transition ${
                    isSelected
                      ? 'bg-rose-500/20 border-rose-400/50'
                      : 'bg-[#19132b]/80 hover:bg-[#211a37] border-white/10'
                  }`}
                >
                  <div className="text-xs font-bold text-white">{ex.nameTr}</div>
                  <div className="text-[10px] text-rose-200/80 mt-0.5">{ex.equipmentSummaryTr}</div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </aside>
  );
};
