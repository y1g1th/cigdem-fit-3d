import * as THREE from 'three';
import { CigdemExercise, MuscleGroupId } from '../types/fitness';

export const MAT_TOP_Y = 0.012;
export const ANKLE_GROUND_Y = 0.060;

export const THIGH_L1 = 0.385;
export const SHIN_L2 = 0.385;
export const UPPER_ARM_A1 = 0.245;
export const FOREARM_A2 = 0.225;

export const BAND_COLORS: Record<number, string> = {
  5: '#34d399',
  15: '#38bdf8',
  25: '#a855f7',
  35: '#f43f5e',
};

export const DUMBBELL_SPECS: Record<1 | 2 | 4, { color: string; radius: number; len: number }> = {
  1: { color: '#2dd4bf', radius: 0.036, len: 0.16 },
  2: { color: '#fb7185', radius: 0.046, len: 0.19 },
  4: { color: '#a855f7', radius: 0.058, len: 0.22 },
};

export type GripStyle = 'pronated_x' | 'neutral_z' | 'goblet_vertical';

export interface FemaleRig {
  root: THREE.Group;
  pelvis: THREE.Group;
  waist: THREE.Group;
  chest: THREE.Group;
  neck: THREE.Group;
  head: THREE.Group;
  lArm: THREE.Group;
  rArm: THREE.Group;
  lForearm: THREE.Group;
  rForearm: THREE.Group;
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
  lFootSoleAnchor: THREE.Object3D;
  rFootSoleAnchor: THREE.Object3D;
  lThighBandAnchor: THREE.Object3D;
  rThighBandAnchor: THREE.Object3D;
  backBandAnchor: THREE.Object3D;
  dbLeft: THREE.Group;
  dbRight: THREE.Group;
  segmentMaterials: Array<{
    mat: THREE.MeshStandardMaterial;
    baseColor: THREE.Color;
    groups: MuscleGroupId[];
  }>;
}

export function createNeopreneDumbbell(kg: 1 | 2 | 4): THREE.Group {
  const spec = DUMBBELL_SPECS[kg];
  const group = new THREE.Group();
  group.name = `dumbbell_${kg}kg`;

  const mat = new THREE.MeshStandardMaterial({
    color: spec.color,
    roughness: 0.42,
    metalness: 0.12,
    emissive: new THREE.Color(spec.color),
    emissiveIntensity: 0.1,
  });

  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.015, spec.len * 0.65, 16),
    mat
  );
  handle.rotation.z = Math.PI / 2;
  group.add(handle);

  const headGeo = new THREE.CylinderGeometry(spec.radius, spec.radius, spec.len * 0.28, 6);
  const leftHead = new THREE.Mesh(headGeo, mat);
  leftHead.rotation.z = Math.PI / 2;
  leftHead.position.x = -spec.len * 0.42;
  group.add(leftHead);

  const rightHead = new THREE.Mesh(headGeo, mat);
  rightHead.rotation.z = Math.PI / 2;
  rightHead.position.x = spec.len * 0.42;
  group.add(rightHead);

  return group;
}

export function buildFemaleAthleteRig(scene: THREE.Scene): FemaleRig {
  const root = new THREE.Group();
  scene.add(root);

  const segmentMaterials: FemaleRig['segmentMaterials'] = [];
  const registerMat = (groupId: MuscleGroupId | MuscleGroupId[], mat: THREE.MeshStandardMaterial) => {
    const groups = Array.isArray(groupId) ? groupId : [groupId];
    segmentMaterials.push({ mat, baseColor: mat.color.clone(), groups });
  };

  const makeSkinMat = () =>
    new THREE.MeshStandardMaterial({
      color: '#d9a794',
      roughness: 0.56,
      metalness: 0.04,
      emissive: new THREE.Color('#2a1216'),
      emissiveIntensity: 0.06,
    });

  const makeClothMat = (hex: string, groupId: MuscleGroupId | MuscleGroupId[]) => {
    const mat = new THREE.MeshStandardMaterial({
      color: hex,
      roughness: 0.5,
      metalness: 0.06,
    });
    registerMat(groupId, mat);
    return mat;
  };

  const skinNeckMat = makeSkinMat();
  const topMat = makeClothMat('#7e22ce', 'chest');
  const waistMat = makeClothMat('#4c1d95', ['abs_core', 'obliques', 'erector_spinae']);
  const shoulderMat = makeClothMat('#a855f7', ['deltoids', 'rotator_cuff_serratus']);
  const armSkinMat = makeSkinMat();
  registerMat('biceps_triceps', armSkinMat);
  const forearmSkinMat = makeSkinMat();
  registerMat('forearms_grip', forearmSkinMat);

  const gluteMat = makeClothMat('#3b1c6e', 'glutes');
  const thighMat = makeClothMat('#312e81', ['quadriceps', 'adductors', 'hip_flexors']);
  const hamstringMat = makeClothMat('#2e1065', 'hamstrings');
  const calfMat = makeClothMat('#d49e8a', 'calves_shins');
  const upperBackMat = makeClothMat('#5b21b6', ['lats', 'upper_back_traps']);

  const shoeMat = new THREE.MeshStandardMaterial({
    color: '#fdf2f8',
    roughness: 0.42,
    metalness: 0.1,
  });
  const shoeSoleMat = new THREE.MeshStandardMaterial({
    color: '#db2777',
    roughness: 0.55,
    metalness: 0.05,
  });

  // Pelvis root
  const pelvis = new THREE.Group();
  pelvis.position.set(0, 0.886, 0);
  root.add(pelvis);

  const pelvisMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.128, 0.145, 0.14, 24), gluteMat);
  pelvisMesh.scale.set(1.12, 1, 0.86);
  pelvis.add(pelvisMesh);

  const gluteGeo = new THREE.SphereGeometry(0.082, 20, 16);
  const lGlute = new THREE.Mesh(gluteGeo, gluteMat);
  lGlute.position.set(0.068, -0.025, -0.046);
  lGlute.scale.set(0.95, 1.05, 0.92);
  pelvis.add(lGlute);
  const rGlute = lGlute.clone();
  rGlute.position.x = -0.068;
  pelvis.add(rGlute);

  // Waist (at +0.06 inside pelvis)
  const waist = new THREE.Group();
  waist.position.set(0, 0.06, 0);
  pelvis.add(waist);

  const waistMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.106, 0.125, 0.18, 24), waistMat);
  waistMesh.position.y = 0.09;
  waistMesh.scale.set(1.06, 1, 0.78);
  waist.add(waistMesh);

  // Chest (at +0.19 inside waist -> +0.25 above pelvis)
  const chest = new THREE.Group();
  chest.position.set(0, 0.19, 0);
  waist.add(chest);

  const chestMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.142, 0.106, 0.21, 24), topMat);
  chestMesh.position.y = 0.1;
  chestMesh.scale.set(1.1, 1, 0.78);
  chest.add(chestMesh);

  const backPlate = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.17, 0.048), upperBackMat);
  backPlate.position.set(0, 0.11, -0.062);
  chest.add(backPlate);

  const bustGeo = new THREE.SphereGeometry(0.062, 18, 16);
  const lBust = new THREE.Mesh(bustGeo, topMat);
  lBust.position.set(0.062, 0.095, 0.074);
  lBust.scale.set(0.95, 0.92, 0.85);
  chest.add(lBust);
  const rBust = lBust.clone();
  rBust.position.x = -0.062;
  chest.add(rBust);

  const backBandAnchor = new THREE.Object3D();
  backBandAnchor.position.set(0, 0.11, -0.105);
  chest.add(backBandAnchor);

  // Neck & Head
  const neck = new THREE.Group();
  neck.position.set(0, 0.21, 0);
  chest.add(neck);

  const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.052, 0.09, 16), skinNeckMat);
  neckMesh.position.y = 0.045;
  neck.add(neckMesh);

  const head = new THREE.Group();
  head.position.set(0, 0.09, 0);
  neck.add(head);

  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.092, 24, 20), skinNeckMat);
  headMesh.scale.set(0.88, 1.08, 0.94);
  headMesh.position.y = 0.06;
  head.add(headMesh);

  const hairMat = new THREE.MeshStandardMaterial({ color: '#1f162a', roughness: 0.72, metalness: 0.1 });
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.096, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
  hairCap.position.set(0, 0.068, -0.008);
  hairCap.scale.set(0.9, 1.06, 0.98);
  hairCap.rotation.x = -0.24;
  head.add(hairCap);

  const ponyTail = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.18, 14), hairMat);
  ponyTail.position.set(0, 0.02, -0.105);
  ponyTail.rotation.x = -0.58;
  head.add(ponyTail);

  const eyeMat = new THREE.MeshBasicMaterial({ color: '#1f162a' });
  const lEye = new THREE.Mesh(new THREE.SphereGeometry(0.009, 10, 10), eyeMat);
  lEye.position.set(0.032, 0.07, 0.08);
  head.add(lEye);
  const rEye = lEye.clone();
  rEye.position.x = -0.032;
  head.add(rEye);

  // Arms (A1 = 0.245, A2 = 0.225)
  const buildArm = (side: 1 | -1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.17, 0.17, 0);
    chest.add(shoulder);

    const deltCap = new THREE.Mesh(new THREE.SphereGeometry(0.052, 18, 14), shoulderMat);
    shoulder.add(deltCap);

    const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.041, 0.034, UPPER_ARM_A1, 16), armSkinMat);
    upperArm.position.y = -UPPER_ARM_A1 * 0.5;
    shoulder.add(upperArm);

    const elbow = new THREE.Group();
    elbow.position.set(0, -UPPER_ARM_A1, 0);
    shoulder.add(elbow);

    const elbowCap = new THREE.Mesh(new THREE.SphereGeometry(0.033, 14, 12), forearmSkinMat);
    elbow.add(elbowCap);

    const lowerArm = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.026, FOREARM_A2, 16), forearmSkinMat);
    lowerArm.position.y = -FOREARM_A2 * 0.5;
    elbow.add(lowerArm);

    const handMount = new THREE.Group();
    handMount.position.set(0, -FOREARM_A2, 0);
    elbow.add(handMount);

    const handMesh = new THREE.Mesh(new THREE.SphereGeometry(0.029, 14, 12), forearmSkinMat);
    handMesh.scale.set(0.85, 1.12, 0.72);
    handMount.add(handMesh);

    return { shoulder, elbow, handMount };
  };

  const leftArm = buildArm(1);
  const rightArm = buildArm(-1);

  const dbLeft = new THREE.Group();
  leftArm.handMount.add(dbLeft);
  const dbRight = new THREE.Group();
  rightArm.handMount.add(dbRight);

  // Legs (L1 = 0.385, L2 = 0.385, bottom of shoe at -0.048 in ankle local space)
  const buildLeg = (side: 1 | -1) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.095, -0.06, 0);
    pelvis.add(hip);

    const hipJoint = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 14), thighMat);
    hip.add(hipJoint);

    const thighMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.054, THIGH_L1, 18), thighMat);
    thighMesh.position.y = -THIGH_L1 * 0.5;
    hip.add(thighMesh);

    const hamBack = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.044, THIGH_L1 * 0.78, 14), hamstringMat);
    hamBack.position.set(0, -THIGH_L1 * 0.45, -0.018);
    hip.add(hamBack);

    const thighBandAnchor = new THREE.Object3D();
    thighBandAnchor.position.set(side * 0.065, -THIGH_L1 * 0.72, 0);
    hip.add(thighBandAnchor);

    const knee = new THREE.Group();
    knee.position.set(0, -THIGH_L1, 0);
    hip.add(knee);

    const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(0.049, 14, 12), thighMat);
    knee.add(kneeCap);

    const shinMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.047, 0.032, SHIN_L2, 16), calfMat);
    shinMesh.position.y = -SHIN_L2 * 0.5;
    knee.add(shinMesh);

    const ankle = new THREE.Group();
    ankle.position.set(0, -SHIN_L2, 0);
    knee.add(ankle);

    // Shoe upper + pink sole; lowest vertex is -0.048 below ankle center
    const shoeUpper = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.034, 0.165), shoeMat);
    shoeUpper.position.set(0, -0.022, 0.038);
    ankle.add(shoeUpper);

    const shoeSole = new THREE.Mesh(new THREE.BoxGeometry(0.076, 0.012, 0.172), shoeSoleMat);
    shoeSole.position.set(0, -0.042, 0.038);
    ankle.add(shoeSole);

    const soleAnchor = new THREE.Object3D();
    soleAnchor.position.set(0, -0.048, 0.035);
    ankle.add(soleAnchor);

    return { hip, knee, ankle, soleAnchor, thighBandAnchor };
  };

  const leftLeg = buildLeg(1);
  const rightLeg = buildLeg(-1);

  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      obj.castShadow = true;
    }
  });

  return {
    root,
    pelvis,
    waist,
    chest,
    neck,
    head,
    lArm: leftArm.shoulder,
    rArm: rightArm.shoulder,
    lForearm: leftArm.elbow,
    rForearm: rightArm.elbow,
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
    lFootSoleAnchor: leftLeg.soleAnchor,
    rFootSoleAnchor: rightLeg.soleAnchor,
    lThighBandAnchor: leftLeg.thighBandAnchor,
    rThighBandAnchor: rightLeg.thighBandAnchor,
    backBandAnchor,
    dbLeft,
    dbRight,
    segmentMaterials,
  };
}

