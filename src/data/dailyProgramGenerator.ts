import {
  CigdemExercise,
  DailySlotItem,
  DailyWorkoutPlan,
  EnergyMode,
  WorkoutPillar,
} from '../types/fitness';
import { CIGDEM_EXERCISES, getExercisesByPillar } from './cigdemExercises';

interface DayThemeSpec {
  dayNameTr: string;
  themeTitleTr: string;
  themeFocusTr: string;
  coachGreetingNoteTr: string;
  preferredFirstIds: Partial<Record<WorkoutPillar, string[]>>;
}

export const DAY_THEMES: Record<number, DayThemeSpec> = {
  1: {
    dayNameTr: 'Pazartesi',
    themeTitleTr: 'Alt Gövde & Kalça Odaklı Tüm Vücut',
    themeFocusTr: 'Kalça & Bacak Vurgulu Tam Vücut Akışı',
    coachGreetingNoteTr:
      'Haftaya güçlü bir alt gövde ve kalça aktivasyonuyla başlıyoruz Çiğdem! 30 dakikada tüm vücudunu dengeli çalıştırırken 4 kg dambıllar ve 35 bandı kalçana odakladık.',
    preferredFirstIds: {
      warmup: ['wu_band15_monster_walk', 'wu_band5_pass_through'],
      squat_lunge: ['sq_goblet_4kg', 'sq_band35_squat_pulse'],
      hinge_glute: ['hg_glute_bridge_4kg_band35', 'hg_rdl_double_4kg'],
      upper_push: ['up_arnold_press_2kg', 'up_lateral_raise_2kg'],
      upper_pull: ['pl_bent_over_row_4kg', 'pl_band5_face_pull'],
      core: ['cr_dead_bug_1kg', 'cr_suitcase_march_4kg'],
      cooldown: ['cd_band5_fullbody_stretch'],
    },
  },
  2: {
    dayNameTr: 'Salı',
    themeTitleTr: 'Üst Gövde Heykel & Dik Duruş Tüm Vücut',
    themeFocusTr: 'Omuz, Kol & Postür Vurgulu Tam Vücut',
    coachGreetingNoteTr:
      'Bugün omuz çizgini, kollarını ve sırt duruşunu parlatma günü! 2 kg çift dambıl ve 1 kg tek dambıl ile üst gövdeyi şekillendirirken alt gövdeyi de canlı tutuyoruz.',
    preferredFirstIds: {
      warmup: ['wu_1kg_halo_reach', 'wu_band5_pass_through'],
      squat_lunge: ['sq_reverse_lunge_2kg', 'sq_sumo_4kg_adductor'],
      hinge_glute: ['hg_single_leg_rdl_4kg', 'hg_band25_clamshell_abduction'],
      upper_push: ['up_lateral_raise_2kg', 'up_overhead_triceps_4kg'],
      upper_pull: ['pl_band5_face_pull', 'pl_rear_delt_fly_2kg'],
      core: ['cr_pallof_press_band15', 'cr_dead_bug_1kg'],
      cooldown: ['cd_child_pose_thoracic'],
    },
  },
  3: {
    dayNameTr: 'Çarşamba',
    themeTitleTr: 'Dinamik Akış, Sıkılaşma & Core Tüm Vücut',
    themeFocusTr: 'İnce Bel, Metabolik Akış & Tam Vücut',
    coachGreetingNoteTr:
      'Hafta ortasında kan dolaşımını hızlandıran ve merkez (Core) bölgeni sıkılaştıran akıcı bir 30 dakika hazırladım. İç bacak ve yan karın bugün çok keyifli çalışacak.',
    preferredFirstIds: {
      warmup: ['wu_bodyweight_inchworm_catcow', 'wu_band15_monster_walk'],
      squat_lunge: ['sq_sumo_4kg_adductor', 'sq_curtsy_lunge_2kg'],
      hinge_glute: ['hg_single_leg_bridge_band25', 'hg_band35_good_morning'],
      upper_push: ['up_band15_chest_fly', 'up_1kg_shoulder_scaption'],
      upper_pull: ['pl_band25_lat_pulldown', 'pl_biceps_hammer_2kg'],
      core: ['cr_suitcase_march_4kg', 'cr_pallof_press_band15'],
      cooldown: ['cd_band5_fullbody_stretch'],
    },
  },
  4: {
    dayNameTr: 'Perşembe',
    themeTitleTr: 'Arka Zincir, Bel Koruma & Kalça Tüm Vücut',
    themeFocusTr: 'Hamstring, Bel Korsesi & Sırt Vurgusu',
    coachGreetingNoteTr:
      'Bugün vücudunun arka hattını (kalça, arka bacak, sırt) güçlendirerek hem duruşunu hem bel konforunu zirveye taşıyoruz.',
    preferredFirstIds: {
      warmup: ['wu_band5_pass_through', 'wu_bodyweight_inchworm_catcow'],
      squat_lunge: ['sq_split_squat_4kg', 'sq_goblet_4kg'],
      hinge_glute: ['hg_rdl_double_4kg', 'hg_glute_bridge_4kg_band35'],
      upper_push: ['up_floor_press_4kg', 'up_arnold_press_2kg'],
      upper_pull: ['pl_band15_seated_row', 'pl_bent_over_row_4kg'],
      core: ['cr_dead_bug_1kg', 'cr_suitcase_march_4kg'],
      cooldown: ['cd_child_pose_thoracic'],
    },
  },
  5: {
    dayNameTr: 'Cuma',
    themeTitleTr: 'Güç & Direnç Kombo (Dambıl + Bant) Tüm Vücut',
    themeFocusTr: '2×4 kg + 35 Bant Hibrit Güç Tam Vücut',
    coachGreetingNoteTr:
      'Cuma enerjisi! Evdeki en güçlü ikilimiz olan 2×4 kg dambılları 25 ve 35 direnç bantlarıyla birleştirip tam vücut sıkılaşma yapıyoruz.',
    preferredFirstIds: {
      warmup: ['wu_band15_monster_walk', 'wu_1kg_halo_reach'],
      squat_lunge: ['sq_double_4kg_front_squat', 'sq_band35_squat_pulse'],
      hinge_glute: ['hg_glute_bridge_4kg_band35', 'hg_band35_good_morning'],
      upper_push: ['up_floor_press_4kg', 'up_overhead_triceps_4kg'],
      upper_pull: ['pl_bent_over_row_4kg', 'pl_band25_lat_pulldown'],
      core: ['cr_suitcase_march_4kg', 'cr_dead_bug_1kg'],
      cooldown: ['cd_band5_fullbody_stretch'],
    },
  },
  6: {
    dayNameTr: 'Cumartesi',
    themeTitleTr: 'Fonksiyonel Denge & Tek Taraf Tonlama',
    themeFocusTr: 'Sağ-Sol Simetri & Estetik Hatlar',
    coachGreetingNoteTr:
      'Hafta sonuna tek bacak ve tek kol simetri hareketleriyle zarif bir denge çalışması! Sağ ve sol tarafındaki tüm küçük farkları dengeliyoruz.',
    preferredFirstIds: {
      warmup: ['wu_1kg_halo_reach', 'wu_band15_monster_walk'],
      squat_lunge: ['sq_curtsy_lunge_2kg', 'sq_reverse_lunge_2kg'],
      hinge_glute: ['hg_single_leg_rdl_4kg', 'hg_donkey_kick_band25'],
      upper_push: ['up_1kg_shoulder_scaption', 'up_lateral_raise_2kg'],
      upper_pull: ['pl_rear_delt_fly_2kg', 'pl_biceps_hammer_2kg'],
      core: ['cr_pallof_press_band15', 'cr_dead_bug_1kg'],
      cooldown: ['cd_child_pose_thoracic'],
    },
  },
  0: {
    dayNameTr: 'Pazar',
    themeTitleTr: 'Aktif Toparlanma, Mobilite & Nazik Tüm Vücut',
    themeFocusTr: 'Bant Destekli Hafif Akış & Esneklik',
    coachGreetingNoteTr:
      'Pazar günü bedenini yormadan kan dolaşımını tazeleyen, eklemleri açan ve yeni haftaya pamuk gibi hazırlayan nazik bir tam vücut akışı.',
    preferredFirstIds: {
      warmup: ['wu_bodyweight_inchworm_catcow', 'wu_band5_pass_through'],
      squat_lunge: ['sq_band35_squat_pulse', 'sq_sumo_4kg_adductor'],
      hinge_glute: ['hg_single_leg_bridge_band25', 'hg_band25_clamshell_abduction'],
      upper_push: ['up_band15_chest_fly', 'up_1kg_shoulder_scaption'],
      upper_pull: ['pl_band5_face_pull', 'pl_band15_seated_row'],
      core: ['cr_dead_bug_1kg', 'cr_pallof_press_band15'],
      cooldown: ['cd_band5_fullbody_stretch'],
    },
  },
};

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function pickFromPillar(
  pillar: WorkoutPillar,
  preferredIds: string[],
  excludeIds: Set<string>,
  seed: number,
  variationSeed: number
): CigdemExercise {
  const pool = getExercisesByPillar(pillar).filter((e) => !excludeIds.has(e.id));
  const candidates = pool.length > 0 ? pool : getExercisesByPillar(pillar);

  if (variationSeed === 0 && preferredIds.length > 0) {
    for (const id of preferredIds) {
      const found = candidates.find((c) => c.id === id);
      if (found) return found;
    }
  }

  const idx = (seed + variationSeed) % candidates.length;
  return candidates[idx];
}

