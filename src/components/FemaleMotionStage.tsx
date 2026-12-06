import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Play, Pause, Gauge, RotateCcw, Wind } from 'lucide-react';
import { CigdemExercise, EnergyPrescription, MuscleGroupId } from '../types/fitness';

interface FemaleMotionStageProps {
  exercise: CigdemExercise;
  prescription?: EnergyPrescription;
  onPhaseChange?: (t: number) => void;
  paused?: boolean;
  compact?: boolean;
}

type StageAngle = 'studio' | 'side' | 'front';

interface FemaleRig {
  root: THREE.Group;
  pelvis: THREE.Group;
  waist: THREE.Group;
  chest: THREE.Group;
  head: THREE.Group;
  ponytail: THREE.Group;
  lShoulder: THREE.Group;
  rShoulder: THREE.Group;
  lElbow: THREE.Group;
  rElbow: THREE.Group;
  lHandMount: THREE.Group;
  rHandMount: THREE.Group;
  lHip: THREE.Group;
  rHip: THREE.Group;
  lKnee: THREE.Group;
  rKnee: THREE.Group;
  lAnkle: THREE.Group;
  rAnkle: THREE.Group;
  lThighBandAnchor: THREE.Group;
  rThighBandAnchor: THREE.Group;
  lFootSoleAnchor: THREE.Group;
  rFootSoleAnchor: THREE.Group;
  backBandAnchor: THREE.Group;
  dbLeft: THREE.Group;
  dbRight: THREE.Group;
  dbCenter: THREE.Group;
  spineLine: THREE.Line;
  segmentMaterials: Array<{
    mat: THREE.MeshPhysicalMaterial;
    baseColor: THREE.Color;
    groups: MuscleGroupId[];
  }>;
}

const BAND_COLORS: Record<number, string> = {
  5: '#38bdf8',
  15: '#f472b6',
  25: '#8b5cf6',
  35: '#f59e0b',
};

const DUMBBELL_SPECS: Record<1 | 2 | 4, { color: string; headR: number; headL: number }> = {
  1: { color: '#2dd4bf', headR: 0.030, headL: 0.036 },
  2: { color: '#fb7185', headR: 0.038, headL: 0.044 },
  4: { color: '#a855f7', headR: 0.048, headL: 0.056 },
};

function createNeopreneDumbbell(kg: 1 | 2 | 4): THREE.Group {
  const spec = DUMBBELL_SPECS[kg];
  const g = new THREE.Group();
  const mat = new THREE.MeshPhysicalMaterial({
    color: spec.color,
    roughness: 0.42,
    metalness: 0.1,
    clearcoat: 0.25,
  });
  const handleMat = new THREE.MeshStandardMaterial({
    color: spec.color,
    roughness: 0.55,
    metalness: 0.08,
  });

  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.11, 12), handleMat);
  bar.rotation.z = Math.PI / 2;
  bar.castShadow = true;
  g.add(bar);

  for (const side of [-1, 1]) {
    const head = new THREE.Mesh(
      new THREE.CylinderGeometry(spec.headR, spec.headR, spec.headL, 6),
      mat
    );
    head.rotation.z = Math.PI / 2;
    head.position.x = side * (0.052 + spec.headL * 0.42);
    head.castShadow = true;
    g.add(head);
  }
  return g;
}

