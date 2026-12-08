import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ContainerId, ContainerSpec, DEPOT_CONTAINERS } from '../data/portfolioData';
import {
  createContactShadowTexture,
  createContainerStencilTexture,
  createCorrugatedMaps,
  createDepotGroundTexture,
} from './proceduralTextures';

export interface DepotSceneCallbacks {
  onSelectContainer: (id: ContainerId | null) => void;
  onHoverContainer: (id: ContainerId | null) => void;
  onContextLostChange?: (lost: boolean) => void;
}

export interface DepotSceneController {
  selectContainer: (id: ContainerId | null) => void;
  setAutoPatrol: (enabled: boolean) => void;
  resetCamera: () => void;
  dispose: () => void;
}

interface ContainerRig {
  spec: ContainerSpec;
  root: THREE.Group;
  leftDoorPivot: THREE.Group;
  rightDoorPivot: THREE.Group;
  interiorGlowMat: THREE.MeshStandardMaterial;
  hitProxy: THREE.Mesh;
  contactShadow: THREE.Mesh;
  restPos: THREE.Vector3;
  restRotY: number;
  liftProgress: number; // 0 = resting in stack, 1 = lifted & showcased
  doorProgress: number; // 0 = closed, 1 = wide open
  hoverGlow: number;
}

// Pre-allocated math helpers (zero GC inside animation loop)
const _mouse = new THREE.Vector2();
const _targetCamPos = new THREE.Vector3();
const _targetControlsTarget = new THREE.Vector3();
const _worldPos = new THREE.Vector3();