export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Generates an exact 30-minute (1800-second) Full-Body workout plan:
 * - Warmup block: 2 exercises × 120s = 240s (4 min)
 * - Main Full-Body block: 5 exercises (Squat/Lunge, Hinge/Glute, Upper Push, Upper Pull, Core)
 *   Each slot: 3 sets × (40s work + 20s rest) + 84s/set? -> 3×(40+20)=180s + 84s prep/transition?
 *   Wait: exact breakdown:
 *   Work 40s × 3 = 120s, Rest 20s × 2 = 40s, Equipment setup & transition between exercises = 104s?
 *   Better yet, super realistic & crisp timing:
 *   - 3 sets × (44s active work + 20s rest) = 192s, plus 72s setup/transition -> or:
 *   - 3 sets × (45s active work + 25s rest) = 210s + 54s = 264s (4m 24s × 5 = 22m 00s = 1320s!)
 *   - Or 3 sets × (40s active work + 20s rest) = 180s + 84s? Let's make rest = 20s between sets (2×20=40s) + 64s transition = 264s?
 *   Cleanest exact math with zero awkward numbers:
 *   Warmup: 2 × (105s work + 15s transition) = 2 × 120s = 240s (4 dk)
 *   Main (5 slots): 3 sets × (45s work + 20s rest) = 195s -> wait 3×45=135, 3×20=60 => 195s; +69s?
 *   Even cleaner:
 *   4 sets × (40s work + 20s rest) + 24s transition = 264s × 5 = 1320s (22 dk)!
 *   OR 3 sets × (50s work + 20s rest) + 54s transition!
 *   Let's check: 3 sets × 50s work + 2 × 20s rest + 74s? No, 3 × (50s work + 25s rest) + 39s = 264s.
 *   Even cleaner: 3 sets × (55s work + 25s rest) + 24s transition = 165 + 75 + 24 = 264s (4 dk 24 sn × 5 = 22 dk)!
 *   Wait: for beginners/women's home studio, 40s work + 20s rest = 60s/set!
 *   4 sets × (40s work + 20s rest) = 240s + 24s transition = 264s (4 dk 24 sn × 5 = 1320 sn = 22 dk)!
 *   Or 3 sets × (45s work + 15s rest) = 180s -> if we do 4 exercises? No, plan says 5 exercises (Squat, Hinge, Push, Pull, Core) in 22 dk = 1320 sn -> 264s per exercise:
 *   3 sets × (50s active + 25s rest) + 39s prep OR 4 sets × (40s active + 20s rest) + 24s prep!
 *   Actually 3 sets × (60s? too long) -> 4 sets × (40s active + 20s rest) + 24s setup/nefes geçişi = 264s is super clean, AND in GuidedWorkoutModal the timer counts every single second smoothly and sums to EXACTLY 1800s (30:00)!
 */
