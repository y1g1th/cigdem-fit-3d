import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
  acceleratedRaycast,
  computeBoundsTree,
  disposeBoundsTree,
} from 'three-mesh-bvh';
import bodyFitFemale from '../data/bodyFit_female.json';
import { FEMALE_MUSCLE_STRUCTURES } from '../data/femaleAnatomyManifest';
import {
  AnatomyStructureRecord,
  CameraPresetId,
  CigdemExercise,
  DailySlotItem,
  MuscleActivation,
  MuscleGroupId,
} from '../types/fitness';
import { ProceduralTextures } from './ProceduralTextures';
import { setupStudioLighting, StudioRigResources } from './StudioLighting';

const geomProto = THREE.BufferGeometry.prototype as THREE.BufferGeometry & {
  computeBoundsTree?: typeof computeBoundsTree;
  disposeBoundsTree?: typeof disposeBoundsTree;
};
if (!geomProto.computeBoundsTree) {
  geomProto.computeBoundsTree = computeBoundsTree;
  geomProto.disposeBoundsTree = disposeBoundsTree;
  (THREE.Mesh.prototype as THREE.Mesh & { raycast: typeof acceleratedRaycast }).raycast =
    acceleratedRaycast;
}

export type AnatomyViewMode = 'exercise_heatmap' | 'program_coverage' | 'muscle_explorer';

export interface HoverInfo {
  structure: AnatomyStructureRecord;
  screenX: number;
  screenY: number;
}

export interface FemaleSceneCallbacks {
  onLoadProgress: (state: 'loading' | 'ready' | 'error', errorMsg?: string) => void;
  onSelectMuscle: (structure: AnatomyStructureRecord) => void;
  onHoverMuscle: (hover: HoverInfo | null) => void;
}

interface MuscleMeshEntry {
  mesh: THREE.Mesh;
  material: THREE.MeshPhysicalMaterial;
  record: AnatomyStructureRecord;
}

const CAMERA_PRESETS: Record<
  CameraPresetId,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  anterior: { pos: [0.06, 1.02, 2.38], target: [0, 0.86, 0] },
  posterior: { pos: [-0.06, 1.02, -2.38], target: [0, 0.86, 0] },
  lateral_left: { pos: [2.28, 0.98, 0.14], target: [0, 0.86, 0] },
  lateral_right: { pos: [-2.28, 0.98, 0.14], target: [0, 0.86, 0] },
  upper_front: { pos: [0.18, 1.32, 1.32], target: [0, 1.18, 0] },
  upper_back: { pos: [-0.18, 1.32, -1.32], target: [0, 1.18, 0] },
  lower_front: { pos: [0.16, 0.60, 1.48], target: [0, 0.52, 0] },
  lower_back: { pos: [-0.16, 0.60, -1.48], target: [0, 0.52, 0] },
};

const COLOR_PRIMARY = new THREE.Color('#f43f5e');
const COLOR_SYNERGIST = new THREE.Color('#f59e0b');
const COLOR_STABILIZER = new THREE.Color('#2dd4bf');
const COLOR_DIM_MUSCLE = new THREE.Color('#221c38');
const COLOR_BASE_MUSCLE = new THREE.Color('#9e2b3e');
const COLOR_TENDON = new THREE.Color('#e2d6c3');
const COLOR_SELECTED = new THREE.Color('#fb7185');
const COLOR_HOVER = new THREE.Color('#fde68a');

export class FemaleAnatomySceneManager {
  private container: HTMLElement;
  private callbacks: FemaleSceneCallbacks;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private controls: OrbitControls;
  private studio: StudioRigResources;
  private textures = new ProceduralTextures();

  private anatomyRoot = new THREE.Group();
  private skinGroup = new THREE.Group();
  private skeletonGroup = new THREE.Group();
  private musclesGroup = new THREE.Group();

  private skinMaterials: THREE.MeshPhysicalMaterial[] = [];
  private hairMaterials: THREE.MeshStandardMaterial[] = [];
  private muscleEntries: MuscleMeshEntry[] = [];
  private muscleMeshes: THREE.Mesh[] = [];
  private structureByMeshName = new Map<string, AnatomyStructureRecord>();

