import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CalendarDays, Dumbbell, Eye, Play } from 'lucide-react';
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

type MobileTab = 'program' | 'coach' | 'anatomy';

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

  // Modals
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

  // Init 3D Female Anatomy Scene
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

  // Pause background 3D render loops when hidden on mobile or inside guided workout modal
  useEffect(() => {
    const anatomyHidden = guidedOpen || (!isDesktop && mobileTab !== 'anatomy');
    sceneRef.current?.setPaused(anatomyHidden);
  }, [guidedOpen, isDesktop, mobileTab]);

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
      setMobileTab('coach');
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
        onOpenEquipment={() => setEquipmentModalOpen(true)}
        onOpenCouncil={() => setCouncilModalOpen(true)}
        onOpenIphoneGuide={() => setIphoneModalOpen(true)}
        onStartGuided={() => {
          unlockStudioAudio();
          setGuidedOpen(true);
        }}
      />

      {/* Main Content Area: Desktop 3-column Studio / Mobile Tabbed Views */}
      <main className="flex-1 min-h-0 w-full max-w-full flex relative overflow-hidden">
        {/* Column 1: Daily 30-min Program & Exercise Library */}
        <section
          className={`h-full min-w-0 max-w-full shrink-0 w-full lg:w-[330px] xl:w-[360px] ${
            isDesktop || mobileTab === 'program' ? 'block' : 'hidden'
          }`}
        >
          <DailyWorkoutSidebar
            plan={plan}
            activeExerciseId={activeExercise.id}
            completedSlotIds={completedSlotIds}
            energyMode={energyMode}
            onChangeEnergy={handleChangeEnergy}
            onSelectExercise={handleSelectExercise}
            onToggleSlotDone={handleToggleSlotDone}
            onSwapSlot={handleSwapSlot}
            onRegeneratePlan={handleRegeneratePlan}
          />
        </section>

        {/* Column 2: 3D Female Anatomy — Nereyi Çalıştırıyor? */}
        <section
          className={`relative flex-1 h-full min-w-0 bg-[#0c0a14] ${
            isDesktop || mobileTab === 'anatomy' ? 'block' : 'hidden'
          }`}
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
        </section>

        {/* Column 3: 3D Female Motion Coach (Nasıl Yapılır?) + Exercise Details */}
        <section
          className={`h-full shrink-0 w-full lg:w-[390px] xl:w-[430px] border-l border-white/10 bg-[#120e20]/95 overflow-y-auto p-3 space-y-3 ${
            isDesktop || mobileTab === 'coach' ? 'block' : 'hidden'
          }`}
        >
          <FemaleMotionStage
            exercise={activeExercise}
            prescription={activePrescription}
            paused={guidedOpen || (!isDesktop && mobileTab !== 'coach')}
            onPhaseChange={(t) => sceneRef.current?.setRepPhase(t)}
          />
          <ExerciseDetailPanel exercise={activeExercise} energyMode={energyMode} />
        </section>
      </main>

      {/* Mobile Bottom Navigation Bar */}
      {!isDesktop && (
        <nav className="safe-pb safe-px shrink-0 w-full max-w-full border-t border-white/10 bg-[#140f24]/95 backdrop-blur-xl py-1.5 grid grid-cols-4 gap-1 z-20">
          <button
            type="button"
            onClick={() => setMobileTab('program')}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[10px] font-semibold gap-0.5 ${
              mobileTab === 'program'
                ? 'bg-rose-500/20 text-rose-200'
                : 'text-slate-400'
            }`}
          >
            <CalendarDays className="w-4 h-4" />
            <span>Program</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileTab('coach')}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[10px] font-semibold gap-0.5 ${
              mobileTab === 'coach'
                ? 'bg-rose-500/20 text-rose-200'
                : 'text-slate-400'
            }`}
          >
            <Dumbbell className="w-4 h-4" />
            <span>Nasıl Yapılır</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileTab('anatomy')}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[10px] font-semibold gap-0.5 ${
              mobileTab === 'anatomy'
                ? 'bg-rose-500/20 text-rose-200'
                : 'text-slate-400'
            }`}
          >
            <Eye className="w-4 h-4" />
            <span>Nereyi Çalıştırır</span>
          </button>

          <button
            type="button"
            onClick={() => {
              unlockStudioAudio();
              setGuidedOpen(true);
            }}
            className="flex flex-col items-center justify-center py-1.5 rounded-xl text-[10px] font-bold gap-0.5 bg-gradient-to-r from-rose-500 to-amber-500 text-white"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>30 Dk Başlat</span>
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
