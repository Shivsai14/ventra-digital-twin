import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import type { SensorKey, TwinRegion, TwinStatus } from "@/types/simulation";

export type CameraPresetId = "iso" | "front" | "side" | "rear";

export interface ComponentMarkerSpec {
  region: TwinRegion;
  code: string;
  label: string;
  sensorKey: SensorKey;
  /** World-space position computed from the loaded GLB meshes or normalized defaults */
  anchor: THREE.Vector3;
}

export interface ProjectedMarker {
  region: TwinRegion;
  code: string;
  label: string;
  sensorKey: SensorKey;
  x: number;
  y: number;
  visible: boolean;
}

export interface VentilatorSceneState {
  status: TwinStatus;
  hotspots: TwinRegion[];
  inspectedRegion: TwinRegion | null;
  autoOrbit: boolean;
  simulationRunning: boolean;
  flowNormalized: number;
}

export interface VentilatorSceneController {
  updateState: (next: VentilatorSceneState) => void;
  setCameraPreset: (preset: CameraPresetId) => void;
  focusRegion: (region: TwinRegion | null) => void;
  dispose: () => void;
}

interface HighlightableMesh {
  mesh: THREE.Mesh;
  material: THREE.MeshStandardMaterial;
  regions: TwinRegion[];
  isAlarm: boolean;
  isLed: boolean;
  baseEmissive: THREE.Color;
  baseEmissiveIntensity: number;
}

const MODEL_URL = "/models/ventilator_model.glb";

const CAMERA_PRESETS: Record<
  CameraPresetId,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  iso: { pos: [2.75, 2.05, 3.35], target: [0, 1.05, 0] },
  front: { pos: [0.05, 1.45, 3.85], target: [0, 1.08, 0] },
  side: { pos: [3.65, 1.55, 0.35], target: [0, 1.05, 0] },
  rear: { pos: [-2.4, 1.8, -3.1], target: [0, 1.05, 0] },
};

const REGION_CAMERA_OFFSET: Record<TwinRegion, [number, number, number]> = {
  tubing: [1.85, 1.65, 2.1],
  airflow: [1.55, 1.85, 2.35],
  motor: [-1.75, 1.55, 2.25],
  thermal: [-2.15, 1.55, -2.0],
  oxygen: [2.15, 1.35, -1.55],
  outlet: [2.2, 1.65, 1.8],
};

// Reusable math helpers outside the animation loop (zero GC in tick)
const _projVec = new THREE.Vector3();
const _targetColor = new THREE.Color();
const _cyanColor = new THREE.Color(0x22d3ee);
const _warningColor = new THREE.Color(0xf59e0b);
const _criticalColor = new THREE.Color(0xef4444);
const _normalLedColor = new THREE.Color(0x10b981);

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    if (!gl) return true;
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? "");
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

/** Map actual Blender GLB mesh names to Digital Twin semantic regions. */
function classifyMeshRegions(name: string): {
  regions: TwinRegion[];
  isAlarm: boolean;
  isLed: boolean;
} {
  const n = name.toLowerCase();
  const regions: TwinRegion[] = [];
  const isAlarm = n.includes("alarm_indicator");
  const isLed = n.includes("screen_status_led");

  if (n.includes("breathing_tube")) {
    regions.push("tubing", "airflow");
  }
  if (n.includes("knob_flow") || n.includes("knob_pressure")) {
    regions.push("airflow");
  }
  if (n.includes("motor_") || n.includes("fan_blade") || n.includes("fan_guard")) {
    regions.push("motor");
  }
  if (
    n.includes("cooling_vent") ||
    n.includes("rear_cooling") ||
    n.includes("rear_service") ||
    n.includes("motor_blower")
  ) {
    regions.push("thermal");
  }
  if (n.includes("air_inlet") || n.includes("knob_oxygen")) {
    regions.push("oxygen");
  }
  if (n.includes("air_outlet") || n.includes("patient_side_tube")) {
    regions.push("outlet", "airflow");
  }

  return { regions, isAlarm, isLed };
}