function buildFemaleAthleteRig(scene: THREE.Scene): FemaleRig {
  const segmentMaterials: FemaleRig['segmentMaterials'] = [];
  const makeSegMat = (baseHex: string, groups: MuscleGroupId[]) => {
    const baseColor = new THREE.Color(baseHex);
    const mat = new THREE.MeshPhysicalMaterial({
      color: baseColor.clone(),
      roughness: 0.48,
      metalness: 0.06,
      clearcoat: 0.14,
      emissive: new THREE.Color('#000000'),
      emissiveIntensity: 0,
    });
    segmentMaterials.push({ mat, baseColor, groups });
    return mat;
  };

  const skinHex = '#d9a794';
  const leggingsHex = '#2e1a3b';
  const topHex = '#9f1239';
  const shoeHex = '#f1f5f9';
  const hairMat = new THREE.MeshStandardMaterial({ color: '#2b1b24', roughness: 0.65 });
  const skinMat = new THREE.MeshPhysicalMaterial({ color: skinHex, roughness: 0.45, clearcoat: 0.1 });

  const root = new THREE.Group();

  // Pelvis (~0.85m female hip height)
  const pelvis = new THREE.Group();
  pelvis.position.set(0, 0.85, 0);
  root.add(pelvis);

  const pelvisMesh = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.092, 0.115, 8, 18),
    makeSegMat(leggingsHex, ['glutes', 'adductors', 'hip_flexors'])
  );
  pelvisMesh.rotation.z = Math.PI / 2;
  pelvisMesh.scale.set(1, 0.88, 0.82);
  pelvisMesh.castShadow = true;
  pelvis.add(pelvisMesh);

  // Subtle glute contour spheres
  for (const s of [-1, 1]) {
    const gluteCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.064, 14, 12),
      makeSegMat(leggingsHex, ['glutes'])
    );
    gluteCap.position.set(s * 0.058, -0.012, -0.048);
    gluteCap.scale.set(0.95, 1.05, 0.88);
    gluteCap.castShadow = true;
    pelvis.add(gluteCap);
  }

  // Waist / Core
  const waist = new THREE.Group();
  waist.position.set(0, 0.06, 0);
  pelvis.add(waist);

  const waistMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.106, 0.122, 0.21, 18),
    makeSegMat(skinHex, ['abs_core', 'obliques', 'erector_spinae'])
  );
  waistMesh.position.y = 0.105;
  waistMesh.scale.set(1, 1, 0.68);
  waistMesh.castShadow = true;
  waist.add(waistMesh);

  // Chest / Sports Bra Top
  const chest = new THREE.Group();
  chest.position.set(0, 0.20, 0);
  waist.add(chest);

  const chestMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.136, 0.106, 0.24, 18),
    makeSegMat(topHex, ['chest', 'lats', 'upper_back_traps', 'rotator_cuff_serratus'])
  );
  chestMesh.position.y = 0.12;
  chestMesh.scale.set(1.06, 1, 0.72);
  chestMesh.castShadow = true;
  chest.add(chestMesh);

  const backBandAnchor = new THREE.Group();
  backBandAnchor.position.set(0, 0.13, -0.105);
  chest.add(backBandAnchor);

  // Head & Ponytail
  const head = new THREE.Group();
  head.position.set(0, 0.26, 0);
  chest.add(head);

  const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.044, 0.08, 12), skinMat);
  neckMesh.position.y = 0.035;
  head.add(neckMesh);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.086, 18, 14), skinMat);
  skull.scale.set(0.86, 1.06, 0.94);
  skull.position.y = 0.145;
  skull.castShadow = true;
  head.add(skull);

  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.090, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62),
    hairMat
  );
  hairCap.position.set(0, 0.155, -0.008);
  hairCap.rotation.x = -0.25;
  hairCap.scale.set(0.88, 1.02, 0.96);
  head.add(hairCap);

  const ponytail = new THREE.Group();
  ponytail.position.set(0, 0.175, -0.088);
  head.add(ponytail);
  const ponyTailStrand = new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 0.14, 6, 10), hairMat);
  ponyTailStrand.position.set(0, -0.08, -0.022);
  ponyTailStrand.rotation.x = 0.28;
  ponytail.add(ponyTailStrand);

  // Arms
  const buildArm = (side: -1 | 1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.162, 0.215, 0);
    chest.add(shoulder);

    const delt = new THREE.Mesh(
      new THREE.SphereGeometry(0.044, 14, 12),
      makeSegMat(skinHex, ['deltoids', 'rotator_cuff_serratus'])
    );
    shoulder.add(delt);

    const upperArm = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.034, 0.20, 6, 12),
      makeSegMat(skinHex, ['biceps_triceps', 'deltoids'])
    );
    upperArm.position.y = -0.125;
    upperArm.castShadow = true;
    shoulder.add(upperArm);

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.245, 0);
    shoulder.add(elbow);

    const elbowBall = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), skinMat);
    elbow.add(elbowBall);

    const forearm = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.027, 0.18, 6, 12),
      makeSegMat(skinHex, ['forearms_grip'])
    );
    forearm.position.y = -0.115;
    forearm.castShadow = true;
    elbow.add(forearm);

    const handMount = new THREE.Group();
    handMount.position.set(0, -0.225, 0);
    elbow.add(handMount);

    const handMesh = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), skinMat);
    handMount.add(handMesh);

    return { shoulder, elbow, handMount };
  };

  const leftArm = buildArm(1);
  const rightArm = buildArm(-1);

  // Legs
  const buildLeg = (side: -1 | 1) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.095, -0.02, 0);
    pelvis.add(hip);

    const thigh = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.062, 0.31, 8, 14),
      makeSegMat(leggingsHex, ['quadriceps', 'hamstrings', 'adductors'])
    );
    thigh.position.y = -0.19;
    thigh.castShadow = true;
    hip.add(thigh);

    const thighBandAnchor = new THREE.Group();
    thighBandAnchor.position.set(side * 0.045, -0.29, 0);
    hip.add(thighBandAnchor);

    const knee = new THREE.Group();
    knee.position.set(0, -0.385, 0);
    hip.add(knee);

    const kneeCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.040, 10, 10),
      makeSegMat(leggingsHex, ['quadriceps'])
    );
    knee.add(kneeCap);

    const shin = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.041, 0.31, 8, 14),
      makeSegMat(leggingsHex, ['calves_shins'])
    );
    shin.position.y = -0.19;
    shin.castShadow = true;
    knee.add(shin);

    const ankle = new THREE.Group();
    ankle.position.set(0, -0.385, 0);
    knee.add(ankle);

    const shoe = new THREE.Mesh(
      new THREE.BoxGeometry(0.076, 0.044, 0.195),
      new THREE.MeshStandardMaterial({ color: shoeHex, roughness: 0.45 })
    );
    shoe.position.set(0, -0.026, 0.048);
    shoe.castShadow = true;
    ankle.add(shoe);

    const footSoleAnchor = new THREE.Group();
    footSoleAnchor.position.set(0, -0.042, 0.05);
    ankle.add(footSoleAnchor);

    return { hip, knee, ankle, thighBandAnchor, footSoleAnchor };
  };

  const leftLeg = buildLeg(1);
  const rightLeg = buildLeg(-1);

  // Neutral spine guide line
  const spineGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, 0, -0.12),
    new THREE.Vector3(0, 0.48, -0.12),
  ]);
  const spineLine = new THREE.Line(
    spineGeo,
    new THREE.LineBasicMaterial({ color: '#2dd4bf', transparent: true, opacity: 0.72 })
  );
  pelvis.add(spineLine);

  const dbLeft = new THREE.Group();
  const dbRight = new THREE.Group();
  const dbCenter = new THREE.Group();
  root.add(dbLeft, dbRight, dbCenter);

  scene.add(root);

  return {
    root,
    pelvis,
    waist,
    chest,
    head,
    ponytail,
    lShoulder: leftArm.shoulder,
    rShoulder: rightArm.shoulder,
    lElbow: leftArm.elbow,
    rElbow: rightArm.elbow,
    lHandMount: leftArm.handMount,
    rHandMount: rightArm.handMount,
    lHip: leftLeg.hip,
    rHip: rightLeg.hip,
    lKnee: leftLeg.knee,
    rKnee: rightLeg.knee,
    lAnkle: leftLeg.ankle,
    rAnkle: rightLeg.ankle,
    lThighBandAnchor: leftLeg.thighBandAnchor,
    rThighBandAnchor: rightLeg.thighBandAnchor,
    lFootSoleAnchor: leftLeg.footSoleAnchor,
    rFootSoleAnchor: rightLeg.footSoleAnchor,
    backBandAnchor,
    dbLeft,
    dbRight,
    dbCenter,
    spineLine,
    segmentMaterials,
  };
}

function resetRig(rig: FemaleRig): void {
  rig.root.position.set(0, 0, 0);
  rig.root.rotation.set(0, 0, 0);
  rig.pelvis.position.set(0, 0.85, 0);
  rig.pelvis.rotation.set(0, 0, 0);
  rig.waist.rotation.set(0, 0, 0);
  rig.chest.rotation.set(0, 0, 0);
  rig.head.rotation.set(0, 0, 0);
  rig.ponytail.rotation.set(0, 0, 0);
  rig.lShoulder.rotation.set(0, 0, 0);
  rig.rShoulder.rotation.set(0, 0, 0);
  rig.lElbow.rotation.set(0, 0, 0);
  rig.rElbow.rotation.set(0, 0, 0);
  rig.lHip.rotation.set(0, 0, 0);
  rig.rHip.rotation.set(0, 0, 0);
  rig.lKnee.rotation.set(0, 0, 0);
  rig.rKnee.rotation.set(0, 0, 0);
  rig.lAnkle.rotation.set(0, 0, 0);
  rig.rAnkle.rotation.set(0, 0, 0);
  rig.spineLine.visible = false;
}

