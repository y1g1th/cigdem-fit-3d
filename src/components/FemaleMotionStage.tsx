import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Play, Pause, Gauge, RotateCcw, Wind } from 'lucide-react';
import { CigdemExercise, EnergyPrescription, MuscleGroupId } from '../types/fitness';
import {
  BAND_COLORS,
  FemaleRig,
  applyFemaleExercisePose,
  buildFemaleAthleteRig,
  createNeopreneDumbbell,
  isFloorExercise,
} from '../scene/femaleCoachKinematics';

interface FemaleMotionStageProps {
  exercise: CigdemExercise;
  prescription?: EnergyPrescription;
  onPhaseChange?: (t: number) => void;
  paused?: boolean;
  compact?: boolean;
}

type StageAngle = 'studio' | 'side' | 'front';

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
  const angleRef = useRef<StageAngle>(cameraAngle);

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
  angleRef.current = cameraAngle;

  const applyCameraPreset = (angle: StageAngle, ex: CigdemExercise) => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;

    const floor = isFloorExercise(ex);
    if (floor) {
      if (angle === 'studio') cam.position.set(1.58, 0.92, 1.38);
      else if (angle === 'side') cam.position.set(2.05, 0.62, 0.04);
      else cam.position.set(0.05, 0.74, 1.82);
      ctrl.target.set(0, 0.32, -0.02);
    } else {
      if (angle === 'studio') cam.position.set(1.62, 1.28, 2.18);
      else if (angle === 'side') cam.position.set(2.48, 1.08, 0.05);
      else cam.position.set(0.05, 1.16, 2.48);
      ctrl.target.set(0, 0.9, 0);
    }
    ctrl.update();
  };

  useEffect(() => {
    phaseTRef.current = 0;
    setPhaseT(0);
    rebuildEquipRef.current?.();
    applyCameraPreset(angleRef.current, exercise);
  }, [exercise, prescription]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const w = Math.max(1, el.clientWidth);
    const h = Math.max(1, el.clientHeight);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#110d1e');

    const camera = new THREE.PerspectiveCamera(39, w / h, 0.05, 18);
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
    controls.minDistance = 0.8;
    controls.maxDistance = 3.8;
    controlsRef.current = controls;
    applyCameraPreset(angleRef.current, exerciseRef.current);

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
      new THREE.BoxGeometry(0.76, 0.012, 1.82),
      new THREE.MeshStandardMaterial({ color: '#4c1d48', roughness: 0.75 })
    );
    matMesh.position.set(0, 0.006, 0);
    matMesh.receiveShadow = true;
    scene.add(matMesh);

    const rig = buildFemaleAthleteRig(scene);
    rigRef.current = rig;

    // External wall/overhead band anchor rings (shown only for anchored band exercises)
    const anchorRingGeo = new THREE.TorusGeometry(0.038, 0.009, 10, 24);
    const anchorRingMat = new THREE.MeshStandardMaterial({
      color: '#cbd5e1',
      metalness: 0.6,
      roughness: 0.3,
    });
    const highAnchorPos = new THREE.Vector3(0, 2.02, 0.24);
    const highAnchorRing = new THREE.Mesh(anchorRingGeo, anchorRingMat);
    highAnchorRing.position.copy(highAnchorPos);
    highAnchorRing.rotation.x = Math.PI / 2;
    highAnchorRing.visible = false;
    scene.add(highAnchorRing);

    const frontAnchorPos = new THREE.Vector3(0, 1.36, 0.72);
    const frontAnchorRing = new THREE.Mesh(anchorRingGeo, anchorRingMat);
    frontAnchorRing.position.copy(frontAnchorPos);
    frontAnchorRing.visible = false;
    scene.add(frontAnchorRing);

    // Dynamic resistance band segment pool (reusable cylinders, zero GC)
    const bandGroup = new THREE.Group();
    scene.add(bandGroup);
    const BAND_SEGS = 14;
    const bandMat = new THREE.MeshPhysicalMaterial({
      color: '#8b5cf6',
      emissive: '#8b5cf6',
      emissiveIntensity: 0.22,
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
          grp.remove(grp.children[0]);
        }
      };
      clearGroup(rig.dbLeft);
      clearGroup(rig.dbRight);

      if (kg === 1 || kg === 2 || kg === 4) {
        rig.dbLeft.add(createNeopreneDumbbell(kg));
        rig.dbRight.add(createNeopreneDumbbell(kg));
      }

      if (bandLvl > 0 && BAND_COLORS[bandLvl]) {
        bandMat.color.set(BAND_COLORS[bandLvl]);
        bandMat.emissive.set(BAND_COLORS[bandLvl]);
      }

      highAnchorRing.visible = bandLvl > 0 && ex.motionConfig.bandPlacement === 'high_anchor';
      frontAnchorRing.visible = bandLvl > 0 && ex.motionConfig.bandPlacement === 'front_anchor';

      // Subdued highlight of active muscle groups on female coach mannequin
      const activeMap = new Map<MuscleGroupId, string>();
      for (const a of ex.muscleActivation) {
        activeMap.set(a.groupId, a.role);
      }
      for (const seg of rig.segmentMaterials) {
        let bestRole: string | null = null;
        for (const gid of seg.groups) {
          const r = activeMap.get(gid);
          if (r === 'primary') {
            bestRole = 'primary';
            break;
          }
          if (r === 'synergist' && bestRole !== 'primary') bestRole = 'synergist';
        }
        if (bestRole === 'primary') {
          seg.mat.emissive.set('#f43f5e');
          seg.mat.emissiveIntensity = 0.24;
        } else if (bestRole === 'synergist') {
          seg.mat.emissive.set('#f59e0b');
          seg.mat.emissiveIntensity = 0.12;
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
        const front = pMid.clone().add(new THREE.Vector3(0, 0, 0.07));
        const back = pMid.clone().add(new THREE.Vector3(0, 0, -0.07));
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
      } else if (placement === 'single_foot_stretch') {
        rig.lHandMount.getWorldPosition(pA);
        rig.rHandMount.getWorldPosition(pB);
        rig.lFootSoleAnchor.getWorldPosition(pFootL);
        placeBandSeg(0, pA, pFootL, rScale);
        placeBandSeg(1, pFootL, pB, rScale);
      } else if (placement === 'high_anchor') {
        rig.lHandMount.getWorldPosition(pA);
        rig.rHandMount.getWorldPosition(pB);
        placeBandSeg(0, pA, highAnchorPos, rScale);
        placeBandSeg(1, pB, highAnchorPos, rScale);
      } else if (placement === 'front_anchor') {
        rig.lHandMount.getWorldPosition(pA);
        rig.rHandMount.getWorldPosition(pB);
        placeBandSeg(0, pA, frontAnchorPos, rScale);
        placeBandSeg(1, pB, frontAnchorPos, rScale);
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
    applyCameraPreset(angle, exerciseRef.current);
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