export function generateDailyWorkoutPlan(options: {
  dayIndex: number;
  energyMode: EnergyMode;
  dateKey?: string;
  variationSeed?: number;
}): DailyWorkoutPlan {
  const { dayIndex, energyMode, dateKey = getLocalDateKey(), variationSeed = 0 } = options;
  const theme = DAY_THEMES[dayIndex] ?? DAY_THEMES[1];
  const baseSeed = hashSeed(`${dateKey}-day${dayIndex}`);
  const usedIds = new Set<string>();

  const pick = (pillar: WorkoutPillar, extraOffset: number): CigdemExercise => {
    const prefs = theme.preferredFirstIds[pillar] ?? [];
    const ex = pickFromPillar(pillar, prefs, usedIds, baseSeed + extraOffset, variationSeed);
    usedIds.add(ex.id);
    return ex;
  };

  // Warmup: 2 exercises × 120s = 240s (4 min)
  const wu1 = pick('warmup', 1);
  const wu2 = pick('warmup', 2);

  // Main 5 Full-Body Pillars: 5 × 264s = 1320s (22 min)
  const m1 = pick('squat_lunge', 3);
  const m2 = pick('hinge_glute', 4);
  const m3 = pick('upper_push', 5);
  const m4 = pick('upper_pull', 6);
  const m5 = pick('core', 7);

  // Cooldown: 1 exercise × 240s = 240s (4 min)
  const cd1 = pick('cooldown', 8);

  const mainWorkSec = energyMode === 'gentle' ? 35 : energyMode === 'balanced' ? 40 : 45;
  const mainRestSec = energyMode === 'gentle' ? 25 : energyMode === 'balanced' ? 20 : 15;
  // Note: mainWorkSec + mainRestSec is ALWAYS 60s!
  // 4 sets × 60s = 240s + 24s equipment transition = 264s per main slot (5 × 264s = 1320s = 22:00)

  const slots: DailySlotItem[] = [
    {
      slotId: 'warmup_1',
      block: 'warmup',
      pillar: 'warmup',
      exercise: wu1,
      sets: 1,
      workSeconds: 105,
      restSeconds: 0,
      transitionSeconds: 15,
      totalSlotSeconds: 120,
    },
    {
      slotId: 'warmup_2',
      block: 'warmup',
      pillar: 'warmup',
      exercise: wu2,
      sets: 1,
      workSeconds: 105,
      restSeconds: 0,
      transitionSeconds: 15,
      totalSlotSeconds: 120,
    },
    ...[
      { slotId: 'main_squat', pillar: 'squat_lunge' as WorkoutPillar, exercise: m1 },
      { slotId: 'main_hinge', pillar: 'hinge_glute' as WorkoutPillar, exercise: m2 },
      { slotId: 'main_push', pillar: 'upper_push' as WorkoutPillar, exercise: m3 },
      { slotId: 'main_pull', pillar: 'upper_pull' as WorkoutPillar, exercise: m4 },
      { slotId: 'main_core', pillar: 'core' as WorkoutPillar, exercise: m5 },
    ].map((item) => ({
      slotId: item.slotId,
      block: 'main' as const,
      pillar: item.pillar,
      exercise: item.exercise,
      sets: 4,
      workSeconds: mainWorkSec,
      restSeconds: mainRestSec,
      transitionSeconds: 24,
      totalSlotSeconds: 264,
    })),
    {
      slotId: 'cooldown_1',
      block: 'cooldown',
      pillar: 'cooldown',
      exercise: cd1,
      sets: 1,
      workSeconds: 240,
      restSeconds: 0,
      transitionSeconds: 0,
      totalSlotSeconds: 240,
    },
  ];

  const totalSeconds = slots.reduce((s, x) => s + x.totalSlotSeconds, 0);

  return {
    dayIndex,
    dayNameTr: theme.dayNameTr,
    dateKey,
    themeTitleTr: theme.themeTitleTr,
    themeFocusTr: theme.themeFocusTr,
    coachGreetingNoteTr: theme.coachGreetingNoteTr,
    energyMode,
    totalSeconds,
    slots,
  };
}

export function swapExerciseInPlan(
  plan: DailyWorkoutPlan,
  slotId: string
): DailyWorkoutPlan {
  const targetSlot = plan.slots.find((s) => s.slotId === slotId);
  if (!targetSlot) return plan;

  const currentIds = new Set(plan.slots.map((s) => s.exercise.id));
  const pool = getExercisesByPillar(targetSlot.pillar);
  const unused = pool.filter((e) => !currentIds.has(e.id));
  const candidates =
    unused.length > 0
      ? unused
      : pool.filter((e) => e.id !== targetSlot.exercise.id);

  if (candidates.length === 0) return plan;

  const currentIdx = pool.findIndex((e) => e.id === targetSlot.exercise.id);
  let nextExercise = candidates[0];
  for (let offset = 1; offset <= pool.length; offset++) {
    const probe = pool[(currentIdx + offset) % pool.length];
    if (candidates.some((c) => c.id === probe.id)) {
      nextExercise = probe;
      break;
    }
  }

  return {
    ...plan,
    slots: plan.slots.map((s) =>
      s.slotId === slotId ? { ...s, exercise: nextExercise } : s
    ),
  };
}

export function getAllExercisesCount(): number {
  return CIGDEM_EXERCISES.length;
}
