import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Clock,
  RefreshCw,
  Shuffle,
  Sparkles,
  Search,
  ChevronRight,
} from 'lucide-react';
import {
  CigdemExercise,
  DailySlotItem,
  DailyWorkoutPlan,
  EnergyMode,
} from '../types/fitness';
import { CIGDEM_EXERCISES } from '../data/cigdemExercises';
import { MUSCLE_GROUP_MAP } from '../data/muscleGroups';

interface DailyWorkoutSidebarProps {
  plan: DailyWorkoutPlan;
  activeExerciseId: string;
  completedSlotIds: string[];
  energyMode: EnergyMode;
  onChangeEnergy: (mode: EnergyMode) => void;
  onSelectExercise: (ex: CigdemExercise, jumpToMobileStage?: boolean) => void;
  onToggleSlotDone: (slotId: string) => void;
  onSwapSlot: (slotId: string) => void;
  onRegeneratePlan: () => void;
}

export const DailyWorkoutSidebar: React.FC<DailyWorkoutSidebarProps> = ({
  plan,
  activeExerciseId,
  completedSlotIds,
  energyMode,
  onChangeEnergy,
  onSelectExercise,
  onToggleSlotDone,
  onSwapSlot,
  onRegeneratePlan,
}) => {
  const [tab, setTab] = useState<'today' | 'library'>('today');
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

  const renderBlock = (title: string, badge: string, items: DailySlotItem[]) => (
    <div className="space-y-2">
      <div className="flex items-center justify-between px-1">
        <span className="text-[11px] font-bold uppercase tracking-wider text-rose-200/80">
          {title}
        </span>
        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/5 text-amber-300 border border-white/10">
          {badge}
        </span>
      </div>

      <div className="space-y-1.5">
        {items.map((slot) => {
          const ex = slot.exercise;
          const isSelected = ex.id === activeExerciseId;
          const isDone = completedSlotIds.includes(slot.slotId);
          const pres = ex.energyPrescriptions[plan.energyMode];
          const primaryGroup = ex.muscleActivation.find((m) => m.role === 'primary');
          const groupName = primaryGroup ? MUSCLE_GROUP_MAP[primaryGroup.groupId]?.zoneLabelTr : '';

          return (
            <div
              key={slot.slotId}
              className={`group rounded-xl border transition-all ${
                isSelected
                  ? 'bg-gradient-to-r from-rose-500/20 via-purple-500/15 to-transparent border-rose-400/60 shadow-lg shadow-rose-500/10'
                  : 'bg-[#19132b]/80 hover:bg-[#211a37] border-white/10'
              }`}
            >
              <div className="flex items-start gap-2 p-2.5">
                <button
                  type="button"
                  onClick={() => onToggleSlotDone(slot.slotId)}
                  className="mt-0.5 text-slate-400 hover:text-teal-300 shrink-0"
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
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[10px] font-semibold text-purple-300 truncate">
                      {ex.pillarLabelTr} {groupName ? `· ${groupName}` : ''}
                    </span>
                    <span className="text-[10px] text-slate-400 shrink-0">
                      {Math.round(slot.totalSlotSeconds / 60)} dk
                    </span>
                  </div>
                  <div
                    className={`text-xs font-bold leading-snug mt-0.5 ${
                      isDone ? 'line-through text-slate-400' : 'text-white'
                    }`}
                  >
                    {ex.nameTr}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                    <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-md bg-rose-500/15 text-rose-200 border border-rose-400/25">
                      {pres.equipmentLabelTr}
                    </span>
                    <span className="text-[10px] text-amber-200/90 font-medium">
                      {pres.repsOrTimeTr}
                    </span>
                  </div>
                </button>

                <div className="flex flex-col items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onSwapSlot(slot.slotId)}
                    className="p-1 rounded-lg bg-white/5 hover:bg-purple-500/25 text-slate-400 hover:text-purple-200 transition"
                    title="Alternatif hareketle değiştir"
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectExercise(ex, true)}
                    className="p-1 rounded-lg text-slate-400 hover:text-rose-200 lg:hidden"
                    title="3B Göster"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <aside className="h-full w-full max-w-full flex flex-col bg-[#120e20]/95 border-r border-white/10 overflow-hidden">
      {/* Top Tabs */}
      <div className="p-2.5 border-b border-white/10 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setTab('today')}
          className={`flex-1 py-1.5 px-2 rounded-xl text-[11px] sm:text-xs font-bold truncate transition ${
            tab === 'today'
              ? 'bg-gradient-to-r from-rose-500/25 to-purple-500/25 text-white border border-rose-400/40'
              : 'text-slate-400 hover:text-white bg-white/5'
          }`}
        >
          Bugünün 30 Dk Listesi
        </button>
        <button
          type="button"
          onClick={() => setTab('library')}
          className={`flex-1 py-1.5 px-2 rounded-xl text-[11px] sm:text-xs font-bold truncate transition ${
            tab === 'library'
              ? 'bg-gradient-to-r from-rose-500/25 to-purple-500/25 text-white border border-rose-400/40'
              : 'text-slate-400 hover:text-white bg-white/5'
          }`}
        >
          Tüm Hareketler ({CIGDEM_EXERCISES.length})
        </button>
      </div>

      {tab === 'today' ? (
        <div className="flex-1 overflow-y-auto overflow-x-hidden p-3 space-y-4">
          {/* Mobile Energy Selector */}
          <div className="flex sm:hidden items-center justify-between bg-black/35 border border-white/10 rounded-xl p-1">
            <span className="text-[11px] text-slate-300 px-2">Enerji:</span>
            <div className="flex gap-1">
              {(['gentle', 'balanced', 'energetic'] as EnergyMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => onChangeEnergy(m)}
                  className={`px-2 py-0.5 rounded-lg text-[11px] font-semibold ${
                    energyMode === m ? 'bg-amber-500/30 text-amber-200' : 'text-slate-400'
                  }`}
                >
                  {m === 'gentle' ? 'Nazik' : m === 'balanced' ? 'Dengeli' : 'Enerjik'}
                </button>
              ))}
            </div>
          </div>

          {/* Daily Focus & Coach Note */}
          <div className="rounded-2xl bg-gradient-to-br from-rose-950/50 via-[#1c1433] to-purple-950/40 border border-rose-400/25 p-3 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-300">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{plan.dayNameTr} · Tüm Vücut Programı</span>
                </div>
                <h2 className="text-sm font-extrabold text-white mt-0.5 leading-snug">
                  {plan.themeTitleTr}
                </h2>
              </div>
              <button
                type="button"
                onClick={onRegeneratePlan}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-semibold text-rose-100 shrink-0 transition"
                title="Bugün için yeni liste kombinasyonu üret"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Yenile</span>
              </button>
            </div>

            <p className="text-[11px] text-slate-300 leading-relaxed">
              {plan.coachGreetingNoteTr}
            </p>

            {/* 30 min badge & progress bar */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="inline-flex items-center gap-1 text-teal-300 font-semibold">
                  <Clock className="w-3 h-3" />
                  <span>Toplam: {Math.round(plan.totalSeconds / 60)} Dakika</span>
                </span>
                <span className="text-slate-300 font-medium">
                  {doneCount}/{plan.slots.length} (%{progressPct})
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-black/45 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-rose-500 via-amber-400 to-teal-400 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          </div>

          <p className="text-[11px] text-slate-400 px-1">
            Bir harekete dokunduğunda sağda <strong className="text-rose-200">nasıl yapıldığını</strong>, ortada <strong className="text-amber-200">nereyi çalıştırdığını</strong> görürsün.
          </p>

          {renderBlock(
            '1. Dinamik Isınma',
            '4 dk',
            plan.slots.filter((s) => s.block === 'warmup')
          )}
          {renderBlock(
            '2. Ana Tüm Vücut Bloğu',
            '22 dk',
            plan.slots.filter((s) => s.block === 'main')
          )}
          {renderBlock(
            '3. Esneme & Soğuma',
            '4 dk',
            plan.slots.filter((s) => s.block === 'cooldown')
          )}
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
              { id: 'db_1kg_single', label: '1 kg Tek' },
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
                  <div className="text-[10px] font-semibold text-purple-300">
                    {ex.pillarLabelTr}
                  </div>
                  <div className="text-xs font-bold text-white mt-0.5">{ex.nameTr}</div>
                  <div className="text-[10px] text-rose-200/80 mt-1">{ex.equipmentSummaryTr}</div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </aside>
  );
};
