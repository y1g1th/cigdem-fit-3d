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
const {
  CIGDEM_EXERCISES,
  DUMBBELL_SPECS,
  buildFemaleAthleteRig,
  applyFemaleExercisePose,
  computeFemaleBodyColliders,
  buildCollisionFreeBandPath,
  isFloorExercise,
} = mod;

const scene = new THREE.Scene();
const rig = buildFemaleAthleteRig(scene);

const v = new THREE.Vector3();
const v2 = new THREE.Vector3();
const vMid = new THREE.Vector3();
const highAnchorPos = new THREE.Vector3(0, 2.02, 0.24);
const frontAnchorPos = new THREE.Vector3(0, 1.36, 0.72);

const wp = (obj) => {
  obj.getWorldPosition(v);
  return { x: v.x, y: v.y, z: v.z };
};

let totalFrames = 0;
const failures = [];
const warnings = [];

const checkFinite = (label, p, exId, mode, t) => {
  if (!Number.isFinite(p.x) || !Number.isFinite(p.y) || !Number.isFinite(p.z)) {
    failures.push(`${exId}[${mode}] @t=${t.toFixed(3)}: NaN in ${label}`);
  }
};

const BAND_RADIUS = 0.011;
const ENERGY_MODES = ['gentle', 'balanced', 'energetic'];

let passThroughMaxY = -Infinity;
let passThroughMinZ = Infinity;
let passThroughMaxZ = -Infinity;
let passThroughHeadTopThreshold = Infinity;

for (const ex of CIGDEM_EXERCISES) {
  for (const mode of ENERGY_MODES) {
    const pres = ex.energyPrescriptions[mode];
    const dbKg = pres.dumbbellKg;
    const dbCount = pres.dumbbellCount;
    const bandLvl = pres.bandLevel;
    const frames = [];

    for (let i = 0; i < 40; i++) {
      const t = i / 40;
      totalFrames++;
      applyFemaleExercisePose(rig, ex, t, dbCount);
      const colliders = computeFemaleBodyColliders(rig);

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
        checkFinite(name, p, ex.id, mode, t);
        if (name === 'lSole' || name === 'rSole') {
          if (p.y < -0.008) {
            failures.push(`${ex.id}[${mode}] @t=${t.toFixed(3)}: ${name}.y=${p.y.toFixed(4)} sunk below floor`);
          }
        } else if (p.y < 0.003) {
          failures.push(`${ex.id}[${mode}] @t=${t.toFixed(3)}: ${name}.y=${p.y.toFixed(4)} penetrated floor`);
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
        failures.push(`${ex.id}[${mode}] @t=${t.toFixed(3)}: hovering in mid-air (minSupportY=${minSupportY.toFixed(4)})`);
      }

      // Bone length integrity (only sample once per exercise mode)
      const legL = v.set(joints.lHip.x, joints.lHip.y, joints.lHip.z).distanceTo(
        v2.set(joints.lKnee.x, joints.lKnee.y, joints.lKnee.z)
      );
      if (Math.abs(legL - 0.385) > 0.004) {
        failures.push(`${ex.id}[${mode}] @t=${t.toFixed(3)}: lThigh length corrupted=${legL.toFixed(4)}`);
      }

      // Check active band polylines & segment midpoints against all 18 colliders
      if (bandLvl > 0 && ex.motionConfig.bandPlacement !== 'none') {
        const spans = buildCollisionFreeBandPath(rig, ex, bandLvl, {
          highAnchorPos,
          frontAnchorPos,
        });
        for (let sIdx = 0; sIdx < spans.length; sIdx++) {
          const poly = spans[sIdx];
          for (let pIdx = 0; pIdx < poly.length; pIdx++) {
            const pt = poly[pIdx];
            if (!Number.isFinite(pt.x) || !Number.isFinite(pt.y) || !Number.isFinite(pt.z)) {
              failures.push(`${ex.id}[${mode}] @t=${t.toFixed(3)}: NaN in band point`);
              continue;
            }
            const isEndpoint = pIdx === 0 || pIdx === poly.length - 1;
            // Check vertex vs colliders (excluding thigh endpoints on thigh_loop / ankle endpoints)
            if (!isEndpoint) {
              for (const col of colliders) {
                const dist = pt.distanceTo(col.center);
                if (dist < col.radius + BAND_RADIUS - 0.003) {
                  failures.push(
                    `${ex.id}[${mode}] @t=${t.toFixed(3)}: band vertex[${sIdx}:${pIdx}] clipped ${col.name} (dist=${dist.toFixed(4)} < ${(col.radius + BAND_RADIUS).toFixed(4)})`
                  );
                }
              }
            }
            if (pIdx < poly.length - 1) {
              vMid.addVectors(pt, poly[pIdx + 1]).multiplyScalar(0.5);
              for (const col of colliders) {
                const dist = vMid.distanceTo(col.center);
                if (dist < col.radius + BAND_RADIUS - 0.004) {
                  failures.push(
                    `${ex.id}[${mode}] @t=${t.toFixed(3)}: band segMid[${sIdx}:${pIdx}] clipped ${col.name} (dist=${dist.toFixed(4)} < ${(col.radius + BAND_RADIUS).toFixed(4)})`
                  );
                }
              }
            }
          }

          if (ex.id === 'wu_band5_pass_through' && mode === 'balanced' && sIdx === 0 && poly.length > 2) {
            const midNode = poly[Math.floor(poly.length / 2)];
            passThroughMaxY = Math.max(passThroughMaxY, midNode.y);
            passThroughMinZ = Math.min(passThroughMinZ, midNode.z);
            passThroughMaxZ = Math.max(passThroughMaxZ, midNode.z);
            const crown = colliders.find((c) => c.name === 'headCrown');
            if (crown) {
              passThroughHeadTopThreshold = Math.min(
                passThroughHeadTopThreshold,
                crown.center.y + crown.radius + 0.04
              );
            }
          }
        }
      }

      // Check active dumbbells against non-hand body colliders
      if (dbCount >= 1 && (dbKg === 1 || dbKg === 2 || dbKg === 4)) {
        const dbSpec = DUMBBELL_SPECS[dbKg];
        const dbRadius = dbSpec.radius;
        const dbPoints = [];
        rig.dbLeft.getWorldPosition(v);
        dbPoints.push({ side: 'L', pos: v.clone() });
        if (dbCount >= 2) {
          rig.dbRight.getWorldPosition(v2);
          dbPoints.push({ side: 'R', pos: v2.clone() });
        }

        for (const db of dbPoints) {
          for (const col of colliders) {
            const dist = db.pos.distanceTo(col.center);
            if (dist < col.radius + dbRadius - 0.004) {
              failures.push(
                `${ex.id}[${mode}] @t=${t.toFixed(3)}: dumbbell(${db.side},${dbKg}kg) clipped ${col.name} (dist=${dist.toFixed(4)} < ${(col.radius + dbRadius).toFixed(4)})`
              );
            }
          }
        }
      }

      frames.push(joints);
    }

    if (mode === 'balanced') {
      if (ex.motionConfig.archetype === 'glute_bridge_floor') {
        const shYs = frames.map((f) => (f.lShoulder.y + f.rShoulder.y) * 0.5);
        const lAnkYs = frames.map((f) => f.lAnkle.y);
        const pelYs = frames.map((f) => f.pelvis.y);
        const shVar = Math.max(...shYs) - Math.min(...shYs);
        const ankVar = Math.max(...lAnkYs) - Math.min(...lAnkYs);
        const pelLift = Math.max(...pelYs) - Math.min(...pelYs);
        if (shVar > 0.003 || Math.max(...shYs) > 0.115) {
          failures.push(`${ex.id}: bridge shoulders lifted/shifted`);
        }
        if (ankVar > 0.003) failures.push(`${ex.id}: bridge ankles not pinned`);
        if (pelLift < 0.16) failures.push(`${ex.id}: bridge pelvis lift too small`);
      }

      if (ex.motionConfig.variant === 'cat_cow') {
        const lHandYs = frames.map((f) => f.lHand.y);
        const kneeMaxY = Math.max(...frames.map((f) => f.lKnee.y));
        if (Math.max(...lHandYs) > 0.05) failures.push(`${ex.id}: cat_cow hands lifted`);
        if (kneeMaxY > 0.09) failures.push(`${ex.id}: cat_cow knees lifted off mat`);
      }

      if (ex.motionConfig.variant === 'donkey_kick') {
        const lHandMaxY = Math.max(...frames.map((f) => f.lHand.y));
        const lKneeMaxY = Math.max(...frames.map((f) => f.lKnee.y));
        const rAnkleLift = Math.max(...frames.map((f) => f.rAnkle.y)) - Math.min(...frames.map((f) => f.rAnkle.y));
        if (lHandMaxY > 0.05) failures.push(`${ex.id}: donkey_kick hands off mat`);
        if (lKneeMaxY > 0.09) failures.push(`${ex.id}: donkey_kick stance knee off mat`);
        if (rAnkleLift < 0.45) failures.push(`${ex.id}: donkey_kick heel lift insufficient`);
      }
    }
  }

  const _floor = isFloorExercise(ex);
  if (typeof _floor !== 'boolean') failures.push(`${ex.id}: isFloorExercise invalid`);
}

