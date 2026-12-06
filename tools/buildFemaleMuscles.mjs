/**
 * Builds public/models/muscles_female.glb and src/data/femaleAnatomyManifest.ts
 * by mapping all 177 BodyParts3D skeletal muscles & tendons into the 1.66 m
 * female anatomical coordinate frame (human_female.glb / skeleton_female.glb),
 * with smooth capsule-weighted joint blending and BVH outer-skin containment.
 */
import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';
import { MeshBVH } from 'three-mesh-bvh';

const ROOT = 'C:/Users/yigit/.gemini/antigravity/scratch/cigdem-fit-3d';
const SRC_MUSCLES_GLB = 'C:/Users/yigit/.gemini/antigravity/scratch/kettlebell-anatomy-atlas/public/models/muscles.glb';
const SRC_SKELETON_GLB = 'C:/Users/yigit/.gemini/antigravity/scratch/kettlebell-anatomy-atlas/public/models/skeleton.glb';
const SRC_MANIFEST_TS = 'C:/Users/yigit/.gemini/antigravity/scratch/kettlebell-anatomy-atlas/src/data/generatedAnatomyManifest.ts';
const FEMALE_FIT_PATH = path.join(ROOT, 'src/data/bodyFit_female.json');
const FEMALE_LANDMARKS_PATH = path.join(ROOT, 'src/data/landmarks_female.json');
const FEMALE_SKIN_OBJ = path.join(ROOT, 'tools/skin_female.obj');
const OUT_MUSCLES_GLB = path.join(ROOT, 'public/models/muscles_female.glb');
const OUT_MANIFEST_TS = path.join(ROOT, 'src/data/femaleAnatomyManifest.ts');

// ============================================================================
// 1. GLB Reader & Writer helpers
// ============================================================================
function parseGlbMeshes(glbPath) {
  const buf = fs.readFileSync(glbPath);
  const jsonLen = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8'));
  const bin = buf.subarray(20 + jsonLen + 8);
  const view = new DataView(bin.buffer, bin.byteOffset, bin.byteLength);

  const readVec3 = (accIdx) => {
    const acc = gltf.accessors[accIdx];
    const bv = gltf.bufferViews[acc.bufferView];
    const base = (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0);
    const stride = bv.byteStride ?? 12;
    const out = new Float32Array(acc.count * 3);
    for (let i = 0; i < acc.count; i++) {
      const off = base + i * stride;
      out[i * 3] = view.getFloat32(off, true);
      out[i * 3 + 1] = view.getFloat32(off + 4, true);
      out[i * 3 + 2] = view.getFloat32(off + 8, true);
    }
    return out;
  };

  const readIndices = (accIdx) => {
    const acc = gltf.accessors[accIdx];
    const bv = gltf.bufferViews[acc.bufferView];
    const base = (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0);
    const out = new Uint32Array(acc.count);
    if (acc.componentType === 5125) {
      const stride = bv.byteStride ?? 4;
      for (let i = 0; i < acc.count; i++) out[i] = view.getUint32(base + i * stride, true);
    } else if (acc.componentType === 5123) {
      const stride = bv.byteStride ?? 2;
      for (let i = 0; i < acc.count; i++) out[i] = view.getUint16(base + i * stride, true);
    } else {
      const stride = bv.byteStride ?? 1;
      for (let i = 0; i < acc.count; i++) out[i] = view.getUint8(base + i * stride);
    }
    return out;
  };

  const out = new Map();
  for (const node of gltf.nodes) {
    if (node.mesh === undefined) continue;
    const prim = gltf.meshes[node.mesh].primitives[0];
    const positions = readVec3(prim.attributes.POSITION);
    const indices = prim.indices !== undefined
      ? readIndices(prim.indices)
      : Uint32Array.from({ length: positions.length / 3 }, (_, i) => i);
    out.set(node.name, { name: node.name, positions, indices, extras: node.extras ?? null });
  }
  return out;
}

