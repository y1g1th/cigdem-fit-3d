export type MuscleGroupId =
  | 'glutes'
  | 'hamstrings'
  | 'quadriceps'
  | 'adductors'
  | 'calves_shins'
  | 'hip_flexors'
  | 'erector_spinae'
  | 'abs_core'
  | 'obliques'
  | 'lats'
  | 'upper_back_traps'
  | 'deltoids'
  | 'rotator_cuff_serratus'
  | 'chest'
  | 'biceps_triceps'
  | 'forearms_grip';

export type ActivationRole = 'primary' | 'synergist' | 'stabilizer';

export type TissueKind = 'muscle' | 'tendon' | 'bone' | 'cartilage' | 'disc';

export type LayerDepth = 'superficial' | 'deep';

export type CameraPresetId =
  | 'anterior'
  | 'posterior'
  | 'lateral_left'
  | 'lateral_right'
  | 'upper_front'
  | 'upper_back'
  | 'lower_front'
  | 'lower_back';

export type EnergyMode = 'gentle' | 'balanced' | 'energetic';

export type EquipmentId =
  | 'db_1kg_single'
  | 'db_2kg_pair'
  | 'db_4kg_pair'
  | 'band_5'
  | 'band_15'
  | 'band_25'
  | 'band_35';

export type WorkoutPillar =
  | 'warmup'
  | 'squat_lunge'
  | 'hinge_glute'
  | 'upper_push'
  | 'upper_pull'
  | 'core'
  | 'cooldown';

export type MotionArchetype =
  | 'goblet_or_rack_squat'
  | 'lunge_pattern'
  | 'hip_hinge_rdl'
  | 'glute_bridge_floor'
  | 'standing_glute_iso'
  | 'overhead_press'
  | 'lateral_and_rear_raise'
  | 'overhead_triceps'
  | 'bent_over_row'
  | 'band_upper_pull'
  | 'band_chest_press'
  | 'biceps_curl'
  | 'core_standing'
  | 'core_and_stretch_mat';

export type BandPlacement =
  | 'none'
  | 'thigh_loop'
  | 'under_feet'
  | 'single_foot_stretch'
  | 'high_anchor'
  | 'front_anchor'
  | 'behind_back'
  | 'hands_pullapart'
  | 'ankle_loop';

export interface AnatomyStructureRecord {
  id: string;
  meshName: string;
  fmaId: string | null;
  englishName: string;
  latinName: string;
  turkishName: string;
  tissue: TissueKind;
  upstreamGroup: string;
  layerDepth: LayerDepth;
  groupId: MuscleGroupId | null;
  side: 'left' | 'right' | 'bilateral' | 'midline';
  worldCenter: [number, number, number];
  worldBounds: {
    min: [number, number, number];
    max: [number, number, number];
  };
  descriptionTr: string;
}

export interface MuscleGroupRecord {
  id: MuscleGroupId;
  nameTr: string;
  nameLat: string;
  zoneLabelTr: string;
  accentHex: string;
  originTr: string;
  insertionTr: string;
  actionsTr: string[];
  femaleFitnessNoteTr: string;
  defaultCameraPreset: CameraPresetId;
}

export interface MuscleActivation {
  groupId: MuscleGroupId;
  role: ActivationRole;
  emgPercent: number;
  benefitTr: string;
}

export interface MotionPhase {
  name: string;
  cue: string;
  breathing: string;
  startT: number;
  endT: number;
}

export interface ExerciseMistake {
  mistake: string;
  fix: string;
}

export interface EnergyPrescription {
  equipmentLabelTr: string;
  repsOrTimeTr: string;
  tempoTr: string;
  restSec: number;
  dumbbellKg: 0 | 1 | 2 | 4;
  dumbbellCount: 0 | 1 | 2;
  bandLevel: 0 | 5 | 15 | 25 | 35;
}

export interface CigdemExercise {
  id: string;
  nameTr: string;
  subtitleTr: string;
  pillar: WorkoutPillar;
  pillarLabelTr: string;
  equipmentIds: EquipmentId[];
  equipmentSummaryTr: string;
  energyPrescriptions: Record<EnergyMode, EnergyPrescription>;
  muscleActivation: MuscleActivation[];
  motionConfig: {
    archetype: MotionArchetype;
    variant?: string;
    dumbbellKg: 0 | 1 | 2 | 4;
    dumbbellCount: 0 | 1 | 2;
    bandLevel: 0 | 5 | 15 | 25 | 35;
    bandPlacement: BandPlacement;
    cycleSeconds: number;
  };
  phases: MotionPhase[];
  stepsTr: string[];
  mistakesTr: ExerciseMistake[];
  cigdemCoachTipTr: string;
  cameraPreset: CameraPresetId;
}

export interface DailySlotItem {
  slotId: string;
  block: 'warmup' | 'main' | 'cooldown';
  pillar: WorkoutPillar;
  exercise: CigdemExercise;
  sets: number;
  workSeconds: number;
  restSeconds: number;
  transitionSeconds: number;
  totalSlotSeconds: number;
}

export interface DailyWorkoutPlan {
  dayIndex: number; // 0 = Pazar .. 6 = Cumartesi
  dayNameTr: string;
  dateKey: string;
  themeTitleTr: string;
  themeFocusTr: string;
  coachGreetingNoteTr: string;
  energyMode: EnergyMode;
  totalSeconds: number; // Always 1800 (30 dk)
  slots: DailySlotItem[];
}

export interface EquipmentItemSpec {
  id: EquipmentId;
  nameTr: string;
  shortLabelTr: string;
  quantity: number;
  detailTr: string;
  roleTr: string;
  colorHex: string;
}

export interface CouncilPersona {
  id: string;
  name: string;
  title: string;
  specialty: string;
  avatarCode: string;
  accentColor: string;
  keyDecisions: string[];
  architecturalImpact: string;
}