function applyFemaleExercisePose(
  rig: FemaleRig,
  ex: CigdemExercise,
  t: number,
  activeDumbbellCount: 0 | 1 | 2
): void {
  resetRig(rig);
  const wave = 0.5 - 0.5 * Math.cos(t * Math.PI * 2);
  const arch = ex.motionConfig.archetype;
  const variant = ex.motionConfig.variant ?? '';

  const pL = new THREE.Vector3();
  const pR = new THREE.Vector3();

  const attachHandsDumbbells = () => {
    rig.root.updateMatrixWorld(true);
    rig.lHandMount.getWorldPosition(pL);
    rig.rHandMount.getWorldPosition(pR);

    if (activeDumbbellCount === 2) {
      rig.dbLeft.visible = true;
      rig.dbRight.visible = true;
      rig.dbCenter.visible = false;
      rig.dbLeft.position.copy(pL);
      rig.dbRight.position.copy(pR);
      rig.lHandMount.getWorldQuaternion(rig.dbLeft.quaternion);
      rig.rHandMount.getWorldQuaternion(rig.dbRight.quaternion);
    } else if (activeDumbbellCount === 1) {
      rig.dbLeft.visible = false;
      rig.dbRight.visible = false;
      rig.dbCenter.visible = true;
      if (variant === 'single_scaption' || variant === 'suitcase_march') {
        rig.dbCenter.position.copy(pR);
        rig.rHandMount.getWorldQuaternion(rig.dbCenter.quaternion);
      } else {
        rig.dbCenter.position.lerpVectors(pL, pR, 0.5);
        rig.dbCenter.rotation.set(0, 0, 0);
      }
    } else {
      rig.dbLeft.visible = false;
      rig.dbRight.visible = false;
      rig.dbCenter.visible = false;
    }
  };

  if (arch === 'goblet_or_rack_squat') {
    rig.spineLine.visible = true;
    const isPulse = variant === 'band_pulse';
    const pulseWave = isPulse && t > 0.42 && t < 0.72
      ? 1 - 0.22 * Math.sin(((t - 0.42) / 0.3) * Math.PI)
      : wave;
    const depth = isPulse && t > 0.42 && t < 0.72 ? pulseWave : wave;
    const isSumo = variant === 'sumo';

    rig.pelvis.position.y = 0.85 - depth * 0.31;
    rig.pelvis.position.z = -depth * 0.11;
    rig.pelvis.rotation.x = depth * 0.28;
    rig.head.rotation.x = -depth * 0.2;

    const hipOut = isSumo ? 0.38 : 0.16;
    rig.lHip.rotation.x = -depth * 1.25 - 0.18;
    rig.rHip.rotation.x = -depth * 1.25 - 0.18;
    rig.lHip.rotation.z = hipOut;
    rig.rHip.rotation.z = -hipOut;
    rig.lKnee.rotation.x = depth * 1.48;
    rig.rKnee.rotation.x = depth * 1.48;
    rig.lAnkle.rotation.x = -depth * 0.35;
    rig.rAnkle.rotation.x = -depth * 0.35;

    if (isSumo) {
      rig.lShoulder.rotation.x = -0.18 - depth * 0.15;
      rig.rShoulder.rotation.x = -0.18 - depth * 0.15;
      rig.lShoulder.rotation.z = -0.14;
      rig.rShoulder.rotation.z = 0.14;
    } else if (variant === 'front_rack') {
      rig.lShoulder.rotation.x = -0.75;
      rig.rShoulder.rotation.x = -0.75;
      rig.lElbow.rotation.x = -1.95;
      rig.rElbow.rotation.x = -1.95;
    } else {
      // Goblet hold at chest
      rig.lShoulder.rotation.x = -0.42;
      rig.rShoulder.rotation.x = -0.42;
      rig.lShoulder.rotation.z = -0.18;
      rig.rShoulder.rotation.z = 0.18;
      rig.lElbow.rotation.x = -1.75;
      rig.rElbow.rotation.x = -1.75;
    }
    attachHandsDumbbells();
    return;
  }

  if (arch === 'lunge_pattern') {
    rig.spineLine.visible = true;
    const isCurtsy = variant === 'curtsy';
    const dip = wave;

    rig.pelvis.position.y = 0.85 - dip * 0.24;
    rig.pelvis.rotation.x = dip * 0.15;
    // Front leg (Left)
    rig.lHip.rotation.x = -0.35 - dip * 0.85;
    rig.lKnee.rotation.x = 0.25 + dip * 1.15;
    // Back leg (Right)
    rig.rHip.rotation.x = 0.38 + dip * 0.25;
    rig.rHip.rotation.z = isCurtsy ? 0.32 : -0.04;
    rig.rKnee.rotation.x = 0.2 + dip * 1.05;

    rig.lShoulder.rotation.z = 0.10;
    rig.rShoulder.rotation.z = -0.10;
    rig.lElbow.rotation.x = -0.18;
    rig.rElbow.rotation.x = -0.18;
    attachHandsDumbbells();
    return;
  }

  if (arch === 'hip_hinge_rdl') {
    rig.spineLine.visible = true;
    const hinge = wave * 1.08;
    const isBStance = variant === 'single_leg_b_stance';

    rig.pelvis.position.y = 0.85 - wave * 0.09;
    rig.pelvis.position.z = -wave * 0.14;
    rig.pelvis.rotation.x = hinge;
    rig.head.rotation.x = -hinge * 0.45;

    rig.lHip.rotation.x = -hinge - 0.18;
    rig.lKnee.rotation.x = 0.22;
    if (isBStance) {
      rig.rHip.rotation.x = -hinge * 0.45 + 0.32;
      rig.rKnee.rotation.x = 0.35;
    } else {
      rig.rHip.rotation.x = -hinge - 0.18;
      rig.rKnee.rotation.x = 0.22;
    }

    rig.lShoulder.rotation.x = -hinge * 0.92;
    rig.rShoulder.rotation.x = -hinge * 0.92;
    rig.lShoulder.rotation.z = 0.08;
    rig.rShoulder.rotation.z = -0.08;
    attachHandsDumbbells();
    return;
  }

  if (arch === 'glute_bridge_floor') {
    const lift = wave;
    const isFrog = variant === 'frog_pump';
    // Supine on mat
    rig.pelvis.position.set(0, 0.13 + lift * 0.19, -0.05);
    rig.pelvis.rotation.x = -Math.PI / 2 + lift * 0.36;
    rig.waist.rotation.x = -lift * 0.16;
    rig.chest.rotation.x = -lift * 0.18;
    rig.head.rotation.x = 0.22;

    rig.lHip.rotation.x = -0.78 - lift * 0.38;
    rig.rHip.rotation.x = -0.78 - lift * 0.38;
    rig.lHip.rotation.z = isFrog ? 0.52 : 0.16;
    rig.rHip.rotation.z = isFrog ? -0.52 : -0.16;
    rig.lKnee.rotation.x = 1.65;
    rig.rKnee.rotation.x = 1.65;

    rig.lShoulder.rotation.x = -0.45;
    rig.rShoulder.rotation.x = -0.45;
    rig.lShoulder.rotation.z = -0.25;
    rig.rShoulder.rotation.z = 0.25;
    rig.lElbow.rotation.x = -1.1;
    rig.rElbow.rotation.x = -1.1;

    rig.root.updateMatrixWorld(true);
    if (activeDumbbellCount > 0) {
      const pelvisWorld = new THREE.Vector3();
      rig.pelvis.getWorldPosition(pelvisWorld);
      rig.dbLeft.visible = activeDumbbellCount === 2;
      rig.dbRight.visible = activeDumbbellCount === 2;
      rig.dbCenter.visible = activeDumbbellCount === 1;
      rig.dbCenter.position.copy(pelvisWorld).add(new THREE.Vector3(0, 0.09, 0.06));
      rig.dbCenter.rotation.set(0, 0, 0);
      rig.dbLeft.position.copy(pelvisWorld).add(new THREE.Vector3(0.09, 0.09, 0.06));
      rig.dbRight.position.copy(pelvisWorld).add(new THREE.Vector3(-0.09, 0.09, 0.06));
    } else {
      rig.dbLeft.visible = false;
      rig.dbRight.visible = false;
      rig.dbCenter.visible = false;
    }
    return;
  }

  if (arch === 'standing_glute_iso') {
    rig.spineLine.visible = true;
    if (variant === 'side_step') {
      const step = Math.sin(t * Math.PI * 2);
      rig.pelvis.position.set(step * 0.16, 0.72, 0);
      rig.pelvis.rotation.x = 0.24;
      rig.lHip.rotation.x = -0.45;
      rig.rHip.rotation.x = -0.45;
      rig.lHip.rotation.z = 0.22 + Math.max(0, step) * 0.28;
      rig.rHip.rotation.z = -0.22 - Math.max(0, -step) * 0.28;
      rig.lKnee.rotation.x = 0.65;
      rig.rKnee.rotation.x = 0.65;
      rig.lShoulder.rotation.x = -0.4;
      rig.rShoulder.rotation.x = -0.4;
      rig.lElbow.rotation.x = -1.2;
      rig.rElbow.rotation.x = -1.2;
    } else if (variant === 'band_pull_through') {
      const hinge = (1 - wave) * 0.75;
      rig.pelvis.position.y = 0.85 - (1 - wave) * 0.08;
      rig.pelvis.rotation.x = hinge;
      rig.lHip.rotation.x = -hinge - 0.14;
      rig.rHip.rotation.x = -hinge - 0.14;
      rig.lHip.rotation.z = 0.15;
      rig.rHip.rotation.z = -0.15;
      rig.lKnee.rotation.x = 0.28;
      rig.rKnee.rotation.x = 0.28;
      rig.lShoulder.rotation.z = 0.25;
      rig.rShoulder.rotation.z = -0.25;
    } else {
      // Standing kickback
      rig.pelvis.rotation.x = 0.14;
      rig.lHip.rotation.x = -0.14;
      rig.lKnee.rotation.x = 0.16;
      rig.rHip.rotation.x = wave * 0.56;
      rig.rHip.rotation.z = -wave * 0.24;
      rig.rKnee.rotation.x = 0.12;
      rig.lShoulder.rotation.z = 0.15;
      rig.rShoulder.rotation.z = -0.15;
      rig.lElbow.rotation.x = -0.8;
      rig.rElbow.rotation.x = -0.8;
    }
    attachHandsDumbbells();
    return;
  }

  if (arch === 'overhead_press') {
    const up = wave;
    rig.lShoulder.rotation.x = THREE.MathUtils.lerp(-1.1, -2.95, up);
    rig.rShoulder.rotation.x = THREE.MathUtils.lerp(-1.1, -2.95, up);
    rig.lShoulder.rotation.z = THREE.MathUtils.lerp(-0.18, 0.22, up);
    rig.rShoulder.rotation.z = THREE.MathUtils.lerp(0.18, -0.22, up);
    rig.lElbow.rotation.x = THREE.MathUtils.lerp(-1.85, -0.12, up);
    rig.rElbow.rotation.x = THREE.MathUtils.lerp(-1.85, -0.12, up);
    attachHandsDumbbells();
    return;
  }

  if (arch === 'lateral_and_rear_raise') {
    const up = wave;
    if (variant === 'rear_delt_fly') {
      rig.spineLine.visible = true;
      rig.pelvis.position.y = 0.78;
      rig.pelvis.rotation.x = 0.72;
      rig.lHip.rotation.x = -0.85;
      rig.rHip.rotation.x = -0.85;
      rig.lKnee.rotation.x = 0.25;
      rig.rKnee.rotation.x = 0.25;
      rig.lShoulder.rotation.x = -0.68;
      rig.rShoulder.rotation.x = -0.68;
      rig.lShoulder.rotation.z = 0.08 + up * 1.25;
      rig.rShoulder.rotation.z = -0.08 - up * 1.25;
      rig.lElbow.rotation.x = -0.22;
      rig.rElbow.rotation.x = -0.22;
    } else if (variant === 'single_scaption') {
      rig.rShoulder.rotation.x = -up * 0.45;
      rig.rShoulder.rotation.z = -0.08 - up * 1.32;
      rig.lShoulder.rotation.z = 0.08;
    } else {
      rig.lShoulder.rotation.x = -up * 0.28;
      rig.rShoulder.rotation.x = -up * 0.28;
      rig.lShoulder.rotation.z = 0.08 + up * 1.42;
      rig.rShoulder.rotation.z = -0.08 - up * 1.42;
      rig.lElbow.rotation.x = -0.16;
      rig.rElbow.rotation.x = -0.16;
    }
    attachHandsDumbbells();
    return;
  }

  if (arch === 'overhead_triceps') {
    const ext = wave;
    rig.lShoulder.rotation.x = -2.92;
    rig.rShoulder.rotation.x = -2.92;
    rig.lShoulder.rotation.z = -0.24;
    rig.rShoulder.rotation.z = 0.24;
    rig.lElbow.rotation.x = THREE.MathUtils.lerp(-2.05, -0.16, ext);
    rig.rElbow.rotation.x = THREE.MathUtils.lerp(-2.05, -0.16, ext);
    attachHandsDumbbells();
    return;
  }

  if (arch === 'bent_over_row') {
    const pull = wave;
    if (variant === 'seated_band_row') {
      // Seated on mat
      rig.pelvis.position.set(0, 0.14, -0.22);
      rig.pelvis.rotation.x = 0.02;
      rig.lHip.rotation.x = -1.48;
      rig.rHip.rotation.x = -1.48;
      rig.lKnee.rotation.x = 0.22;
      rig.rKnee.rotation.x = 0.22;
      rig.lShoulder.rotation.x = THREE.MathUtils.lerp(-1.35, 0.35, pull);
      rig.rShoulder.rotation.x = THREE.MathUtils.lerp(-1.35, 0.35, pull);
      rig.lElbow.rotation.x = THREE.MathUtils.lerp(-0.2, -1.65, pull);
      rig.rElbow.rotation.x = THREE.MathUtils.lerp(-0.2, -1.65, pull);
    } else {
      rig.spineLine.visible = true;
      rig.pelvis.position.y = 0.78;
      rig.pelvis.rotation.x = 0.74;
      rig.lHip.rotation.x = -0.88;
      rig.rHip.rotation.x = -0.88;
      rig.lKnee.rotation.x = 0.26;
      rig.rKnee.rotation.x = 0.26;
      rig.lShoulder.rotation.x = THREE.MathUtils.lerp(-0.72, 0.32, pull);
      rig.rShoulder.rotation.x = THREE.MathUtils.lerp(-0.72, 0.32, pull);
      rig.lElbow.rotation.x = THREE.MathUtils.lerp(-0.15, -1.55, pull);
      rig.rElbow.rotation.x = THREE.MathUtils.lerp(-0.15, -1.55, pull);
    }
    attachHandsDumbbells();
    return;
  }

  if (arch === 'band_upper_pull') {
    const pull = wave;
    if (variant === 'pass_through') {
      const ang = THREE.MathUtils.lerp(-0.4, -3.55, pull);
      rig.lShoulder.rotation.x = ang;
      rig.rShoulder.rotation.x = ang;
      rig.lShoulder.rotation.z = 0.45;
      rig.rShoulder.rotation.z = -0.45;
    } else if (variant === 'lat_pulldown') {
      rig.lShoulder.rotation.x = THREE.MathUtils.lerp(-2.85, -0.55, pull);
      rig.rShoulder.rotation.x = THREE.MathUtils.lerp(-2.85, -0.55, pull);
      rig.lShoulder.rotation.z = THREE.MathUtils.lerp(0.35, 0.75, pull);
      rig.rShoulder.rotation.z = THREE.MathUtils.lerp(-0.35, -0.75, pull);
      rig.lElbow.rotation.x = THREE.MathUtils.lerp(-0.2, -1.65, pull);
      rig.rElbow.rotation.x = THREE.MathUtils.lerp(-0.2, -1.65, pull);
    } else {
      // Face pull
      rig.lShoulder.rotation.x = -1.45;
      rig.rShoulder.rotation.x = -1.45;
      rig.lShoulder.rotation.z = THREE.MathUtils.lerp(0.05, 0.75, pull);
      rig.rShoulder.rotation.z = THREE.MathUtils.lerp(-0.05, -0.75, pull);
      rig.lElbow.rotation.x = THREE.MathUtils.lerp(-0.15, -1.65, pull);
      rig.rElbow.rotation.x = THREE.MathUtils.lerp(-0.15, -1.65, pull);
    }
    attachHandsDumbbells();
    return;
  }

  if (arch === 'band_chest_press') {
    const press = wave;
    if (variant === 'floor_press_db') {
      // Supine glute bridge floor press
      rig.pelvis.position.set(0, 0.28, -0.05);
      rig.pelvis.rotation.x = -Math.PI / 2 + 0.3;
      rig.waist.rotation.x = -0.14;
      rig.chest.rotation.x = -0.16;
      rig.lHip.rotation.x = -1.08;
      rig.rHip.rotation.x = -1.08;
      rig.lKnee.rotation.x = 1.62;
      rig.rKnee.rotation.x = 1.62;

      rig.lShoulder.rotation.x = THREE.MathUtils.lerp(-0.22, -1.42, press);
      rig.rShoulder.rotation.x = THREE.MathUtils.lerp(-0.22, -1.42, press);
      rig.lShoulder.rotation.z = THREE.MathUtils.lerp(0.75, 0.15, press);
      rig.rShoulder.rotation.z = THREE.MathUtils.lerp(-0.75, -0.15, press);
      rig.lElbow.rotation.x = THREE.MathUtils.lerp(-1.5, -0.12, press);
      rig.rElbow.rotation.x = THREE.MathUtils.lerp(-1.5, -0.12, press);
    } else {
      // Standing band chest press
      rig.lHip.rotation.x = -0.12;
      rig.rHip.rotation.x = 0.22;
      rig.lShoulder.rotation.x = THREE.MathUtils.lerp(-0.35, -1.52, press);
      rig.rShoulder.rotation.x = THREE.MathUtils.lerp(-0.35, -1.52, press);
      rig.lShoulder.rotation.z = THREE.MathUtils.lerp(0.55, -0.18, press);
      rig.rShoulder.rotation.z = THREE.MathUtils.lerp(-0.55, 0.18, press);
      rig.lElbow.rotation.x = THREE.MathUtils.lerp(-1.45, -0.12, press);
      rig.rElbow.rotation.x = THREE.MathUtils.lerp(-1.45, -0.12, press);
    }
    attachHandsDumbbells();
    return;
  }

  if (arch === 'biceps_curl') {
    const curl = wave;
    rig.lShoulder.rotation.z = 0.08;
    rig.rShoulder.rotation.z = -0.08;
    rig.lElbow.rotation.x = THREE.MathUtils.lerp(-0.18, -2.08, curl);
    rig.rElbow.rotation.x = THREE.MathUtils.lerp(-0.18, -2.08, curl);
    attachHandsDumbbells();
    return;
  }

  if (arch === 'core_standing') {
    if (variant === 'halo') {
      const ang = t * Math.PI * 2;
      rig.lShoulder.rotation.x = -1.65 - 0.55 * Math.cos(ang);
      rig.rShoulder.rotation.x = -1.65 - 0.55 * Math.cos(ang);
      rig.lShoulder.rotation.z = 0.25 + 0.35 * Math.sin(ang);
      rig.rShoulder.rotation.z = -0.25 + 0.35 * Math.sin(ang);
      rig.lElbow.rotation.x = -1.45;
      rig.rElbow.rotation.x = -1.45;
    } else if (variant === 'woodchop') {
      const sw = wave * 2 - 1;
      rig.waist.rotation.y = sw * 0.48;
      rig.chest.rotation.y = sw * 0.32;
      rig.lShoulder.rotation.x = THREE.MathUtils.lerp(-0.55, -1.95, wave);
      rig.rShoulder.rotation.x = THREE.MathUtils.lerp(-0.55, -1.95, wave);
      rig.lShoulder.rotation.z = -0.15;
      rig.rShoulder.rotation.z = 0.15;
      rig.lElbow.rotation.x = -0.35;
      rig.rElbow.rotation.x = -0.35;
    } else {
      // Suitcase march
      const march = Math.sin(t * Math.PI * 2);
      rig.lHip.rotation.x = -Math.max(0, march) * 1.15;
      rig.lKnee.rotation.x = Math.max(0, march) * 1.35;
      rig.rHip.rotation.x = -Math.max(0, -march) * 1.15;
      rig.rKnee.rotation.x = Math.max(0, -march) * 1.35;
      rig.lShoulder.rotation.z = 0.12;
      rig.rShoulder.rotation.z = -0.06;
    }
    attachHandsDumbbells();
    return;
  }

  // core_and_stretch_mat
  if (variant === 'dead_bug') {
    const ext = wave;
    rig.pelvis.position.set(0, 0.11, -0.08);
    rig.pelvis.rotation.x = -Math.PI / 2;
    rig.lHip.rotation.x = THREE.MathUtils.lerp(-1.55, -0.35, ext);
    rig.lKnee.rotation.x = THREE.MathUtils.lerp(1.55, 0.25, ext);
    rig.rHip.rotation.x = -1.55;
    rig.rKnee.rotation.x = 1.55;
    rig.lShoulder.rotation.x = THREE.MathUtils.lerp(-1.6, -2.55, ext);
    rig.rShoulder.rotation.x = THREE.MathUtils.lerp(-1.6, -2.55, ext);
    rig.lShoulder.rotation.z = -0.18;
    rig.rShoulder.rotation.z = 0.18;
    attachHandsDumbbells();
    return;
  }

  if (variant === 'band_hamstring_stretch') {
    const stretch = wave;
    rig.pelvis.position.set(0, 0.11, -0.08);
    rig.pelvis.rotation.x = -Math.PI / 2;
    rig.lHip.rotation.x = THREE.MathUtils.lerp(-1.32, -1.78, stretch);
    rig.lKnee.rotation.x = 0.08;
    rig.rHip.rotation.x = 0.02;
    rig.lShoulder.rotation.x = THREE.MathUtils.lerp(-1.1, -1.35, stretch);
    rig.rShoulder.rotation.x = THREE.MathUtils.lerp(-1.1, -1.35, stretch);
    rig.lElbow.rotation.x = -0.65;
    rig.rElbow.rotation.x = -0.65;
    attachHandsDumbbells();
    return;
  }

  if (variant === 'child_pose') {
    const breathe = wave;
    rig.pelvis.position.set(0, 0.24, -0.25);
    rig.pelvis.rotation.x = 1.38;
    rig.waist.rotation.x = 0.22;
    rig.chest.rotation.x = 0.18 - breathe * 0.06;
    rig.lHip.rotation.x = -2.1;
    rig.rHip.rotation.x = -2.1;
    rig.lKnee.rotation.x = 2.35;
    rig.rKnee.rotation.x = 2.35;
    rig.lShoulder.rotation.x = -2.65;
    rig.rShoulder.rotation.x = -2.65;
    attachHandsDumbbells();
    return;
  }

  // Cat-Cow on mat
  const archWave = Math.sin(t * Math.PI * 2);
  rig.pelvis.position.set(0, 0.44, -0.12);
  rig.pelvis.rotation.x = 1.52 + archWave * 0.16;
  rig.waist.rotation.x = -archWave * 0.24;
  rig.chest.rotation.x = -archWave * 0.22;
  rig.head.rotation.x = -0.55 - archWave * 0.22;
  rig.lHip.rotation.x = -1.55;
  rig.rHip.rotation.x = -1.55;
  rig.lKnee.rotation.x = 1.55;
  rig.rKnee.rotation.x = 1.55;
  rig.lShoulder.rotation.x = -1.52;
  rig.rShoulder.rotation.x = -1.52;
  attachHandsDumbbells();
}

