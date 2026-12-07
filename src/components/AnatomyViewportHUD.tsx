import React, { useState } from 'react';
import { Eye, RotateCw, Bone, Layers, X, SlidersHorizontal } from 'lucide-react';
import {
  AnatomyStructureRecord,
  CameraPresetId,
  CigdemExercise,
} from '../types/fitness';
import { AnatomyViewMode, HoverInfo } from '../scene/FemaleAnatomySceneManager';
import { MUSCLE_GROUP_MAP } from '../data/muscleGroups';

interface AnatomyViewportHUDProps {
  loadState: 'loading' | 'ready' | 'error';
  loadError: string | null;
  activeExercise: CigdemExercise;
  viewMode: AnatomyViewMode;
  onChangeViewMode: (mode: AnatomyViewMode) => void;
  skinOpacity: number;
  onChangeSkinOpacity: (val: number) => void;
  skeletonVisible: boolean;
  onToggleSkeleton: () => void;
  autoRotate: boolean;
  onToggleAutoRotate: () => void;
  onCameraPreset: (preset: CameraPresetId) => void;
  hoverInfo: HoverInfo | null;
  selectedMuscle: AnatomyStructureRecord | null;
  onClearSelectedMuscle: () => void;
}

export const AnatomyViewportHUD: React.FC<AnatomyViewportHUDProps> = ({
  loadState,
  loadError,
  activeExercise,
  viewMode,
  onChangeViewMode,
  skinOpacity,
  onChangeSkinOpacity,
  skeletonVisible,
  onToggleSkeleton,
  autoRotate,
  onToggleAutoRotate,
  onCameraPreset,
  hoverInfo,
  selectedMuscle,
  onClearSelectedMuscle,
}) => {
  const [layersOpen, setLayersOpen] = useState(false);

  const selectedGroup = selectedMuscle?.groupId
    ? MUSCLE_GROUP_MAP[selectedMuscle.groupId]
    : null;

  return (
    <>
      {/* Loading / Error State */}
      {loadState === 'loading' && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#0c0a14]/85 backdrop-blur-sm gap-3">
          <div className="w-10 h-10 rounded-full border-2 border-rose-500/30 border-t-rose-400 animate-spin" />
          <div className="text-xs font-semibold text-rose-100">
            3B Kadın Anatomisi (177 Kas + İskelet) Yükleniyor...
          </div>
        </div>
      )}

      {loadState === 'error' && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#0c0a14]/90 p-6">
          <div className="max-w-md rounded-2xl border border-rose-500/40 bg-rose-950/40 p-4 text-xs text-rose-100">
            <strong>3B Model Yükleme Hatası:</strong> {loadError}
          </div>
        </div>
      )}

      {/* Clean Minimal Top HUD Bar */}
      <div className="pointer-events-none absolute top-3 left-2.5 right-2.5 z-10 flex flex-wrap items-start justify-between gap-2">
        {/* Active Exercise Title */}
        <div className="pointer-events-auto rounded-xl bg-[#130f22]/88 backdrop-blur-md border border-white/10 px-2.5 py-1.5 min-w-0 flex-1 max-w-[52%] sm:max-w-xs shadow-lg">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-rose-300">
            <Layers className="w-3 h-3 shrink-0" />
            <span className="truncate">Çalışan Kaslar</span>
          </div>
          <div className="text-xs font-bold text-white mt-0.5 truncate">
            {activeExercise.nameTr}
          </div>
        </div>

        {/* Simple Ön / Arka + Collapsible Katmanlar Toggle */}
        <div className="pointer-events-auto shrink-0 flex flex-col items-end gap-1.5">
          <div className="flex items-center gap-1 rounded-xl bg-[#130f22]/88 backdrop-blur-md border border-white/10 p-1 shadow-lg">
            <button
              type="button"
              onClick={() => onCameraPreset('anterior')}
              className="px-2 py-1 rounded-lg text-[10px] font-semibold text-slate-200 hover:text-white hover:bg-white/10 transition"
            >
              Ön
            </button>
            <button
              type="button"
              onClick={() => onCameraPreset('posterior')}
              className="px-2 py-1 rounded-lg text-[10px] font-semibold text-slate-200 hover:text-white hover:bg-white/10 transition"
            >
              Arka
            </button>
            <button
              type="button"
              onClick={() => setLayersOpen((v) => !v)}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-semibold transition ${
                layersOpen
                  ? 'bg-rose-500/30 text-white border border-rose-400/50'
                  : 'text-slate-300 hover:text-white hover:bg-white/10'
              }`}
              title="Görünüm, Silüet ve İskelet Katmanları"
            >
              <SlidersHorizontal className="w-3 h-3" />
              <span className="hidden sm:inline">Katmanlar</span>
              <span className="sm:hidden">Katman</span>
            </button>
          </div>

          {layersOpen && (
            <div className="w-60 rounded-2xl bg-[#161029]/95 backdrop-blur-xl border border-white/15 p-3 shadow-2xl space-y-2.5">
              {/* View Modes */}
              <div className="grid grid-cols-3 gap-1">
                {[
                  { id: 'exercise_heatmap', label: 'Hareket' },
                  { id: 'program_coverage', label: 'Program' },
                  { id: 'muscle_explorer', label: 'Keşif' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onChangeViewMode(m.id as AnatomyViewMode)}
                    className={`py-1 rounded-lg text-[10px] font-semibold transition ${
                      viewMode === m.id
                        ? 'bg-rose-500/30 text-rose-100 border border-rose-400/50'
                        : 'bg-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {/* Camera presets + skeleton + autorotate */}
              <div className="flex items-center justify-between gap-1">
                <button
                  type="button"
                  onClick={() => onCameraPreset('upper_front')}
                  className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-[10px] font-semibold text-slate-300"
                >
                  Üst
                </button>
                <button
                  type="button"
                  onClick={() => onCameraPreset('lower_front')}
                  className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-[10px] font-semibold text-slate-300"
                >
                  Alt
                </button>
                <button
                  type="button"
                  onClick={onToggleSkeleton}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-semibold transition ${
                    skeletonVisible
                      ? 'bg-amber-500/25 text-amber-200 border border-amber-400/40'
                      : 'bg-white/5 text-slate-400 hover:text-white'
                  }`}
                >
                  <Bone className="w-3 h-3" />
                  <span>İskelet</span>
                </button>
                <button
                  type="button"
                  onClick={onToggleAutoRotate}
                  className={`p-1.5 rounded-lg transition ${
                    autoRotate
                      ? 'bg-teal-500/25 text-teal-200 border border-teal-400/40'
                      : 'bg-white/5 text-slate-400 hover:text-white'
                  }`}
                  title="360° Döndür"
                >
                  <RotateCw className="w-3 h-3" />
                </button>
              </div>

              {/* Skin Silhouette Opacity Slider */}
              <div className="flex items-center gap-2 pt-1 border-t border-white/10">
                <Eye className="w-3.5 h-3.5 text-rose-300 shrink-0" />
                <span className="text-[10px] font-medium text-slate-300 whitespace-nowrap">
                  Silüet
                </span>
                <input
                  type="range"
                  min={0}
                  max={0.85}
                  step={0.02}
                  value={skinOpacity}
                  onChange={(e) => onChangeSkinOpacity(parseFloat(e.target.value))}
                  className="flex-1 accent-rose-500 h-1 cursor-pointer"
                  aria-label="Kadın silüeti şeffaflığı"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Hover Tooltip */}
      {hoverInfo && (
        <div
          className="pointer-events-none absolute z-30 rounded-xl bg-black/85 backdrop-blur-md border border-rose-400/40 px-2.5 py-1.5 shadow-xl"
          style={{
            left: Math.min(hoverInfo.screenX + 14, 420),
            top: Math.max(hoverInfo.screenY - 12, 60),
          }}
        >
          <div className="text-[11px] font-bold text-white">
            {hoverInfo.structure.turkishName}
          </div>
          <div className="text-[10px] text-rose-200/80 italic">
            {hoverInfo.structure.latinName}
          </div>
        </div>
      )}

      {/* Compact Bottom Legend + Selected Muscle Info Card */}
      <div className="pointer-events-none absolute bottom-3 left-3 right-3 z-10 flex flex-wrap items-end justify-between gap-2">
        <div className="pointer-events-auto flex flex-wrap items-center gap-2.5 rounded-xl bg-[#130f22]/85 backdrop-blur-md border border-white/10 px-3 py-1.5 text-[10px]">
          <span className="inline-flex items-center gap-1.5 text-rose-200 font-semibold">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow shadow-rose-500/60" />
            Birincil
          </span>
          <span className="inline-flex items-center gap-1.5 text-amber-200 font-semibold">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            Yardımcı
          </span>
          <span className="inline-flex items-center gap-1.5 text-teal-200 font-semibold">
            <span className="w-2.5 h-2.5 rounded-full bg-teal-400" />
            Destek
          </span>
        </div>

        {selectedMuscle && (
          <div className="pointer-events-auto max-w-xs rounded-2xl bg-[#161029]/95 backdrop-blur-xl border border-rose-400/40 p-3 shadow-2xl">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-white">
                  {selectedMuscle.turkishName}
                </div>
                <div className="text-[10px] text-rose-300 italic">
                  {selectedMuscle.latinName}
                </div>
              </div>
              <button
                type="button"
                onClick={onClearSelectedMuscle}
                className="p-1 rounded-lg bg-white/5 hover:bg-white/15 text-slate-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            {selectedGroup && (
              <div className="mt-2 space-y-1 text-[11px] text-slate-300">
                <div className="font-semibold text-amber-300">{selectedGroup.nameTr}</div>
                <p className="leading-snug text-slate-300/90">
                  {selectedGroup.femaleFitnessNoteTr}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
};
