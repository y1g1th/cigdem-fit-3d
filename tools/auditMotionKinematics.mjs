import { build } from 'esbuild';
import * as THREE from 'three';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import fs from 'node:fs';

const rootDir = path.resolve(import.meta.dirname, '..');
const scratchOut = path.join(rootDir, 'node_modules', '.cache', 'audit_bundle.mjs');
fs.mkdirSync(path.dirname(scratchOut), { recursive: true });

await build({
  stdin: {
    contents: `
      export * from './src/scene/femaleCoachKinematics.ts';
      export { CIGDEM_EXERCISES } from './src/data/cigdemExercises.ts';
    `,
    resolveDir: rootDir,
    loader: 'ts',
  },
  bundle: true,
  format: 'esm',
  platform: 'node',
  external: ['three'],
  outfile: scratchOut,
});

const mod = await import(pathToFileURL(scratchOut).href);
const { CIGDEM_EXERCISES, buildFemaleAthleteRig, applyFemaleExercisePose, isFloorExercise } = mod;

const scene = new THREE.Scene();
const rig = buildFemaleAthleteRig(scene);

const v = new THREE.Vector3();
const v2 = new THREE.Vector3();
const wp = (obj) => {
  obj.getWorldPosition(v);
  return { x: v.x, y: v.y, z: v.z };
};

let totalFrames = 0;
const failures = [];
const warnings = [];

const checkFinite = (label, p, exId, t) => {
  if (!Number.isFinite(p.x) || !Number.isFinite(p.y) || !Number.isFinite(p.z)) {
    failures.push(`${exId} @t=${t.toFixed(2)}: NaN in ${label}`);
  }
};