  private viewMode: AnatomyViewMode = 'exercise_heatmap';
  private activeExercise: CigdemExercise | null = null;
  private programSlots: DailySlotItem[] = [];
  private selectedStructureId: string | null = null;
  private hoveredStructureId: string | null = null;
  private skinOpacity = 0.24;
  private skeletonVisible = true;
  private autoRotate = false;
  private repPhase = 0;
  private paused = false;

  private camTweenActive = false;
  private camGoalPos = new THREE.Vector3(0.06, 1.02, 2.38);
  private camGoalTarget = new THREE.Vector3(0, 0.86, 0);

  private raycaster = new THREE.Raycaster();
  private pointerNdc = new THREE.Vector2();
  private pointerDownPos = { x: 0, y: 0 };
  private clock = new THREE.Clock();
  private animId = 0;
  private resizeObserver: ResizeObserver;
  private disposed = false;

  constructor(container: HTMLElement, callbacks: FemaleSceneCallbacks) {
    this.container = container;
    this.callbacks = callbacks;

    for (const s of FEMALE_MUSCLE_STRUCTURES) {
      this.structureByMeshName.set(s.meshName, s);
    }

    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(40, w / h, 0.04, 24);
    this.camera.position.set(0.24, 1.06, 2.38);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    this.studio = setupStudioLighting(this.scene, this.renderer);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.target.set(0, 0.86, 0);
    this.controls.minDistance = 0.55;
    this.controls.maxDistance = 4.6;
    this.controls.maxPolarAngle = Math.PI * 0.94;
    this.controls.addEventListener('start', () => {
      this.camTweenActive = false;
    });

    this.anatomyRoot.add(this.skeletonGroup, this.musclesGroup, this.skinGroup);
    this.scene.add(this.anatomyRoot);

    this.bindEvents();
    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(container);

    void this.loadAllModels();
    this.animate();
  }

  private async loadAllModels(): Promise<void> {
    this.callbacks.onLoadProgress('loading');
    const loader = new GLTFLoader();
    try {
      const [humanGltf, musclesGltf, skeletonGltf] = await Promise.all([
        loader.loadAsync('./models/human_female.glb'),
        loader.loadAsync('./models/muscles_female.glb'),
        loader.loadAsync('./models/skeleton_female.glb'),
      ]);

      if (this.disposed) return;

      this.setupFemaleSkin(humanGltf.scene);
      this.setupFemaleSkeleton(skeletonGltf.scene);
      this.setupFemaleMuscles(musclesGltf.scene);

      this.applyVisualStyling();
      this.callbacks.onLoadProgress('ready');
    } catch (err) {
      if (this.disposed) return;
      const msg = err instanceof Error ? err.message : String(err);
      this.callbacks.onLoadProgress('error', msg);
    }
  }

  private setupFemaleSkin(rawScene: THREE.Group): void {
    const zShift = -bodyFitFemale.czShift;
    rawScene.position.z += zShift;
    rawScene.updateMatrixWorld(true);

    const meshes: THREE.Mesh[] = [];
    rawScene.traverse((o) => {
      if (o instanceof THREE.Mesh) meshes.push(o);
    });

    for (const mesh of meshes) {
      const geo = mesh.geometry.clone();
      geo.applyMatrix4(mesh.matrixWorld);
      if (!geo.attributes.normal) geo.computeVertexNormals();

      const nodeName = (mesh.parent && mesh.parent !== rawScene ? mesh.parent.name : mesh.name).toLowerCase();
      const origMat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
      const matName = origMat?.name?.toLowerCase() ?? '';
      const map = (origMat as THREE.MeshStandardMaterial)?.map ?? null;

      if (nodeName.startsWith('teeth') || matName.includes('teeth') || nodeName.startsWith('eyes')) {
        continue;
      }

      if (
        nodeName.startsWith('hair') ||
        nodeName.startsWith('eyebrows') ||
        nodeName.startsWith('eyelashes') ||
        /eyebrow|eyelash|short0|long0|ponytail|bob0/.test(matName)
      ) {
        const hMat = new THREE.MeshStandardMaterial({
          color: '#3f2836',
          map: map ?? undefined,
          roughness: 0.72,
          metalness: 0.05,
          transparent: true,
          opacity: Math.min(0.9, this.skinOpacity * 2.2),
          depthWrite: false,
          side: THREE.DoubleSide,
        });
        const out = new THREE.Mesh(geo, hMat);
        out.renderOrder = 4;
        this.hairMaterials.push(hMat);
        this.skinGroup.add(out);
      } else {
        const sMat = new THREE.MeshPhysicalMaterial({
          color: '#fce7f3',
          emissive: '#f43f5e',
          emissiveIntensity: 0.05,
          roughness: 0.42,
          metalness: 0.02,
          clearcoat: 0.28,
          clearcoatRoughness: 0.35,
          transparent: true,
          opacity: this.skinOpacity,
          depthWrite: false,
          side: THREE.FrontSide,
        });
        const out = new THREE.Mesh(geo, sMat);
        out.renderOrder = 3;
        this.skinMaterials.push(sMat);
        this.skinGroup.add(out);
      }
    }
  }

