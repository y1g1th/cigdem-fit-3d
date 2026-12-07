import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CalendarDays, Dumbbell, Play } from 'lucide-react';
import {
  AnatomyStructureRecord,
  CameraPresetId,
  CigdemExercise,
  DailyWorkoutPlan,
  EnergyMode,
} from './types/fitness';
import {
  generateDailyWorkoutPlan,
  getLocalDateKey,
  swapExerciseInPlan,
} from './data/dailyProgramGenerator';
import {
  AnatomyViewMode,
  FemaleAnatomySceneManager,
  HoverInfo,
} from './scene/FemaleAnatomySceneManager';
import { TopWellnessHeader } from './components/TopWellnessHeader';
import { DailyWorkoutSidebar } from './components/DailyWorkoutSidebar';
import { AnatomyViewportHUD } from './components/AnatomyViewportHUD';
import { FemaleMotionStage } from './components/FemaleMotionStage';
import { ExerciseDetailPanel } from './components/ExerciseDetailPanel';
import { GuidedWorkoutModal, unlockStudioAudio } from './components/GuidedWorkoutModal';
import { EquipmentInventoryModal } from './components/EquipmentInventoryModal';
import { ExpertCouncilModal } from './components/ExpertCouncilModal';
import { IphoneInstallModal } from './components/IphoneInstallModal';

const STORAGE_KEY = 'cigdem_fit_3d_history_v1';

interface HistoryState {
  completedDates: string[];
  completedSlotsByDate: Record<string, string[]>;
  energyMode: EnergyMode;
}

function loadHistory(): HistoryState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        completedDates: Array.isArray(parsed.completedDates) ? parsed.completedDates : [],
        completedSlotsByDate: parsed.completedSlotsByDate ?? {},
        energyMode: parsed.energyMode ?? 'balanced',
      };
    }
  } catch {
    // ignore
  }
  return {
    completedDates: [],
    completedSlotsByDate: {},
    energyMode: 'balanced',
  };
}

type MobileTab = 'program' | 'exercise';
type StageTab = 'coach' | 'anatomy';