function writeBinaryGlb(outPath, namedGeos) {
  const chunks = [];
  const bufferViews = [];
  const accessors = [];
  const meshes = [];
  const nodes = [];
  let byteOffset = 0;

  const pushBuffer = (typed, target) => {
    const raw = Buffer.from(typed.buffer, typed.byteOffset, typed.byteLength);
    const pad = (4 - (raw.length % 4)) % 4;
    const padded = pad > 0 ? Buffer.concat([raw, Buffer.alloc(pad)]) : raw;
    chunks.push(padded);
    const bvIdx = bufferViews.length;
    bufferViews.push({ buffer: 0, byteOffset, byteLength: raw.length, target });
    byteOffset += padded.length;
    return bvIdx;
  };

  for (const { name, geo } of namedGeos) {
    geo.computeBoundingBox();
    const bb = geo.boundingBox;
    const posAttr = geo.attributes.position;
    const normAttr = geo.attributes.normal;
    const uvAttr = geo.attributes.uv;
    const idxAttr = geo.index;

    const posBv = pushBuffer(new Float32Array(posAttr.array), 34962);
    const posAcc = accessors.length;
    accessors.push({
      bufferView: posBv,
      componentType: 5126,
      count: posAttr.count,
      type: 'VEC3',
      min: [bb.min.x, bb.min.y, bb.min.z],
      max: [bb.max.x, bb.max.y, bb.max.z],
    });

    const normBv = pushBuffer(new Float32Array(normAttr.array), 34962);
    const normAcc = accessors.length;
    accessors.push({
      bufferView: normBv,
      componentType: 5126,
      count: normAttr.count,
      type: 'VEC3',
    });

    const uvBv = pushBuffer(new Float32Array(uvAttr.array), 34962);
    const uvAcc = accessors.length;
    accessors.push({
      bufferView: uvBv,
      componentType: 5126,
      count: uvAttr.count,
      type: 'VEC2',
    });

    const idxArray = posAttr.count < 65535
      ? new Uint16Array(idxAttr.array)
      : new Uint32Array(idxAttr.array);
    const idxBv = pushBuffer(idxArray, 34963);
    const idxAcc = accessors.length;
    accessors.push({
      bufferView: idxBv,
      componentType: posAttr.count < 65535 ? 5123 : 5125,
      count: idxAttr.count,
      type: 'SCALAR',
    });

    const meshIdx = meshes.length;
    meshes.push({
      name,
      primitives: [
        {
          attributes: { POSITION: posAcc, NORMAL: normAcc, TEXCOORD_0: uvAcc },
          indices: idxAcc,
          mode: 4,
        },
      ],
    });
    nodes.push({ name, mesh: meshIdx });
  }

  const binBuf = Buffer.concat(chunks);
  const gltfJson = {
    asset: { version: '2.0', generator: 'CigdemFit3D-FemaleMuscleFitter' },
    scene: 0,
    scenes: [{ nodes: nodes.map((_, i) => i) }],
    nodes,
    meshes,
    accessors,
    bufferViews,
    buffers: [{ byteLength: binBuf.length }],
  };

  let jsonBuf = Buffer.from(JSON.stringify(gltfJson), 'utf8');
  const jsonPad = (4 - (jsonBuf.length % 4)) % 4;
  if (jsonPad > 0) jsonBuf = Buffer.concat([jsonBuf, Buffer.alloc(jsonPad, 0x20)]);

  const totalLen = 12 + 8 + jsonBuf.length + 8 + binBuf.length;
  const header = Buffer.alloc(12);
  header.writeUInt32LE(0x46546c67, 0);
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(totalLen, 8);

  const jsonHeader = Buffer.alloc(8);
  jsonHeader.writeUInt32LE(jsonBuf.length, 0);
  jsonHeader.writeUInt32LE(0x4e4f534a, 4);

  const binHeader = Buffer.alloc(8);
  binHeader.writeUInt32LE(binBuf.length, 0);
  binHeader.writeUInt32LE(0x004e4942, 4);

  fs.writeFileSync(outPath, Buffer.concat([header, jsonHeader, jsonBuf, binHeader, binBuf]));
}

// ============================================================================
// 2. Female Rig & Outer Skin BVH Containment
// ============================================================================
const fit = JSON.parse(fs.readFileSync(FEMALE_FIT_PATH, 'utf8'));
const lm = JSON.parse(fs.readFileSync(FEMALE_LANDMARKS_PATH, 'utf8'));
const zShift = -fit.czShift;

const BHead = (n) => {
  const p = lm.bones[n].head;
  return new THREE.Vector3(p[0], p[1], p[2] + zShift);
};
const BTail = (n) => {
  const p = lm.bones[n].tail;
  return new THREE.Vector3(p[0], p[1], p[2] + zShift);
};