// Reusable math scratch objects (zero per-frame allocations)
const _vJ1 = new THREE.Vector3();
const _vDir = new THREE.Vector3();
const _vPolePerp = new THREE.Vector3();
const _vFallback = new THREE.Vector3();
const _vBone1Dir = new THREE.Vector3();
const _vPoleDir = new THREE.Vector3();
const _vX = new THREE.Vector3();
const _vY = new THREE.Vector3();
const _vZ = new THREE.Vector3();
const _mRot = new THREE.Matrix4();
const _qWorld = new THREE.Quaternion();
const _qParent = new THREE.Quaternion();

const _oX = new THREE.Vector3();
const _oY = new THREE.Vector3();
const _oZ = new THREE.Vector3();
const _oM = new THREE.Matrix4();
const _oQParent = new THREE.Quaternion();
const _oQWorld = new THREE.Quaternion();

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function easeInOut(x: number): number {
  const c = clamp(x, 0, 1);
  return 0.5 - 0.5 * Math.cos(Math.PI * c);
}

/** Smooth 0 -> 1 -> 0 rep curve with micro-pause at top (t in [0, 1]). */
function pulse(t: number): number {
  const p = ((t % 1) + 1) % 1;
  if (p < 0.42) return easeInOut(p / 0.42);
  if (p < 0.58) return 1;
  return 1 - easeInOut((p - 0.58) / 0.42);
}

/**
 * Exact analytical 2-bone IK solver.
 * Solves `joint1` orientation relative to `parentGroup` and `joint2` flexion around local +X
 * so child at `(0, -L2, 0)` reaches `targetWorld` and the middle joint bends toward `poleWorld`.
 */
export function solveTwoBoneIK(
  parentGroup: THREE.Object3D,
  joint1: THREE.Group,
  joint2: THREE.Group,
  L1: number,
  L2: number,
  targetWorld: THREE.Vector3,
  poleWorld: THREE.Vector3
): void {
  parentGroup.updateMatrixWorld(true);
  joint1.getWorldPosition(_vJ1);

  _vDir.subVectors(targetWorld, _vJ1);
  const rawDist = _vDir.length();
  const minDist = Math.abs(L1 - L2) + 0.015;
  const maxDist = (L1 + L2) * 0.9992;
  const d = clamp(rawDist, minDist, maxDist);

  if (rawDist < 1e-5) {
    _vDir.set(0, -1, 0);
  } else {
    _vDir.multiplyScalar(1 / rawDist);
  }

  const cosA = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1);
  const alpha = Math.acos(cosA);
  const cosB = clamp((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1);
  const bend = Math.PI - Math.acos(cosB);

  // Treat poleWorld as a 3D world point; compute direction from joint1 -> poleWorld
  _vPolePerp.subVectors(poleWorld, _vJ1);
  _vPolePerp.addScaledVector(_vDir, -_vPolePerp.dot(_vDir));
  if (_vPolePerp.lengthSq() < 1e-6) {
    _vFallback.set(0, 0, 1);
    if (Math.abs(_vDir.dot(_vFallback)) > 0.9) _vFallback.set(1, 0, 0);
    _vPolePerp.crossVectors(_vFallback, _vDir);
  }
  _vPolePerp.normalize();

  const sinA = Math.sin(alpha);
  _vBone1Dir.copy(_vDir).multiplyScalar(cosA).addScaledVector(_vPolePerp, sinA).normalize();
  _vPoleDir.copy(_vDir).multiplyScalar(-sinA).addScaledVector(_vPolePerp, cosA).normalize();

  _vY.copy(_vBone1Dir).negate();
  _vZ.copy(_vPoleDir);
  _vX.crossVectors(_vY, _vZ).normalize();
  _vZ.crossVectors(_vX, _vY).normalize();

  _mRot.makeBasis(_vX, _vY, _vZ);
  _qWorld.setFromRotationMatrix(_mRot);
  parentGroup.getWorldQuaternion(_qParent);

  joint1.quaternion.copy(_qParent).invert().multiply(_qWorld);
  joint2.rotation.set(bend, 0, 0);
  joint1.updateMatrixWorld(true);
}

/** Orients ankle/shoe in world coordinates given desired world foot-up and toe-forward axes. */
export function orientAnkleWorld(
  kneeGroup: THREE.Group,
  ankleGroup: THREE.Group,
  footUpWorld: THREE.Vector3,
  toeForwardWorld: THREE.Vector3
): void {
  kneeGroup.updateMatrixWorld(true);
  _oY.copy(footUpWorld).normalize();
  _oZ.copy(toeForwardWorld).addScaledVector(_oY, -toeForwardWorld.dot(_oY));
  if (_oZ.lengthSq() < 1e-6) _oZ.set(0, 0, 1);
  _oZ.normalize();
  _oX.crossVectors(_oY, _oZ).normalize();
  _oZ.crossVectors(_oX, _oY).normalize();

  _oM.makeBasis(_oX, _oY, _oZ);
  _oQWorld.setFromRotationMatrix(_oM);
  kneeGroup.getWorldQuaternion(_oQParent);
  ankleGroup.quaternion.copy(_oQParent).invert().multiply(_oQWorld);
}

/** Orients dumbbell inside hand mount cleanly in world space. */
function orientHandDumbbellWorld(
  elbowGroup: THREE.Group,
  handMount: THREE.Group,
  grip: GripStyle,
  yawRad = 0
): void {
  elbowGroup.updateMatrixWorld(true);
  const c = Math.cos(yawRad);
  const s = Math.sin(yawRad);
  if (grip === 'pronated_x') {
    // Bar along world X (horizontal across shoulders / thighs)
    _oX.set(c, 0, -s);
    _oY.set(0, 1, 0);
  } else if (grip === 'neutral_z') {
    // Bar along world Z (front-to-back beside hips/ribs)
    _oX.set(s, 0, c);
    _oY.set(0, 1, 0);
  } else {
    // goblet_vertical: bar along world Y (dumbbell vertical between palms)
    _oX.set(0, 1, 0);
    _oY.set(-c, 0, s);
  }
  _oZ.crossVectors(_oX, _oY).normalize();
  _oY.crossVectors(_oZ, _oX).normalize();

  _oM.makeBasis(_oX, _oY, _oZ);
  _oQWorld.setFromRotationMatrix(_oM);
  elbowGroup.getWorldQuaternion(_oQParent);
  handMount.quaternion.copy(_oQParent).invert().multiply(_oQWorld);
}

export function isFloorExercise(ex: CigdemExercise): boolean {
  const { archetype, variant } = ex.motionConfig;
  return (
    archetype === 'glute_bridge_floor' ||
    archetype === 'core_and_stretch_mat' ||
    variant === 'floor_press_db' ||
    variant === 'seated_band_row'
  );
}

function resetRigBase(rig: FemaleRig): void {
  rig.pelvis.position.set(0, 0.886, 0);
  rig.pelvis.rotation.set(0, 0, 0);
  rig.waist.rotation.set(0, 0, 0);
  rig.chest.rotation.set(0, 0, 0);
  rig.neck.rotation.set(0, 0, 0);
  rig.head.rotation.set(0, 0, 0);
  rig.lHandMount.position.set(0, -FOREARM_A2, 0);
  rig.rHandMount.position.set(0, -FOREARM_A2, 0);
  rig.lHandMount.rotation.set(0, 0, 0);
  rig.rHandMount.rotation.set(0, 0, 0);
  rig.dbLeft.position.set(0, -0.015, 0);
  rig.dbLeft.rotation.set(0, 0, 0);
  rig.dbRight.position.set(0, -0.015, 0);
  rig.dbRight.rotation.set(0, 0, 0);
  rig.dbLeft.visible = false;
  rig.dbRight.visible = false;
}

// Persistent scratch target vectors for pose assembly
const _tLAnkle = new THREE.Vector3();
const _tRAnkle = new THREE.Vector3();
const _pLKnee = new THREE.Vector3();
const _pRKnee = new THREE.Vector3();
const _tLHand = new THREE.Vector3();
const _tRHand = new THREE.Vector3();
const _pLElbow = new THREE.Vector3();
const _pRElbow = new THREE.Vector3();
const _vShoulder = new THREE.Vector3();
const _vShoulderR = new THREE.Vector3();
const _vUp = new THREE.Vector3(0, 1, 0);
const _vFwd = new THREE.Vector3(0, 0, 1);
const _vFootUp = new THREE.Vector3();
const _vToeFwd = new THREE.Vector3();

function solveBothLegs(
  rig: FemaleRig,
  lUp: THREE.Vector3 = _vUp,
  lFwd: THREE.Vector3 = _vFwd,
  rUp: THREE.Vector3 = _vUp,
  rFwd: THREE.Vector3 = _vFwd
): void {
  solveTwoBoneIK(rig.pelvis, rig.lHip, rig.lKnee, THIGH_L1, SHIN_L2, _tLAnkle, _pLKnee);
  solveTwoBoneIK(rig.pelvis, rig.rHip, rig.rKnee, THIGH_L1, SHIN_L2, _tRAnkle, _pRKnee);
  orientAnkleWorld(rig.lKnee, rig.lAnkle, lUp, lFwd);
  orientAnkleWorld(rig.rKnee, rig.rAnkle, rUp, rFwd);
}