/** Generate crisp procedural radial platform dial texture (zero external assets). */
function createPlatformTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const cx = size / 2;
  const cy = size / 2;

  ctx.clearRect(0, 0, size, size);

  // Subtle dark-cyan radial core glow
  const grad = ctx.createRadialGradient(cx, cy, 40, cx, cy, size * 0.49);
  grad.addColorStop(0, "rgba(14, 165, 233, 0.22)");
  grad.addColorStop(0.42, "rgba(6, 182, 212, 0.10)");
  grad.addColorStop(0.76, "rgba(14, 165, 233, 0.04)");
  grad.addColorStop(1, "rgba(4, 9, 20, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Concentric technical rings
  const rings = [
    { r: 472, w: 2.5, alpha: 0.72 },
    { r: 454, w: 1.0, alpha: 0.28 },
    { r: 382, w: 1.5, alpha: 0.48 },
    { r: 292, w: 1.0, alpha: 0.24 },
    { r: 196, w: 1.2, alpha: 0.35 },
  ];
  for (const ring of rings) {
    ctx.beginPath();
    ctx.arc(cx, cy, ring.r, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(56, 189, 248, ${ring.alpha})`;
    ctx.lineWidth = ring.w;
    ctx.stroke();
  }

  // Degree tick marks around outer perimeter
  for (let i = 0; i < 72; i++) {
    const angle = (i / 72) * Math.PI * 2;
    const major = i % 6 === 0;
    const r0 = major ? 430 : 444;
    const r1 = 468;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * r0, cy + Math.sin(angle) * r0);
    ctx.lineTo(cx + Math.cos(angle) * r1, cy + Math.sin(angle) * r1);
    ctx.strokeStyle = major ? "rgba(34, 211, 238, 0.85)" : "rgba(56, 189, 248, 0.32)";
    ctx.lineWidth = major ? 2.4 : 1.1;
    ctx.stroke();
  }

  // Segmented arc accents
  for (let a = 0; a < 4; a++) {
    const start = a * (Math.PI / 2) + 0.18;
    const end = start + 0.65;
    ctx.beginPath();
    ctx.arc(cx, cy, 412, start, end);
    ctx.strokeStyle = "rgba(34, 211, 238, 0.75)";
    ctx.lineWidth = 4;
    ctx.stroke();
  }

  // Crosshair axes
  ctx.strokeStyle = "rgba(56, 189, 248, 0.16)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - 472, cy);
  ctx.lineTo(cx + 472, cy);
  ctx.moveTo(cx, cy - 472);
  ctx.lineTo(cx, cy + 472);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, maxAnisotropy);
  texture.needsUpdate = true;
  return texture;
}

/** Generate subtle radial contact shadow beneath the ventilator base. */
function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 12, size / 2, size / 2, size / 2);
  grad.addColorStop(0, "rgba(0, 2, 8, 0.72)");
  grad.addColorStop(0.55, "rgba(0, 4, 14, 0.32)");
  grad.addColorStop(1, "rgba(0, 4, 14, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Generate technical floor grid texture with distance falloff. */
function createFloorGridTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  ctx.clearRect(0, 0, size, size);
  const step = 64;
  ctx.strokeStyle = "rgba(56, 189, 248, 0.13)";
  ctx.lineWidth = 1;
  for (let p = 0; p <= size; p += step) {
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();
  }

  // Minor grid intersections
  ctx.fillStyle = "rgba(34, 211, 238, 0.25)";
  for (let x = 0; x <= size; x += step * 2) {
    for (let y = 0; y <= size; y += step * 2) {
      ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

export function mountVentilatorScene(
  container: HTMLDivElement,
  initialState: VentilatorSceneState,
  callbacks: {
    onModelLoaded: (meshCount: number) => void;
    onModelError: (message: string) => void;
    onMarkersProjected: (markers: ProjectedMarker[]) => void;
  },
): VentilatorSceneController {
  const isSoftwareGl = detectSoftwareGl();

  const scene = new THREE.Scene();
  const bgColor = new THREE.Color(0x040914);
  scene.background = bgColor;
  scene.fog = new THREE.FogExp2(0x040914, 0.085);

  const width = Math.max(container.clientWidth, 320);
  const height = Math.max(container.clientHeight, 240);

  const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 60);
  camera.position.set(...CAMERA_PRESETS.iso.pos);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: "high-performance",
    alpha: false,
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  container.innerHTML = "";
  container.appendChild(renderer.domElement);
  renderer.domElement.style.display = "block";
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";

  // Studio environment reflections (PMREM RoomEnvironment)
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  pmremGenerator.dispose();

  // Calibrated cinematic 3-point + cyan/blue industrial lighting rig
  const hemiLight = new THREE.HemisphereLight(0x7dd3fc, 0x061024, 0.85);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xeef6ff, 2.1);
  keyLight.position.set(4.2, 6.2, 4.6);
  if (!isSoftwareGl) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 18;
    keyLight.shadow.camera.left = -3.2;
    keyLight.shadow.camera.right = 3.2;
    keyLight.shadow.camera.top = 3.2;
    keyLight.shadow.camera.bottom = -3.2;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
  }
  scene.add(keyLight);

  const rimCyan = new THREE.DirectionalLight(0x22d3ee, 1.55);
  rimCyan.position.set(-4.5, 3.6, -3.5);
  scene.add(rimCyan);

  const fillBlue = new THREE.DirectionalLight(0x3b82f6, 0.9);
  fillBlue.position.set(3.5, 1.8, -3.2);
  scene.add(fillBlue);

  // Subtle cyan under-glow illuminating the platform and lower column
  const platformLight = new THREE.PointLight(0x06b6d4, 2.2, 7.5, 1.8);
  platformLight.position.set(0, 0.35, 0);
  scene.add(platformLight);

  // --- Illuminated Holographic Command Platform & Technical Floor ---
  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  // Reflective dark navy floor
  const floorGeo = new THREE.CircleGeometry(14, 64);
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x050c1b,
    roughness: 0.38,
    metalness: 0.65,
  });
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.y = -0.02;
  floorMesh.receiveShadow = !isSoftwareGl;
  scene.add(floorMesh);

  // Technical coordinate grid overlay (slightly offset on Y to prevent Z-fighting)
  const gridTex = createFloorGridTexture(maxAniso);
  const gridPlaneGeo = new THREE.PlaneGeometry(18, 18);
  const gridPlaneMat = new THREE.MeshBasicMaterial({
    map: gridTex,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const gridPlane = new THREE.Mesh(gridPlaneGeo, gridPlaneMat);
  gridPlane.rotation.x = -Math.PI / 2;
  gridPlane.position.y = 0.002;
  scene.add(gridPlane);

  // Elevated metallic pedestal base ring
  const pedestalGeo = new THREE.CylinderGeometry(1.42, 1.52, 0.055, 64);
  const pedestalMat = new THREE.MeshStandardMaterial({
    color: 0x0a162b,
    metalness: 0.78,
    roughness: 0.28,
  });
  const pedestal = new THREE.Mesh(pedestalGeo, pedestalMat);
  pedestal.position.y = -0.028;
  pedestal.receiveShadow = !isSoftwareGl;
  scene.add(pedestal);

  // Luminous circular holographic platform disc
  const platformTex = createPlatformTexture(maxAniso);
  const discGeo = new THREE.PlaneGeometry(3.45, 3.45);
  const discMat = new THREE.MeshBasicMaterial({
    map: platformTex,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const holographicDisc = new THREE.Mesh(discGeo, discMat);
  holographicDisc.rotation.x = -Math.PI / 2;
  holographicDisc.position.y = 0.008;
  scene.add(holographicDisc);

  // Outer glowing cyan rim torus
  const outerRingGeo = new THREE.TorusGeometry(1.52, 0.012, 12, 96);
  const outerRingMat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    transparent: true,
    opacity: 0.78,
  });
  const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
  outerRing.rotation.x = Math.PI / 2;
  outerRing.position.y = 0.01;
  scene.add(outerRing);

  // Secondary elevated subtle hologram ring
  const pulseRingGeo = new THREE.TorusGeometry(1.88, 0.006, 8, 96);
  const pulseRingMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.32,
  });
  const pulseRing = new THREE.Mesh(pulseRingGeo, pulseRingMat);
  pulseRing.rotation.x = Math.PI / 2;
  pulseRing.position.y = 0.02;
  scene.add(pulseRing);

  // Contact shadow directly beneath ventilator wheels
  const contactTex = createContactShadowTexture();
  const contactGeo = new THREE.PlaneGeometry(1.75, 1.75);
  const contactMat = new THREE.MeshBasicMaterial({
    map: contactTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.6,
  });
  const contactShadow = new THREE.Mesh(contactGeo, contactMat);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.004;
  scene.add(contactShadow);

  // OrbitControls
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(...CAMERA_PRESETS.iso.target);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.minDistance = 2.0;
  controls.maxDistance = 6.5;
  controls.minPolarAngle = 0.35;
  controls.maxPolarAngle = Math.PI / 2 - 0.04;
  controls.update();

  // State & animation variables
  let state: VentilatorSceneState = { ...initialState };
  let disposed = false;
  let frameId = 0;
  let isUserDragging = false;
  let activeCamGoal: { pos: THREE.Vector3; target: THREE.Vector3 } | null = null;

  controls.addEventListener("start", () => {
    isUserDragging = true;
    activeCamGoal = null;
  });
  controls.addEventListener("end", () => {
    isUserDragging = false;
  });

  // Model & highlight tracking
  const modelRoot = new THREE.Group();
  scene.add(modelRoot);

  const highlightables: HighlightableMesh[] = [];
  const fanMeshes: THREE.Object3D[] = [];
  const markerSpecs: ComponentMarkerSpec[] = [
    {
      region: "tubing",
      code: "PRS-01",
      label: "Breathing Circuit",
      sensorKey: "pressure",
      anchor: new THREE.Vector3(0.45, 1.32, 0.32),
    },
    {
      region: "airflow",
      code: "FLW-02",
      label: "Airflow Path",
      sensorKey: "flow",
      anchor: new THREE.Vector3(0.32, 1.56, 0.25),
    },
    {
      region: "thermal",
      code: "TMP-03",
      label: "Thermal Cooling",
      sensorKey: "temperature",
      anchor: new THREE.Vector3(-0.36, 1.38, -0.25),
    },
    {
      region: "oxygen",
      code: "O₂-04",
      label: "O₂ Inlet Port",
      sensorKey: "oxygen",
      anchor: new THREE.Vector3(0.36, 1.24, -0.22),
    },
    {
      region: "motor",
      code: "MTR-05",
      label: "Blower & Bearings",
      sensorKey: "motorCurrent",
      anchor: new THREE.Vector3(-0.32, 1.12, 0.26),
    },
    {
      region: "outlet",
      code: "OUT",
      label: "Patient Outlet",
      sensorKey: "vibration",
      anchor: new THREE.Vector3(0.56, 1.05, 0.35),
    },
  ];

  // Load user's actual Blender GLB model
  const loader = new GLTFLoader();
  loader.load(
    MODEL_URL,
    (gltf) => {
      if (disposed) return;
      const loaded = gltf.scene;

      // Normalize scale & ground bottom-center at y = 0
      const rawBox = new THREE.Box3().setFromObject(loaded);
      const rawSize = rawBox.getSize(new THREE.Vector3());
      const rawCenter = rawBox.getCenter(new THREE.Vector3());
      const targetHeight = 2.25;
      const scale = rawSize.y > 0.001 ? targetHeight / rawSize.y : 1;

      loaded.scale.setScalar(scale);
      loaded.position.set(
        -rawCenter.x * scale,
        -rawBox.min.y * scale + 0.006,
        -rawCenter.z * scale,
      );

      modelRoot.add(loaded);
      modelRoot.updateMatrixWorld(true);

      // Compute centroids per TwinRegion so floating markers lock onto real Blender sub-components
      const regionBoxes = new Map<TwinRegion, THREE.Box3>();
      let meshCount = 0;

      loaded.traverse((child) => {
        if (!(child instanceof THREE.Mesh)) return;
        meshCount += 1;
        child.castShadow = !isSoftwareGl;
        child.receiveShadow = !isSoftwareGl;

        // Clone material so per-component emissive highlighting never bleeds across unrelated meshes
        const origMat = child.material;
        if (origMat instanceof THREE.MeshStandardMaterial) {
          const cloned = origMat.clone();
          cloned.envMapIntensity = 1.15;
          child.material = cloned;

          const { regions, isAlarm, isLed } = classifyMeshRegions(child.name);
          if (regions.length > 0 || isAlarm || isLed) {
            highlightables.push({
              mesh: child,
              material: cloned,
              regions,
              isAlarm,
              isLed,
              baseEmissive: cloned.emissive.clone(),
              baseEmissiveIntensity: cloned.emissiveIntensity,
            });
          }

          if (regions.length > 0) {
            const mBox = new THREE.Box3().setFromObject(child);
            for (const r of regions) {
              const existing = regionBoxes.get(r);
              if (existing) existing.union(mBox);
              else regionBoxes.set(r, mBox.clone());
            }
          }
        }

        if (child.name.toLowerCase().includes("fan_blade")) {
          fanMeshes.push(child);
        }
      });

      // Update marker anchors from computed Blender mesh centroids
      for (const spec of markerSpecs) {
        const box = regionBoxes.get(spec.region);
        if (box && !box.isEmpty()) {
          box.getCenter(spec.anchor);
          // Slight outward nudge so marker pins sit crisply at component surface
          if (spec.region === "tubing") spec.anchor.y += 0.08;
          if (spec.region === "airflow") spec.anchor.y += 0.14;
          if (spec.region === "thermal") spec.anchor.z -= 0.08;
          if (spec.region === "motor") spec.anchor.x -= 0.08;
        }
      }

      // Fit camera target vertically to model center
      const finalBox = new THREE.Box3().setFromObject(modelRoot);
      const finalCenter = finalBox.getCenter(new THREE.Vector3());
      const centerY = Math.max(0.85, finalCenter.y);
      CAMERA_PRESETS.iso.target[1] = centerY;
      CAMERA_PRESETS.front.target[1] = centerY;
      CAMERA_PRESETS.side.target[1] = centerY;
      CAMERA_PRESETS.rear.target[1] = centerY;
      controls.target.set(0, centerY, 0);
      controls.update();

      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }

      callbacks.onModelLoaded(meshCount);
    },
    undefined,
    (err) => {
      if (disposed) return;
      console.error("GLB load failed:", err);
      callbacks.onModelError("Unable to load public/models/ventilator_model.glb.");
    },
  );

  // Resize observer
  const handleResize = () => {
    if (disposed) return;
    const w = Math.max(container.clientWidth, 1);
    const h = Math.max(container.clientHeight, 1);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  const resizeObserver = new ResizeObserver(handleResize);
  resizeObserver.observe(container);

  // Context loss resilience
  const onContextLost = (e: Event) => {
    e.preventDefault();
  };
  renderer.domElement.addEventListener("webglcontextlost", onContextLost);

  // Software WebGL GPU fence pacing (prevents main-thread starvation on SwiftShader)
  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== "function") {
      frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) return;
      const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (status === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 6);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 75);
      }
    };
    frameId = window.setTimeout(poll, 6);
  }

  const clock = new THREE.Clock();
  let lastMarkerPush = 0;

  function projectMarkers(now: number) {
    // Throttle React overlay coordinate updates to ~24Hz for butter-smooth UI with minimal re-renders
    if (now - lastMarkerPush < 42) return;
    lastMarkerPush = now;

    const w = container.clientWidth;
    const h = container.clientHeight;
    if (w <= 0 || h <= 0) return;

    const projected: ProjectedMarker[] = markerSpecs.map((spec) => {
      _projVec.copy(spec.anchor).project(camera);
      const visible = _projVec.z < 1 && _projVec.z > -1;
      const x = ((_projVec.x + 1) / 2) * w;
      const y = ((-_projVec.y + 1) / 2) * h;
      return {
        region: spec.region,
        code: spec.code,
        label: spec.label,
        sensorKey: spec.sensorKey,
        x,
        y,
        visible,
      };
    });
    callbacks.onMarkersProjected(projected);
  }

  function tick() {
    if (disposed) return;
    const delta = Math.min(clock.getDelta(), 0.1);
    const elapsed = clock.getElapsedTime();

    // Rotate holographic platform subtly
    holographicDisc.rotation.z = elapsed * 0.08;
    pulseRing.scale.setScalar(1 + Math.sin(elapsed * 1.4) * 0.012);

    // Status-reactive platform & ambient ring accent color
    const statusColor =
      state.status === "CRITICAL"
        ? _criticalColor
        : state.status === "WARNING"
          ? _warningColor
          : _cyanColor;

    outerRingMat.color.lerp(statusColor, Math.min(1, delta * 4));
    platformLight.color.lerp(statusColor, Math.min(1, delta * 4));
    platformLight.intensity = 2.0 + Math.sin(elapsed * 2.2) * 0.25;

    // Component-level emissive highlighting on real Blender GLB meshes
    const pulse = 0.55 + 0.45 * Math.sin(elapsed * 4.5);
    for (let i = 0; i < highlightables.length; i++) {
      const h = highlightables[i]!;
      const isHot = h.regions.some((r) => state.hotspots.includes(r));
      const isInspected =
        state.inspectedRegion !== null && h.regions.includes(state.inspectedRegion);

      if (h.isAlarm) {
        if (state.status === "NORMAL") {
          h.material.emissive.lerp(_cyanColor, Math.min(1, delta * 5));
          h.material.emissiveIntensity = THREE.MathUtils.damp(
            h.material.emissiveIntensity,
            0.35,
            5,
            delta,
          );
        } else {
          h.material.emissive.lerp(statusColor, Math.min(1, delta * 6));
          h.material.emissiveIntensity = 0.8 + pulse * 1.2;
        }
        continue;
      }

      if (h.isLed) {
        const ledTarget = state.status === "NORMAL" ? _normalLedColor : statusColor;
        h.material.emissive.lerp(ledTarget, Math.min(1, delta * 5));
        h.material.emissiveIntensity = 0.75;
        continue;
      }

      if (isHot) {
        _targetColor.copy(statusColor);
        h.material.emissive.lerp(_targetColor, Math.min(1, delta * 6));
        h.material.emissiveIntensity = THREE.MathUtils.damp(
          h.material.emissiveIntensity,
          0.45 + pulse * 0.65,
          6,
          delta,
        );
      } else if (isInspected) {
        h.material.emissive.lerp(_cyanColor, Math.min(1, delta * 6));
        h.material.emissiveIntensity = THREE.MathUtils.damp(
          h.material.emissiveIntensity,
          0.5 + pulse * 0.35,
          6,
          delta,
        );
      } else {
        h.material.emissive.lerp(h.baseEmissive, Math.min(1, delta * 5));
        h.material.emissiveIntensity = THREE.MathUtils.damp(
          h.material.emissiveIntensity,
          h.baseEmissiveIntensity,
          5,
          delta,
        );
      }
    }

    // Smooth camera preset transition (exponential damping)
    if (activeCamGoal && !isUserDragging) {
      camera.position.x = THREE.MathUtils.damp(camera.position.x, activeCamGoal.pos.x, 4.5, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, activeCamGoal.pos.y, 4.5, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, activeCamGoal.pos.z, 4.5, delta);
      controls.target.x = THREE.MathUtils.damp(controls.target.x, activeCamGoal.target.x, 5, delta);
      controls.target.y = THREE.MathUtils.damp(controls.target.y, activeCamGoal.target.y, 5, delta);
      controls.target.z = THREE.MathUtils.damp(controls.target.z, activeCamGoal.target.z, 5, delta);

      if (
        camera.position.distanceTo(activeCamGoal.pos) < 0.025 &&
        controls.target.distanceTo(activeCamGoal.target) < 0.02
      ) {
        activeCamGoal = null;
      }
    } else if (state.autoOrbit && !isUserDragging && !isSoftwareGl) {
      // Subtle cinematic orbit around the ventilator (matching reference video feel)
      const orbitSpeed = 0.14 * delta;
      const offsetX = camera.position.x - controls.target.x;
      const offsetZ = camera.position.z - controls.target.z;
      const cos = Math.cos(orbitSpeed);
      const sin = Math.sin(orbitSpeed);
      camera.position.x = controls.target.x + offsetX * cos - offsetZ * sin;
      camera.position.z = controls.target.z + offsetX * sin + offsetZ * cos;
    }

    controls.update();
    renderer.render(scene, camera);
    projectMarkers(performance.now());

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  }

  tick();

  return {
    updateState(next: VentilatorSceneState) {
      state = { ...next };
    },
    setCameraPreset(preset: CameraPresetId) {
      const cfg = CAMERA_PRESETS[preset];
      activeCamGoal = {
        pos: new THREE.Vector3(...cfg.pos),
        target: new THREE.Vector3(...cfg.target),
      };
    },
    focusRegion(region: TwinRegion | null) {
      if (!region) {
        const cfg = CAMERA_PRESETS.iso;
        activeCamGoal = {
          pos: new THREE.Vector3(...cfg.pos),
          target: new THREE.Vector3(...cfg.target),
        };
        return;
      }
      const spec = markerSpecs.find((m) => m.region === region);
      const offset = REGION_CAMERA_OFFSET[region];
      const anchor = spec ? spec.anchor : new THREE.Vector3(0, 1.1, 0);
      activeCamGoal = {
        pos: new THREE.Vector3(...offset),
        target: anchor.clone(),
      };
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      controls.dispose();
      envRT.dispose();
      gridTex.dispose();
      platformTex.dispose();
      contactTex.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      renderer.dispose();
    },
  };
}
