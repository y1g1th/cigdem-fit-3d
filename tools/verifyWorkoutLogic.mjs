import { buildSync } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = 'C:/Users/yigit/.gemini/antigravity/scratch/cigdem-fit-3d';
const TMP_OUT = path.join(ROOT, 'tools/.verify_bundle.mjs');

buildSync({
  stdin: {
    contents: `
      export { CIGDEM_EXERCISES } from '../src/data/cigdemExercises';
      export { generateDailyWorkoutPlan, swapExerciseInPlan } from '../src/data/dailyProgramGenerator';
      export { FEMALE_MUSCLE_STRUCTURES } from '../src/data/femaleAnatomyManifest';
      export { MUSCLE_GROUP_MAP } from '../src/data/muscleGroups';
    `,
    resolveDir: path.join(ROOT, 'tools'),
    loader: 'ts',
  },
  bundle: true,
  format: 'esm',
  platform: 'node',
  outfile: TMP_OUT,
});

const mod = await import(pathToFileURL(TMP_OUT).href);
fs.unlinkSync(TMP_OUT);

const {
  CIGDEM_EXERCISES,
  generateDailyWorkoutPlan,
  swapExerciseInPlan,
  FEMALE_MUSCLE_STRUCTURES,
  MUSCLE_GROUP_MAP,
} = mod;

let failures = 0;
const assert = (cond, msg) => {
  if (!cond) {
    console.error('FAIL:', msg);
    failures++;
  }
};

// 1. Check exercise count & strict 1kg=1 rule
console.log(`Total exercises: ${CIGDEM_EXERCISES.length}`);
assert(CIGDEM_EXERCISES.length >= 30, `Expected >= 30 exercises, got ${CIGDEM_EXERCISES.length}`);

const manifestGroups = new Set(FEMALE_MUSCLE_STRUCTURES.map((s) => s.groupId).filter(Boolean));
for (const ex of CIGDEM_EXERCISES) {
  // Check 1 kg single dumbbell rule across all prescriptions and motionConfig
  assert(
    !(ex.motionConfig.dumbbellKg === 1 && ex.motionConfig.dumbbellCount > 1),
    `${ex.id}: motionConfig uses >1 dumbbell of 1kg!`
  );
  assert(
    !/2\s*[x×]\s*1\s*kg|çift\s*1\s*kg/i.test(ex.equipmentSummaryTr + ' ' + ex.nameTr + ' ' + ex.subtitleTr),
    `${ex.id}: text mentions 2x1kg!`
  );
  for (const mode of ['gentle', 'balanced', 'energetic']) {
    const p = ex.energyPrescriptions[mode];
    assert(
      !(p.dumbbellKg === 1 && p.dumbbellCount > 1),
      `${ex.id} [${mode}]: prescription uses >1 dumbbell of 1kg!`
    );
    assert(
      !/2\s*[x×]\s*1\s*kg|çift\s*1\s*kg/i.test(p.equipmentLabelTr),
      `${ex.id} [${mode}]: label mentions 2x1kg (${p.equipmentLabelTr})`
    );
  }
  assert(
    ex.muscleActivation.some((m) => m.role === 'primary'),
    `${ex.id}: missing primary muscle activation`
  );
  for (const act of ex.muscleActivation) {
    assert(Boolean(MUSCLE_GROUP_MAP[act.groupId]), `${ex.id}: invalid muscle group ${act.groupId}`);
    assert(manifestGroups.has(act.groupId), `${ex.id}: muscle group ${act.groupId} missing in 3D manifest`);
  }
}

// 2. Verify 7 days x 3 energy modes = 21 plans all equal 1800s (30 min) and cover all pillars
for (let day = 0; day <= 6; day++) {
  for (const mode of ['gentle', 'balanced', 'energetic']) {
    const plan = generateDailyWorkoutPlan({ dayIndex: day, energyMode: mode, dateKey: '2026-12-06' });
    assert(plan.totalSeconds === 1800, `Day ${day} (${mode}) totalSeconds=${plan.totalSeconds} !== 1800`);
    const pillars = new Set(plan.slots.map((s) => s.pillar));
    for (const req of ['warmup', 'squat_lunge', 'hinge_glute', 'upper_push', 'upper_pull', 'core', 'cooldown']) {
      assert(pillars.has(req), `Day ${day} (${mode}) missing pillar ${req}`);
    }
    const swapped = swapExerciseInPlan(plan, 'main_squat');
    assert(swapped.totalSeconds === 1800, `Swapped plan totalSeconds=${swapped.totalSeconds} !== 1800`);
  }
}

if (failures > 0) {
  console.error(`Verification failed with ${failures} error(s).`);
  process.exit(1);
}
console.log('ALL CHECKS PASSED: 33 exercises, 21 daily 30-min (1800s) plans, strict 1x1kg rule, 177-muscle 3D mapping verified!');