export const App: React.FC = () => {
  const initialHistory = useRef(loadHistory());
  const todayKey = getLocalDateKey();

  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(() => new Date().getDay());
  const [energyMode, setEnergyMode] = useState<EnergyMode>(initialHistory.current.energyMode);
  const [variationSeed, setVariationSeed] = useState(0);
  const [plan, setPlan] = useState<DailyWorkoutPlan>(() =>
    generateDailyWorkoutPlan({
      dayIndex: new Date().getDay(),
      energyMode: initialHistory.current.energyMode,
      dateKey: todayKey,
      variationSeed: 0,
    })
  );

  const [activeExercise, setActiveExercise] = useState<CigdemExercise>(
    () => plan.slots[2]?.exercise ?? plan.slots[0].exercise
  );
  const [completedDates, setCompletedDates] = useState<string[]>(
    initialHistory.current.completedDates
  );
  const [completedSlotsByDate, setCompletedSlotsByDate] = useState<Record<string, string[]>>(
    initialHistory.current.completedSlotsByDate
  );

  const [mobileTab, setMobileTab] = useState<MobileTab>('program');
  const [stageTab, setStageTab] = useState<StageTab>('coach');
  const [studioSplitMode, setStudioSplitMode] = useState(false);
  const [isDesktop, setIsDesktop] = useState<boolean>(() => window.innerWidth >= 1024);

  // 3D Anatomy scene state
  const anatomyViewportRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<FemaleAnatomySceneManager | null>(null);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [loadError, setLoadError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<AnatomyViewMode>('exercise_heatmap');
  const [skinOpacity, setSkinOpacity] = useState(0.24);
  const [skeletonVisible, setSkeletonVisible] = useState(true);
  const [autoRotate, setAutoRotate] = useState(false);
  const [hoverInfo, setHoverInfo] = useState<HoverInfo | null>(null);
  const [selectedMuscle, setSelectedMuscle] = useState<AnatomyStructureRecord | null>(null);

  // Modals (hosted in Gelişmiş menu)
  const [guidedOpen, setGuidedOpen] = useState(false);
  const [equipmentModalOpen, setEquipmentModalOpen] = useState(false);
  const [councilModalOpen, setCouncilModalOpen] = useState(false);
  const [iphoneModalOpen, setIphoneModalOpen] = useState(false);

  // Save history
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          completedDates,
          completedSlotsByDate,
          energyMode,
        } satisfies HistoryState)
      );
    } catch {
      // ignore
    }
  }, [completedDates, completedSlotsByDate, energyMode]);

  // Responsive listener
  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 1024);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Init 3D Female Anatomy Scene (always mounted, never reloads GLB on tab switch)
  useEffect(() => {
    const el = anatomyViewportRef.current;
    if (!el) return;
    const manager = new FemaleAnatomySceneManager(el, {
      onLoadProgress: (state, err) => {
        setLoadState(state);
        if (err) setLoadError(err);
      },
      onSelectMuscle: (structure) => {
        setSelectedMuscle(structure);
      },
      onHoverMuscle: (hover) => {
        setHoverInfo(hover);
      },
    });
    sceneRef.current = manager;
    manager.setActiveExercise(activeExercise, true);
    manager.setProgramSlots(plan.slots);
    return () => {
      manager.dispose();
      sceneRef.current = null;
    };
  }, []);

  const showSplitStudio = isDesktop && studioSplitMode;
  const anatomyVisible = showSplitStudio
    ? !guidedOpen
    : !guidedOpen && (isDesktop || mobileTab === 'exercise') && stageTab === 'anatomy';
  const coachVisible = showSplitStudio
    ? !guidedOpen
    : !guidedOpen && (isDesktop || mobileTab === 'exercise') && stageTab === 'coach';

  // Pause background 3D render loops when hidden
  useEffect(() => {
    sceneRef.current?.setPaused(!anatomyVisible);
    if (anatomyVisible) {
      requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
    }
  }, [anatomyVisible]);

  // Regenerate plan when day / energy / variation changes
  const rebuildPlan = useCallback(
    (day: number, mode: EnergyMode, seed: number) => {
      const next = generateDailyWorkoutPlan({
        dayIndex: day,
        energyMode: mode,
        dateKey: todayKey,
        variationSeed: seed,
      });
      setPlan(next);
      const firstMain = next.slots.find((s) => s.block === 'main')?.exercise ?? next.slots[0].exercise;
      setActiveExercise(firstMain);
      sceneRef.current?.setProgramSlots(next.slots);
      sceneRef.current?.setActiveExercise(firstMain, true);
    },
    [todayKey]
  );

  const handleSelectDay = (day: number) => {
    setSelectedDayIndex(day);
    rebuildPlan(day, energyMode, variationSeed);
  };

  const handleChangeEnergy = (mode: EnergyMode) => {
    setEnergyMode(mode);
    rebuildPlan(selectedDayIndex, mode, variationSeed);
  };

  const handleRegeneratePlan = () => {
    const nextSeed = variationSeed + 1;
    setVariationSeed(nextSeed);
    rebuildPlan(selectedDayIndex, energyMode, nextSeed);
  };

  const handleSwapSlot = (slotId: string) => {
    const next = swapExerciseInPlan(plan, slotId);
    setPlan(next);
    sceneRef.current?.setProgramSlots(next.slots);
    const swapped = next.slots.find((s) => s.slotId === slotId);
    if (swapped) {
      setActiveExercise(swapped.exercise);
      sceneRef.current?.setActiveExercise(swapped.exercise, true);
    }
  };

  const handleSelectExercise = (ex: CigdemExercise, jumpToMobileStage = false) => {
    setActiveExercise(ex);
    setViewMode('exercise_heatmap');
    sceneRef.current?.setViewMode('exercise_heatmap');
    sceneRef.current?.setActiveExercise(ex, true);
    if (!isDesktop && jumpToMobileStage) {
      setMobileTab('exercise');
    }
  };

  const planDateSlotKey = `${todayKey}_d${selectedDayIndex}`;
  const completedSlotIds = completedSlotsByDate[planDateSlotKey] ?? [];

  const handleToggleSlotDone = (slotId: string) => {
    setCompletedSlotsByDate((prev) => {
      const cur = prev[planDateSlotKey] ?? [];
      const nextList = cur.includes(slotId)
        ? cur.filter((x) => x !== slotId)
        : [...cur, slotId];
      if (nextList.length === plan.slots.length && !completedDates.includes(todayKey)) {
        setCompletedDates((d) => [...d, todayKey]);
      }
      return { ...prev, [planDateSlotKey]: nextList };
    });
  };

  const handleCompleteGuidedWorkout = useCallback(
    (slotIds: string[]) => {
      setCompletedSlotsByDate((prev) => ({ ...prev, [planDateSlotKey]: slotIds }));
      setCompletedDates((d) => (d.includes(todayKey) ? d : [...d, todayKey]));
    },
    [planDateSlotKey, todayKey]
  );

  const activePrescription = activeExercise.energyPrescriptions[energyMode];
  const todayCompleted = completedDates.includes(todayKey);

  return (
    <div className="h-full w-full max-w-full flex flex-col bg-[#0c0a14] text-slate-100 overflow-hidden">
      <TopWellnessHeader
        selectedDayIndex={selectedDayIndex}
        onSelectDay={handleSelectDay}
        energyMode={energyMode}
        onChangeEnergy={handleChangeEnergy}
        streakCount={completedDates.length}
        todayCompleted={todayCompleted}
        studioSplitMode={studioSplitMode}
        onToggleStudioSplitMode={() => setStudioSplitMode((v) => !v)}
        onOpenEquipment={() => setEquipmentModalOpen(true)}
        onOpenCouncil={() => setCouncilModalOpen(true)}
        onOpenIphoneGuide={() => setIphoneModalOpen(true)}
        onStartGuided={() => {
          unlockStudioAudio();
          setGuidedOpen(true);
        }}
      />

      {/* Main Content Area: Calm 2-Panel Focus Mode (or optional 3-Column Studio) */}
      <main className="flex-1 min-h-0 w-full max-w-full flex relative overflow-hidden">
        {/* Left Panel: Daily 30-min Program */}
        <section
          className={`h-full min-w-0 max-w-full shrink-0 w-full lg:w-[340px] xl:w-[370px] ${
            isDesktop || mobileTab === 'program' ? 'block' : 'hidden'
          }`}
        >
          <DailyWorkoutSidebar
            plan={plan}
            activeExerciseId={activeExercise.id}
            completedSlotIds={completedSlotIds}
            onSelectExercise={handleSelectExercise}
            onToggleSlotDone={handleToggleSlotDone}
            onSwapSlot={handleSwapSlot}
            onRegeneratePlan={handleRegeneratePlan}
          />
        </section>

        {/* Right / Main 3D Exercise Stage Container */}
        <section
          className={`flex-1 min-w-0 h-full flex flex-col overflow-hidden bg-[#0c0a14] ${
            isDesktop || mobileTab === 'exercise' ? 'flex' : 'hidden'
          }`}
        >
          {/* Focus Mode 2-Pill View Switcher: 3B Nasıl Yapılır | Çalışan Kaslar */}
          {!showSplitStudio && (
            <div className="shrink-0 px-3 py-2 border-b border-white/10 bg-[#120e21]/90 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 bg-black/40 border border-white/10 rounded-xl p-1 flex-1 max-w-md">
                <button
                  type="button"
                  onClick={() => setStageTab('coach')}
                  className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition ${
                    stageTab === 'coach'
                      ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  3B Nasıl Yapılır
                </button>
                <button
                  type="button"
                  onClick={() => setStageTab('anatomy')}
                  className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition ${
                    stageTab === 'anatomy'
                      ? 'bg-gradient-to-r from-rose-500 to-amber-500 text-white shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Çalışan Kaslar (3B Anatomi)
                </button>
              </div>

              <span className="hidden xl:inline-block text-[11px] font-semibold text-rose-200/80 truncate max-w-xs">
                {activeExercise.nameTr}
              </span>
            </div>
          )}

          {/* Stage Body */}
          <div className="relative flex-1 min-h-0 flex overflow-hidden">
            {/* 3D Female Anatomy Canvas (Always mounted inside layout so GLB never reloads) */}
            <div
              className={
                showSplitStudio
                  ? 'relative flex-1 h-full min-w-0 bg-[#0c0a14]'
                  : `absolute inset-0 bg-[#0c0a14] transition-opacity duration-150 ${
                      stageTab === 'anatomy'
                        ? 'opacity-100 z-10'
                        : 'opacity-0 pointer-events-none -z-10'
                    }`
              }
            >
              <div ref={anatomyViewportRef} className="w-full h-full" />
              <AnatomyViewportHUD
                loadState={loadState}
                loadError={loadError}
                activeExercise={activeExercise}
                viewMode={viewMode}
                onChangeViewMode={(mode) => {
                  setViewMode(mode);
                  sceneRef.current?.setViewMode(mode);
                }}
                skinOpacity={skinOpacity}
                onChangeSkinOpacity={(v) => {
                  setSkinOpacity(v);
                  sceneRef.current?.setSkinOpacity(v);
                }}
                skeletonVisible={skeletonVisible}
                onToggleSkeleton={() => {
                  const next = !skeletonVisible;
                  setSkeletonVisible(next);
                  sceneRef.current?.setSkeletonVisible(next);
                }}
                autoRotate={autoRotate}
                onToggleAutoRotate={() => {
                  const next = !autoRotate;
                  setAutoRotate(next);
                  sceneRef.current?.setAutoRotate(next);
                }}
                onCameraPreset={(p: CameraPresetId) => sceneRef.current?.setCameraPreset(p)}
                hoverInfo={hoverInfo}
                selectedMuscle={selectedMuscle}
                onClearSelectedMuscle={() => setSelectedMuscle(null)}
              />
            </div>

            {/* 3D Female Motion Coach + Details */}
            {(showSplitStudio || stageTab === 'coach') && (
              <div
                className={
                  showSplitStudio
                    ? 'h-full shrink-0 w-[400px] xl:w-[440px] border-l border-white/10 bg-[#120e20]/95 overflow-y-auto p-3 space-y-3 z-20'
                    : 'w-full h-full overflow-y-auto p-3 sm:p-4 bg-[#120e20]/95 z-20'
                }
              >
                <div className={showSplitStudio ? 'space-y-3' : 'max-w-3xl mx-auto space-y-3'}>
                  <FemaleMotionStage
                    exercise={activeExercise}
                    prescription={activePrescription}
                    paused={!coachVisible}
                    onPhaseChange={(t) => sceneRef.current?.setRepPhase(t)}
                  />
                  <ExerciseDetailPanel exercise={activeExercise} energyMode={energyMode} />
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Calm Mobile Bottom Navigation: Programım | 3B Egzersiz | 30 Dk Başlat */}
      {!isDesktop && (
        <nav className="safe-pb safe-px shrink-0 w-full max-w-full border-t border-white/10 bg-[#140f24]/95 backdrop-blur-xl py-1.5 grid grid-cols-3 gap-1.5 z-20">
          <button
            type="button"
            onClick={() => setMobileTab('program')}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-semibold gap-0.5 ${
              mobileTab === 'program'
                ? 'bg-rose-500/20 text-rose-200 border border-rose-400/30'
                : 'text-slate-400'
            }`}
          >
            <CalendarDays className="w-4 h-4" />
            <span>Programım</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileTab('exercise')}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-semibold gap-0.5 ${
              mobileTab === 'exercise'
                ? 'bg-rose-500/20 text-rose-200 border border-rose-400/30'
                : 'text-slate-400'
            }`}
          >
            <Dumbbell className="w-4 h-4" />
            <span>3B Egzersiz</span>
          </button>

          <button
            type="button"
            onClick={() => {
              unlockStudioAudio();
              setGuidedOpen(true);
            }}
            className="flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-bold gap-0.5 bg-gradient-to-r from-rose-500 to-amber-500 text-white shadow-lg shadow-rose-500/25"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Başlat</span>
          </button>
        </nav>
      )}

      {/* Modals */}
      <GuidedWorkoutModal
        open={guidedOpen}
        plan={plan}
        onClose={() => setGuidedOpen(false)}
        onCompleteWorkout={handleCompleteGuidedWorkout}
      />
      <EquipmentInventoryModal
        open={equipmentModalOpen}
        onClose={() => setEquipmentModalOpen(false)}
      />
      <ExpertCouncilModal
        open={councilModalOpen}
        onClose={() => setCouncilModalOpen(false)}
      />
      <IphoneInstallModal
        open={iphoneModalOpen}
        onClose={() => setIphoneModalOpen(false)}
      />
    </div>
  );
};
