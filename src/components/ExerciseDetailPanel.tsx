import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Dumbbell,
  HeartHandshake,
  Sparkles,
} from 'lucide-react';
import { CigdemExercise, EnergyMode } from '../types/fitness';
import { MUSCLE_GROUP_MAP } from '../data/muscleGroups';

interface ExerciseDetailPanelProps {
  exercise: CigdemExercise;
  energyMode: EnergyMode;
}

export const ExerciseDetailPanel: React.FC<ExerciseDetailPanelProps> = ({
  exercise,
  energyMode,
}) => {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const pres = exercise.energyPrescriptions[energyMode];

  return (
    <div className="space-y-3 text-xs">
      {/* Compact Upfront Summary: Equipment, Set/Rep & Coach Tip */}
      <div className="rounded-2xl bg-[#19132b]/90 border border-white/10 p-3 space-y-2.5">
        <div>
          <h3 className="text-sm font-extrabold text-white leading-snug">
            {exercise.nameTr}
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">{exercise.subtitleTr}</p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-xl bg-rose-500/10 border border-rose-400/25 p-2">
            <div className="flex items-center gap-1 text-[10px] font-semibold text-rose-300">
              <Dumbbell className="w-3 h-3" />
              <span>Önerilen Ekipman</span>
            </div>
            <div className="text-xs font-bold text-white mt-0.5">
              {pres.equipmentLabelTr}
            </div>
          </div>

          <div className="rounded-xl bg-amber-500/10 border border-amber-400/25 p-2">
            <div className="text-[10px] font-semibold text-amber-300">
              Set / Tekrar
            </div>
            <div className="text-xs font-bold text-white mt-0.5">{pres.repsOrTimeTr}</div>
            <div className="text-[10px] text-amber-200/80">Tempo: {pres.tempoTr}</div>
          </div>
        </div>
      </div>

      {/* Coach Tip */}
      <div className="rounded-2xl bg-gradient-to-r from-teal-950/50 to-purple-950/40 border border-teal-400/30 p-3 flex items-start gap-2.5">
        <Sparkles className="w-4 h-4 text-teal-300 shrink-0 mt-0.5" />
        <div>
          <div className="text-[11px] font-bold text-teal-200">
            Koç İpucu
          </div>
          <p className="text-[11px] text-slate-200 leading-relaxed mt-0.5">
            {exercise.cigdemCoachTipTr}
          </p>
        </div>
      </div>

      {/* Collapsible Accordion: Steps, Mistakes & Muscle EMG */}
      <div className="rounded-2xl bg-[#19132b]/90 border border-white/10 overflow-hidden">
        <button
          type="button"
          onClick={() => setDetailsOpen((v) => !v)}
          className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-bold text-slate-200 hover:bg-white/5 transition"
          aria-expanded={detailsOpen}
        >
          <span className="flex items-center gap-2">
            <HeartHandshake className="w-3.5 h-3.5 text-amber-300" />
            <span>Adım Adım Rehber & Kas Detayları</span>
          </span>
          {detailsOpen ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </button>

        {detailsOpen && (
          <div className="p-3 pt-1 space-y-3 border-t border-white/10">
            {/* Step by step */}
            <div className="space-y-2">
              <div className="text-[11px] font-bold text-white">Doğru Uygulama</div>
              <ol className="space-y-1.5">
                {exercise.stepsTr.map((st, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-[11px] text-slate-300 leading-snug">
                    <span className="w-4 h-4 rounded-full bg-rose-500/20 border border-rose-400/40 text-rose-200 font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span>{st}</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* Common Mistakes */}
            <div className="space-y-2 pt-2 border-t border-white/10">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-200">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                <span>Dikkat Edilecek Noktalar</span>
              </div>
              <div className="space-y-2">
                {exercise.mistakesTr.map((m, idx) => (
                  <div key={idx} className="rounded-xl bg-black/30 p-2 space-y-1">
                    <div className="text-[11px] text-rose-300 font-semibold">
                      Kaçın: {m.mistake}
                    </div>
                    <div className="flex items-start gap-1.5 text-[11px] text-teal-200">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-teal-400" />
                      <span>{m.fix}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* EMG Muscle Activation */}
            <div className="space-y-2 pt-2 border-t border-white/10">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-rose-200">
                <Activity className="w-3.5 h-3.5 text-rose-400" />
                <span>Çalıştırdığı Kaslar (EMG)</span>
              </div>
              <div className="space-y-2">
                {exercise.muscleActivation.map((act) => {
                  const grp = MUSCLE_GROUP_MAP[act.groupId];
                  const barColor =
                    act.role === 'primary'
                      ? 'from-rose-500 to-pink-400'
                      : act.role === 'synergist'
                        ? 'from-amber-500 to-yellow-400'
                        : 'from-teal-500 to-cyan-400';
                  const roleLabel =
                    act.role === 'primary'
                      ? 'Birincil'
                      : act.role === 'synergist'
                        ? 'Yardımcı'
                        : 'Destek';

                  return (
                    <div key={act.groupId} className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-white truncate">
                          {grp?.nameTr ?? act.groupId}
                        </span>
                        <span className="text-[10px] font-bold text-slate-300 shrink-0">
                          {roleLabel} · %{act.emgPercent}
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-black/45 overflow-hidden">
                        <div
                          className={`h-full rounded-full bg-gradient-to-r ${barColor}`}
                          style={{ width: `${act.emgPercent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