if (!(passThroughMaxY > passThroughHeadTopThreshold)) {
  failures.push(
    `wu_band5_pass_through overhead apex too low: maxY=${passThroughMaxY.toFixed(4)} <= ${passThroughHeadTopThreshold.toFixed(4)}`
  );
}
if (!(passThroughMaxZ >= 0.20 && passThroughMinZ <= -0.20)) {
  failures.push(
    `wu_band5_pass_through Z sweep incomplete: minZ=${passThroughMinZ.toFixed(4)}, maxZ=${passThroughMaxZ.toFixed(4)}`
  );
}

console.log(
  `Audited ${CIGDEM_EXERCISES.length} exercises across 3 modes (${totalFrames} frames). Pass-through Y_max=${passThroughMaxY.toFixed(3)}m (headThreshold=${passThroughHeadTopThreshold.toFixed(3)}m), Z=[${passThroughMinZ.toFixed(3)}, ${passThroughMaxZ.toFixed(3)}]`
);
if (warnings.length > 0) {
  console.log(`WARNINGS (${warnings.length}):`);
  for (const w of warnings.slice(0, 12)) console.log('  WARN:', w);
}
if (failures.length > 0) {
  console.error(`FAILURES (${failures.length}):`);
  for (const f of failures.slice(0, 40)) console.error('  FAIL:', f);
  process.exit(1);
} else {
  console.log(`ALL ${totalFrames} FRAMES PASSED KINEMATICS, COLLISION & BAND WRAPPING ASSERTIONS!`);
}