  private setupFemaleSkeleton(rawScene: THREE.Group): void {
    rawScene.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      const isCartilage = obj.name.includes('cartilage');
      obj.material = new THREE.MeshPhysicalMaterial({
        color: isCartilage ? '#a5b4fc' : '#e6dcc8',
        map: this.textures.boneGrain,
        roughness: 0.56,
        metalness: 0.05,
        transparent: true,
        opacity: 0.88,
      });
      obj.castShadow = true;
      obj.receiveShadow = true;
    });
    this.skeletonGroup.add(rawScene);
  }

  private setupFemaleMuscles(rawScene: THREE.Group): void {
    rawScene.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      const rec = this.structureByMeshName.get(obj.name);
      if (!rec) return;

      const geo = obj.geometry;
      if (geo.computeBoundsTree) {
        geo.computeBoundsTree();
      }

      const isTendon = rec.tissue === 'tendon';
      const mat = new THREE.MeshPhysicalMaterial({
        color: isTendon ? COLOR_TENDON.clone() : COLOR_BASE_MUSCLE.clone(),
        map: isTendon ? null : this.textures.muscleStriation,
        roughness: isTendon ? 0.36 : 0.42,
        metalness: 0.04,
        clearcoat: 0.22,
        clearcoatRoughness: 0.38,
        emissive: new THREE.Color('#000000'),
        emissiveIntensity: 0,
      });
      obj.material = mat;
      obj.castShadow = true;
      obj.receiveShadow = true;

      this.muscleEntries.push({ mesh: obj, material: mat, record: rec });
      this.muscleMeshes.push(obj);
    });
    this.musclesGroup.add(rawScene);
  }

  public setActiveExercise(exercise: CigdemExercise | null, focusCamera = true): void {
    this.activeExercise = exercise;
    this.selectedStructureId = null;
    this.applyVisualStyling();
    if (focusCamera && exercise) {
      this.setCameraPreset(exercise.cameraPreset);
    }
  }

  public setProgramSlots(slots: DailySlotItem[]): void {
    this.programSlots = slots;
    if (this.viewMode === 'program_coverage') {
      this.applyVisualStyling();
    }
  }

  public setViewMode(mode: AnatomyViewMode): void {
    this.viewMode = mode;
    this.applyVisualStyling();
  }

  public setSkinOpacity(opacity: number): void {
    this.skinOpacity = THREE.MathUtils.clamp(opacity, 0, 0.88);
    this.skinGroup.visible = this.skinOpacity > 0.015;
    for (const m of this.skinMaterials) {
      m.opacity = this.skinOpacity;
    }
    for (const hm of this.hairMaterials) {
      hm.opacity = Math.min(0.9, this.skinOpacity * 2.2);
    }
  }

  public setSkeletonVisible(visible: boolean): void {
    this.skeletonVisible = visible;
    this.skeletonGroup.visible = this.skeletonVisible;
  }

  public setAutoRotate(enabled: boolean): void {
    this.autoRotate = enabled;
  }

  public setRepPhase(t: number): void {
    this.repPhase = t;
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
    if (!paused) {
      this.clock.getDelta();
    }
  }

  public setCameraPreset(preset: CameraPresetId): void {
    const p = CAMERA_PRESETS[preset] ?? CAMERA_PRESETS.anterior;
    this.camGoalPos.set(...p.pos);
    this.camGoalTarget.set(...p.target);
    this.camTweenActive = true;
  }

  private getCoverageMap(): Map<MuscleGroupId, number> {
    const map = new Map<MuscleGroupId, number>();
    for (const slot of this.programSlots) {
      if (slot.block === 'cooldown') continue;
      const weight = slot.block === 'main' ? 1.0 : 0.45;
      for (const act of slot.exercise.muscleActivation) {
        const roleMul = act.role === 'primary' ? 1 : act.role === 'synergist' ? 0.6 : 0.35;
        map.set(act.groupId, (map.get(act.groupId) ?? 0) + weight * roleMul);
      }
    }
    return map;
  }

  private applyVisualStyling(): void {
    const actMap = new Map<MuscleGroupId, MuscleActivation>();
    if (this.activeExercise) {
      for (const a of this.activeExercise.muscleActivation) {
        actMap.set(a.groupId, a);
      }
    }
    const coverageMap = this.viewMode === 'program_coverage' ? this.getCoverageMap() : null;

    for (const entry of this.muscleEntries) {
      const { material, record } = entry;
      const isHovered = record.id === this.hoveredStructureId;
      const isSelected = record.id === this.selectedStructureId;
      const isTendon = record.tissue === 'tendon';

      if (this.viewMode === 'muscle_explorer') {
        if (isSelected) {
          material.color.copy(COLOR_SELECTED);
          material.emissive.copy(COLOR_SELECTED);
          material.emissiveIntensity = 0.55;
        } else if (isHovered) {
          material.color.copy(COLOR_HOVER);
          material.emissive.copy(COLOR_HOVER);
          material.emissiveIntensity = 0.35;
        } else {
          material.color.copy(isTendon ? COLOR_TENDON : COLOR_BASE_MUSCLE);
          material.emissive.setHex(0x000000);
          material.emissiveIntensity = 0;
        }
        continue;
      }

      if (this.viewMode === 'program_coverage' && coverageMap && record.groupId) {
        const score = coverageMap.get(record.groupId) ?? 0;
        if (score >= 1.4) {
          material.color.copy(COLOR_PRIMARY);
          material.emissive.copy(COLOR_PRIMARY);
          material.emissiveIntensity = 0.48;
        } else if (score >= 0.7) {
          material.color.copy(COLOR_SYNERGIST);
          material.emissive.copy(COLOR_SYNERGIST);
          material.emissiveIntensity = 0.34;
        } else if (score > 0.1) {
          material.color.copy(COLOR_STABILIZER);
          material.emissive.copy(COLOR_STABILIZER);
          material.emissiveIntensity = 0.26;
        } else {
          material.color.copy(isTendon ? COLOR_TENDON : COLOR_DIM_MUSCLE);
          material.emissive.setHex(0x000000);
          material.emissiveIntensity = 0;
        }
        continue;
      }

      // Default: exercise_heatmap
      const act = record.groupId ? actMap.get(record.groupId) : undefined;
      if (isSelected) {
        material.color.copy(COLOR_SELECTED);
        material.emissive.copy(COLOR_SELECTED);
        material.emissiveIntensity = 0.65;
      } else if (isHovered) {
        material.color.copy(COLOR_HOVER);
        material.emissive.copy(COLOR_HOVER);
        material.emissiveIntensity = 0.35;
      } else if (act) {
        const c =
          act.role === 'primary'
            ? COLOR_PRIMARY
            : act.role === 'synergist'
              ? COLOR_SYNERGIST
              : COLOR_STABILIZER;
        material.color.copy(c);
        material.emissive.copy(c);
        material.emissiveIntensity =
          act.role === 'primary' ? 0.52 : act.role === 'synergist' ? 0.32 : 0.22;
      } else {
        material.color.copy(isTendon ? COLOR_TENDON : COLOR_DIM_MUSCLE);
        material.emissive.setHex(0x000000);
        material.emissiveIntensity = 0;
      }
    }
  }

  private bindEvents(): void {
    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', this.onPointerDown);
    dom.addEventListener('pointermove', this.onPointerMove);
    dom.addEventListener('pointerup', this.onPointerUp);
    dom.addEventListener('pointerleave', this.onPointerLeave);
  }

  private unbindEvents(): void {
    const dom = this.renderer.domElement;
    dom.removeEventListener('pointerdown', this.onPointerDown);
    dom.removeEventListener('pointermove', this.onPointerMove);
    dom.removeEventListener('pointerup', this.onPointerUp);
    dom.removeEventListener('pointerleave', this.onPointerLeave);
  }

  private onPointerDown = (e: PointerEvent): void => {
    this.pointerDownPos = { x: e.clientX, y: e.clientY };
  };

  private onPointerLeave = (): void => {
    if (this.hoveredStructureId !== null) {
      this.hoveredStructureId = null;
      this.applyVisualStyling();
      this.callbacks.onHoverMuscle(null);
    }
  };

  private raycastMuscles(clientX: number, clientY: number): AnatomyStructureRecord | null {
    if (this.muscleMeshes.length === 0) return null;
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hits = this.raycaster.intersectObjects(this.muscleMeshes, false);
    if (hits.length === 0) return null;
    return this.structureByMeshName.get(hits[0].object.name) ?? null;
  }

  private onPointerMove = (e: PointerEvent): void => {
    if (e.pointerType === 'touch') return;
    const hit = this.raycastMuscles(e.clientX, e.clientY);
    const nextId = hit?.id ?? null;
    if (nextId !== this.hoveredStructureId) {
      this.hoveredStructureId = nextId;
      this.renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
      this.applyVisualStyling();
    }
    if (hit) {
      const rect = this.container.getBoundingClientRect();
      this.callbacks.onHoverMuscle({
        structure: hit,
        screenX: e.clientX - rect.left,
        screenY: e.clientY - rect.top,
      });
    } else {
      this.callbacks.onHoverMuscle(null);
    }
  };

  private onPointerUp = (e: PointerEvent): void => {
    const dx = e.clientX - this.pointerDownPos.x;
    const dy = e.clientY - this.pointerDownPos.y;
    if (Math.hypot(dx, dy) > 6) return;

    const hit = this.raycastMuscles(e.clientX, e.clientY);
    if (hit) {
      this.selectedStructureId = hit.id === this.selectedStructureId ? null : hit.id;
      this.applyVisualStyling();
      this.callbacks.onSelectMuscle(hit);
    }
  };

  private handleResize(): void {
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  private animate = (): void => {
    if (this.disposed) return;
    this.animId = requestAnimationFrame(this.animate);
    if (this.paused) return;

    const dt = Math.min(0.05, this.clock.getDelta());

    if (this.autoRotate) {
      this.anatomyRoot.rotation.y += dt * 0.28;
    } else if (Math.abs(this.anatomyRoot.rotation.y) > 0.001) {
      this.anatomyRoot.rotation.y = THREE.MathUtils.lerp(this.anatomyRoot.rotation.y, 0, dt * 4);
    }

    if (this.camTweenActive) {
      const t = 1 - Math.exp(-6.5 * dt);
      this.camera.position.lerp(this.camGoalPos, t);
      this.controls.target.lerp(this.camGoalTarget, t);
      if (
        this.camera.position.distanceTo(this.camGoalPos) < 0.01 &&
        this.controls.target.distanceTo(this.camGoalTarget) < 0.01
      ) {
        this.camTweenActive = false;
      }
    }

    // Pulse primary active muscles synchronized with exercise rep phase
    if (this.viewMode === 'exercise_heatmap' && this.activeExercise) {
      const pulse = 0.5 - 0.5 * Math.cos(this.repPhase * Math.PI * 2);
      const actMap = new Map<MuscleGroupId, MuscleActivation>();
      for (const a of this.activeExercise.muscleActivation) {
        actMap.set(a.groupId, a);
      }
      for (const entry of this.muscleEntries) {
        if (!entry.record.groupId) continue;
        if (entry.record.id === this.selectedStructureId || entry.record.id === this.hoveredStructureId) continue;
        const act = actMap.get(entry.record.groupId);
        if (act && act.role === 'primary') {
          entry.material.emissiveIntensity = 0.38 + pulse * 0.42;
        }
      }
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  };

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.animId);
    this.resizeObserver.disconnect();
    this.unbindEvents();
    this.controls.dispose();
    this.studio.dispose();
    this.textures.dispose();
    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        if (obj.geometry.disposeBoundsTree) obj.geometry.disposeBoundsTree();
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