function solveBothArms(
  rig: FemaleRig,
  lGrip: GripStyle = 'neutral_z',
  rGrip: GripStyle = 'neutral_z',
  lYaw = 0,
  rYaw = 0
): void {
  solveTwoBoneIK(rig.chest, rig.lArm, rig.lElbow, UPPER_ARM_A1, FOREARM_A2, _tLHand, _pLElbow);
  solveTwoBoneIK(rig.chest, rig.rArm, rig.rElbow, UPPER_ARM_A1, FOREARM_A2, _tRHand, _pRElbow);
  orientHandDumbbellWorld(rig.lElbow, rig.lHandMount, lGrip, lYaw);
  orientHandDumbbellWorld(rig.rElbow, rig.rHandMount, rGrip, rYaw);
}

export interface BodySphereCollider {
  name: string;
  center: THREE.Vector3;
  radius: number;
}

const _cTmp = new THREE.Vector3();
const _cTmp2 = new THREE.Vector3();
const _pbdDir = new THREE.Vector3();
const _pbdMid = new THREE.Vector3();
const _pbdCenter = new THREE.Vector3();
const _pbdL = new THREE.Vector3();
const _pbdR = new THREE.Vector3();
const _pbdFootL = new THREE.Vector3();
const _pbdFootR = new THREE.Vector3();
const _pbdBack = new THREE.Vector3();
const _pbdPref = new THREE.Vector3();

/**
 * Computes 18 world-space bounding spheres covering the female athlete rig
 * so bands and dumbbells collide with and wrap around the body instead of clipping.
 */
export function computeFemaleBodyColliders(
  rig: FemaleRig,
  out: BodySphereCollider[] = []
): BodySphereCollider[] {
  rig.root.updateMatrixWorld(true);
  let idx = 0;
  const pushWorld = (name: string, parent: THREE.Object3D, lx: number, ly: number, lz: number, radius: number) => {
    let entry = out[idx];
    if (!entry) {
      entry = { name, center: new THREE.Vector3(), radius };
      out.push(entry);
    } else {
      entry.name = name;
      entry.radius = radius;
    }
    entry.center.set(lx, ly, lz);
    parent.localToWorld(entry.center);
    idx++;
  };

  // Head, face, ponytail & neck (4)
  pushWorld('headCrown', rig.head, 0, 0.068, -0.006, 0.108);
  pushWorld('headFace', rig.head, 0, 0.045, 0.015, 0.096);
  pushWorld('ponytail', rig.head, 0, 0.015, -0.105, 0.052);
  pushWorld('neck', rig.neck, 0, 0.045, 0, 0.056);

  // Chest, ribs & bust (6)
  pushWorld('upperChest', rig.chest, 0, 0.145, 0, 0.128);
  pushWorld('lowerChest', rig.chest, 0, 0.065, 0, 0.118);
  pushWorld('lRib', rig.chest, 0.095, 0.115, -0.005, 0.086);
  pushWorld('rRib', rig.chest, -0.095, 0.115, -0.005, 0.086);
  pushWorld('lBust', rig.chest, 0.062, 0.095, 0.065, 0.066);
  pushWorld('rBust', rig.chest, -0.062, 0.095, 0.065, 0.066);

  // Waist, pelvis & glutes (4)
  pushWorld('waist', rig.waist, 0, 0.09, 0, 0.116);
  pushWorld('pelvis', rig.pelvis, 0, 0, 0, 0.134);
  pushWorld('lGlute', rig.pelvis, 0.068, -0.025, -0.046, 0.084);
  pushWorld('rGlute', rig.pelvis, -0.068, -0.025, -0.046, 0.084);

  // Left & Right Thighs (mid 50% and distal 75% along hip -> knee) (4)
  const addThighPair = (sideName: 'l' | 'r', hipObj: THREE.Object3D, kneeObj: THREE.Object3D) => {
    hipObj.getWorldPosition(_cTmp);
    kneeObj.getWorldPosition(_cTmp2);
    const pushFrac = (suffix: string, f: number, radius: number) => {
      let entry = out[idx];
      if (!entry) {
        entry = { name: `${sideName}Thigh${suffix}`, center: new THREE.Vector3(), radius };
        out.push(entry);
      } else {
        entry.name = `${sideName}Thigh${suffix}`;
        entry.radius = radius;
      }
      entry.center.lerpVectors(_cTmp, _cTmp2, f);
      idx++;
    };
    pushFrac('Mid', 0.5, 0.074);
    pushFrac('Distal', 0.75, 0.064);
  };
  addThighPair('l', rig.lHip, rig.lKnee);
  addThighPair('r', rig.rHip, rig.rKnee);

  out.length = idx;
  return out;
}

/**
 * Projects `pt` outside every collider sphere inflated by `extraRadius`.
 * If `pt` coincides with a sphere center, pushes along `preferredDir`.
 */
export function pushPointOutsideColliders(
  pt: THREE.Vector3,
  extraRadius: number,
  colliders: BodySphereCollider[],
  preferredDir: THREE.Vector3
): void {
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      const minR = c.radius + extraRadius;
      _pbdDir.subVectors(pt, c.center);
      const distSq = _pbdDir.lengthSq();
      if (distSq < minR * minR) {
        if (distSq < 1e-8) {
          _pbdDir.copy(preferredDir);
          if (_pbdDir.lengthSq() < 1e-6) _pbdDir.set(0, 1, 0);
        }
        _pbdDir.normalize();
        pt.copy(c.center).addScaledVector(_pbdDir, minR);
      }
    }
  }
}

function solvePolylinePBD(
  pts: THREE.Vector3[],
  colliders: BodySphereCollider[],
  extraRadius: number,
  closedLoop: boolean,
  preferredDirFn: (pt: THREE.Vector3, i: number, total: number, out: THREE.Vector3) => void
): THREE.Vector3[] {
  const n = pts.length;
  const orig = pts.map((p) => p.clone());
  const next = pts.map((p) => p.clone());

  for (let iter = 0; iter < 8; iter++) {
    // 1. Elastic Laplacian smoothing while pinning endpoints (or preserving loop tension)
    for (let i = 0; i < n; i++) {
      if (!closedLoop && (i === 0 || i === n - 1)) {
        next[i].copy(orig[i]);
        continue;
      }
      const prevIdx = i === 0 ? n - 2 : i - 1;
      const nextIdx = i === n - 1 ? 1 : i + 1;
      next[i]
        .copy(pts[prevIdx])
        .add(pts[nextIdx])
        .multiplyScalar(0.32)
        .addScaledVector(pts[i], 0.36);
    }
    for (let i = 0; i < n; i++) {
      pts[i].copy(next[i]);
    }
    if (closedLoop && n > 1) {
      pts[n - 1].copy(pts[0]);
    }

    // 2. Project vertices outside body colliders
    for (let i = 0; i < n; i++) {
      if (!closedLoop && (i === 0 || i === n - 1)) continue;
      preferredDirFn(pts[i], i, n, _pbdPref);
      pushPointOutsideColliders(pts[i], extraRadius, colliders, _pbdPref);
    }
    if (closedLoop && n > 1) {
      pts[n - 1].copy(pts[0]);
    }

    // 3. Project segment midpoints outside body colliders and transfer half-correction to endpoints
    for (let i = 0; i < n - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      _pbdMid.addVectors(a, b).multiplyScalar(0.5);
      preferredDirFn(_pbdMid, i, n, _pbdPref);
      for (let cIdx = 0; cIdx < colliders.length; cIdx++) {
        const col = colliders[cIdx];
        const minR = col.radius + extraRadius;
        _pbdDir.subVectors(_pbdMid, col.center);
        const dSq = _pbdDir.lengthSq();
        if (dSq < minR * minR) {
          if (dSq < 1e-8) {
            _pbdDir.copy(_pbdPref);
            if (_pbdDir.lengthSq() < 1e-6) _pbdDir.set(0, 1, 0);
          }
          const d = Math.sqrt(Math.max(1e-8, dSq));
          const push = (minR - d) * 0.65;
          _pbdDir.divideScalar(d);
          if (closedLoop || i > 0) a.addScaledVector(_pbdDir, push);
          if (closedLoop || i + 1 < n - 1) b.addScaledVector(_pbdDir, push);
          _pbdMid.addVectors(a, b).multiplyScalar(0.5);
        }
      }
    }
    if (closedLoop && n > 1) {
      pts[n - 1].copy(pts[0]);
    }
  }

  return pts;
}

const _bandCollidersScratch: BodySphereCollider[] = [];

/**
 * Generates collision-free soft-body polylines for the active resistance band
 * using Position-Based Dynamics + 18 female body sphere colliders.
 */