function torsoAt(table, y) {
  if (y <= table[0].y) return table[0];
  for (let i = 0; i < table.length - 1; i++) {
    const a = table[i];
    const b = table[i + 1];
    if (y >= a.y && y <= b.y) {
      const t = (y - a.y) / Math.max(1e-6, b.y - a.y);
      return {
        y,
        c: THREE.MathUtils.lerp(a.c, b.c, t),
        front: THREE.MathUtils.lerp(a.front, b.front, t),
        back: THREE.MathUtils.lerp(a.back, b.back, t),
        halfW: THREE.MathUtils.lerp(a.halfW, b.halfW, t),
      };
    }
  }
  return table[table.length - 1];
}

function bandMin(table, y0, y1, fn) {
  const vals = table.filter((s) => s.y >= y0 && s.y <= y1).map(fn);
  if (vals.length === 0) return fn(torsoAt(table, (y0 + y1) * 0.5));
  return Math.min(...vals);
}

const H = fit.stature;
const hipJ = fit.joints.hip;
const shoulderJ = fit.joints.shoulder;
const trunk = (r) => hipJ[1] + ((r - 0.518) / (0.812 - 0.518)) * (shoulderJ[1] - hipJ[1]);
const crotchY = fit.crotchY;
const pelvisCrestY = trunk(0.578);
const lowerRibY = trunk(0.666);
const xiphoidY = trunk(0.702);
const chestCenterY = trunk(0.732);
const depthHalf = (s) => (s.front - s.back) / 2;
const ribHalfWidth = bandMin(fit.torso, lowerRibY, chestCenterY, (s) => s.halfW) - 0.03;
const pelvisBoneHalfWidth = torsoAt(fit.torso, pelvisCrestY).halfW - 0.026;
const headRx = fit.head.rx - 0.006;

const eyeL = BHead('eye.L');
const jawTail = BTail('jaw');
const clavMedL = BHead('clavicle.L');
const hipL = BHead('upperleg01.L');
const skullBaseC1Y = BHead('head').y - 0.006;