const CONTAINER_W = 2.42;
const CONTAINER_H = 2.26;
const CONTAINER_D = 4.28;

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export function initContainerDepotScene(
  mountEl: HTMLElement,
  callbacks: DepotSceneCallbacks,
): DepotSceneController {
  const isSoftwareGl = detectSoftwareWebGL();
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const width = mountEl.clientWidth || window.innerWidth;
  const height = mountEl.clientHeight || window.innerHeight;

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
    alpha: false,
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.setAttribute('aria-label', 'Interactive 3D Shipping Container Depot');
  mountEl.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const bgColor = new THREE.Color('#190610');
  scene.background = bgColor;
  scene.fog = new THREE.FogExp2('#190610', 0.022);

  // Studio environment reflections (PMREM) on all devices
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envRenderTarget = pmremGenerator.fromScene(roomEnv, 0.04);
  scene.environment = envRenderTarget.texture;
  roomEnv.dispose();
  pmremGenerator.dispose();

  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 120);
  const DEFAULT_CAM_POS = new THREE.Vector3(0.4, 6.7, 14.4);
  const DEFAULT_TARGET = new THREE.Vector3(0, 2.0, 0.2);
  camera.position.copy(DEFAULT_CAM_POS);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(DEFAULT_TARGET);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.06;
  controls.minPolarAngle = 0.28;
  controls.maxPolarAngle = Math.PI / 2 - 0.06;
  controls.minAzimuthAngle = -Math.PI * 0.42;
  controls.maxAzimuthAngle = Math.PI * 0.42;
  controls.minDistance = 7.5;
  controls.maxDistance = 24;
  controls.enablePan = false;
  controls.update();

  // 3-Point Studio + Yard Lighting Rig (<= 3 shadow casters)
  const hemiLight = new THREE.HemisphereLight('#D8C3A5', '#063F40', 0.78);
  hemiLight.position.set(0, 24, 0);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight('#FFF3E0', 2.15);
  keyLight.position.set(10, 16, 11);
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.width = 2048;
  keyLight.shadow.mapSize.height = 2048;
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 42;
  keyLight.shadow.camera.left = -12;
  keyLight.shadow.camera.right = 12;
  keyLight.shadow.camera.top = 12;
  keyLight.shadow.camera.bottom = -12;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.02;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight('#238587', 1.35);
  rimLight.position.set(-11, 9, -9);
  scene.add(rimLight);

  const burgundyFill = new THREE.PointLight('#8A214E', 14, 24, 1.8);
  burgundyFill.position.set(8, 4.5, -5);
  scene.add(burgundyFill);

  const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

  // Disposable asset trackers
  const geometriesToDispose: THREE.BufferGeometry[] = [];
  const materialsToDispose: THREE.Material[] = [];
  const texturesToDispose: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometriesToDispose.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materialsToDispose.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    texturesToDispose.push(t);
    return t;
  };

  // ---------------------------------------------------------------------------
  // 1. Concrete Depot Apron & Architectural Yard Perimeter
  // ---------------------------------------------------------------------------
  const groundTex = trackTex(createDepotGroundTexture(maxAnisotropy));
  const groundGeo = trackGeo(new THREE.PlaneGeometry(80, 80));
  const groundMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: groundTex,
      roughness: 0.86,
      metalness: 0.08,
    }),
  );
  const groundMesh = new THREE.Mesh(groundGeo, groundMat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.receiveShadow = true;
  scene.add(groundMesh);

  // Subtle champagne bay safety border stripes on concrete apron
  const bayLineMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#D8C3A5',
      roughness: 0.65,
      metalness: 0.15,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  const frontBayStrip = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(13.8, 0.09)), bayLineMat);
  frontBayStrip.rotation.x = -Math.PI / 2;
  frontBayStrip.position.set(0, 0.015, 3.2);
  scene.add(frontBayStrip);

  const backBayStrip = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(13.8, 0.09)), bayLineMat);
  backBayStrip.rotation.x = -Math.PI / 2;
  backBayStrip.position.set(0, 0.015, -3.2);
  scene.add(backBayStrip);

  // Architectural Depot Bollard Lamps along the apron perimeter
  const bollardMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#063F40', roughness: 0.42, metalness: 0.72 }),
  );
  const bollardGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#F7F3EC',
      emissive: '#D8C3A5',
      emissiveIntensity: 1.8,
      roughness: 0.25,
    }),
  );
  const bollardGeo = trackGeo(new THREE.CylinderGeometry(0.08, 0.1, 0.85, 12));
  const bollardCapGeo = trackGeo(new THREE.CylinderGeometry(0.07, 0.07, 0.14, 12));
  const bollardXs = [-7.8, -3.9, 0, 3.9, 7.8];
  bollardXs.forEach((bx) => {
    const bGroup = new THREE.Group();
    const post = new THREE.Mesh(bollardGeo, bollardMat);
    post.position.y = 0.425;
    post.castShadow = true;
    const cap = new THREE.Mesh(bollardCapGeo, bollardGlowMat);
    cap.position.y = 0.92;
    bGroup.add(post, cap);
    bGroup.position.set(bx, 0, 4.4);
    scene.add(bGroup);
  });

  // ---------------------------------------------------------------------------
  // 2. Elevated Gantry Rail Frame & Moving Overhead Gantry Crane
  // ---------------------------------------------------------------------------
  const craneSteelTealMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#063F40', roughness: 0.38, metalness: 0.72 }),
  );
  const craneChampagneMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#C8B08E', roughness: 0.34, metalness: 0.78 }),
  );
  const craneBurgundyMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#4A102A', roughness: 0.38, metalness: 0.68 }),
  );
  const darkCastSteelMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#1F1419', roughness: 0.46, metalness: 0.84 }),
  );

  const gantryGroup = new THREE.Group();
  const RAIL_Y = 7.35;
  const RAIL_SPAN_X = 14.8;
  const RAIL_Z_OFFSET = 3.15;

  // 4 Structural Portal Columns + Overhead Longitudinal Runway Rails
  const colGeo = trackGeo(new THREE.BoxGeometry(0.36, RAIL_Y + 0.4, 0.36));
  const footGeo = trackGeo(new THREE.BoxGeometry(0.68, 0.24, 0.68));
  const runwayBeamGeo = trackGeo(new THREE.BoxGeometry(0.32, 0.42, RAIL_Z_OFFSET * 2 + 1.2));

  [-RAIL_SPAN_X / 2, RAIL_SPAN_X / 2].forEach((rx) => {
    [-RAIL_Z_OFFSET, RAIL_Z_OFFSET].forEach((rz) => {
      const col = new THREE.Mesh(colGeo, craneSteelTealMat);
      col.position.set(rx, (RAIL_Y + 0.4) / 2, rz);
      col.castShadow = true;
      col.receiveShadow = true;
      gantryGroup.add(col);

      const foot = new THREE.Mesh(footGeo, darkCastSteelMat);
      foot.position.set(rx, 0.12, rz);
      gantryGroup.add(foot);
    });

    const runway = new THREE.Mesh(runwayBeamGeo, craneChampagneMat);
    runway.position.set(rx, RAIL_Y, 0);
    runway.castShadow = true;
    gantryGroup.add(runway);
  });

  // Moving Gantry Bridge (travels along Z)
  const bridgeGroup = new THREE.Group();
  bridgeGroup.position.set(0, RAIL_Y + 0.36, 0);

  const girderGeo = trackGeo(new THREE.BoxGeometry(RAIL_SPAN_X + 0.7, 0.46, 0.26));
  const girderFront = new THREE.Mesh(girderGeo, craneChampagneMat);
  girderFront.position.z = 0.48;
  girderFront.castShadow = true;

  const girderBack = new THREE.Mesh(girderGeo, craneChampagneMat);
  girderBack.position.z = -0.48;
  girderBack.castShadow = true;

  const endTruckGeo = trackGeo(new THREE.BoxGeometry(0.55, 0.52, 1.38));
  const endTruckL = new THREE.Mesh(endTruckGeo, craneBurgundyMat);
  endTruckL.position.x = -RAIL_SPAN_X / 2;
  const endTruckR = new THREE.Mesh(endTruckGeo, craneBurgundyMat);
  endTruckR.position.x = RAIL_SPAN_X / 2;

  bridgeGroup.add(girderFront, girderBack, endTruckL, endTruckR);

  // Moving Trolley Carriage (travels along X on the Bridge)
  const trolleyGroup = new THREE.Group();
  const trolleyBody = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.55, 0.36, 1.32)),
    craneBurgundyMat,
  );
  trolleyBody.position.y = 0.22;
  trolleyBody.castShadow = true;

  const winchDrum = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.2, 0.2, 0.9, 16)),
    darkCastSteelMat,
  );
  winchDrum.rotation.z = Math.PI / 2;
  winchDrum.position.y = 0.08;
  trolleyGroup.add(trolleyBody, winchDrum);

  // Hoist Cables (unit-height cylinders dynamically scaled)
  const cableGeo = trackGeo(new THREE.CylinderGeometry(0.025, 0.025, 1, 8));
  const cableMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#D8C3A5', roughness: 0.3, metalness: 0.9 }),
  );
  const cableOffsets: [number, number][] = [
    [-0.55, -0.42],
    [0.55, -0.42],
    [-0.55, 0.42],
    [0.55, 0.42],
  ];
  const hoistCables = cableOffsets.map(([cx, cz]) => {
    const cable = new THREE.Mesh(cableGeo, cableMat);
    cable.position.set(cx, -0.5, cz);
    trolleyGroup.add(cable);
    return cable;
  });

  // Spreader Frame with 4 Twist-Lock Grapple Arms
  const spreaderGroup = new THREE.Group();
  spreaderGroup.position.y = -1.6;
  const spreaderMain = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.38, 0.18, 3.65)),
    craneSteelTealMat,
  );
  spreaderMain.castShadow = true;
  const spreaderTrim = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.44, 0.08, 1.1)),
    craneChampagneMat,
  );
  spreaderTrim.position.y = 0.08;
  spreaderGroup.add(spreaderMain, spreaderTrim);

  const lockGeo = trackGeo(new THREE.BoxGeometry(0.18, 0.24, 0.18));
  [
    [-1.12, -1.75],
    [1.12, -1.75],
    [-1.12, 1.75],
    [1.12, 1.75],
  ].forEach(([lx, lz]) => {
    const lock = new THREE.Mesh(lockGeo, craneChampagneMat);
    lock.position.set(lx, -0.14, lz);
    spreaderGroup.add(lock);
  });

  trolleyGroup.add(spreaderGroup);
  bridgeGroup.add(trolleyGroup);
  gantryGroup.add(bridgeGroup);
  scene.add(gantryGroup);

  // ---------------------------------------------------------------------------
  // 3. Build 6 Multi-Part Interactive 3D Shipping Containers
  // ---------------------------------------------------------------------------
  const contactShadowTex = trackTex(createContactShadowTexture());
  const contactShadowGeo = trackGeo(new THREE.PlaneGeometry(CONTAINER_W * 1.45, CONTAINER_D * 1.25));
  const hitProxyGeo = trackGeo(new THREE.BoxGeometry(CONTAINER_W + 0.16, CONTAINER_H + 0.16, CONTAINER_D + 0.2));
  const hitProxyMat = trackMat(new THREE.MeshBasicMaterial({ visible: false }));

  const containerRigs: ContainerRig[] = [];
  const raycastTargets: THREE.Object3D[] = [];

  DEPOT_CONTAINERS.forEach((spec) => {
    const root = new THREE.Group();
    root.position.set(spec.gridPos[0], spec.gridPos[1], spec.gridPos[2]);
    root.rotation.y = spec.rotationY;

    const { map, normalMap, roughnessMap } = createCorrugatedMaps(spec.colorHex, maxAnisotropy);
    trackTex(map);
    trackTex(normalMap);
    trackTex(roughnessMap);

    const wallMat = trackMat(
      new THREE.MeshStandardMaterial({
        map,
        normalMap,
        normalScale: new THREE.Vector2(0.85, 0.85),
        roughnessMap,
        roughness: 0.62,
        metalness: 0.42,
      }),
    );

    const frameMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: spec.trimHex,
        roughness: 0.36,
        metalness: 0.78,
      }),
    );

    const wallThickness = 0.08;

    // Floor Deck (sits flush at local y = 0.04)
    const floor = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(CONTAINER_W, 0.1, CONTAINER_D)),
      darkCastSteelMat,
    );
    floor.position.y = 0.05;
    floor.castShadow = true;
    floor.receiveShadow = true;
    root.add(floor);

    // Roof Panel
    const roof = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(CONTAINER_W, 0.1, CONTAINER_D)),
      wallMat,
    );
    roof.position.y = CONTAINER_H - 0.05;
    roof.castShadow = true;
    roof.receiveShadow = true;
    root.add(roof);

    // Left Wall (-X)
    const leftWall = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(wallThickness, CONTAINER_H - 0.12, CONTAINER_D)),
      wallMat,
    );
    leftWall.position.set(-CONTAINER_W / 2 + wallThickness / 2, CONTAINER_H / 2, 0);
    leftWall.castShadow = true;
    leftWall.receiveShadow = true;
    root.add(leftWall);

    // Right Wall (+X)
    const rightWall = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(wallThickness, CONTAINER_H - 0.12, CONTAINER_D)),
      wallMat,
    );
    rightWall.position.set(CONTAINER_W / 2 - wallThickness / 2, CONTAINER_H / 2, 0);
    rightWall.castShadow = true;
    rightWall.receiveShadow = true;
    root.add(rightWall);

    // Rear Wall (-Z)
    const rearWall = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(CONTAINER_W - wallThickness * 2, CONTAINER_H - 0.12, wallThickness)),
      wallMat,
    );
    rearWall.position.set(0, CONTAINER_H / 2, -CONTAINER_D / 2 + wallThickness / 2);
    rearWall.castShadow = true;
    rearWall.receiveShadow = true;
    root.add(rearWall);

    // Illuminated Interior Showcase Chamber (revealed when front doors swing open!)
    const interiorGlowMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#F7F3EC',
        emissive: '#D8C3A5',
        emissiveIntensity: 0.12,
        roughness: 0.35,
        metalness: 0.1,
      }),
    );
    const interiorChamber = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(CONTAINER_W - 0.24, CONTAINER_H - 0.28, CONTAINER_D - 0.34)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: '#220915',
          roughness: 0.72,
          metalness: 0.15,
          side: THREE.BackSide,
        }),
      ),
    );
    interiorChamber.position.set(0, CONTAINER_H / 2, -0.04);
    root.add(interiorChamber);

    // Backlit showcase architectural plaque inside container
    const interiorStencilTex = trackTex(
      createContainerStencilTexture(
        spec.code,
        spec.title,
        spec.subtitle,
        '#1A0610',
        '#F7F3EC',
        '#D8C3A5',
        maxAnisotropy,
      ),
    );
    const interiorPlaque = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(CONTAINER_W - 0.4, (CONTAINER_W - 0.4) * 0.5)),
      trackMat(
        new THREE.MeshStandardMaterial({
          map: interiorStencilTex,
          emissiveMap: interiorStencilTex,
          emissive: '#D8C3A5',
          emissiveIntensity: 0.38,
          roughness: 0.4,
        }),
      ),
    );
    interiorPlaque.position.set(0, CONTAINER_H / 2 + 0.05, -CONTAINER_D / 2 + 0.24);
    root.add(interiorPlaque);

    // Warm interior deck shelf strip
    const interiorDeckBar = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(CONTAINER_W - 0.42, 0.12, 0.45)),
      interiorGlowMat,
    );
    interiorDeckBar.position.set(0, 0.22, -0.6);
    root.add(interiorDeckBar);

    // 4 Corner Posts + 8 ISO Corner Castings
    const postGeo = trackGeo(new THREE.BoxGeometry(0.14, CONTAINER_H, 0.14));
    const castingGeo = trackGeo(new THREE.BoxGeometry(0.2, 0.2, 0.2));
    [
      [-CONTAINER_W / 2 + 0.06, -CONTAINER_D / 2 + 0.06],
      [CONTAINER_W / 2 - 0.06, -CONTAINER_D / 2 + 0.06],
      [-CONTAINER_W / 2 + 0.06, CONTAINER_D / 2 - 0.06],
      [CONTAINER_W / 2 - 0.06, CONTAINER_D / 2 - 0.06],
    ].forEach(([px, pz]) => {
      const post = new THREE.Mesh(postGeo, frameMat);
      post.position.set(px, CONTAINER_H / 2, pz);
      post.castShadow = true;
      root.add(post);

      const botCasting = new THREE.Mesh(castingGeo, darkCastSteelMat);
      botCasting.position.set(px, 0.1, pz);
      const topCasting = new THREE.Mesh(castingGeo, darkCastSteelMat);
      topCasting.position.set(px, CONTAINER_H - 0.1, pz);
      root.add(botCasting, topCasting);
    });

    // Side Placard Decals (Left & Right walls with polygonOffset to prevent z-fighting)
    const sideStencilTex = trackTex(
      createContainerStencilTexture(
        spec.code,
        spec.title,
        spec.subtitle,
        spec.colorHex,
        spec.textHex,
        spec.trimHex,
        maxAnisotropy,
      ),
    );
    const decalMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: sideStencilTex,
        transparent: true,
        roughness: 0.48,
        metalness: 0.22,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    );
    const sideDecalGeo = trackGeo(new THREE.PlaneGeometry(3.2, 1.6));
    const rightDecal = new THREE.Mesh(sideDecalGeo, decalMat);
    rightDecal.rotation.y = Math.PI / 2;
    rightDecal.position.set(CONTAINER_W / 2 + 0.015, CONTAINER_H / 2, 0);
    const leftDecal = new THREE.Mesh(sideDecalGeo, decalMat);
    leftDecal.rotation.y = -Math.PI / 2;
    leftDecal.position.set(-CONTAINER_W / 2 - 0.015, CONTAINER_H / 2, 0);
    root.add(rightDecal, leftDecal);

    // Front Cargo Doors (+Z) pivoted on outer vertical hinges
    const doorW = (CONTAINER_W - 0.22) / 2;
    const doorH = CONTAINER_H - 0.22;
    const doorZ = CONTAINER_D / 2 - 0.04;
    const doorGeo = trackGeo(new THREE.BoxGeometry(doorW, doorH, 0.08));
    const lockBarGeo = trackGeo(new THREE.CylinderGeometry(0.025, 0.025, doorH - 0.18, 8));

    // Left Door Pivot
    const leftDoorPivot = new THREE.Group();
    leftDoorPivot.position.set(-CONTAINER_W / 2 + 0.1, CONTAINER_H / 2, doorZ);
    const leftDoorMesh = new THREE.Mesh(doorGeo, wallMat);
    leftDoorMesh.position.set(doorW / 2, 0, 0);
    leftDoorMesh.castShadow = true;
    const leftLockBar = new THREE.Mesh(lockBarGeo, frameMat);
    leftLockBar.position.set(doorW - 0.18, 0, 0.06);
    leftDoorPivot.add(leftDoorMesh, leftLockBar);

    // Right Door Pivot
    const rightDoorPivot = new THREE.Group();
    rightDoorPivot.position.set(CONTAINER_W / 2 - 0.1, CONTAINER_H / 2, doorZ);
    const rightDoorMesh = new THREE.Mesh(doorGeo, wallMat);
    rightDoorMesh.position.set(-doorW / 2, 0, 0);
    rightDoorMesh.castShadow = true;
    const rightLockBar = new THREE.Mesh(lockBarGeo, frameMat);
    rightLockBar.position.set(-doorW + 0.18, 0, 0.06);
    rightDoorPivot.add(rightDoorMesh, rightLockBar);

    // Front Door Badge Plate (split cleanly on Right Door so it's readable from front view)
    const frontBadgeTex = trackTex(
      createContainerStencilTexture(
        spec.code,
        spec.title,
        spec.subtitle,
        spec.colorHex,
        spec.textHex,
        spec.trimHex,
        maxAnisotropy,
      ),
    );
    const frontBadge = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(doorW * 0.86, doorW * 0.43)),
      trackMat(
        new THREE.MeshStandardMaterial({
          map: frontBadgeTex,
          roughness: 0.45,
          metalness: 0.25,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1,
        }),
      ),
    );
    frontBadge.position.set(-doorW / 2, 0.28, 0.05);
    rightDoorPivot.add(frontBadge);

    const leftBadge = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(doorW * 0.86, doorW * 0.43)),
      trackMat(
        new THREE.MeshStandardMaterial({
          map: frontBadgeTex,
          roughness: 0.45,
          metalness: 0.25,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1,
        }),
      ),
    );
    leftBadge.position.set(doorW / 2, 0.28, 0.05);
    leftDoorPivot.add(leftBadge);

    root.add(leftDoorPivot, rightDoorPivot);

    // Contact shadow grounding plane (only visible on ground tier)
    const contactShadow = new THREE.Mesh(
      contactShadowGeo,
      trackMat(
        new THREE.MeshBasicMaterial({
          map: contactShadowTex,
          transparent: true,
          depthWrite: false,
          opacity: spec.tier === 'ground' ? 0.52 : 0.18,
        }),
      ),
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.set(spec.gridPos[0], spec.tier === 'ground' ? 0.02 : spec.gridPos[1] + 0.02, spec.gridPos[2]);
    contactShadow.rotation.z = -spec.rotationY;
    scene.add(contactShadow);

    // Invisible Hit Proxy on Layer 1 for fast raycasting
    const hitProxy = new THREE.Mesh(hitProxyGeo, hitProxyMat);
    hitProxy.position.set(0, CONTAINER_H / 2, 0);
    hitProxy.layers.set(1);
    hitProxy.userData.containerId = spec.id;
    root.add(hitProxy);
    raycastTargets.push(hitProxy);

    scene.add(root);

    containerRigs.push({
      spec,
      root,
      leftDoorPivot,
      rightDoorPivot,
      interiorGlowMat,
      hitProxy,
      contactShadow,
      restPos: new THREE.Vector3(...spec.gridPos),
      restRotY: spec.rotationY,
      liftProgress: 0,
      doorProgress: 0,
      hoverGlow: 0,
    });
  });

  // ---------------------------------------------------------------------------
  // 4. Interaction, Raycasting & Crane Kinematics State
  // ---------------------------------------------------------------------------
  const raycaster = new THREE.Raycaster();
  raycaster.layers.set(1);

  let selectedId: ContainerId | null = null;
  let hoveredId: ContainerId | null = null;
  let autoPatrol = true;
  let userDraggingControls = false;
  let cameraTransitionActive = false;

  // Crane kinematic targets
  let craneX = 0;
  let craneZ = 0;
  let spreaderY = -1.6; // relative to trolley (bridge at ~7.71)

  controls.addEventListener('start', () => {
    userDraggingControls = true;
    cameraTransitionActive = false;
  });
  controls.addEventListener('end', () => {
    userDraggingControls = false;
  });

  let lastHoverCheck = 0;
  let pointerDownPos = { x: 0, y: 0 };

  function updateMouseFromEvent(e: PointerEvent) {
    const rect = renderer.domElement.getBoundingClientRect();
    _mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    _mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  function handlePointerDown(e: PointerEvent) {
    pointerDownPos = { x: e.clientX, y: e.clientY };
  }

  function handlePointerMove(e: PointerEvent) {
    const now = performance.now();
    if (now - lastHoverCheck < 40) return;
    lastHoverCheck = now;

    updateMouseFromEvent(e);
    raycaster.setFromCamera(_mouse, camera);
    const hits = raycaster.intersectObjects(raycastTargets, false);
    const nextHover = hits.length > 0 ? (hits[0].object.userData.containerId as ContainerId) : null;

    if (nextHover !== hoveredId) {
      hoveredId = nextHover;
      renderer.domElement.style.cursor = hoveredId ? 'pointer' : 'grab';
      callbacks.onHoverContainer(hoveredId);
    }
  }

  function handlePointerUp(e: PointerEvent) {
    const dx = e.clientX - pointerDownPos.x;
    const dy = e.clientY - pointerDownPos.y;
    if (Math.hypot(dx, dy) > 8) return; // Ignore orbit drag releases

    updateMouseFromEvent(e);
    raycaster.setFromCamera(_mouse, camera);
    const hits = raycaster.intersectObjects(raycastTargets, false);

    if (hits.length > 0) {
      const clickedId = hits[0].object.userData.containerId as ContainerId;
      const next = selectedId === clickedId ? null : clickedId;
      applyContainerSelection(next);
      callbacks.onSelectContainer(next);
    }
  }

  renderer.domElement.addEventListener('pointerdown', handlePointerDown);
  renderer.domElement.addEventListener('pointermove', handlePointerMove);
  renderer.domElement.addEventListener('pointerup', handlePointerUp);

  function applyContainerSelection(id: ContainerId | null) {
    selectedId = id;
    cameraTransitionActive = true;
  }

  // ---------------------------------------------------------------------------
  // 5. Render Loop with Software-WebGL Pacing & Smooth Exponential Damping
  // ---------------------------------------------------------------------------
  const clock = new THREE.Clock();
  let frameId = 0;
  let disposed = false;
  let contextLost = false;

  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function tick() {
    if (disposed || contextLost) return;

    const rawDelta = clock.getDelta();
    const dt = Math.min(rawDelta, 0.05);
    const elapsed = clock.getElapsedTime();
    const dampSpeed = prefersReducedMotion ? 24 : 5.2;

    let selectedRig: ContainerRig | null = null;

    // Update all 6 shipping containers (lift, pull forward, swing cargo doors open!)
    for (let i = 0; i < containerRigs.length; i++) {
      const rig = containerRigs[i];
      const isSelected = rig.spec.id === selectedId;
      const isHovered = rig.spec.id === hoveredId;

      if (isSelected) selectedRig = rig;

      const targetLift = isSelected ? 1 : 0;
      rig.liftProgress = THREE.MathUtils.damp(rig.liftProgress, targetLift, dampSpeed, dt);

      // Doors swing open once container lifts past 25%, and shut first on reset
      const targetDoor = isSelected && rig.liftProgress > 0.25 ? 1 : 0;
      rig.doorProgress = THREE.MathUtils.damp(rig.doorProgress, targetDoor, dampSpeed * 1.15, dt);

      rig.hoverGlow = THREE.MathUtils.damp(rig.hoverGlow, isHovered || isSelected ? 1 : 0, 8, dt);

      // Elevation & showcase positioning
      const liftHeight = rig.spec.tier === 'upper' ? 1.45 : 2.15;
      const forwardPull = rig.spec.tier === 'upper' ? 1.35 : 1.75;

      rig.root.position.x = THREE.MathUtils.lerp(rig.restPos.x, rig.restPos.x * 0.72, rig.liftProgress);
      rig.root.position.y = rig.restPos.y + liftHeight * rig.liftProgress;
      rig.root.position.z = rig.restPos.z + forwardPull * rig.liftProgress;
      rig.root.rotation.y = THREE.MathUtils.lerp(rig.restRotY, rig.restRotY * 0.25, rig.liftProgress);

      // Articulated cargo doors (-115 deg left, +115 deg right)
      const openAngle = 2.02 * rig.doorProgress;
      rig.leftDoorPivot.rotation.y = -openAngle;
      rig.rightDoorPivot.rotation.y = openAngle;

      // Interior glow intensifies as doors open
      rig.interiorGlowMat.emissiveIntensity = 0.14 + rig.doorProgress * 1.15;

      // Contact shadow scales softly as container lifts
      const shadowMat = rig.contactShadow.material as THREE.MeshBasicMaterial;
      const baseOp = rig.spec.tier === 'ground' ? 0.52 : 0.16;
      shadowMat.opacity = baseOp * (1 - rig.liftProgress * 0.65);
    }

    // Update Overhead Moving Gantry Crane to track selected/hovered container or patrol yard
    let targetCraneX = 0;
    let targetCraneZ = 0;
    let targetSpreaderWorldY = 5.65;

    if (selectedRig) {
      targetCraneX = selectedRig.root.position.x;
      targetCraneZ = selectedRig.root.position.z;
      // Spreader docks cleanly onto the top of the lifted container roof!
      targetSpreaderWorldY = selectedRig.root.position.y + CONTAINER_H + 0.16;
    } else if (hoveredId) {
      const hoveredRig = containerRigs.find((r) => r.spec.id === hoveredId);
      if (hoveredRig) {
        targetCraneX = hoveredRig.restPos.x;
        targetCraneZ = hoveredRig.restPos.z;
        targetSpreaderWorldY = hoveredRig.restPos.y + CONTAINER_H + 1.45;
      }
    } else if (autoPatrol && !prefersReducedMotion) {
      targetCraneX = Math.sin(elapsed * 0.36) * 4.4;
      targetCraneZ = Math.cos(elapsed * 0.24) * 0.9;
      targetSpreaderWorldY = 5.75 + Math.sin(elapsed * 0.7) * 0.18;
    }

    craneX = THREE.MathUtils.damp(craneX, targetCraneX, 3.8, dt);
    craneZ = THREE.MathUtils.damp(craneZ, targetCraneZ, 3.8, dt);

    const bridgeWorldY = bridgeGroup.position.y;
    const targetRelSpreaderY = THREE.MathUtils.clamp(targetSpreaderWorldY - bridgeWorldY, -5.2, -1.2);
    spreaderY = THREE.MathUtils.damp(spreaderY, targetRelSpreaderY, 4.5, dt);

    bridgeGroup.position.x = 0;
    bridgeGroup.position.z = THREE.MathUtils.clamp(craneZ, -2.5, 2.5);
    trolleyGroup.position.x = THREE.MathUtils.clamp(craneX, -5.4, 5.4);
    spreaderGroup.position.y = spreaderY;

    // Stretch hoist cables dynamically between winch and spreader
    const cableLen = Math.max(0.2, -spreaderY);
    for (let c = 0; c < hoistCables.length; c++) {
      hoistCables[c].scale.y = cableLen;
      hoistCables[c].position.y = -cableLen / 2;
    }

    // Smooth cinematic camera framing when inspecting a lifted container
    if (cameraTransitionActive && !userDraggingControls) {
      if (selectedRig) {
        _worldPos.set(
          selectedRig.root.position.x * 0.72,
          selectedRig.root.position.y + 1.1,
          selectedRig.root.position.z + 0.5,
        );
        _targetControlsTarget.copy(_worldPos);
        _targetCamPos.set(
          selectedRig.root.position.x * 0.78 + (selectedRig.root.position.x >= 0 ? -1.4 : 1.4),
          selectedRig.root.position.y + 2.8,
          selectedRig.root.position.z + 8.6,
        );
      } else {
        _targetControlsTarget.copy(DEFAULT_TARGET);
        _targetCamPos.copy(DEFAULT_CAM_POS);
      }

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCamPos.x, 4.2, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCamPos.y, 4.2, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCamPos.z, 4.2, dt);

      controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetControlsTarget.x, 4.6, dt);
      controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetControlsTarget.y, 4.6, dt);
      controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetControlsTarget.z, 4.6, dt);

      if (camera.position.distanceTo(_targetCamPos) < 0.03) {
        cameraTransitionActive = false;
      }
    }

    controls.update();
    renderer.render(scene, camera);

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  }

  // Pre-warm shaders on hardware GPUs
  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  // ResizeObserver for crisp responsive viewport filling
  const resizeObserver = new ResizeObserver(() => {
    if (disposed) return;
    const w = mountEl.clientWidth || window.innerWidth;
    const h = mountEl.clientHeight || window.innerHeight;
    if (w <= 0 || h <= 0) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  });
  resizeObserver.observe(mountEl);

  const onContextLost = (e: Event) => {
    e.preventDefault();
    contextLost = true;
    callbacks.onContextLostChange?.(true);
  };
  const onContextRestored = () => {
    contextLost = false;
    callbacks.onContextLostChange?.(false);
    tick();
  };
  renderer.domElement.addEventListener('webglcontextlost', onContextLost);
  renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

  // Kick off render loop
  tick();

  return {
    selectContainer: (id: ContainerId | null) => {
      applyContainerSelection(id);
    },
    setAutoPatrol: (enabled: boolean) => {
      autoPatrol = enabled;
    },
    resetCamera: () => {
      selectedId = null;
      cameraTransitionActive = true;
    },
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      geometriesToDispose.forEach((g) => g.dispose());
      materialsToDispose.forEach((m) => m.dispose());
      texturesToDispose.forEach((t) => t.dispose());
      envRenderTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mountEl) {
        mountEl.removeChild(renderer.domElement);
      }
    },
  };
}