export function buildCollisionFreeBandPath(
  rig: FemaleRig,
  ex: CigdemExercise,
  bandLvl: number,
  anchors: { highAnchorPos: THREE.Vector3; frontAnchorPos: THREE.Vector3 }
): THREE.Vector3[][] {
  const placement = ex.motionConfig.bandPlacement;
  if (bandLvl === 0 || placement === 'none') return [];

  const colliders = computeFemaleBodyColliders(rig, _bandCollidersScratch);
  const extraRadius = 0.016;
  const spans: THREE.Vector3[][] = [];

  rig.lHandMount.getWorldPosition(_pbdL);
  rig.rHandMount.getWorldPosition(_pbdR);

  const sampleSpan = (a: THREE.Vector3, b: THREE.Vector3, count: number, bulge?: THREE.Vector3) => {
    const arr: THREE.Vector3[] = [];
    for (let i = 0; i < count; i++) {
      const u = i / (count - 1);
      const p = new THREE.Vector3().lerpVectors(a, b, u);
      if (bulge) {
        p.addScaledVector(bulge, Math.sin(u * Math.PI));
      }
      arr.push(p);
    }
    return arr;
  };

  if (placement === 'hands_pullapart') {
    const isPassThrough = ex.motionConfig.variant === 'pass_through';
    rig.chest.getWorldPosition(_pbdCenter);
    const shY = _pbdCenter.y + 0.17;
    const shZ = _pbdCenter.z;
    const handMidY = (_pbdL.y + _pbdR.y) * 0.5;
    const handMidZ = (_pbdL.z + _pbdR.z) * 0.5;

    // Directional outward bias: in front (+Z), overhead (+Y), or behind (-Z)
    const dirY = handMidY - (shY + 0.06);
    const dirZ = handMidZ - shZ;
    const basePref = new THREE.Vector3(0, isPassThrough ? dirY : 0.25, isPassThrough ? dirZ : 1.0);
    if (basePref.lengthSq() < 1e-4) basePref.set(0, 1, 0);
    basePref.normalize();

    const pts = sampleSpan(_pbdL, _pbdR, 17);
    spans.push(
      solvePolylinePBD(pts, colliders, extraRadius, false, (_pt, _i, _n, out) => {
        out.copy(basePref);
      })
    );
  } else if (placement === 'behind_back') {
    rig.backBandAnchor.getWorldPosition(_pbdBack);
    rig.chest.getWorldPosition(_pbdCenter);
    const w1 = new THREE.Vector3(0.195, 0.11, 0.04);
    const w2 = new THREE.Vector3(0.185, 0.11, -0.09);
    const wBack = new THREE.Vector3(0, 0.11, -0.155);
    const w3 = new THREE.Vector3(-0.185, 0.11, -0.09);
    const w4 = new THREE.Vector3(-0.195, 0.11, 0.04);
    rig.chest.localToWorld(w1);
    rig.chest.localToWorld(w2);
    rig.chest.localToWorld(wBack);
    rig.chest.localToWorld(w3);
    rig.chest.localToWorld(w4);

    const curve = new THREE.CatmullRomCurve3([
      _pbdL.clone(),
      w1,
      w2,
      wBack,
      w3,
      w4,
      _pbdR.clone(),
    ]);
    const pts = curve.getPoints(16);
    spans.push(
      solvePolylinePBD(pts, colliders, extraRadius, false, (pt, _i, _n, out) => {
        out.subVectors(pt, _pbdCenter);
        out.y *= 0.25;
        if (out.lengthSq() < 1e-5) out.set(0, 0, -1);
        out.normalize();
      })
    );
  } else if (placement === 'thigh_loop') {
    rig.lThighBandAnchor.getWorldPosition(_pbdL);
    rig.rThighBandAnchor.getWorldPosition(_pbdR);
    _pbdCenter.addVectors(_pbdL, _pbdR).multiplyScalar(0.5);
    const thighRadius = 0.088;
    const midPt = _pbdCenter.clone();
    const outX = new THREE.Vector3().subVectors(_pbdL, _pbdR);
    const halfSpan = Math.max(0.11, outX.length() * 0.5);
    if (outX.lengthSq() < 1e-5) outX.set(1, 0, 0);
    outX.normalize();

    const upApprox = new THREE.Vector3(0, 1, 0);
    const fwdAxis = new THREE.Vector3().crossVectors(outX, upApprox);
    if (fwdAxis.lengthSq() < 1e-5) fwdAxis.set(0, 0, 1);
    fwdAxis.normalize();

    const pts: THREE.Vector3[] = [];
    const segs = 16;
    for (let i = 0; i <= segs; i++) {
      const ang = (i / segs) * Math.PI * 2;
      const rx = Math.cos(ang) * (halfSpan + thighRadius * 0.52);
      const rz = Math.sin(ang) * thighRadius;
      const pt = midPt.clone().addScaledVector(outX, rx).addScaledVector(fwdAxis, rz);
      pts.push(pt);
    }
    spans.push(
      solvePolylinePBD(pts, colliders, extraRadius, true, (pt, _i, _n, out) => {
        out.subVectors(pt, midPt);
        if (out.lengthSq() < 1e-5) out.set(0, 0, 1);
        out.normalize();
      })
    );
  } else if (placement === 'ankle_loop') {
    rig.lAnkle.getWorldPosition(_pbdL);
    rig.rAnkle.getWorldPosition(_pbdR);
    const pts = sampleSpan(_pbdL, _pbdR, 9);
    spans.push(
      solvePolylinePBD(pts, colliders, extraRadius, false, (_pt, _i, _n, out) => {
        out.set(0, 0, -1);
      })
    );
  } else if (placement === 'under_feet') {
    rig.lFootSoleAnchor.getWorldPosition(_pbdFootL);
    rig.rFootSoleAnchor.getWorldPosition(_pbdFootR);
    const bias = new THREE.Vector3(0, 0.04, 0.08);
    spans.push(
      solvePolylinePBD(sampleSpan(_pbdL, _pbdFootL, 12, bias), colliders, extraRadius, false, (_pt, _i, _n, out) => {
        out.set(0, 0.2, 1).normalize();
      }),
      solvePolylinePBD(sampleSpan(_pbdFootL, _pbdFootR, 5), colliders, extraRadius, false, (_pt, _i, _n, out) => {
        out.set(0, 0.2, 1).normalize();
      }),
      solvePolylinePBD(sampleSpan(_pbdFootR, _pbdR, 12, bias), colliders, extraRadius, false, (_pt, _i, _n, out) => {
        out.set(0, 0.2, 1).normalize();
      })
    );
  } else if (placement === 'single_foot_stretch') {
    rig.lFootSoleAnchor.getWorldPosition(_pbdFootL);
    spans.push(
      solvePolylinePBD(sampleSpan(_pbdL, _pbdFootL, 12), colliders, extraRadius, false, (_pt, _i, _n, out) => {
        out.set(0.35, 0.9, 0.2).normalize();
      }),
      solvePolylinePBD(sampleSpan(_pbdFootL, _pbdR, 12), colliders, extraRadius, false, (_pt, _i, _n, out) => {
        out.set(-0.35, 0.9, 0.2).normalize();
      })
    );
  } else if (placement === 'high_anchor') {
    spans.push(
      solvePolylinePBD(sampleSpan(_pbdL, anchors.highAnchorPos, 10), colliders, extraRadius, false, (_pt, _i, _n, out) => {
        out.set(0, 0.7, 0.7).normalize();
      }),
      solvePolylinePBD(sampleSpan(_pbdR, anchors.highAnchorPos, 10), colliders, extraRadius, false, (_pt, _i, _n, out) => {
        out.set(0, 0.7, 0.7).normalize();
      })
    );
  } else if (placement === 'front_anchor') {
    spans.push(
      solvePolylinePBD(sampleSpan(_pbdL, anchors.frontAnchorPos, 10), colliders, extraRadius, false, (_pt, _i, _n, out) => {
        out.set(0, 0.1, 1).normalize();
      }),
      solvePolylinePBD(sampleSpan(_pbdR, anchors.frontAnchorPos, 10), colliders, extraRadius, false, (_pt, _i, _n, out) => {
        out.set(0, 0.1, 1).normalize();
      })
    );
  }

  return spans;
}

/**
 * Applies anatomically pinned 3D motion poses across all 35 Çiğdem exercises.
 * Guarantee: every frame pins feet/knees/shoulders/hands onto floor/mat or valid joint paths.
 */
