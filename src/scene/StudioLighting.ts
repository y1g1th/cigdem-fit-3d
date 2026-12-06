import * as THREE from 'three';

export interface StudioRigResources {
  pmremTarget: THREE.WebGLRenderTarget;
  floorMesh: THREE.Mesh;
  ringMesh: THREE.Mesh;
  dispose: () => void;
}

export function setupStudioLighting(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer
): StudioRigResources {
  scene.background = new THREE.Color('#0c0a14');
  scene.fog = new THREE.FogExp2('#0c0a14', 0.085);

  // Subtle procedural PMREM studio reflection
  const pmremGen = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#191229');

  const warmPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(6, 4),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe4e6').multiplyScalar(1.8), side: THREE.DoubleSide })
  );
  warmPanel.position.set(2.5, 2.2, 2.5);
  warmPanel.lookAt(0, 0.9, 0);
  envScene.add(warmPanel);

  const coolPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(5, 4),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#c4b5fd').multiplyScalar(1.2), side: THREE.DoubleSide })
  );
  coolPanel.position.set(-2.8, 1.8, -2.0);
  coolPanel.lookAt(0, 0.9, 0);
  envScene.add(coolPanel);

  const pmremTarget = pmremGen.fromScene(envScene, 0.04);
  scene.environment = pmremTarget.texture;
  scene.environmentIntensity = 0.65;
  pmremGen.dispose();

  // 3-point studio lights
  const hemi = new THREE.HemisphereLight('#f5d0fe', '#140f24', 0.85);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight('#fff1f2', 1.85);
  keyLight.position.set(2.1, 3.2, 2.6);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = 9;
  keyLight.shadow.camera.left = -1.3;
  keyLight.shadow.camera.right = 1.3;
  keyLight.shadow.camera.top = 2.1;
  keyLight.shadow.camera.bottom = -0.3;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight('#c4b5fd', 0.82);
  fillLight.position.set(-2.4, 1.8, 1.5);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight('#5eead4', 0.95);
  rimLight.position.set(-0.8, 2.4, -2.6);
  scene.add(rimLight);

  // Studio floor pedestal
  const floorGeo = new THREE.CircleGeometry(2.4, 64);
  floorGeo.rotateX(-Math.PI / 2);
  const floorMat = new THREE.MeshStandardMaterial({
    color: '#141022',
    roughness: 0.72,
    metalness: 0.15,
  });
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.receiveShadow = true;
  scene.add(floorMesh);

  const ringGeo = new THREE.RingGeometry(0.42, 0.44, 64);
  ringGeo.rotateX(-Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({
    color: '#f43f5e',
    transparent: true,
    opacity: 0.35,
  });
  const ringMesh = new THREE.Mesh(ringGeo, ringMat);
  ringMesh.position.y = 0.002;
  scene.add(ringMesh);

  return {
    pmremTarget,
    floorMesh,
    ringMesh,
    dispose: () => {
      pmremTarget.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
    },
  };
}