for (const ex of CIGDEM_EXERCISES) {
  const frames = [];
  for (let i = 0; i < 20; i++) {
    const t = i * 0.05;
    totalFrames++;
    applyFemaleExercisePose(rig, ex, t, ex.motionConfig.dumbbellCount);

    const joints = {
      pelvis: wp(rig.pelvis),
      chest: wp(rig.chest),
      head: wp(rig.head),
      lShoulder: wp(rig.lArm),
      rShoulder: wp(rig.rArm),
      lElbow: wp(rig.lElbow),
      rElbow: wp(rig.rElbow),
      lHand: wp(rig.lHandMount),
      rHand: wp(rig.rHandMount),
      lHip: wp(rig.lHip),
      rHip: wp(rig.rHip),
      lKnee: wp(rig.lKnee),
      rKnee: wp(rig.rKnee),
      lAnkle: wp(rig.lAnkle),
      rAnkle: wp(rig.rAnkle),
      lSole: wp(rig.lFootSoleAnchor),
      rSole: wp(rig.rFootSoleAnchor),
    };

    for (const [name, p] of Object.entries(joints)) {
      checkFinite(name, p, ex.id, t);
      if (name === 'lSole' || name === 'rSole') {
        if (p.y < -0.008) {
          failures.push(`${ex.id} @t=${t.toFixed(2)}: ${name}.y=${p.y.toFixed(4)} sunk below floor`);
        }
      } else if (p.y < 0.003) {
        failures.push(`${ex.id} @t=${t.toFixed(2)}: ${name}.y=${p.y.toFixed(4)} penetrated floor`);
      }
    }

    const supports = [
      joints.lSole.y,
      joints.rSole.y,
      joints.lAnkle.y,
      joints.rAnkle.y,
      joints.lKnee.y,
      joints.rKnee.y,
      joints.pelvis.y,
      (joints.lShoulder.y + joints.rShoulder.y) * 0.5,
      joints.lHand.y,
      joints.rHand.y,
    ];
    const minSupportY = Math.min(...supports);
    if (minSupportY > 0.115) {
      failures.push(`${ex.id} @t=${t.toFixed(2)}: hovering in mid-air (minSupportY=${minSupportY.toFixed(4)})`);
    }

    // Check bone length integrity
    const legL = v.set(joints.lHip.x, joints.lHip.y, joints.lHip.z).distanceTo(
      v2.set(joints.lKnee.x, joints.lKnee.y, joints.lKnee.z)
    );
    if (Math.abs(legL - 0.385) > 0.004) {
      failures.push(`${ex.id} @t=${t.toFixed(2)}: lThigh length corrupted=${legL.toFixed(4)}`);
    }

    // Warn on dumbbell overlap if 2 dumbbells too close
    if (ex.motionConfig.dumbbellCount === 2) {
      const handSep = Math.hypot(
        joints.lHand.x - joints.rHand.x,
        joints.lHand.y - joints.rHand.y,
        joints.lHand.z - joints.rHand.z
      );
      if (handSep < 0.08) {
        warnings.push(`${ex.id} @t=${t.toFixed(2)}: 2 dumbbells close (sep=${handSep.toFixed(3)})`);
      }
    }

    frames.push(joints);
  }

  // Exercise-specific biomechanical assertions
  if (ex.motionConfig.archetype === 'glute_bridge_floor') {
    const shYs = frames.map((f) => (f.lShoulder.y + f.rShoulder.y) * 0.5);
    const lAnkYs = frames.map((f) => f.lAnkle.y);
    const pelYs = frames.map((f) => f.pelvis.y);
    const shVar = Math.max(...shYs) - Math.min(...shYs);
    const ankVar = Math.max(...lAnkYs) - Math.min(...lAnkYs);
    const pelLift = Math.max(...pelYs) - Math.min(...pelYs);

    if (shVar > 0.003 || Math.max(...shYs) > 0.115) {
      failures.push(`${ex.id}: bridge shoulders lifted/shifted (maxY=${Math.max(...shYs).toFixed(4)}, var=${shVar.toFixed(4)})`);
    }
    if (ankVar > 0.003) {
      failures.push(`${ex.id}: bridge ankles not pinned (var=${ankVar.toFixed(4)})`);
    }
    if (pelLift < 0.16) {
      failures.push(`${ex.id}: bridge pelvis lift too small (${pelLift.toFixed(4)}m)`);
    }
  }

  if (ex.motionConfig.variant === 'cat_cow') {
    const lHandYs = frames.map((f) => f.lHand.y);
    const rHandYs = frames.map((f) => f.rHand.y);
    const handVar = Math.max(
      Math.max(...lHandYs) - Math.min(...lHandYs),
      Math.max(...rHandYs) - Math.min(...rHandYs)
    );
    const kneeMaxY = Math.max(...frames.map((f) => f.lKnee.y));
    if (handVar > 0.003 || Math.max(...lHandYs) > 0.05) {
      failures.push(`${ex.id}: cat_cow hands lifted (var=${handVar.toFixed(4)}, max=${Math.max(...lHandYs).toFixed(4)})`);
    }
    if (kneeMaxY > 0.09) {
      failures.push(`${ex.id}: cat_cow knees lifted off mat (maxKneeY=${kneeMaxY.toFixed(4)})`);
    }
  }

  if (ex.motionConfig.variant === 'donkey_kick') {
    const lHandMaxY = Math.max(...frames.map((f) => f.lHand.y));
    const lKneeMaxY = Math.max(...frames.map((f) => f.lKnee.y));
    const rAnkleLift = Math.max(...frames.map((f) => f.rAnkle.y)) - Math.min(...frames.map((f) => f.rAnkle.y));
    if (lHandMaxY > 0.05) {
      failures.push(`${ex.id}: donkey_kick hands off mat (maxY=${lHandMaxY.toFixed(4)})`);
    }
    if (lKneeMaxY > 0.09) {
      failures.push(`${ex.id}: donkey_kick stance knee off mat (maxY=${lKneeMaxY.toFixed(4)})`);
    }
    if (rAnkleLift < 0.45) {
      failures.push(`${ex.id}: donkey_kick heel lift insufficient (${rAnkleLift.toFixed(4)})`);
    }
  }

  if (ex.motionConfig.variant === 'band_hamstring_stretch') {
    const rAnkMaxY = Math.max(...frames.map((f) => f.rAnkle.y));
    const lAnkMaxY = Math.max(...frames.map((f) => f.lAnkle.y));
    if (rAnkMaxY > 0.07) {
      failures.push(`${ex.id}: resting right heel not on mat (maxAnkY=${rAnkMaxY.toFixed(4)})`);
    }
    if (lAnkMaxY < 0.7) {
      failures.push(`${ex.id}: stretched left leg didn't lift cleanly (maxY=${lAnkMaxY.toFixed(4)})`);
    }
  }

  if (ex.motionConfig.variant === 'standing_kickback') {
    const lSoleVar = Math.max(...frames.map((f) => f.lSole.y)) - Math.min(...frames.map((f) => f.lSole.y));
    if (lSoleVar > 0.003) {
      failures.push(`${ex.id}: standing leg drifted (var=${lSoleVar.toFixed(4)})`);
    }
  }

  // Verify isFloorExercise returns boolean cleanly
  const _floor = isFloorExercise(ex);
  if (typeof _floor !== 'boolean') failures.push(`${ex.id}: isFloorExercise invalid`);
}

console.log(`Audited ${CIGDEM_EXERCISES.length} exercises across ${totalFrames} frames.`);
if (warnings.length > 0) {
  console.log(`WARNINGS (${warnings.length}):`);
  for (const w of warnings.slice(0, 12)) console.log('  WARN:', w);
}
if (failures.length > 0) {
  console.error(`FAILURES (${failures.length}):`);
  for (const f of failures.slice(0, 40)) console.error('  FAIL:', f);
  process.exit(1);
} else {
  console.log(`ALL ${totalFrames} FRAMES PASSED KINEMATICS & PINNING ASSERTIONS!`);
}