export const FemaleMotionStage: React.FC<FemaleMotionStageProps> = ({
  exercise,
  prescription,
  onPhaseChange,
  paused = false,
  compact = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(true);
  const [slowMo, setSlowMo] = useState(false);
  const [phaseT, setPhaseT] = useState(0);
  const [cameraAngle, setCameraAngle] = useState<StageAngle>('studio');

  const exerciseRef = useRef(exercise);
  const prescriptionRef = useRef(prescription);
  const playingRef = useRef(playing);
  const slowMoRef = useRef(slowMo);
  const pausedRef = useRef(paused);
  const phaseTRef = useRef(0);
  const onPhaseRef = useRef(onPhaseChange);

  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rigRef = useRef<FemaleRig | null>(null);
  const rebuildEquipRef = useRef<(() => void) | null>(null);

  exerciseRef.current = exercise;
  prescriptionRef.current = prescription;
  playingRef.current = playing;
  slowMoRef.current = slowMo;
  pausedRef.current = paused;
  onPhaseRef.current = onPhaseChange;

  useEffect(() => {
    rebuildEquipRef.current?.();
  }, [exercise, prescription]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const w = Math.max(1, el.clientWidth);
    const h = Math.max(1, el.clientHeight);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#110d1e');

    const camera = new THREE.PerspectiveCamera(39, w / h, 0.05, 18);
    camera.position.set(1.45, 1.25, 1.95);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    el.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.target.set(0, 0.78, 0);
    controls.minDistance = 0.9;
    controls.maxDistance = 3.8;
    controlsRef.current = controls;

    // Warm studio lights
    scene.add(new THREE.HemisphereLight('#fde68a', '#160f29', 0.95));
    const key = new THREE.DirectionalLight('#fff1f2', 1.8);
    key.position.set(2.2, 3.2, 2.4);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    scene.add(key);

    const rim = new THREE.DirectionalLight('#f472b6', 0.85);
    rim.position.set(-2.0, 2.2, -2.0);
    scene.add(rim);

    // Studio floor + soft exercise mat
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(2.3, 48),
      new THREE.MeshStandardMaterial({ color: '#18122b', roughness: 0.78 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const matMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.72, 0.012, 1.72),
      new THREE.MeshStandardMaterial({ color: '#4c1d48', roughness: 0.75 })
    );
    matMesh.position.set(0, 0.006, 0);
    matMesh.receiveShadow = true;
    scene.add(matMesh);

    const rig = buildFemaleAthleteRig(scene);
    rigRef.current = rig;

    // Dynamic resistance band segment pool (reusable cylinders, zero GC)
    const bandGroup = new THREE.Group();
    scene.add(bandGroup);
    const BAND_SEGS = 14;
    const bandMat = new THREE.MeshPhysicalMaterial({
      color: '#8b5cf6',
      emissive: '#8b5cf6',
      emissiveIntensity: 0.25,
      roughness: 0.35,
      clearcoat: 0.3,
    });
    const bandSegGeo = new THREE.CylinderGeometry(0.011, 0.011, 1, 8);
    const bandSegMeshes: THREE.Mesh[] = [];
    for (let i = 0; i < BAND_SEGS; i++) {
      const m = new THREE.Mesh(bandSegGeo, bandMat);
      m.castShadow = true;
      bandGroup.add(m);
      bandSegMeshes.push(m);
    }

    const rebuildEquipment = () => {
      const ex = exerciseRef.current;
      const pres = prescriptionRef.current;
      const kg = (pres?.dumbbellKg ?? ex.motionConfig.dumbbellKg) as 0 | 1 | 2 | 4;
      const bandLvl = pres?.bandLevel ?? ex.motionConfig.bandLevel;

      const clearGroup = (grp: THREE.Group) => {
        while (grp.children.length > 0) {
          const c = grp.children[0];
          grp.remove(c);
        }
      };
      clearGroup(rig.dbLeft);
      clearGroup(rig.dbRight);
      clearGroup(rig.dbCenter);

      if (kg === 1 || kg === 2 || kg === 4) {
        rig.dbLeft.add(createNeopreneDumbbell(kg));
        rig.dbRight.add(createNeopreneDumbbell(kg));
        rig.dbCenter.add(createNeopreneDumbbell(kg));
      }

      if (bandLvl > 0 && BAND_COLORS[bandLvl]) {
        bandMat.color.set(BAND_COLORS[bandLvl]);
        bandMat.emissive.set(BAND_COLORS[bandLvl]);
      }

      // Highlight active muscle groups on female coach mannequin
      const activeMap = new Map<MuscleGroupId, string>();
      for (const a of ex.muscleActivation) {
        activeMap.set(a.groupId, a.role);
      }
      for (const seg of rig.segmentMaterials) {
        let bestRole: string | null = null;
        for (const gid of seg.groups) {
          const r = activeMap.get(gid);
          if (r === 'primary') { bestRole = 'primary'; break; }
          if (r === 'synergist' && bestRole !== 'primary') bestRole = 'synergist';
        }
        if (bestRole === 'primary') {
          seg.mat.emissive.set('#f43f5e');
          seg.mat.emissiveIntensity = 0.36;
        } else if (bestRole === 'synergist') {
          seg.mat.emissive.set('#f59e0b');
          seg.mat.emissiveIntensity = 0.2;
        } else {
          seg.mat.color.copy(seg.baseColor);
          seg.mat.emissive.setHex(0x000000);
          seg.mat.emissiveIntensity = 0;
        }
      }
    };
    rebuildEquipRef.current = rebuildEquipment;
    rebuildEquipment();

    const pA = new THREE.Vector3();
    const pB = new THREE.Vector3();
    const pMid = new THREE.Vector3();
    const pFootL = new THREE.Vector3();
    const pFootR = new THREE.Vector3();
    const pBack = new THREE.Vector3();
    const upVec = new THREE.Vector3(0, 1, 0);
    const dirVec = new THREE.Vector3();

    const placeBandSeg = (idx: number, a: THREE.Vector3, b: THREE.Vector3, radiusScale = 1) => {
      const m = bandSegMeshes[idx];
      if (!m) return;
      dirVec.subVectors(b, a);
      const len = dirVec.length();
      if (len < 0.005) {
        m.visible = false;
        return;
      }
      m.visible = true;
      m.position.addVectors(a, b).multiplyScalar(0.5);
      m.scale.set(radiusScale, len, radiusScale);
      m.quaternion.setFromUnitVectors(upVec, dirVec.normalize());
    };

    const updateBandGeometry = (ex: CigdemExercise, bandLvl: number) => {
      for (const m of bandSegMeshes) m.visible = false;
      if (bandLvl === 0 || ex.motionConfig.bandPlacement === 'none') return;

      const placement = ex.motionConfig.bandPlacement;
      const rScale = bandLvl >= 35 ? 1.55 : bandLvl >= 25 ? 1.3 : bandLvl >= 15 ? 1.05 : 0.8;

      rig.root.updateMatrixWorld(true);
      if (placement === 'thigh_loop') {
        rig.lThighBandAnchor.getWorldPosition(pA);
        rig.rThighBandAnchor.getWorldPosition(pB);
        pMid.addVectors(pA, pB).multiplyScalar(0.5);
        const front = pMid.clone().add(new THREE.Vector3(0, 0, 0.065));
        const back = pMid.clone().add(new THREE.Vector3(0, 0, -0.065));
        placeBandSeg(0, pA, front, rScale);
        placeBandSeg(1, front, pB, rScale);
        placeBandSeg(2, pB, back, rScale);
        placeBandSeg(3, back, pA, rScale);
      } else if (placement === 'ankle_loop') {
        rig.lAnkle.getWorldPosition(pA);
        rig.rAnkle.getWorldPosition(pB);
        placeBandSeg(0, pA, pB, rScale);
      } else if (placement === 'hands_pullapart') {
        rig.lHandMount.getWorldPosition(pA);
        rig.rHandMount.getWorldPosition(pB);
        placeBandSeg(0, pA, pB, rScale);
      } else if (placement === 'under_feet') {
        rig.lHandMount.getWorldPosition(pA);
        rig.rHandMount.getWorldPosition(pB);
        rig.lFootSoleAnchor.getWorldPosition(pFootL);
        rig.rFootSoleAnchor.getWorldPosition(pFootR);
        placeBandSeg(0, pA, pFootL, rScale);
        placeBandSeg(1, pFootL, pFootR, rScale);
        placeBandSeg(2, pFootR, pB, rScale);
      } else if (placement === 'behind_back') {
        rig.lHandMount.getWorldPosition(pA);
        rig.rHandMount.getWorldPosition(pB);
        rig.backBandAnchor.getWorldPosition(pBack);
        placeBandSeg(0, pA, pBack, rScale);
        placeBandSeg(1, pBack, pB, rScale);
      }
    };

    const ro = new ResizeObserver(() => {
      const nw = Math.max(1, el.clientWidth);
      const nh = Math.max(1, el.clientHeight);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    ro.observe(el);

    let lastTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (pausedRef.current) {
        lastTime = now;
        return;
      }

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const ex = exerciseRef.current;
      const pres = prescriptionRef.current;
      if (playingRef.current) {
        const speed = slowMoRef.current ? 0.45 : 1.0;
        phaseTRef.current = (phaseTRef.current + (dt * speed) / ex.motionConfig.cycleSeconds) % 1;
        setPhaseT(phaseTRef.current);
        onPhaseRef.current?.(phaseTRef.current);
      }

      const dbCount = pres?.dumbbellCount ?? ex.motionConfig.dumbbellCount;
      const bandLvl = pres?.bandLevel ?? ex.motionConfig.bandLevel;
      applyFemaleExercisePose(rig, ex, phaseTRef.current, dbCount);
      updateBandGeometry(ex, bandLvl);

      controls.update();
      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === el) el.removeChild(renderer.domElement);
    };
  }, []);

  const setViewAngle = (angle: StageAngle) => {
    setCameraAngle(angle);
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    if (angle === 'studio') cam.position.set(1.45, 1.25, 1.95);
    else if (angle === 'side') cam.position.set(2.35, 1.02, 0.05);
    else cam.position.set(0.05, 1.12, 2.35);
    ctrl.target.set(0, 0.78, 0);
    ctrl.update();
  };

  const activePhase =
    exercise.phases.find((p) => phaseT >= p.startT && phaseT <= p.endT) ?? exercise.phases[0];

  return (
    <div className="flex flex-col rounded-2xl border border-rose-500/20 bg-[#130f22]/90 overflow-hidden shadow-xl">
      {/* Stage Top Bar */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-white/10 bg-black/25">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex h-2 w-2 rounded-full bg-rose-400 animate-pulse shrink-0" />
          <span className="text-xs font-semibold text-rose-100 truncate">
            3B Hareket Koçu — Nasıl Yapılır?
          </span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {(['studio', 'side', 'front'] as StageAngle[]).map((ang) => (
            <button
              key={ang}
              type="button"
              onClick={() => setViewAngle(ang)}
              className={`px-2 py-0.5 rounded-md text-[10px] font-medium transition ${
                cameraAngle === ang
                  ? 'bg-rose-500/25 text-rose-200 border border-rose-400/40'
                  : 'text-slate-400 hover:text-white bg-white/5'
              }`}
            >
              {ang === 'studio' ? '45°' : ang === 'side' ? 'Yan' : 'Ön'}
            </button>
          ))}
        </div>
      </div>

      {/* 3D Canvas */}
      <div className={`relative w-full ${compact ? 'h-56' : 'h-64 sm:h-72'}`}>
        <div ref={containerRef} className="w-full h-full" />

        {/* Live Phase & Breathing Overlay */}
        {activePhase && (
          <div className="pointer-events-none absolute left-2.5 right-2.5 bottom-2.5 flex items-end justify-between gap-2">
            <div className="rounded-xl bg-black/70 backdrop-blur-md border border-white/10 px-2.5 py-1.5 max-w-[72%]">
              <div className="text-[11px] font-bold text-amber-300">{activePhase.name}</div>
              <div className="text-[10px] text-slate-200 leading-snug">{activePhase.cue}</div>
            </div>
            <div className="rounded-xl bg-teal-950/80 backdrop-blur-md border border-teal-400/30 px-2 py-1 flex items-center gap-1 text-[10px] text-teal-200 shrink-0">
              <Wind className="w-3 h-3 text-teal-300" />
              <span>{activePhase.breathing}</span>
            </div>
          </div>
        )}
      </div>

      {/* Playback Controls */}
      <div className="flex items-center gap-2 px-3 py-2 border-t border-white/10 bg-black/30">
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/30 text-xs font-medium text-rose-100"
        >
          {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          <span>{playing ? 'Durdur' : 'Oynat'}</span>
        </button>

        <button
          type="button"
          onClick={() => setSlowMo((s) => !s)}
          className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium border transition ${
            slowMo
              ? 'bg-amber-500/25 border-amber-400/40 text-amber-200'
              : 'bg-white/5 border-white/10 text-slate-300 hover:text-white'
          }`}
          title="Ağır Çekim (0.45x)"
        >
          <Gauge className="w-3.5 h-3.5" />
          <span>{slowMo ? '0.45x' : '1.0x'}</span>
        </button>

        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={phaseT}
          onChange={(e) => {
            const v = parseFloat(e.target.value);
            setPlaying(false);
            phaseTRef.current = v;
            setPhaseT(v);
            onPhaseChange?.(v);
          }}
          className="flex-1 accent-rose-500 h-1.5 cursor-pointer"
          aria-label="Hareket fazı"
        />

        <button
          type="button"
          onClick={() => {
            phaseTRef.current = 0;
            setPhaseT(0);
            setViewAngle('studio');
          }}
          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300"
          title="Sıfırla"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