function loadOuterSkinObj(objPath, zOff, jawChinY, eyeY, lipFrontZ) {
  const pos = [];
  const rawFaces = [];
  for (const line of fs.readFileSync(objPath, 'utf8').split('\n')) {
    if (line.startsWith('v ')) {
      const [, x, y, z] = line.trim().split(/\s+/);
      pos.push(+x, +y, +z + zOff);
    } else if (line.startsWith('f ')) {
      const f = line.trim().split(/\s+/).slice(1).map((s) => parseInt(s, 10) - 1);
      rawFaces.push(f);
    }
  }
  const isInternalPouchVert = (vi) => {
    const x = pos[vi * 3];
    const y = pos[vi * 3 + 1];
    const z = pos[vi * 3 + 2];
    if (y > jawChinY + 0.008 && y < eyeY - 0.018 && Math.abs(x) < 0.042 && z > lipFrontZ - 0.11 && z < lipFrontZ - 0.016) {
      return true;
    }
    if (Math.abs(y - eyeY) < 0.022 && Math.abs(x) > 0.012 && Math.abs(x) < 0.052 && z > lipFrontZ - 0.075 && z < lipFrontZ - 0.036) {
      return true;
    }
    return false;
  };
  const idx = [];
  for (const f of rawFaces) {
    for (let i = 1; i < f.length - 1; i++) {
      const a = f[0], b = f[i], c = f[i + 1];
      if (isInternalPouchVert(a) || isInternalPouchVert(b) || isInternalPouchVert(c)) continue;
      idx.push(a, b, c);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial());
}

const skinMesh = loadOuterSkinObj(
  FEMALE_SKIN_OBJ,
  zShift,
  jawTail.y,
  eyeL.y,
  fit.joints.chin[2] + 0.018
);
skinMesh.updateMatrixWorld(true);

const skinPos = skinMesh.geometry.attributes.position;
let occiputSkinZ = 0;
for (let i = 0; i < skinPos.count; i++) {
  const y = skinPos.getY(i);
  if (Math.abs(y - (eyeL.y + 0.02)) < 0.015 && Math.abs(skinPos.getX(i)) < 0.025) {
    occiputSkinZ = Math.min(occiputSkinZ, skinPos.getZ(i));
  }
}
const skullBackZ = occiputSkinZ + 0.0055;
const skullOrbitRimZ = eyeL.z - 0.001;
const skullChinY = jawTail.y + 0.008;
const skullVertexY = H - 0.007;
const lipApproxZ = fit.joints.chin[2] + 0.012;

// Build BVH for skin containment
const skinBvh = new MeshBVH(skinMesh.geometry);
const hitTmp = { point: new THREE.Vector3(), distance: 0, faceIndex: 0 };
const triTmp = new THREE.Triangle();
const normTmp = new THREE.Vector3();
const aTmp = new THREE.Vector3();
const bTmp = new THREE.Vector3();
const cTmp = new THREE.Vector3();
const rayTmp = new THREE.Ray();
const PARITY_DIRS = [
  new THREE.Vector3(0.31, 0.93, 0.17).normalize(),
  new THREE.Vector3(-0.42, 0.11, 0.9).normalize(),
  new THREE.Vector3(0.88, -0.2, -0.43).normalize(),
];

function isInsideSkin(p) {
  let votes = 0;
  for (const d of PARITY_DIRS) {
    rayTmp.set(p, d);
    const hits = skinBvh.raycast(rayTmp, THREE.DoubleSide);
    if (hits.length % 2 === 1) votes++;
  }
  return votes >= 2;
}

function signedSkinDist(p, maxDist) {
  const res = skinBvh.closestPointToPoint(p, hitTmp, 0, maxDist);
  if (!res) return null;
  const idx = skinMesh.geometry.index;
  const pos = skinMesh.geometry.attributes.position;
  const f = hitTmp.faceIndex * 3;
  aTmp.fromBufferAttribute(pos, idx.getX(f));
  bTmp.fromBufferAttribute(pos, idx.getX(f + 1));
  cTmp.fromBufferAttribute(pos, idx.getX(f + 2));
  triTmp.set(aTmp, bTmp, cTmp);
  triTmp.getNormal(normTmp);
  const dir = p.clone().sub(hitTmp.point);
  const sign = dir.dot(normTmp) >= 0 ? 1 : -1;
  return { d: sign * hitTmp.distance, n: normTmp.clone(), q: hitTmp.point.clone() };
}

// ============================================================================
// 3. Piecewise & Anatomical Region Mapping (BP3D Raw -> 1.66 m Female)
// ============================================================================
function piecewiseLinear(x, xs, ys) {
  if (x <= xs[0]) {
    const slope = (ys[1] - ys[0]) / (xs[1] - xs[0]);
    return ys[0] + (x - xs[0]) * slope;
  }
  for (let i = 0; i < xs.length - 1; i++) {
    if (x >= xs[i] && x <= xs[i + 1]) {
      const t = (x - xs[i]) / (xs[i + 1] - xs[i]);
      return THREE.MathUtils.lerp(ys[i], ys[i + 1], t);
    }
  }
  const n = xs.length - 1;
  const slope = (ys[n] - ys[n - 1]) / (xs[n] - xs[n - 1]);
  return ys[n] + (x - xs[n]) * slope;
}

function getAxialEnds(meshes, endBand = 0.09) {
  let ymin = Infinity, ymax = -Infinity;
  for (const m of meshes) {
    for (let i = 1; i < m.positions.length; i += 3) {
      const y = m.positions[i];
      if (y < ymin) ymin = y;
      if (y > ymax) ymax = y;
    }
  }
  const span = ymax - ymin;
  const topSum = new THREE.Vector3();
  const botSum = new THREE.Vector3();
  let topN = 0, botN = 0;
  for (const m of meshes) {
    for (let i = 0; i < m.positions.length; i += 3) {
      const y = m.positions[i + 1];
      if (y >= ymax - span * endBand) {
        topSum.x += m.positions[i];
        topSum.y += y;
        topSum.z += m.positions[i + 2];
        topN++;
      }
      if (y <= ymin + span * endBand) {
        botSum.x += m.positions[i];
        botSum.y += y;
        botSum.z += m.positions[i + 2];
        botN++;
      }
    }
  }
  return [topSum.divideScalar(Math.max(1, topN)), botSum.divideScalar(Math.max(1, botN))];
}

function makeSegmentTransform(p0, p1, q0, q1, radScale, extraRollQuat) {
  const uSrc = p1.clone().sub(p0);
  const lenSrc = Math.max(1e-5, uSrc.length());
  uSrc.divideScalar(lenSrc);
  const uDst = q1.clone().sub(q0);
  const lenDst = Math.max(1e-5, uDst.length());
  uDst.divideScalar(lenDst);

  const swing = new THREE.Quaternion().setFromUnitVectors(uSrc, uDst);
  if (extraRollQuat) swing.premultiply(extraRollQuat);
  const scaleAlong = lenDst / lenSrc;
  const scaleRad = scaleAlong * radScale;

  const v = new THREE.Vector3();
  const perp = new THREE.Vector3();
  return (x, y, z, out) => {
    v.set(x - p0.x, y - p0.y, z - p0.z);
    const along = v.dot(uSrc);
    perp.copy(v).addScaledVector(uSrc, -along);
    perp.applyQuaternion(swing).multiplyScalar(scaleRad);
    out.set(
      q0.x + uDst.x * (along * scaleAlong) + perp.x,
      q0.y + uDst.y * (along * scaleAlong) + perp.y,
      q0.z + uDst.z * (along * scaleAlong) + perp.z
    );
  };
}

// Parse BP3D reference skeleton bones
const bp3dSkel = parseGlbMeshes(SRC_SKELETON_GLB);

function mapHeadPoint(x, y, z, out) {
  const ax = Math.abs(x);
  const sx = Math.sign(x);
  const mx = piecewiseLinear(ax, [0, 0.0647, 0.18], [0, eyeL.x, headRx - 0.001]);
  const my = piecewiseLinear(y, [1.52, 1.5695, 1.6461, 1.7689, 2.0528], [skullChinY - 0.025, skullChinY, eyeL.y - 0.07, eyeL.y, skullVertexY]);
  const mz = piecewiseLinear(z, [-0.2795, 0.1344, 0.1866, 0.2131], [skullBackZ, skullOrbitRimZ, lipApproxZ, lipApproxZ + 0.012]);
  out.set(sx * mx, my, mz);
}

function mapTrunkPoint(x, y, z, out) {
  const my = piecewiseLinear(
    y,
    [-0.144, 0.01, 0.304, 0.908, 1.323, 1.684],
    [crotchY + 0.014, hipL.y, pelvisCrestY + 0.015, xiphoidY, clavMedL.y + 0.004, skullBaseC1Y + 0.014]
  );
  const slice = torsoAt(fit.torso, THREE.MathUtils.clamp(my, crotchY + 0.02, shoulderJ[1] - 0.01));

  let mx;
  if (y < 0.26) {
    const flareW = Math.max(pelvisBoneHalfWidth + 0.018, slice.halfW - 0.006);
    mx = Math.sign(x) * piecewiseLinear(Math.abs(x), [0, 0.192, 0.331], [0, hipL.x, flareW]);
  } else {
    let trunkW = Math.min(ribHalfWidth + 0.028, slice.halfW - 0.005);
    if (my > shoulderJ[1]) {
      const neckT = THREE.MathUtils.clamp((my - shoulderJ[1]) / Math.max(0.04, skullBaseC1Y - shoulderJ[1]), 0, 1);
      trunkW = THREE.MathUtils.lerp(trunkW, Math.max(fit.neckRadius * 1.12, eyeL.x * 3.1), neckT);
    }
    mx = (x / 0.34) * trunkW;
  }

  let targetBack = slice.back + 0.006;
  let targetFront = slice.front - 0.006;
  if (my > shoulderJ[1]) {
    const neckT = THREE.MathUtils.clamp((my - shoulderJ[1]) / Math.max(0.04, skullBaseC1Y - shoulderJ[1]), 0, 1);
    targetBack = THREE.MathUtils.lerp(targetBack, skullBackZ + 0.045, neckT);
    targetFront = THREE.MathUtils.lerp(targetFront, skullOrbitRimZ - 0.032, neckT);
  }
  const mz = piecewiseLinear(z, [-0.275, 0.255], [targetBack, targetFront]);
  out.set(mx, my, mz);
}

// Build Left (side=+1) and Right (side=-1) limb segment transformers & BP3D source capsules
function buildSideRegions(prefix, sfx, side) {
  const shHead = BHead(`upperarm01.${sfx}`);
  const elbHead = BHead(`lowerarm01.${sfx}`);
  const wrHead = BHead(`wrist.${sfx}`);
  const wrTail = BTail(`wrist.${sfx}`);
  const handTip = BTail(`finger3-3.${sfx}`);

  const humRaw = bp3dSkel.get(`${prefix}-humerus`);
  const [hp0, hp1] = getAxialEnds([humRaw], 0.07);
  const tUpperArm = makeSegmentTransform(hp0, hp1, shHead, elbHead, 0.87);

  const radRaw = bp3dSkel.get(`${prefix}-radius`);
  const ulnRaw = bp3dSkel.get(`${prefix}-ulna`);
  const [fp0, fp1] = getAxialEnds([radRaw, ulnRaw], 0.06);
  const [, radDist] = getAxialEnds([radRaw], 0.08);
  const [, ulnDist] = getAxialEnds([ulnRaw], 0.08);
  const uForeSrc = fp1.clone().sub(fp0).normalize();
  const uForeDst = wrHead.clone().sub(elbHead).normalize();
  const swingFore = new THREE.Quaternion().setFromUnitVectors(uForeSrc, uForeDst);
  const srcSpan = radDist.clone().sub(ulnDist).applyQuaternion(swingFore);
  srcSpan.addScaledVector(uForeDst, -srcSpan.dot(uForeDst)).normalize();
  const thumbBase = BHead(`finger1-1.${sfx}`);
  const pinkyKnuckle = BTail(`metacarpal4.${sfx}`);
  const dstSpan = thumbBase.clone().sub(pinkyKnuckle);
  dstSpan.addScaledVector(uForeDst, -dstSpan.dot(uForeDst)).normalize();
  const rollFore = new THREE.Quaternion().setFromUnitVectors(srcSpan, dstSpan);
  const tForearm = makeSegmentTransform(fp0, fp1, elbHead, wrHead, 0.84, rollFore);

  const handSrc0 = fp1.clone();
  const handSrc1 = fp1.clone().add(new THREE.Vector3(0, -0.36, 0));
  const tHand = makeSegmentTransform(handSrc0, handSrc1, wrHead, handTip, 0.82, rollFore);

  const hipDst = BHead(`upperleg01.${sfx}`);
  const kneeDst = BHead(`lowerleg01.${sfx}`);
  const ankleDst = BHead(`foot.${sfx}`);
  const toeDst = BTail(`toe3-3.${sfx}`);

  const femRaw = bp3dSkel.get(`${prefix}-femur`);
  let femYMax = -Infinity, femYMin = Infinity;
  for (let i = 1; i < femRaw.positions.length; i += 3) {
    femYMax = Math.max(femYMax, femRaw.positions[i]);
    femYMin = Math.min(femYMin, femRaw.positions[i]);
  }
  const femSpan = femYMax - femYMin;
  const headPts = [], condPts = [];
  for (let i = 0; i < femRaw.positions.length; i += 3) {
    const x = femRaw.positions[i], y = femRaw.positions[i + 1], z = femRaw.positions[i + 2];
    if (y > femYMax - femSpan * 0.12 && Math.abs(x) < 0.16) headPts.push(new THREE.Vector3(x, y, z));
    if (y < femYMin + femSpan * 0.07) condPts.push(new THREE.Vector3(x, y, z));
  }
  const femP0 = headPts.reduce((a, b) => a.add(b), new THREE.Vector3()).divideScalar(headPts.length);
  const femP1 = condPts.reduce((a, b) => a.add(b), new THREE.Vector3()).divideScalar(condPts.length);
  const tThigh = makeSegmentTransform(femP0, femP1, hipDst, kneeDst, 0.90);

  const tibRaw = bp3dSkel.get(`${prefix}-tibia`);
  const fibRaw = bp3dSkel.get(`${prefix}-fibula`);
  const [sp0, sp1] = getAxialEnds([tibRaw, fibRaw], 0.06);
  const tShin = makeSegmentTransform(sp0, sp1, kneeDst, ankleDst, 0.88);

  const footSrc0 = sp1.clone();
  const footSrc1 = new THREE.Vector3(sp1.x + side * 0.02, sp1.y - 0.12, sp1.z + 0.34);
  const tFoot = makeSegmentTransform(footSrc0, footSrc1, ankleDst, toeDst, 0.86);

  return [
    { name: 'head', a: new THREE.Vector3(0, 1.56, 0), b: new THREE.Vector3(0, 2.02, 0), r: 0.13, map: mapHeadPoint },
    { name: 'trunk', a: new THREE.Vector3(0, 0.0, 0), b: new THREE.Vector3(0, 1.46, 0), r: 0.23, map: mapTrunkPoint },
    { name: 'upperArm', a: hp0, b: hp1, r: 0.075, map: tUpperArm },
    { name: 'forearm', a: fp0, b: fp1, r: 0.065, map: tForearm },
    { name: 'hand', a: handSrc0, b: handSrc1, r: 0.065, map: tHand },
    { name: 'thigh', a: femP0, b: femP1, r: 0.11, map: tThigh },
    { name: 'shin', a: sp0, b: sp1, r: 0.085, map: tShin },
    { name: 'foot', a: footSrc0, b: footSrc1, r: 0.075, map: tFoot },
  ];
}

const regionsLeft = buildSideRegions('left', 'L', 1);
const regionsRight = buildSideRegions('right', 'R', -1);

function distPointToSeg(px, py, pz, a, b) {
  const abx = b.x - a.x, aby = b.y - a.y, abz = b.z - a.z;
  const apx = px - a.x, apy = py - a.y, apz = pz - a.z;
  const abLenSq = abx * abx + aby * aby + abz * abz;
  const t = abLenSq > 1e-9 ? THREE.MathUtils.clamp((apx * abx + apy * aby + apz * abz) / abLenSq, 0, 1) : 0;
  const cx = a.x + abx * t - px;
  const cy = a.y + aby * t - py;
  const cz = a.z + abz * t - pz;
  return Math.sqrt(cx * cx + cy * cy + cz * cz);
}

const MUSCLE_SCALE = 0.2675;
const MUSCLE_POS_Y = 0.88114265;
const SKEL_SCALE = 0.428;
const SKEL_POS = [-0.00001177, 0.88130561, 0.01362677];

const tmpCandidate = new THREE.Vector3();
const tmpAccum = new THREE.Vector3();
const tmpWorld = new THREE.Vector3();

function mapMuscleVertexToFemale(mx, my, mz) {
  // muscles.glb raw -> studio -> bp3d raw
  const sx = mx * MUSCLE_SCALE;
  const sy = my * MUSCLE_SCALE + MUSCLE_POS_Y;
  const sz = mz * MUSCLE_SCALE;

  const bx = (sx - SKEL_POS[0]) / SKEL_SCALE;
  const by = (sy - SKEL_POS[1]) / SKEL_SCALE;
  const bz = (sz - SKEL_POS[2]) / SKEL_SCALE;

  const regions = bx >= 0 ? regionsLeft : regionsRight;
  const isMidline = Math.abs(bx) < 0.025;

  tmpAccum.set(0, 0, 0);
  let totalW = 0;

  for (let r = 0; r < regions.length; r++) {
    // Keep midline trunk/head muscles immune to limb pulls
    if (isMidline && r >= 2) continue;
    const reg = regions[r];
    const d = distPointToSeg(bx, by, bz, reg.a, reg.b) - reg.r;
    const w = Math.exp(-Math.pow(Math.max(0, d) / 0.14, 2));
    if (w < 1e-5) continue;
    reg.map(bx, by, bz, tmpCandidate);
    tmpAccum.addScaledVector(tmpCandidate, w);
    totalW += w;
  }

  if (totalW < 1e-6) {
    mapTrunkPoint(bx, by, bz, tmpWorld);
    return tmpWorld.clone();
  }
  return tmpAccum.divideScalar(totalW).clone();
}

// ============================================================================
// 4. Process All 177 Muscles & Apply BVH Skin Containment
// ============================================================================
const rawMuscles = parseGlbMeshes(SRC_MUSCLES_GLB);
const outGeos = [];
let totalVerts = 0;
let totalNudges = 0;
let nanCount = 0;

const boundsByMeshName = new Map();

for (const [name, raw] of rawMuscles.entries()) {
  const count = raw.positions.length / 3;
  const outPos = new Float32Array(raw.positions.length);
  const outUv = new Float32Array(count * 2);

  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;

  for (let i = 0; i < count; i++) {
    const p = mapMuscleVertexToFemale(
      raw.positions[i * 3],
      raw.positions[i * 3 + 1],
      raw.positions[i * 3 + 2]
    );

    // BVH Skin Containment
    const margin = p.y > 1.44 ? 0.0010 : 0.0020;
    const sd = signedSkinDist(p, 0.065);
    if (sd && sd.d > -margin) {
      const reallyOutside = !isInsideSkin(p);
      if (reallyOutside || sd.d <= 0) {
        p.copy(sd.q).addScaledVector(sd.n, -margin);
        totalNudges++;
      }
    }

    if (!Number.isFinite(p.x) || !Number.isFinite(p.y) || !Number.isFinite(p.z)) {
      nanCount++;
      p.set(0, 1.0, 0);
    }

    outPos[i * 3] = p.x;
    outPos[i * 3 + 1] = p.y;
    outPos[i * 3 + 2] = p.z;
    outUv[i * 2] = Math.atan2(p.z, p.x) / (Math.PI * 2) + 0.5;
    outUv[i * 2 + 1] = p.y * 0.45;

    minX = Math.min(minX, p.x); minY = Math.min(minY, p.y); minZ = Math.min(minZ, p.z);
    maxX = Math.max(maxX, p.x); maxY = Math.max(maxY, p.y); maxZ = Math.max(maxZ, p.z);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(outPos, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(outUv, 2));
  geo.setIndex(new THREE.BufferAttribute(raw.indices.slice(), 1));
  geo.computeVertexNormals();

  outGeos.push({ name, geo });
  totalVerts += count;

  boundsByMeshName.set(name, {
    min: [Number(minX.toFixed(4)), Number(minY.toFixed(4)), Number(minZ.toFixed(4))],
    max: [Number(maxX.toFixed(4)), Number(maxY.toFixed(4)), Number(maxZ.toFixed(4))],
    center: [
      Number(((minX + maxX) * 0.5).toFixed(4)),
      Number(((minY + maxY) * 0.5).toFixed(4)),
      Number(((minZ + maxZ) * 0.5).toFixed(4)),
    ],
  });
}

writeBinaryGlb(OUT_MUSCLES_GLB, outGeos);

// ============================================================================
// 5. Generate src/data/femaleAnatomyManifest.ts from upstream muscle metadata
// ============================================================================
const manifestSrc = fs.readFileSync(SRC_MANIFEST_TS, 'utf8');
const arrMatch = manifestSrc.match(/export const ANATOMY_STRUCTURES[^=]*=\s*(\[[\s\S]*\]);/);
if (!arrMatch) {
  throw new Error('Could not parse ANATOMY_STRUCTURES from upstream manifest');
}
const allUpstream = JSON.parse(arrMatch[1]);
const femaleMuscles = allUpstream
  .filter((s) => s.groupId !== null && boundsByMeshName.has(s.meshName))
  .map((s) => {
    const b = boundsByMeshName.get(s.meshName);
    return {
      id: s.id,
      meshName: s.meshName,
      fmaId: s.fmaId,
      englishName: s.englishName,
      latinName: s.latinName,
      turkishName: s.turkishName,
      tissue: s.tissue,
      upstreamGroup: s.upstreamGroup,
      layerDepth: s.layerDepth,
      groupId: s.groupId,
      side: s.side,
      worldCenter: b.center,
      worldBounds: { min: b.min, max: b.max },
      descriptionTr: s.descriptionEn || '',
    };
  });

const manifestOut = `// AUTO-GENERATED BY tools/buildFemaleMuscles.mjs — DO NOT EDIT MANUALLY
import { AnatomyStructureRecord } from '../types/fitness';

export const FEMALE_STATURE_METERS = 1.66;

export const FEMALE_MUSCLE_STRUCTURES: AnatomyStructureRecord[] = ${JSON.stringify(femaleMuscles, null, 2)};
`;
fs.writeFileSync(OUT_MANIFEST_TS, manifestOut, 'utf8');

const glbSizeKb = Math.round(fs.statSync(OUT_MUSCLES_GLB).size / 1024);
console.log(
  `[buildFemaleMuscles] Wrote ${OUT_MUSCLES_GLB} (${glbSizeKb} KB) | ${outGeos.length} muscles | ${totalVerts} verts | ${totalNudges} BVH skin-contain nudges | NaN=${nanCount}`
);
console.log(
  `[buildFemaleMuscles] Wrote ${OUT_MANIFEST_TS} (${femaleMuscles.length} records)`
);
if (nanCount > 0) process.exit(1);