export function applyFemaleExercisePose(
  rig: FemaleRig,
  ex: CigdemExercise,
  t: number,
  activeDumbbellCount: 0 | 1 | 2
): void {
  resetRigBase(rig);

  const p = pulse(t);
  const { archetype, variant } = ex.motionConfig;

  rig.dbLeft.visible = activeDumbbellCount >= 1;
  rig.dbRight.visible = activeDumbbellCount >= 2;

  switch (archetype) {
    // =========================================================================
    // 1. SQUATS (Goblet, Front Rack, Sumo, Banded Squat Pulse)
    // =========================================================================
    case 'goblet_or_rack_squat': {
      const depth =
        variant === 'band_pulse'
          ? 0.56 + 0.34 * Math.sin(t * Math.PI * 2) * 0.5 + 0.17
          : p;

      const isSumo = variant === 'sumo';
      const stanceX = isSumo ? 0.275 : 0.145;
      const toeYaw = isSumo ? 0.52 : 0.18;
      const hipDrop = isSumo ? 0.33 * depth : 0.37 * depth;

      rig.pelvis.position.set(0, 0.886 - hipDrop, -0.145 * depth);
      rig.pelvis.rotation.set(depth * (variant === 'front_rack' ? 0.24 : 0.31), 0, 0);
      rig.waist.rotation.set(depth * 0.05, 0, 0);
      rig.head.rotation.set(-depth * 0.2, 0, 0);

      _tLAnkle.set(stanceX, ANKLE_GROUND_Y, 0.02);
      _tRAnkle.set(-stanceX, ANKLE_GROUND_Y, 0.02);
      _pLKnee.set(isSumo ? 0.72 : 0.34, 0.42, 0.85);
      _pRKnee.set(isSumo ? -0.72 : -0.34, 0.42, 0.85);

      const lToe = _vFootUp.set(Math.sin(toeYaw), 0, Math.cos(toeYaw));
      const rToe = _vToeFwd.set(-Math.sin(toeYaw), 0, Math.cos(toeYaw));
      solveTwoBoneIK(rig.pelvis, rig.lHip, rig.lKnee, THIGH_L1, SHIN_L2, _tLAnkle, _pLKnee);
      solveTwoBoneIK(rig.pelvis, rig.rHip, rig.rKnee, THIGH_L1, SHIN_L2, _tRAnkle, _pRKnee);
      orientAnkleWorld(rig.lKnee, rig.lAnkle, _vUp, lToe);
      orientAnkleWorld(rig.rKnee, rig.rAnkle, _vUp, rToe);

      rig.chest.updateMatrixWorld(true);
      rig.lArm.getWorldPosition(_vShoulder);

      if (variant === 'goblet') {
        const chestY = _vShoulder.y - 0.1;
        const chestZ = _vShoulder.z + 0.23;
        _tLHand.set(0.045, chestY, chestZ);
        _tRHand.set(-0.045, chestY, chestZ);
        _pLElbow.set(0.24, chestY - 0.16, chestZ - 0.08);
        _pRElbow.set(-0.24, chestY - 0.16, chestZ - 0.08);
        solveBothArms(rig, 'goblet_vertical', 'goblet_vertical');
        rig.dbLeft.position.set(-0.045, -0.015, 0);
      } else if (variant === 'front_rack') {
        _tLHand.set(0.185, _vShoulder.y + 0.04, _vShoulder.z + 0.175);
        _tRHand.set(-0.185, _vShoulder.y + 0.04, _vShoulder.z + 0.175);
        _pLElbow.set(0.22, _vShoulder.y - 0.04, _vShoulder.z + 0.45);
        _pRElbow.set(-0.22, _vShoulder.y - 0.04, _vShoulder.z + 0.45);
        solveBothArms(rig, 'neutral_z', 'neutral_z');
      } else if (variant === 'sumo') {
        const handY = rig.pelvis.position.y - 0.24;
        const handZ = _vShoulder.z + 0.255;
        const halfGrip = activeDumbbellCount === 2 ? 0.085 : 0.032;
        _tLHand.set(halfGrip, handY, handZ);
        _tRHand.set(-halfGrip, handY, handZ);
        _pLElbow.set(0.20, handY + 0.22, handZ - 0.18);
        _pRElbow.set(-0.20, handY + 0.22, handZ - 0.18);
        solveBothArms(rig, 'goblet_vertical', 'goblet_vertical');
        rig.dbLeft.position.set(activeDumbbellCount === 2 ? 0 : -0.032, -0.015, 0);
      } else {
        // band_pulse counterbalance clasp
        _tLHand.set(0.06, _vShoulder.y - 0.06, _vShoulder.z + 0.32);
        _tRHand.set(-0.06, _vShoulder.y - 0.06, _vShoulder.z + 0.32);
        _pLElbow.set(0.28, _vShoulder.y - 0.18, _vShoulder.z + 0.02);
        _pRElbow.set(-0.28, _vShoulder.y - 0.18, _vShoulder.z + 0.02);
        solveBothArms(rig, 'neutral_z', 'neutral_z');
      }
      break;
    }

    // =========================================================================
    // 2. LUNGES (Reverse, Curtsy, Split Squat)
    // =========================================================================
    case 'lunge_pattern': {
      if (variant === 'split_squat') {
        const depth = p;
        rig.pelvis.position.set(0, 0.805 - depth * 0.285, -0.04);
        rig.pelvis.rotation.set(0.14 + depth * 0.06, 0, 0);
        rig.head.rotation.set(-0.14, 0, 0);

        _tLAnkle.set(0.125, ANKLE_GROUND_Y, 0.33);
        _tRAnkle.set(-0.125, ANKLE_GROUND_Y + 0.035, -0.43);
        _pLKnee.set(0.15, 0.45, 0.85);
        _pRKnee.set(-0.15, 0.16, 0.45);
        // Back foot on toes
        solveBothLegs(rig, _vUp, _vFwd, _vFootUp.set(0, 0.84, 0.54), _vToeFwd.set(0, -0.54, 0.84));

        rig.chest.updateMatrixWorld(true);
        rig.lArm.getWorldPosition(_vShoulder);
        _tLHand.set(0.255, _vShoulder.y - 0.42, _vShoulder.z + 0.03);
        _tRHand.set(-0.255, _vShoulder.y - 0.42, _vShoulder.z + 0.03);
        _pLElbow.set(0.27, _vShoulder.y - 0.2, _vShoulder.z - 0.25);
        _pRElbow.set(-0.27, _vShoulder.y - 0.2, _vShoulder.z - 0.25);
        solveBothArms(rig, 'neutral_z', 'neutral_z');
      } else {
        // Seamless alternating stepping lunge: first half right steps back, second half left steps back
        const isFirstHalf = ((t % 1) + 1) % 1 < 0.5;
        const localPhase = isFirstHalf ? ((t % 1) + 1) % 1 / 0.5 : ((((t % 1) + 1) % 1) - 0.5) / 0.5;
        const depth = easeInOut(localPhase < 0.5 ? localPhase * 2 : (1 - localPhase) * 2);
        const side: 1 | -1 = isFirstHalf ? 1 : -1;
        const isCurtsy = variant === 'curtsy';

        rig.pelvis.position.set(0, 0.885 - depth * 0.33, -depth * 0.12);
        rig.pelvis.rotation.set(depth * 0.2, 0, 0);
        rig.head.rotation.set(-depth * 0.16, 0, 0);

        const frontX = side * 0.115;
        const backX = isCurtsy ? side * 0.25 * depth + -side * 0.115 * (1 - depth) : -side * 0.115;
        const backZ = -depth * (isCurtsy ? 0.48 : 0.56);
        const backY = ANKLE_GROUND_Y + depth * 0.035;

        const frontTarget = new THREE.Vector3(frontX, ANKLE_GROUND_Y, depth * 0.15);
        const backTarget = new THREE.Vector3(backX, backY, backZ);
        const frontPole = new THREE.Vector3(frontX, 0.45, 0.9);
        const backPole = new THREE.Vector3(isCurtsy ? backX * 0.4 : -side * 0.13, 0.2, 0.5);

        if (isFirstHalf) {
          _tLAnkle.copy(frontTarget);
          _tRAnkle.copy(backTarget);
          _pLKnee.copy(frontPole);
          _pRKnee.copy(backPole);
          const bUp = _vFootUp.set(0, 1 - depth * 0.2, depth * 0.48);
          const bFwd = _vToeFwd.set(0, -depth * 0.48, 1 - depth * 0.2);
          solveBothLegs(rig, _vUp, _vFwd, bUp, bFwd);
        } else {
          _tRAnkle.copy(frontTarget);
          _tLAnkle.copy(backTarget);
          _pRKnee.copy(frontPole);
          _pLKnee.copy(backPole);
          const bUp = _vFootUp.set(0, 1 - depth * 0.2, depth * 0.48);
          const bFwd = _vToeFwd.set(0, -depth * 0.48, 1 - depth * 0.2);
          solveBothLegs(rig, bUp, bFwd, _vUp, _vFwd);
        }

        rig.chest.updateMatrixWorld(true);
        rig.lArm.getWorldPosition(_vShoulder);
        _tLHand.set(0.26, _vShoulder.y - 0.42, _vShoulder.z + 0.03);
        _tRHand.set(-0.26, _vShoulder.y - 0.42, _vShoulder.z + 0.03);
        _pLElbow.set(0.28, _vShoulder.y - 0.2, _vShoulder.z - 0.25);
        _pRElbow.set(-0.28, _vShoulder.y - 0.2, _vShoulder.z - 0.25);
        solveBothArms(rig, 'neutral_z', 'neutral_z');
      }
      break;
    }

    // =========================================================================
    // 3. HIP HINGE / RDL
    // =========================================================================
    case 'hip_hinge_rdl': {
      const hinge = p;
      const isBStance = variant === 'single_leg_b_stance';
      const isBand = variant === 'band_rdl';

      rig.pelvis.position.set(0, 0.88 - hinge * 0.085, -hinge * 0.2);
      rig.pelvis.rotation.set(hinge * 1.06, 0, 0);
      rig.waist.rotation.set(hinge * 0.04, 0, 0);
      rig.head.rotation.set(-hinge * 0.55, 0, 0);

      _tLAnkle.set(0.11, ANKLE_GROUND_Y, isBStance ? 0.08 : 0.02);
      _tRAnkle.set(-0.11, isBStance ? ANKLE_GROUND_Y + 0.02 : ANKLE_GROUND_Y, isBStance ? -0.25 : 0.02);
      _pLKnee.set(0.12, 0.42, 0.85);
      _pRKnee.set(-0.12, 0.42, 0.85);
      solveBothLegs(
        rig,
        _vUp,
        _vFwd,
        isBStance ? _vFootUp.set(0, 0.88, 0.46) : _vUp,
        isBStance ? _vToeFwd.set(0, -0.46, 0.88) : _vFwd
      );

      rig.chest.updateMatrixWorld(true);
      rig.lArm.getWorldPosition(_vShoulder);
      rig.rArm.getWorldPosition(_vShoulderR);

      if (isBand) {
        // Band Good Morning: hands anchored cleanly in front of shoulders holding band
        _tLHand.set(_vShoulder.x + 0.01, _vShoulder.y + 0.01, _vShoulder.z + 0.165);
        _tRHand.set(_vShoulderR.x - 0.01, _vShoulderR.y + 0.01, _vShoulderR.z + 0.165);
        _pLElbow.set(0.28, _vShoulder.y - 0.25, _vShoulder.z - 0.25);
        _pRElbow.set(-0.28, _vShoulderR.y - 0.25, _vShoulderR.z - 0.25);
        solveBothArms(rig, 'neutral_z', 'neutral_z');
      } else {
        // Dumbbells glide vertically cleanly in front of thighs/shins (clear of pelvis)
        const barZ = 0.20 + hinge * 0.02;
        const barY = _vShoulder.y - 0.43;
        _tLHand.set(0.115, barY, barZ);
        _tRHand.set(-0.115, barY, barZ);
        _pLElbow.set(0.16, _vShoulder.y - 0.2, _vShoulder.z - 0.28);
        _pRElbow.set(-0.16, _vShoulderR.y - 0.2, _vShoulderR.z - 0.28);
        solveBothArms(rig, 'pronated_x', 'pronated_x');
      }
      break;
    }

    // =========================================================================
    // 4. GLUTE BRIDGE & FROG PUMP (Shoulder-Pinned Supine IK!)
    // =========================================================================
    case 'glute_bridge_floor': {
      // Exact fixed shoulder anchor on mat: S = (0, 0.095, -0.34)
      const S_Y = 0.095;
      const S_Z = -0.34;
      const L_SPINE = 0.42;
      const theta = p * 0.54; // ~31 deg bridge ramp

      const hipY = S_Y + L_SPINE * Math.sin(theta);
      const hipZ = S_Z + L_SPINE * Math.cos(theta);

      rig.pelvis.position.set(0, hipY, hipZ);
      rig.pelvis.rotation.set(-Math.PI / 2 - theta, 0, 0);
      // Keep neck/head resting gently on mat as torso inclines
      rig.neck.rotation.set(theta * 0.72, 0, 0);

      if (variant === 'frog_pump') {
        // Feet pinned close at midline, soles pressed inward together, knees splayed wide
        _tLAnkle.set(0.036, ANKLE_GROUND_Y + 0.004, 0.35);
        _tRAnkle.set(-0.036, ANKLE_GROUND_Y + 0.004, 0.35);
        _pLKnee.set(0.92, 0.38, 0.08);
        _pRKnee.set(-0.92, 0.38, 0.08);

        const lSoleUp = _vFootUp.set(0.68, 0.73, 0);
        const rSoleUp = _vToeFwd.set(-0.68, 0.73, 0);
        const toeFwd = new THREE.Vector3(0.05, 0.15, 0.98);
        const rToeFwd = new THREE.Vector3(-0.05, 0.15, 0.98);
        solveBothLegs(rig, lSoleUp, toeFwd, rSoleUp, rToeFwd);

        // Arms pressed comfortably onto mat beside hips (slight outward bend, zero floor clip)
        _tLHand.set(0.27, 0.048, 0.07);
        _tRHand.set(-0.27, 0.048, 0.07);
        _pLElbow.set(0.32, 0.085, -0.15);
        _pRElbow.set(-0.32, 0.085, -0.15);
        solveBothArms(rig, 'neutral_z', 'neutral_z');
      } else {
        // Banded weighted glute bridge: heels flat on mat, knees upward & pushing out against band
        _tLAnkle.set(0.135, ANKLE_GROUND_Y, 0.37);
        _tRAnkle.set(-0.135, ANKLE_GROUND_Y, 0.37);
        _pLKnee.set(0.22, 1.0, 0.05);
        _pRKnee.set(-0.22, 1.0, 0.05);
        solveBothLegs(rig, _vUp, _vFwd, _vUp, _vFwd);

        // Hands hold dumbbell(s) cleanly perpendicular to pelvis crest (0.215m normal, 0.06m toward navel)
        const bridgeHandY = hipY + Math.cos(theta) * 0.215 - Math.sin(theta) * 0.06;
        const bridgeHandZ = hipZ - Math.sin(theta) * 0.215 - Math.cos(theta) * 0.06;
        _tLHand.set(0.105, bridgeHandY, bridgeHandZ);
        _tRHand.set(-0.105, bridgeHandY, bridgeHandZ);
        _pLElbow.set(0.26, 0.065, -0.18);
        _pRElbow.set(-0.26, 0.065, -0.18);
        solveBothArms(rig, 'pronated_x', 'pronated_x');
        rig.dbLeft.position.set(activeDumbbellCount === 2 ? 0 : -0.105, -0.015, 0);
      }
      break;
    }

    // =========================================================================
    // 5. STANDING GLUTE ISOLATION (Monster Walk, Standing Kickback)
    // =========================================================================
    case 'standing_glute_iso': {
      if (variant === 'side_step') {
        const stepX = Math.sin(t * Math.PI * 2) * 0.11;
        const stepPhase = Math.sin(t * Math.PI * 2);
        const lLift = Math.max(0, stepPhase) * 0.04;
        const rLift = Math.max(0, -stepPhase) * 0.04;

        rig.pelvis.position.set(stepX, 0.77, -0.08);
        rig.pelvis.rotation.set(0.24, 0, 0);
        rig.head.rotation.set(-0.2, 0, 0);

        _tLAnkle.set(stepX + 0.19 + Math.abs(stepPhase) * 0.06, ANKLE_GROUND_Y + lLift, 0.02);
        _tRAnkle.set(stepX - 0.19 - Math.abs(stepPhase) * 0.06, ANKLE_GROUND_Y + rLift, 0.02);
        _pLKnee.set(stepX + 0.34, 0.42, 0.85);
        _pRKnee.set(stepX - 0.34, 0.42, 0.85);
        solveBothLegs(rig);

        rig.chest.updateMatrixWorld(true);
        rig.lArm.getWorldPosition(_vShoulder);
        _tLHand.set(stepX + 0.055, _vShoulder.y - 0.12, _vShoulder.z + 0.25);
        _tRHand.set(stepX - 0.055, _vShoulder.y - 0.12, _vShoulder.z + 0.25);
        _pLElbow.set(stepX + 0.26, _vShoulder.y - 0.2, _vShoulder.z - 0.05);
        _pRElbow.set(stepX - 0.26, _vShoulder.y - 0.2, _vShoulder.z - 0.05);
        solveBothArms(rig, 'neutral_z', 'neutral_z');
      } else {
        // standing_kickback: left leg firmly planted, right leg kicks diagonally back against band
        const kick = p;
        rig.pelvis.position.set(0.02, 0.865, -0.04);
        rig.pelvis.rotation.set(0.22 + kick * 0.06, 0, 0);
        rig.head.rotation.set(-0.2, 0, 0);

        _tLAnkle.set(0.085, ANKLE_GROUND_Y, 0.04);
        _tRAnkle.set(-0.11 - kick * 0.15, ANKLE_GROUND_Y + kick * 0.26, -0.02 - kick * 0.44);
        _pLKnee.set(0.1, 0.44, 0.9);
        _pRKnee.set(-0.14 - kick * 0.08, 0.42, 0.55 - kick * 0.2);
        solveBothLegs(rig);

        rig.chest.updateMatrixWorld(true);
        rig.lArm.getWorldPosition(_vShoulder);
        _tLHand.set(0.19, 0.94, 0.03);
        _tRHand.set(-0.19, 0.94, 0.03);
        _pLElbow.set(0.28, _vShoulder.y - 0.12, -0.2);
        _pRElbow.set(-0.28, _vShoulder.y - 0.12, -0.2);
        solveBothArms(rig, 'neutral_z', 'neutral_z');
      }
      break;
    }

    // =========================================================================
    // 6. MAT CORE, QUADRUPED & COOLDOWN STRETCHES
    // =========================================================================
    case 'core_and_stretch_mat': {
      if (variant === 'cat_cow') {
        const s = Math.sin(t * Math.PI * 2); // +1 Cow (belly dip), -1 Cat (arch up)
        rig.pelvis.position.set(0, 0.425 + s * 0.02, -0.24);
        rig.pelvis.rotation.set(Math.PI / 2 - s * 0.16, 0, 0);
        rig.waist.rotation.set(s * 0.28, 0, 0);
        rig.chest.rotation.set(s * 0.22, 0, 0);
        rig.neck.rotation.set(-0.28 + s * 0.35, 0, 0);

        // Knees & ankles planted on mat
        _tLAnkle.set(0.12, 0.052, -0.61);
        _tRAnkle.set(-0.12, 0.052, -0.61);
        _pLKnee.set(0.12, 0.04, -0.15);
        _pRKnee.set(-0.12, 0.04, -0.15);
        solveBothLegs(
          rig,
          _vFootUp.set(0, -0.98, 0.2),
          _vToeFwd.set(0, -0.2, -0.98),
          _vFootUp,
          _vToeFwd
        );

        // Palms pinned flat on mat under shoulders
        _tLHand.set(0.155, 0.036, 0.22);
        _tRHand.set(-0.155, 0.036, 0.22);
        _pLElbow.set(0.17, 0.28, 0.16);
        _pRElbow.set(-0.17, 0.28, 0.16);
        solveBothArms(rig, 'pronated_x', 'pronated_x');
      } else if (variant === 'donkey_kick') {
        const kick = p;
        // Stable quadruped tabletop
        rig.pelvis.position.set(0, 0.435, -0.24);
        rig.pelvis.rotation.set(Math.PI / 2 - 0.06, 0, 0);
        rig.waist.rotation.set(0.05, 0, 0);
        rig.chest.rotation.set(0.04, 0, 0);
        rig.neck.rotation.set(-0.35, 0, 0);

        // Left stance leg pinned with knee on mat; Right leg drives heel toward ceiling
        _tLAnkle.set(0.12, 0.052, -0.61);
        _pLKnee.set(0.12, 0.04, -0.15);

        _tRAnkle.set(-0.12, 0.052 + kick * 0.65, -0.61 + kick * 0.22);
        _pRKnee.set(-0.12, 0.04 + kick * 0.24, -0.15 - kick * 0.55);

        solveBothLegs(
          rig,
          _vFootUp.set(0, -0.98, 0.2),
          _vToeFwd.set(0, -0.2, -0.98),
          _vFootUp.clone().set(0, -1 + kick * 0.85, 0.2),
          _vToeFwd.clone().set(0, -kick * 0.9, -1)
        );

        _tLHand.set(0.155, 0.036, 0.22);
        _tRHand.set(-0.155, 0.036, 0.22);
        _pLElbow.set(0.17, 0.28, 0.15);
        _pRElbow.set(-0.17, 0.28, 0.15);
        solveBothArms(rig, 'pronated_x', 'pronated_x');
      } else if (variant === 'dead_bug') {
        // Supine on mat, pelvis & shoulders anchored
        const s = Math.sin(t * Math.PI * 2); // alternates opposite arm + leg
        const lExt = Math.max(0, s);
        const rExt = Math.max(0, -s);

        rig.pelvis.position.set(0, 0.095, -0.04);
        rig.pelvis.rotation.set(-Math.PI / 2, 0, 0);
        rig.neck.rotation.set(0.1, 0, 0);

        // Right leg extends forward on +s while left leg stays tabletop (and vice-versa)
        _tLAnkle.set(0.11, 0.45 - rExt * 0.28, 0.34 + rExt * 0.36);
        _tRAnkle.set(-0.11, 0.45 - lExt * 0.28, 0.34 + lExt * 0.36);
        _pLKnee.set(0.11, 0.56 - rExt * 0.28, 0.08 + rExt * 0.32);
        _pRKnee.set(-0.11, 0.56 - lExt * 0.28, 0.08 + lExt * 0.32);
        solveBothLegs(rig, _vUp, new THREE.Vector3(0, 0.7, 0.7), _vUp, new THREE.Vector3(0, 0.7, 0.7));

        // Left hand holds 1x 1kg dumbbell overhead on -s; right arm extends on +s
        _tLHand.set(0.15, 0.53 - lExt * 0.36, -0.34 - lExt * 0.32);
        _tRHand.set(-0.15, 0.53 - rExt * 0.36, -0.34 - rExt * 0.32);
        _pLElbow.set(0.16, 0.28, -0.36);
        _pRElbow.set(-0.16, 0.28, -0.36);
        solveBothArms(rig, 'neutral_z', 'neutral_z');
      } else if (variant === 'band_hamstring_stretch') {
        // Supine hamstring stretch: right leg relaxes on mat, left leg stretches high with Band 5 loop on left sole ONLY
        const stretch = p;
        rig.pelvis.position.set(0, 0.095, 0.04);
        rig.pelvis.rotation.set(-Math.PI / 2, 0, 0);
        rig.neck.rotation.set(0.08, 0, 0);

        // Right leg relaxed along mat
        _tRAnkle.set(-0.115, ANKLE_GROUND_Y, 0.77);
        _pRKnee.set(-0.115, 0.14, 0.4);
        // Left leg straight up in hamstring stretch
        _tLAnkle.set(0.095, 0.56 + stretch * 0.24, 0.53 - stretch * 0.36);
        _pLKnee.set(0.095, 0.36 + stretch * 0.1, 0.55 - stretch * 0.15);

        solveBothLegs(
          rig,
          new THREE.Vector3(0, 0.35, -0.93),
          new THREE.Vector3(0, 0.93, 0.35),
          new THREE.Vector3(0, 0.35, 0.93),
          new THREE.Vector3(0, 0.93, -0.35)
        );

        // Hands pull band ends toward torso
        _tLHand.set(0.13, 0.34 - stretch * 0.06, -0.05 - stretch * 0.05);
        _tRHand.set(-0.13, 0.34 - stretch * 0.06, -0.05 - stretch * 0.05);
        _pLElbow.set(0.24, 0.08, -0.25);
        _pRElbow.set(-0.24, 0.08, -0.25);
        solveBothArms(rig, 'pronated_x', 'pronated_x');
      } else {
        // child_pose: hips rest back toward heels on mat, torso folded low over thighs, arms reach forward along mat
        const breath = p;
        rig.pelvis.position.set(0, 0.19, -0.44);
        rig.pelvis.rotation.set(1.52 + breath * 0.04, 0, 0);
        rig.waist.rotation.set(0.05, 0, 0);
        rig.chest.rotation.set(0.04 + breath * 0.03, 0, 0);
        rig.neck.rotation.set(-0.12, 0, 0);

        _tLAnkle.set(0.1, 0.052, -0.49);
        _tRAnkle.set(-0.1, 0.052, -0.49);
        _pLKnee.set(0.22, 0.24, 0.25);
        _pRKnee.set(-0.22, 0.24, 0.25);
        solveBothLegs(
          rig,
          _vFootUp.set(0, -0.98, 0.2),
          _vToeFwd.set(0, -0.2, -0.98),
          _vFootUp,
          _vToeFwd
        );

        _tLHand.set(0.16, 0.036, 0.36 + breath * 0.04);
        _tRHand.set(-0.16, 0.036, 0.36 + breath * 0.04);
        _pLElbow.set(0.2, 0.09, 0.14);
        _pRElbow.set(-0.2, 0.09, 0.14);
        solveBothArms(rig, 'pronated_x', 'pronated_x');
      }
      break;
    }

    // =========================================================================
    // 7. CHEST PRESS (Supine Floor Press, Standing Band Chest Fly)
    // =========================================================================
    case 'band_chest_press': {
      if (variant === 'floor_press_db') {
        // Lying supine on mat, feet planted, elbows touch mat at bottom and press overhead
        const press = p;
        rig.pelvis.position.set(0, 0.095, -0.02);
        rig.pelvis.rotation.set(-Math.PI / 2, 0, 0);
        rig.neck.rotation.set(0.08, 0, 0);

        _tLAnkle.set(0.13, ANKLE_GROUND_Y, 0.44);
        _tRAnkle.set(-0.13, ANKLE_GROUND_Y, 0.44);
        _pLKnee.set(0.15, 0.9, 0.08);
        _pRKnee.set(-0.15, 0.9, 0.08);
        solveBothLegs(rig);

        const handY = 0.285 + press * 0.255;
        const handX = 0.23 - press * 0.08;
        const handZ = -0.26;
        _tLHand.set(handX, handY, handZ);
        _tRHand.set(-handX, handY, handZ);
        _pLElbow.set(0.32 - press * 0.04, 0.055 + press * 0.18, -0.18);
        _pRElbow.set(-0.32 + press * 0.04, 0.055 + press * 0.18, -0.18);
        solveBothArms(rig, 'pronated_x', 'pronated_x');
      } else {
        // standing_band_press: staggered stance, chest fly wide -> close
        const fly = p;
        rig.pelvis.position.set(0, 0.88, 0);
        rig.pelvis.rotation.set(0.08, 0, 0);
        rig.head.rotation.set(-0.08, 0, 0);

        _tLAnkle.set(0.11, ANKLE_GROUND_Y, 0.14);
        _tRAnkle.set(-0.11, ANKLE_GROUND_Y, -0.18);
        _pLKnee.set(0.11, 0.44, 0.9);
        _pRKnee.set(-0.11, 0.44, 0.8);
        solveBothLegs(rig);

        rig.chest.updateMatrixWorld(true);
        rig.lArm.getWorldPosition(_vShoulder);
        const handX = 0.36 - fly * 0.29;
        const handZ = _vShoulder.z + 0.36 + fly * 0.08;
        _tLHand.set(handX, _vShoulder.y - 0.05, handZ);
        _tRHand.set(-handX, _vShoulder.y - 0.05, handZ);
        _pLElbow.set(0.42 - fly * 0.08, _vShoulder.y - 0.1, _vShoulder.z + 0.02);
        _pRElbow.set(-0.42 + fly * 0.08, _vShoulder.y - 0.1, _vShoulder.z + 0.02);
        solveBothArms(rig, 'neutral_z', 'neutral_z');
      }
      break;
    }

    // =========================================================================
    // 8. OVERHEAD PRESS (Arnold Press)
    // =========================================================================
    case 'overhead_press': {
      const press = p;
      rig.pelvis.position.set(0, 0.885, 0);
      _tLAnkle.set(0.12, ANKLE_GROUND_Y, 0.01);
      _tRAnkle.set(-0.12, ANKLE_GROUND_Y, 0.01);
      _pLKnee.set(0.12, 0.44, 0.9);
      _pRKnee.set(-0.12, 0.44, 0.9);
      solveBothLegs(rig);

      rig.chest.updateMatrixWorld(true);
      rig.lArm.getWorldPosition(_vShoulder);

      const phaseOpen = clamp(press * 1.4, 0, 1);
      const phaseUp = clamp((press - 0.25) / 0.75, 0, 1);

      const handX = 0.14 + phaseOpen * 0.18 - phaseUp * 0.12;
      const handY = _vShoulder.y + 0.02 + phaseUp * 0.41;
      const handZ = _vShoulder.z + 0.19 - phaseOpen * 0.14;

      _tLHand.set(handX, handY, handZ);
      _tRHand.set(-handX, handY, handZ);
      _pLElbow.set(0.24 + phaseOpen * 0.14, _vShoulder.y - 0.12 + phaseUp * 0.22, _vShoulder.z + 0.08 - phaseOpen * 0.12);
      _pRElbow.set(-(0.24 + phaseOpen * 0.14), _vShoulder.y - 0.12 + phaseUp * 0.22, _vShoulder.z + 0.08 - phaseOpen * 0.12);
      // Grip rotates from supinated/front (pronated_x) -> neutral -> overhead pronated_x cleanly
      solveBothArms(rig, 'pronated_x', 'pronated_x', (1 - phaseUp) * 0.6, -(1 - phaseUp) * 0.6);
      break;
    }

    // =========================================================================
    // 9. LATERAL & REAR DELT RAISES + SCAPTION
    // =========================================================================
    case 'lateral_and_rear_raise': {
      const raise = p;
      const isRear = variant === 'rear_delt_fly';
      const isScaption = variant === 'single_scaption';

      if (isRear) {
        rig.pelvis.position.set(0, 0.825, -0.16);
        rig.pelvis.rotation.set(0.92, 0, 0);
        rig.head.rotation.set(-0.48, 0, 0);
      } else {
        rig.pelvis.position.set(0, 0.885, 0);
      }

      _tLAnkle.set(0.115, ANKLE_GROUND_Y, 0.01);
      _tRAnkle.set(-0.115, ANKLE_GROUND_Y, 0.01);
      _pLKnee.set(0.12, 0.44, 0.9);
      _pRKnee.set(-0.12, 0.44, 0.9);
      solveBothLegs(rig);

      rig.chest.updateMatrixWorld(true);
      rig.lArm.getWorldPosition(_vShoulder);

      if (isRear) {
        const xSpread = 0.16 + raise * 0.42;
        const handY = _vShoulder.y - 0.42 + raise * 0.34;
        const handZ = _vShoulder.z + 0.04;
        _tLHand.set(xSpread, handY, handZ);
        _tRHand.set(-xSpread, handY, handZ);
        _pLElbow.set(0.22 + raise * 0.28, _vShoulder.y - 0.16 + raise * 0.2, _vShoulder.z - 0.28);
        _pRElbow.set(-(0.22 + raise * 0.28), _vShoulder.y - 0.16 + raise * 0.2, _vShoulder.z - 0.28);
        solveBothArms(rig, 'neutral_z', 'neutral_z');
      } else if (isScaption) {
        // Left arm raises 1x 1kg dumbbell in 30-deg scapular plane; right hand rests on hip
        const xSpread = 0.26 + raise * 0.25;
        const handY = _vShoulder.y - 0.42 + raise * 0.44;
        const handZ = _vShoulder.z + 0.08 + raise * 0.22;
        _tLHand.set(xSpread, handY, handZ);
        _pLElbow.set(0.28 + raise * 0.16, _vShoulder.y - 0.16 + raise * 0.22, _vShoulder.z - 0.15);

        _tRHand.set(-0.18, 0.93, 0.03);
        _pRElbow.set(-0.27, _vShoulder.y - 0.14, -0.2);
        solveBothArms(rig, 'neutral_z', 'neutral_z');
      } else {
        // Lateral raise: clear of thighs (x >= 0.26 at bottom)
        const xSpread = 0.26 + raise * 0.32;
        const handY = _vShoulder.y - 0.42 + raise * 0.41;
        const handZ = _vShoulder.z + 0.04 + raise * 0.04;
        _tLHand.set(xSpread, handY, handZ);
        _tRHand.set(-xSpread, handY, handZ);
        _pLElbow.set(0.28 + raise * 0.18, _vShoulder.y - 0.18 + raise * 0.24, _vShoulder.z - 0.22);
        _pRElbow.set(-(0.28 + raise * 0.18), _vShoulder.y - 0.18 + raise * 0.24, _vShoulder.z - 0.22);
        solveBothArms(rig, 'neutral_z', 'neutral_z');
      }
      break;
    }

    // =========================================================================
    // 10. OVERHEAD TRICEPS EXTENSION
    // =========================================================================
    case 'overhead_triceps': {
      const ext = p;
      rig.pelvis.position.set(0, 0.885, 0);
      _tLAnkle.set(0.115, ANKLE_GROUND_Y, 0.01);
      _tRAnkle.set(-0.115, ANKLE_GROUND_Y, 0.01);
      _pLKnee.set(0.12, 0.44, 0.9);
      _pRKnee.set(-0.12, 0.44, 0.9);
      solveBothLegs(rig);

      rig.chest.updateMatrixWorld(true);
      rig.lArm.getWorldPosition(_vShoulder);

      const handY = _vShoulder.y + 0.22 + ext * 0.26;
      const handZ = _vShoulder.z - 0.20 + ext * 0.05;
      _tLHand.set(0.052, handY, handZ);
      _tRHand.set(-0.052, handY, handZ);
      // Elbows stay tucked high beside temples pointing UP and slightly FORWARD
      _pLElbow.set(0.14, _vShoulder.y + 0.26, _vShoulder.z + 0.22);
      _pRElbow.set(-0.14, _vShoulder.y + 0.26, _vShoulder.z + 0.22);
      solveBothArms(rig, 'goblet_vertical', 'goblet_vertical');
      rig.dbLeft.position.set(-0.052, -0.015, 0);
      break;
    }

    // =========================================================================
    // 11. BENT-OVER ROW & SEATED BAND ROW
    // =========================================================================
    case 'bent_over_row': {
      const pull = p;
      if (variant === 'seated_band_row') {
        // Seated upright on mat with legs extended forward, feet slightly flexed, pulling band to ribs
        rig.pelvis.position.set(0, 0.095, -0.32);
        rig.pelvis.rotation.set(-0.05, 0, 0);
        rig.head.rotation.set(0.05, 0, 0);

        _tLAnkle.set(0.095, ANKLE_GROUND_Y, 0.44);
        _tRAnkle.set(-0.095, ANKLE_GROUND_Y, 0.44);
        _pLKnee.set(0.10, 0.36, 0.06);
        _pRKnee.set(-0.10, 0.36, 0.06);
        solveBothLegs(
          rig,
          new THREE.Vector3(0, 0.25, -0.97),
          new THREE.Vector3(0, 0.97, 0.25),
          new THREE.Vector3(0, 0.25, -0.97),
          new THREE.Vector3(0, 0.97, 0.25)
        );

        rig.chest.updateMatrixWorld(true);
        rig.lArm.getWorldPosition(_vShoulder);

        const handZ = 0.22 - pull * 0.38;
        const handX = 0.13 + pull * 0.06;
        _tLHand.set(handX, 0.35, handZ);
        _tRHand.set(-handX, 0.35, handZ);
        _pLElbow.set(0.24, 0.42, -0.75);
        _pRElbow.set(-0.24, 0.42, -0.75);
        solveBothArms(rig, 'neutral_z', 'neutral_z');
      } else {
        // Double dumbbell bent-over row
        rig.pelvis.position.set(0, 0.815, -0.17);
        rig.pelvis.rotation.set(0.95, 0, 0);
        rig.head.rotation.set(-0.5, 0, 0);

        _tLAnkle.set(0.125, ANKLE_GROUND_Y, 0.02);
        _tRAnkle.set(-0.125, ANKLE_GROUND_Y, 0.02);
        _pLKnee.set(0.13, 0.42, 0.85);
        _pRKnee.set(-0.13, 0.42, 0.85);
        solveBothLegs(rig);

        rig.chest.updateMatrixWorld(true);
        rig.lArm.getWorldPosition(_vShoulder);

        _tLHand.set(0.21, _vShoulder.y - 0.41 + pull * 0.25, _vShoulder.z + 0.04 - pull * 0.15);
        _tRHand.set(-0.21, _vShoulder.y - 0.41 + pull * 0.25, _vShoulder.z + 0.04 - pull * 0.15);
        _pLElbow.set(0.26, _vShoulder.y + 0.24, _vShoulder.z - 0.72);
        _pRElbow.set(-0.26, _vShoulder.y + 0.24, _vShoulder.z - 0.72);
        solveBothArms(rig, 'neutral_z', 'neutral_z');
      }
      break;
    }

    // =========================================================================
    // 12. BAND UPPER PULLS (Pass Through, Lat Pulldown, Face Pull)
    // =========================================================================
    case 'band_upper_pull': {
      const pull = p;
      if (variant === 'pass_through') {
        const ptT = ((t % 1) + 1) % 1;
        const u =
          ptT < 0.16
            ? easeInOut(ptT / 0.16) * 0.22
            : ptT < 0.46
              ? 0.22 + easeInOut((ptT - 0.16) / 0.30) * 0.78
              : ptT < 0.64
                ? 1.0
                : 1.0 - easeInOut((ptT - 0.64) / 0.36);

        rig.pelvis.position.set(0, 0.885, 0);
        rig.chest.rotation.set(-Math.sin(clamp(u, 0, 1) * Math.PI) * 0.04, 0, 0);
        _tLAnkle.set(0.12, ANKLE_GROUND_Y, 0);
        _tRAnkle.set(-0.12, ANKLE_GROUND_Y, 0);
        _pLKnee.set(0.12, 0.44, 0.9);
        _pRKnee.set(-0.12, 0.44, 0.9);
        solveBothLegs(rig);

        rig.chest.updateMatrixWorld(true);
        rig.lArm.getWorldPosition(_vShoulder);

        // True straight-arm spherical circle (R_arm = 0.463m centered at shoulder)
        const phi = THREE.MathUtils.lerp(-0.92, Math.PI + 0.62, u);
        const dx = 0.22 - 0.045 * Math.sin(clamp(u, 0, 1) * Math.PI);
        const R_yz = Math.sqrt(Math.max(0.04, 0.463 * 0.463 - dx * dx));
        const handX = _vShoulder.x + dx;
        const handY = _vShoulder.y + Math.sin(phi) * R_yz;
        const handZ = _vShoulder.z + Math.cos(phi) * R_yz;

        _tLHand.set(handX, handY, handZ);
        _tRHand.set(-handX, handY, handZ);
        _pLElbow.set(handX + 0.25, handY - 0.04, handZ - 0.06);
        _pRElbow.set(-(handX + 0.25), handY - 0.04, handZ - 0.06);
        solveBothArms(rig, 'pronated_x', 'pronated_x');
      } else if (variant === 'lat_pulldown') {
        rig.pelvis.position.set(0, 0.875, 0);
        rig.pelvis.rotation.set(0.03, 0, 0);
        rig.head.rotation.set(-0.02, 0, 0);

        _tLAnkle.set(0.14, ANKLE_GROUND_Y, 0.02);
        _tRAnkle.set(-0.14, ANKLE_GROUND_Y, 0.02);
        _pLKnee.set(0.18, 0.44, 0.9);
        _pRKnee.set(-0.18, 0.44, 0.9);
        solveBothLegs(rig);

        rig.chest.updateMatrixWorld(true);
        rig.lArm.getWorldPosition(_vShoulder);

        const handX = 0.25 + pull * 0.06;
        const handY = _vShoulder.y + 0.40 - pull * 0.36;
        const handZ = _vShoulder.z + 0.08 + Math.sin(pull * Math.PI * 0.72) * 0.16;
        _tLHand.set(handX, handY, handZ);
        _tRHand.set(-handX, handY, handZ);
        _pLElbow.set(0.36 + pull * 0.08, _vShoulder.y + 0.1 - pull * 0.24, _vShoulder.z - 0.08);
        _pRElbow.set(-(0.36 + pull * 0.08), _vShoulder.y + 0.1 - pull * 0.24, _vShoulder.z - 0.08);
        solveBothArms(rig, 'pronated_x', 'pronated_x');
      } else {
        // face_pull toward front anchor (0, 1.36, 0.68)
        rig.pelvis.position.set(0, 0.875, -0.02);
        rig.pelvis.rotation.set(-0.04, 0, 0);

        _tLAnkle.set(0.11, ANKLE_GROUND_Y, 0.12);
        _tRAnkle.set(-0.11, ANKLE_GROUND_Y, -0.16);
        _pLKnee.set(0.12, 0.44, 0.9);
        _pRKnee.set(-0.12, 0.44, 0.8);
        solveBothLegs(rig);

        rig.chest.updateMatrixWorld(true);
        rig.lArm.getWorldPosition(_vShoulder);

        _tLHand.set(0.09 + pull * 0.17, _vShoulder.y + 0.04 + pull * 0.06, _vShoulder.z + 0.42 - pull * 0.34);
        _tRHand.set(-(0.09 + pull * 0.17), _vShoulder.y + 0.04 + pull * 0.06, _vShoulder.z + 0.42 - pull * 0.34);
        _pLElbow.set(0.28 + pull * 0.36, _vShoulder.y + 0.06 + pull * 0.05, _vShoulder.z + 0.1 - pull * 0.26);
        _pRElbow.set(-(0.28 + pull * 0.36), _vShoulder.y + 0.06 + pull * 0.05, _vShoulder.z + 0.1 - pull * 0.26);
        solveBothArms(rig, 'neutral_z', 'neutral_z');
      }
      break;
    }

    // =========================================================================
    // 13. BICEPS CURL (Hammer / Supinated)
    // =========================================================================
    case 'biceps_curl': {
      const curl = p;
      rig.pelvis.position.set(0, 0.885, 0);
      _tLAnkle.set(0.115, ANKLE_GROUND_Y, 0.01);
      _tRAnkle.set(-0.115, ANKLE_GROUND_Y, 0.01);
      _pLKnee.set(0.12, 0.44, 0.9);
      _pRKnee.set(-0.12, 0.44, 0.9);
      solveBothLegs(rig);

      rig.chest.updateMatrixWorld(true);
      rig.lArm.getWorldPosition(_vShoulder);

      const angle = curl * 2.15;
      const handY = _vShoulder.y - UPPER_ARM_A1 - Math.cos(angle) * FOREARM_A2;
      const handZ = _vShoulder.z + 0.04 + Math.sin(angle) * FOREARM_A2;
      _tLHand.set(0.24 - curl * 0.03, handY, handZ);
      _tRHand.set(-(0.24 - curl * 0.03), handY, handZ);
      _pLElbow.set(0.24, _vShoulder.y - UPPER_ARM_A1, _vShoulder.z - 0.55);
      _pRElbow.set(-0.24, _vShoulder.y - UPPER_ARM_A1, _vShoulder.z - 0.55);
      // Starts neutral_z at bottom, supinates smoothly toward pronated_x at top
      solveBothArms(rig, 'neutral_z', 'neutral_z', -curl * 1.35, curl * 1.35);
      break;
    }

    // =========================================================================
    // 14. CORE STANDING (Halo, Pallof Press, Suitcase March)
    // =========================================================================
    case 'core_standing': {
      if (variant === 'halo') {
        rig.pelvis.position.set(0, 0.885, 0);
        _tLAnkle.set(0.125, ANKLE_GROUND_Y, 0);
        _tRAnkle.set(-0.125, ANKLE_GROUND_Y, 0);
        _pLKnee.set(0.13, 0.44, 0.9);
        _pRKnee.set(-0.13, 0.44, 0.9);
        solveBothLegs(rig);

        rig.chest.updateMatrixWorld(true);
        const orbit = t * Math.PI * 2;
        const cx = Math.sin(orbit) * 0.25;
        const cz = Math.cos(orbit) * 0.26 - 0.02;
        const cy = 1.50 + (1 - Math.cos(orbit)) * 0.04;
        _tLHand.set(cx + 0.048, cy, cz);
        _tRHand.set(cx - 0.048, cy, cz);
        _pLElbow.set(cx + 0.36, cy - 0.04, cz - 0.05);
        _pRElbow.set(cx - 0.36, cy - 0.04, cz - 0.05);
        solveBothArms(rig, 'pronated_x', 'pronated_x');
        rig.dbLeft.position.set(-0.048, -0.015, 0);
      } else if (variant === 'suitcase_march') {
        // Left hand carries 1x 4kg dumbbell cleanly outside left thigh; legs alternate march
        const isFirstHalf = ((t % 1) + 1) % 1 < 0.5;
        const localPhase = isFirstHalf ? ((t % 1) + 1) % 1 / 0.5 : ((((t % 1) + 1) % 1) - 0.5) / 0.5;
        const kneeLift = easeInOut(localPhase < 0.5 ? localPhase * 2 : (1 - localPhase) * 2);

        rig.pelvis.position.set(0, 0.885, 0);
        _tLAnkle.set(0.105, ANKLE_GROUND_Y + (isFirstHalf ? kneeLift * 0.34 : 0), isFirstHalf ? kneeLift * 0.22 : 0);
        _tRAnkle.set(-0.105, ANKLE_GROUND_Y + (!isFirstHalf ? kneeLift * 0.34 : 0), !isFirstHalf ? kneeLift * 0.22 : 0);
        _pLKnee.set(0.11, 0.44 + (isFirstHalf ? kneeLift * 0.34 : 0), 0.9);
        _pRKnee.set(-0.11, 0.44 + (!isFirstHalf ? kneeLift * 0.34 : 0), 0.9);
        solveBothLegs(rig);

        rig.chest.updateMatrixWorld(true);
        rig.lArm.getWorldPosition(_vShoulder);
        _tLHand.set(0.265, _vShoulder.y - 0.43, 0.02);
        _tRHand.set(-0.24, _vShoulder.y - 0.36, isFirstHalf ? 0.1 : -0.04);
        _pLElbow.set(0.26, _vShoulder.y - 0.2, -0.2);
        _pRElbow.set(-0.25, _vShoulder.y - 0.2, -0.25);
        solveBothArms(rig, 'neutral_z', 'neutral_z');
      } else {
        // woodchop: athletic stance rotating diagonally from low right hip to high left shoulder
        const chop = p;
        const yaw = THREE.MathUtils.lerp(-0.24, 0.24, chop);
        rig.pelvis.position.set(0, 0.835, -0.02);
        rig.pelvis.rotation.set(0.12, 0, 0);
        rig.waist.rotation.set(0, yaw, 0);
        rig.chest.rotation.set(0, yaw * 0.5, 0);
        rig.head.rotation.set(-0.10, -yaw * 0.7, 0);

        _tLAnkle.set(0.16, ANKLE_GROUND_Y, 0.02);
        _tRAnkle.set(-0.16, ANKLE_GROUND_Y, 0.02);
        _pLKnee.set(0.19, 0.44, 0.9);
        _pRKnee.set(-0.19, 0.44, 0.9);
        solveBothLegs(rig);

        rig.chest.updateMatrixWorld(true);
        rig.lArm.getWorldPosition(_vShoulder);
        const cx = THREE.MathUtils.lerp(-0.20, 0.22, chop);
        const cy = THREE.MathUtils.lerp(0.92, _vShoulder.y + 0.16, chop);
        const cz = Math.max(0.25, _vShoulder.z + 0.27);
        _tLHand.set(cx + 0.05, cy, cz);
        _tRHand.set(cx - 0.05, cy, cz);
        _pLElbow.set(cx + 0.26, cy - 0.14, cz - 0.14);
        _pRElbow.set(cx - 0.26, cy - 0.14, cz - 0.14);
        solveBothArms(rig, 'pronated_x', 'pronated_x', yaw);
        rig.dbLeft.position.set(-0.05, -0.015, 0);
      }
      break;
    }

    default: {
      rig.pelvis.position.set(0, 0.885, 0);
      _tLAnkle.set(0.115, ANKLE_GROUND_Y, 0);
      _tRAnkle.set(-0.115, ANKLE_GROUND_Y, 0);
      _pLKnee.set(0.12, 0.44, 0.9);
      _pRKnee.set(-0.12, 0.44, 0.9);
      solveBothLegs(rig);
      rig.chest.updateMatrixWorld(true);
      rig.lArm.getWorldPosition(_vShoulder);
      _tLHand.set(0.24, _vShoulder.y - 0.4, 0.05);
      _tRHand.set(-0.24, _vShoulder.y - 0.4, 0.05);
      _pLElbow.set(0.25, _vShoulder.y - 0.2, -0.2);
      _pRElbow.set(-0.25, _vShoulder.y - 0.2, -0.2);
      solveBothArms(rig, 'neutral_z', 'neutral_z');
      break;
    }
  }

  rig.root.updateMatrixWorld(true);
}
