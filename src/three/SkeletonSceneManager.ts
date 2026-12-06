import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { BONE_MAP, REGIONS, type BoneRegionId } from '../data/bonesData';
import { createProceduralTextures, type BoneTextureSet } from './boneTextures';
import { buildHumanSkeleton, type BoneSide, type SkeletonRig } from './skeletonBuilder';

export type { BoneSide };
export type VisualStyleMode = 'natural' | 'regional' | 'xray';
export type AnimationMode = 'idle' | 'breathing' | 'articulation' | 'gait';
export type NavigationMode = 'rotate' | 'pan';
export type BoneViewAngle =
  | 'current'
  | 'iso'
  | 'anterior'
  | 'posterior'
  | 'lateral_r'
  | 'lateral_l'
  | 'superior'
  | 'inferior';

export interface ScreenAnchor {
  x: number;
  y: number;
  visible: boolean;
}

export interface SceneCallbacks {
  onSelectBone: (boneId: string | null, side?: BoneSide) => void;
  onHoverBone: (boneId: string | null, side?: BoneSide) => void;
  onProjectedAnchor?: (anchor: ScreenAnchor | null) => void;
  onContextLost?: (lost: boolean) => void;
  onReady?: () => void;
}

// Reusable math scratch objects (Zero GC in render loop)
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _v3 = new THREE.Vector3();
const _box = new THREE.Box3();
const _subBox = new THREE.Box3();
const _emissiveSelected = new THREE.Color(0x14b8a6);
const _emissiveHover = new THREE.Color(0xd97706);
const _emissiveXray = new THREE.Color(0x0ea5e9);
const _emissiveZero = new THREE.Color(0x000000);
const _xrayColor = new THREE.Color(0x7dd3fc);

function wrapPhaseDist(u: number, center: number): number {
  let d = u - center;
  if (d > 0.5) d -= 1;
  if (d < -0.5) d += 1;
  return d;
}

/**
 * Physiological respiratory airflow curve (u in [0, 1)):
 * ~42% active inspiration, ~46% passive elastic recoil expiration, ~12% end-expiratory rest.
 */
function physiologicalBreath(u: number): number {
  if (u < 0.42) {
    return 0.5 - 0.5 * Math.cos(Math.PI * (u / 0.42));
  }
  if (u < 0.88) {
    const exp = 0.5 + 0.5 * Math.cos(Math.PI * ((u - 0.42) / 0.46));
    return Math.pow(exp, 1.2);
  }
  return 0;
}

/**
 * Normal human gait hip sagittal rotation (rad): negative = flexion, positive = extension.
 */
function gaitHipRotX(u: number): number {
  const w = u * Math.PI * 2;
  return -0.09 - 0.34 * Math.cos(w - 0.22) - 0.045 * Math.cos(2 * w - 0.45);
}

/**
 * Double-peak human knee flexion curve (rad): positive = flexion.
 * Peak 1 (~15 deg) at loading response (u=0.13); Peak 2 (~56 deg) at mid-swing (u=0.72).
 */
function gaitKneeRotX(u: number): number {
  const dLoad = wrapPhaseDist(u, 0.13) / 0.09;
  const dSwing = wrapPhaseDist(u, 0.72) / 0.125;
  return 0.045 + 0.22 * Math.exp(-dLoad * dLoad) + 0.94 * Math.exp(-dSwing * dSwing);
}

/**
 * Human ankle sagittal kinematics (rad): negative = dorsiflexion, positive = plantarflexion.
 * Captures heel-strike dorsiflexion, foot-flat, tibial progression, push-off, and swing clearance.
 */
function gaitAnkleRotX(u: number): number {
  const dFlat = wrapPhaseDist(u, 0.08) / 0.055;
  const dRoll = wrapPhaseDist(u, 0.37) / 0.105;
  const dPush = wrapPhaseDist(u, 0.57) / 0.072;
  const dClear = wrapPhaseDist(u, 0.78) / 0.11;
  return (
    -0.03 +
    0.12 * Math.exp(-dFlat * dFlat) -
    0.16 * Math.exp(-dRoll * dRoll) +
    0.35 * Math.exp(-dPush * dPush) -
    0.13 * Math.exp(-dClear * dClear)
  );
}

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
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

export class SkeletonSceneManager {
  private container: HTMLElement;
  private callbacks: SceneCallbacks;
  private isSoftwareGl: boolean;
  private isMobileProfile: boolean;
  private readyNotified = false;
  private lastAppliedXray = false;

  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private textures: BoneTextureSet;
  private skeleton: SkeletonRig;

  private raycaster = new THREE.Raycaster();
  private pointerNDC = new THREE.Vector2();
  private pointerDownPos = new THREE.Vector2();
  private lastHoverRaycast = 0;

  private selectedBoneId: string | null = null;
  private selectedBoneSide: BoneSide | null = null;
  private hoveredBoneId: string | null = null;
  private hoveredBoneSide: BoneSide | null = null;
  private hiddenBoneIds = new Set<string>();
  private visualMode: VisualStyleMode = 'natural';
  private isolateSelected = false;
  private navigationMode: NavigationMode = 'rotate';
  private animationMode: AnimationMode = 'breathing';
  private animationSpeed = 1.0;
  private animationPaused = false;
  private autoRotate = false;

  private targetExplode = 0;
  private currentExplode = 0;

  private camTransitionActive = false;
  private hasUserMovedCamera = false;
  private camTargetPos = new THREE.Vector3(0.44, 1.02, 2.52);
  private camTargetLook = new THREE.Vector3(0, 0.83, 0);

  private clock = new THREE.Clock();
  private animElapsed = 0;
  private glowPhase = 0;
  private frameId = 0;
  private initResizeRaf = 0;
  private renderBusy = false;
  private renderDirty = false;
  private disposed = false;
  private resizeObserver: ResizeObserver | null = null;
  private lastViewportW = 0;
  private lastViewportH = 0;

  private pedestalMesh: THREE.Mesh;
  private shadowPlane: THREE.Mesh;
  private envRenderTarget: THREE.WebGLRenderTarget;

  constructor(container: HTMLElement, callbacks: SceneCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();

    const { width, height } = this.measureContainer();
    this.lastViewportW = width;
    this.lastViewportH = height;
    const isNarrowOrCoarse =
      width < 768 || (typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches);
    this.isMobileProfile = Boolean(isNarrowOrCoarse);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, this.isMobileProfile ? 1.5 : 2),
    );
    this.renderer.setSize(width, height, true);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.touchAction = 'none';
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    const bgHex = 0x0b111a;
    this.scene.background = new THREE.Color(bgHex);
    this.scene.fog = new THREE.FogExp2(bgHex, 0.045);

    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.envRenderTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRenderTarget.texture;
    this.scene.environmentIntensity = 0.88;
    pmremGenerator.dispose();

    const aspect = width / height;
    this.camera = new THREE.PerspectiveCamera(42, aspect, 0.02, 30);
    this.computeRegionCameraPose('full', aspect, this.camTargetLook, this.camTargetPos);
    this.camera.position.copy(this.camTargetPos);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.copy(this.camTargetLook);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.08;
    this.controls.screenSpacePanning = true;
    this.controls.rotateSpeed = 0.85;
    this.controls.zoomSpeed = 1.18;
    this.controls.panSpeed = 0.95;
    this.controls.minDistance = 0.08;
    this.controls.maxDistance = 6.2;
    this.controls.maxPolarAngle = Math.PI * 0.94;
    this.controls.minPolarAngle = 0.04;
    this.controls.autoRotateSpeed = 1.25;
    this.controls.update();
    this.applyNavigationModeToControls();

    this.controls.addEventListener('start', () => {
      this.camTransitionActive = false;
      this.hasUserMovedCamera = true;
    });
    this.controls.addEventListener('change', () => {
      this.updateProjectedAnchor();
      this.requestRender();
    });

    // Studio 4-Light + Softbox Medical Specimen Rig
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.6);
    this.scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1db, 2.25);
    keyLight.position.set(2.1, 3.5, 2.6);
    keyLight.castShadow = !this.isSoftwareGl;
    const shadowRes = this.isSoftwareGl || isNarrowOrCoarse ? 1024 : 2048;
    keyLight.shadow.mapSize.set(shadowRes, shadowRes);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 9;
    keyLight.shadow.camera.left = -1.2;
    keyLight.shadow.camera.right = 1.2;
    keyLight.shadow.camera.top = 2.2;
    keyLight.shadow.camera.bottom = -0.5;
    keyLight.shadow.bias = -0.00028;
    keyLight.shadow.normalBias = 0.012;
    this.scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x93c5fd, isNarrowOrCoarse ? 0.95 : 0.78);
    fillLight.position.set(-2.4, 1.8, 1.6);
    this.scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0x5eead4, 1.08);
    rimLight.position.set(-0.6, 2.4, -2.5);
    this.scene.add(rimLight);

    const bounceLight = new THREE.DirectionalLight(0xfef3c7, isNarrowOrCoarse ? 0.52 : 0.38);
    bounceLight.position.set(0.2, -1.2, 2.2);
    this.scene.add(bounceLight);

    const glCtx = this.renderer.getContext();
    const supportsFloatLinear = Boolean(glCtx.getExtension('OES_texture_float_linear'));
    if (!this.isSoftwareGl && !isNarrowOrCoarse && supportsFloatLinear) {
      RectAreaLightUniformsLib.init();
      const softboxKey = new THREE.RectAreaLight(0xfff4e0, 1.65, 1.4, 2.4);
      softboxKey.position.set(1.85, 1.35, 1.9);
      softboxKey.lookAt(0, 1.0, 0);
      this.scene.add(softboxKey);

      const softboxCool = new THREE.RectAreaLight(0xbae6fd, 0.95, 1.2, 2.0);
      softboxCool.position.set(-1.95, 1.15, 1.35);
      softboxCool.lookAt(0, 0.95, 0);
      this.scene.add(softboxCool);
    }

    this.textures = createProceduralTextures(this.renderer, { lowPower: this.isMobileProfile });
    this.skeleton = buildHumanSkeleton(this.textures, { isMobileProfile: this.isMobileProfile });
    this.skeleton.root.position.y = -0.015;
    this.scene.add(this.skeleton.root);

    const pedGeo = new THREE.CylinderGeometry(0.68, 0.72, 0.028, 64);
    const pedMat = new THREE.MeshStandardMaterial({
      map: this.textures.pedestalMap,
      roughness: 0.55,
      metalness: 0.25,
    });
    this.pedestalMesh = new THREE.Mesh(pedGeo, pedMat);
    this.pedestalMesh.position.y = -0.014;
    this.pedestalMesh.receiveShadow = true;
    this.scene.add(this.pedestalMesh);

    const shadowGeo = new THREE.PlaneGeometry(0.95, 0.95);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: this.textures.contactShadowMap,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    });
    this.shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    this.shadowPlane.position.y = 0.002;
    this.scene.add(this.shadowPlane);

    this.raycaster.layers.set(1);

    if (!this.isSoftwareGl && !isNarrowOrCoarse) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.applyVisibilityAndAppearance();
    this.startLoop();

    // Sync after first browser layout paint in case mobile viewport/iframe settles asynchronously
    this.initResizeRaf = requestAnimationFrame(() => {
      if (!this.disposed) {
        this.handleResize(true);
      }
    });
  }

  private measureContainer(): { width: number; height: number } {
    const rect = this.container.getBoundingClientRect();
    const rawW = rect.width || this.container.clientWidth || window.innerWidth || 1;
    const rawH = rect.height || this.container.clientHeight || window.innerHeight || 1;
    return {
      width: Math.max(1, Math.round(rawW)),
      height: Math.max(1, Math.round(rawH)),
    };
  }

  private computeRegionCameraPose(
    regionId: BoneRegionId | 'full' | 'lateral' | 'posterior',
    aspect: number,
    outLook: THREE.Vector3,
    outPos: THREE.Vector3,
  ) {
    const safeAspect = Math.max(0.36, aspect);
    const isPortrait = safeAspect < 0.85;
    const isWideShort = safeAspect > 1.7 && this.lastViewportH > 0 && this.lastViewportH < 520;
    const fovHalfRad = THREE.MathUtils.degToRad(this.camera.fov * 0.5);
    const tanHalf = Math.tan(fovHalfRad);

    if (regionId === 'full' || regionId === 'lateral' || regionId === 'posterior') {
      const targetHeight = 1.74;
      const targetWidth = regionId === 'lateral' ? 0.52 : 0.72;
      const fillRatio = isPortrait ? 0.8 : isWideShort ? 0.78 : 0.78;
      const distForHeight = targetHeight / fillRatio / (2 * tanHalf);
      const distForWidth = targetWidth / (2 * tanHalf * safeAspect);
      const dist = THREE.MathUtils.clamp(Math.max(distForHeight, distForWidth), 2.38, 3.6);
      const lookY = isPortrait ? 0.84 : 0.83;
      outLook.set(0, lookY, 0);

      if (regionId === 'lateral') {
        outPos.set(dist, lookY + 0.12, 0.22);
      } else if (regionId === 'posterior') {
        outPos.set(-0.24, lookY + 0.14, -dist);
      } else {
        outPos.set(isPortrait ? 0.22 : 0.42, lookY + 0.16, dist);
      }
      return;
    }

    const reg = REGIONS.find((r) => r.id === regionId);
    if (!reg) return;
    const narrowScale = isPortrait ? Math.min(1.45, 0.88 / safeAspect) : 1.0;
    outLook.set(...reg.cameraTarget);
    outPos.set(
      reg.cameraTarget[0] + reg.cameraOffset[0] * narrowScale,
      reg.cameraTarget[1] + reg.cameraOffset[1] * narrowScale,
      reg.cameraTarget[2] + reg.cameraOffset[2] * narrowScale,
    );
  }

  private bindEvents() {
    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', this.handlePointerDown);
    dom.addEventListener('pointerup', this.handlePointerUp);
    dom.addEventListener('dblclick', this.handleDoubleClick);
    dom.addEventListener('pointermove', this.handlePointerMove);
    dom.addEventListener('webglcontextlost', this.handleContextLost);
    dom.addEventListener('webglcontextrestored', this.handleContextRestored);
    window.addEventListener('resize', this.onWindowResize);
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.handleResize());
      this.resizeObserver.observe(this.container);
    }
  }

  private unbindEvents() {
    const dom = this.renderer.domElement;
    dom.removeEventListener('pointerdown', this.handlePointerDown);
    dom.removeEventListener('pointerup', this.handlePointerUp);
    dom.removeEventListener('dblclick', this.handleDoubleClick);
    dom.removeEventListener('pointermove', this.handlePointerMove);
    dom.removeEventListener('webglcontextlost', this.handleContextLost);
    dom.removeEventListener('webglcontextrestored', this.handleContextRestored);
    window.removeEventListener('resize', this.onWindowResize);
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
  }

  private handleVisibilityChange = () => {
    if (document.hidden) {
      cancelAnimationFrame(this.frameId);
      clearTimeout(this.frameId);
      this.frameId = 0;
    } else if (!this.disposed) {
      this.clock.getDelta();
      if (this.hasActiveMotion()) {
        this.startLoop();
      } else {
        this.requestRender();
      }
    }
  };

  private onWindowResize = () => {
    this.handleResize();
  };

  private handleContextLost = (e: Event) => {
    e.preventDefault();
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.callbacks.onContextLost?.(true);
  };

  private handleContextRestored = () => {
    this.callbacks.onContextLost?.(false);
    this.requestRender();
    this.startLoop();
  };

  private updateNDC(e: MouseEvent | PointerEvent) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  private handlePointerDown = (e: PointerEvent) => {
    this.pointerDownPos.set(e.clientX, e.clientY);
  };

  private handlePointerUp = (e: PointerEvent) => {
    const dist = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
    if (dist > 8) return;

    this.updateNDC(e);
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);
    const hits = this.raycaster
      .intersectObjects(this.skeleton.selectableMeshes, false)
      .filter((h) => h.object.visible);

    if (hits.length > 0) {
      const boneId = hits[0].object.userData.boneId as string | undefined;
      const side = (hits[0].object.userData.side as BoneSide | undefined) ?? 'midline';
      if (boneId) {
        const camDist = this.camera.position.distanceTo(this.controls.target);
        this.setSelectedBone(boneId, camDist > 1.55, side);
        this.callbacks.onSelectBone(boneId, side);
        return;
      }
    }
    if (this.selectedBoneId && !this.isolateSelected) {
      this.setSelectedBone(null, false, null);
      this.callbacks.onSelectBone(null);
    }
  };

  private handleDoubleClick = (e: MouseEvent) => {
    this.updateNDC(e);
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);
    const hits = this.raycaster
      .intersectObjects(this.skeleton.selectableMeshes, false)
      .filter((h) => h.object.visible);
    if (hits.length > 0) {
      const boneId = hits[0].object.userData.boneId as string | undefined;
      const side = (hits[0].object.userData.side as BoneSide | undefined) ?? 'midline';
      if (boneId) {
        this.setSelectedBone(boneId, true, side);
        this.callbacks.onSelectBone(boneId, side);
      }
    }
  };

  private handlePointerMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    const now = performance.now();
    if (now - this.lastHoverRaycast < 45) return;
    this.lastHoverRaycast = now;

    this.updateNDC(e);
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);
    const hits = this.raycaster
      .intersectObjects(this.skeleton.selectableMeshes, false)
      .filter((h) => h.object.visible);

    const nextHover = hits.length > 0 ? ((hits[0].object.userData.boneId as string) ?? null) : null;
    const nextSide = hits.length > 0 ? ((hits[0].object.userData.side as BoneSide | undefined) ?? 'midline') : null;
    if (nextHover !== this.hoveredBoneId || nextSide !== this.hoveredBoneSide) {
      this.hoveredBoneId = nextHover;
      this.hoveredBoneSide = nextSide;
      this.renderer.domElement.style.cursor = nextHover ? 'pointer' : this.navigationMode === 'pan' ? 'move' : 'grab';
      this.applyVisibilityAndAppearance();
      this.callbacks.onHoverBone(nextHover, nextSide ?? undefined);
      this.requestRender();
    }
  };

  public handleResize = (refitFullIfInitial = false) => {
    if (this.disposed) return;
    const { width, height } = this.measureContainer();
    if (!refitFullIfInitial && width === this.lastViewportW && height === this.lastViewportH) {
      return;
    }
    this.lastViewportW = width;
    this.lastViewportH = height;
    const aspect = width / height;
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, this.isMobileProfile ? 1.5 : 2),
    );
    this.renderer.setSize(width, height, true);

    if ((refitFullIfInitial || !this.hasUserMovedCamera) && !this.selectedBoneId && !this.camTransitionActive) {
      this.computeRegionCameraPose('full', aspect, this.camTargetLook, this.camTargetPos);
      this.camera.position.copy(this.camTargetPos);
      this.controls.target.copy(this.camTargetLook);
      this.controls.update();
    }

    this.updateProjectedAnchor();
    this.requestRender();
  };

  // ======================== LIVE BOUNDING BOX HELPER ========================

  private getLiveBoneBounds(boneId: string, outCenter: THREE.Vector3): { radius: number; found: boolean } {
    this.skeleton.root.updateMatrixWorld(true);
    const meshes = this.skeleton.meshesByBoneId.get(boneId);
    if (!meshes || meshes.length === 0) {
      const info = BONE_MAP[boneId];
      if (info) {
        outCenter.set(...info.focusTarget);
        return { radius: info.focusDistance * 0.4, found: true };
      }
      return { radius: 0.25, found: false };
    }

    const sideFiltered =
      this.selectedBoneSide && this.selectedBoneSide !== 'midline'
        ? meshes.filter((m) => m.userData.side === this.selectedBoneSide)
        : meshes;
    const targetMeshes = sideFiltered.length > 0 ? sideFiltered : meshes;

    _box.makeEmpty();
    for (const m of targetMeshes) {
      _subBox.setFromObject(m);
      if (!_subBox.isEmpty()) {
        _box.union(_subBox);
      }
    }
    if (_box.isEmpty()) {
      const info = BONE_MAP[boneId];
      if (info) outCenter.set(...info.focusTarget);
      return { radius: 0.25, found: true };
    }

    _box.getCenter(outCenter);
    _box.getSize(_v3);
    const maxDim = Math.max(_v3.x, _v3.y, _v3.z);
    return { radius: Math.max(0.05, maxDim), found: true };
  }

  // ======================== PUBLIC STATE SETTERS ========================

  public setNavigationMode(mode: NavigationMode) {
    this.navigationMode = mode;
    this.applyNavigationModeToControls();
    this.renderer.domElement.style.cursor = mode === 'pan' ? 'move' : 'grab';
  }

  private applyNavigationModeToControls() {
    if (this.navigationMode === 'pan') {
      this.controls.touches = {
        ONE: THREE.TOUCH.PAN,
        TWO: THREE.TOUCH.DOLLY_ROTATE,
      };
      this.controls.mouseButtons = {
        LEFT: THREE.MOUSE.PAN,
        MIDDLE: THREE.MOUSE.DOLLY,
        RIGHT: THREE.MOUSE.ROTATE,
      };
    } else {
      this.controls.touches = {
        ONE: THREE.TOUCH.ROTATE,
        TWO: THREE.TOUCH.DOLLY_PAN,
      };
      this.controls.mouseButtons = {
        LEFT: THREE.MOUSE.ROTATE,
        MIDDLE: THREE.MOUSE.DOLLY,
        RIGHT: THREE.MOUSE.PAN,
      };
    }
  }

  public panStep(dx: number, dy: number) {
    // Shift camera and target vertically or horizontally in screen-space
    const dist = Math.max(0.2, this.camera.position.distanceTo(this.controls.target));
    const step = dist * 0.16;
    _v1.set(0, 1, 0).applyQuaternion(this.camera.quaternion).normalize().multiplyScalar(dy * step);
    _v2.set(1, 0, 0).applyQuaternion(this.camera.quaternion).normalize().multiplyScalar(dx * step);
    _v3.copy(_v1).add(_v2);

    this.camTargetLook.copy(this.controls.target).add(_v3);
    this.camTargetPos.copy(this.camera.position).add(_v3);
    this.camTransitionActive = true;
    this.requestRender();
  }

  public setSelectedBone(boneId: string | null, focusCamera = true, side: BoneSide | null = null) {
    this.selectedBoneId = boneId;
    this.selectedBoneSide = boneId ? side : null;
    if (!boneId && this.isolateSelected) {
      this.isolateSelected = false;
    }
    this.applyVisibilityAndAppearance();
    if (boneId && focusCamera) {
      this.focusOnBone(boneId, this.isolateSelected ? 'iso' : 'current');
    }
    this.updateProjectedAnchor();
    this.requestRender();
  }

  public setHiddenBones(hiddenIds: string[]) {
    this.hiddenBoneIds = new Set(hiddenIds);
    this.applyVisibilityAndAppearance();
    this.updateProjectedAnchor();
    this.requestRender();
  }

  public focusOnBone(boneId: string, angle: BoneViewAngle = 'current') {
    const info = BONE_MAP[boneId];
    if (!info) return;

    const { radius, found } = this.getLiveBoneBounds(boneId, this.camTargetLook);
    if (!found) {
      this.camTargetLook.set(...info.focusTarget);
    }

    const portraitBoost = this.camera.aspect < 0.85 ? Math.min(1.5, 0.88 / Math.max(0.42, this.camera.aspect)) : 1.0;
    const optimalDist = this.isolateSelected
      ? THREE.MathUtils.clamp(radius * 2.35 * portraitBoost, 0.18, Math.max(0.28, info.focusDistance * 0.96 * portraitBoost))
      : THREE.MathUtils.clamp(Math.max(info.focusDistance, radius * 1.95) * portraitBoost, 0.18, 1.55);

    if (angle === 'current') {
      _v1.subVectors(this.camera.position, this.controls.target);
      if (_v1.lengthSq() < 0.001) {
        _v1.set(0.35, 0.15, 1);
      }
      _v1.normalize().multiplyScalar(optimalDist);
    } else {
      switch (angle) {
        case 'anterior':
          _v1.set(0, 0.05, 1);
          break;
        case 'posterior':
          _v1.set(0, 0.05, -1);
          break;
        case 'lateral_r':
          _v1.set(1, 0.06, 0.05);
          break;
        case 'lateral_l':
          _v1.set(-1, 0.06, 0.05);
          break;
        case 'superior':
          _v1.set(0.05, 1, 0.15);
          break;
        case 'inferior':
          _v1.set(0.05, -0.95, 0.25);
          break;
        case 'iso':
        default:
          _v1.set(0.55, 0.28, 0.88);
          break;
      }
      _v1.normalize().multiplyScalar(optimalDist);
    }

    this.camTargetPos.copy(this.camTargetLook).add(_v1);
    if (!this.isolateSelected) {
      this.camTargetPos.y = Math.max(0.1, this.camTargetPos.y);
    }
    this.camTransitionActive = true;
    this.requestRender();
  }

  public focusRegion(regionId: BoneRegionId | 'full' | 'lateral' | 'posterior') {
    this.hasUserMovedCamera = regionId !== 'full';
    this.computeRegionCameraPose(regionId, this.camera.aspect, this.camTargetLook, this.camTargetPos);
    this.camTransitionActive = true;
    this.requestRender();
  }

  public zoomStep(direction: 'in' | 'out') {
    _v1.subVectors(this.camera.position, this.controls.target);
    const dist = _v1.length();
    const factor = direction === 'in' ? 0.72 : 1.35;
    const nextDist = THREE.MathUtils.clamp(dist * factor, this.controls.minDistance, this.controls.maxDistance);
    _v1.normalize().multiplyScalar(nextDist);
    this.camTargetLook.copy(this.controls.target);
    this.camTargetPos.copy(this.controls.target).add(_v1);
    this.camTransitionActive = true;
    this.requestRender();
  }

  public setVisualMode(mode: VisualStyleMode) {
    this.visualMode = mode;
    this.applyVisibilityAndAppearance();
    this.requestRender();
  }

  public setIsolateSelected(isolate: boolean) {
    this.isolateSelected = isolate;
    this.applyVisibilityAndAppearance();
    if (isolate && this.selectedBoneId) {
      this.focusOnBone(this.selectedBoneId, 'iso');
    } else if (!isolate) {
      if (this.selectedBoneId) {
        this.focusOnBone(this.selectedBoneId, 'current');
      } else {
        this.focusRegion('full');
      }
    }
    this.updateProjectedAnchor();
    this.requestRender();
  }

  public setExplodeAmount(amount: number) {
    this.targetExplode = THREE.MathUtils.clamp(amount, 0, 1);
    this.requestRender();
  }

  public setAnimationMode(mode: AnimationMode) {
    this.animationMode = mode;
    this.resetPoseTargets();
    this.requestRender();
  }

  public setAnimationSpeed(speed: number) {
    this.animationSpeed = speed;
  }

  public setAnimationPaused(paused: boolean) {
    this.animationPaused = paused;
    this.requestRender();
  }

  public setAutoRotate(enabled: boolean) {
    this.autoRotate = enabled;
    this.controls.autoRotate = !this.isSoftwareGl && enabled;
    this.requestRender();
  }

  // ======================== VISIBILITY, APPEARANCE & MATERIALS ========================

  private applyVisibilityAndAppearance() {
    const isXray = this.visualMode === 'xray';
    const isRegional = this.visualMode === 'regional';
    const isSingleBoneMode = this.isolateSelected && this.selectedBoneId !== null;

    // 1. Update per-bone mesh visibility & raycast layer (supports hiding & pure single-bone isolation)
    this.skeleton.meshesByBoneId.forEach((meshes, boneId) => {
      const visible = isSingleBoneMode ? boneId === this.selectedBoneId : !this.hiddenBoneIds.has(boneId);
      for (const m of meshes) {
        m.visible = visible;
        if (visible) {
          m.layers.enable(1);
        } else {
          m.layers.disable(1);
        }
      }
    });

    this.skeleton.secondaryMeshesByBoneId.forEach((meshes, boneId) => {
      const visible = isSingleBoneMode ? boneId === this.selectedBoneId : !this.hiddenBoneIds.has(boneId);
      for (const m of meshes) {
        m.visible = visible;
      }
    });

    // Clean floating 3D studio backdrop when inspecting a single isolated bone
    this.pedestalMesh.visible = !isSingleBoneMode;
    this.shadowPlane.visible = !isSingleBoneMode;

    const xrayChanged = isXray !== this.lastAppliedXray;
    this.lastAppliedXray = isXray;

    // 2. Update PBR materials
    this.skeleton.materialsByBoneId.forEach((mat, boneId) => {
      const isSelected = boneId === this.selectedBoneId;
      const isHovered = boneId === this.hoveredBoneId;
      const realismUniform = mat.userData.uRealismStrength as { value: number } | undefined;

      if (isXray) {
        mat.color.copy(_xrayColor);
        mat.map = null;
        mat.normalMap = null;
        mat.roughnessMap = null;
        mat.vertexColors = false;
        mat.sheen = 0;
        mat.clearcoat = 0;
        if (realismUniform) realismUniform.value = 0.0;
        mat.transparent = true;
        mat.depthWrite = false;
        mat.opacity = isSelected ? 0.92 : isHovered ? 0.65 : 0.34;
        mat.roughness = 0.22;
        mat.emissive.copy(isSelected ? _emissiveSelected : isHovered ? _emissiveHover : _emissiveXray);
        mat.emissiveIntensity = isSelected ? 0.65 : isHovered ? 0.45 : 0.22;
      } else {
        mat.map = this.textures.boneColorMap;
        mat.normalMap = this.textures.boneNormalMap;
        mat.normalScale.set(1.35, 1.35);
        mat.roughnessMap = this.textures.boneRoughnessMap;
        mat.vertexColors = true;
        mat.sheen = this.isMobileProfile ? 0 : isSelected ? (isSingleBoneMode ? 0.36 : 0.72) : isHovered ? 0.48 : 0.24;
        mat.sheenColor.setHex(isSelected ? 0x5eead4 : isHovered ? 0xfbbf24 : 0xfff1d6);
        mat.clearcoat = this.isMobileProfile ? 0 : 0.24;
        mat.clearcoatRoughness = 0.38;
        if (realismUniform) realismUniform.value = isRegional ? 0.55 : 1.0;
        const baseColor = isRegional
          ? (mat.userData.regionalColor as THREE.Color)
          : (mat.userData.naturalColor as THREE.Color);
        mat.color.copy(baseColor);
        mat.roughness = 0.64;
        mat.transparent = false;
        mat.depthWrite = true;
        mat.opacity = 1.0;

        if (isSelected) {
          mat.emissive.copy(_emissiveSelected);
          this.applySelectedGlowIntensity(mat);
        } else if (isHovered) {
          mat.emissive.copy(_emissiveHover);
          mat.emissiveIntensity = 0.26;
        } else {
          mat.emissive.copy(_emissiveZero);
          mat.emissiveIntensity = 0;
        }
      }
      if (xrayChanged) {
        mat.needsUpdate = true;
      }
    });

    this.skeleton.cartilageMaterial.transparent = isXray;
    this.skeleton.cartilageMaterial.opacity = isXray ? 0.18 : 1.0;
    this.skeleton.cartilageMaterial.depthWrite = !isXray;
    this.skeleton.cartilageMaterial.clearcoat = isXray || this.isMobileProfile ? 0.0 : 0.72;

    this.skeleton.teethMaterial.vertexColors = !isXray;
    this.skeleton.teethMaterial.transparent = isXray;
    this.skeleton.teethMaterial.opacity = isXray ? 0.45 : 1.0;
    if (xrayChanged) {
      this.skeleton.teethMaterial.needsUpdate = true;
    }

    this.skeleton.cavityShadowMaterial.transparent = isXray;
    this.skeleton.cavityShadowMaterial.opacity = isXray ? 0.08 : 1.0;
  }

  private resetPoseTargets() {
    this.skeleton.ribs.forEach((r) => {
      r.group.rotation.x = r.baseRotX;
      r.group.rotation.z = r.baseRotZ;
    });
    this.skeleton.sternumGroup.position.z = 0.135 + this.currentExplode * 0.18;
    this.skeleton.sternumGroup.position.y = 1.275 - 0.94 + this.currentExplode * 0.03;
    this.skeleton.sternumGroup.rotation.set(0, 0, 0);
    this.skeleton.jawGroup.rotation.set(0, 0, 0);
    this.skeleton.skullGroup.rotation.set(0, 0, 0);
    this.skeleton.pelvisPivot.position.set(0, 0.9, 0);
    this.skeleton.pelvisPivot.rotation.set(0, 0, 0);
    this.skeleton.spineUpperPivot.rotation.set(0, 0, 0);
    this.skeleton.leftClaviclePivot.rotation.set(0, 0, 0);
    this.skeleton.rightClaviclePivot.rotation.set(0, 0, 0);
    this.skeleton.leftShoulderPivot.rotation.set(0, 0, -0.19);
    this.skeleton.rightShoulderPivot.rotation.set(0, 0, 0.19);
    this.skeleton.leftElbowPivot.rotation.set(0, 0, 0.05);
    this.skeleton.rightElbowPivot.rotation.set(0, 0, -0.05);
    this.skeleton.leftWristPivot.rotation.set(0, -0.25, 0);
    this.skeleton.rightWristPivot.rotation.set(0, 0.25, 0);
    this.skeleton.leftHipPivot.rotation.set(0, 0, 0);
    this.skeleton.rightHipPivot.rotation.set(0, 0, 0);
    this.skeleton.leftKneePivot.rotation.set(0, 0, 0);
    this.skeleton.rightKneePivot.rotation.set(0, 0, 0);
    this.skeleton.leftAnklePivot.rotation.set(0, 0, 0);
    this.skeleton.rightAnklePivot.rotation.set(0, 0, 0);
    this.skeleton.root.position.y = -0.015;
  }

  // ======================== 2D CALLOUT PROJECTION ========================

  private updateProjectedAnchor() {
    if (!this.callbacks.onProjectedAnchor) return;
    if (!this.selectedBoneId || this.hiddenBoneIds.has(this.selectedBoneId)) {
      this.callbacks.onProjectedAnchor(null);
      return;
    }

    const { found } = this.getLiveBoneBounds(this.selectedBoneId, _v1);
    if (!found) {
      this.callbacks.onProjectedAnchor(null);
      return;
    }

    _v2.copy(_v1).project(this.camera);
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    const x = ((_v2.x + 1) / 2) * width;
    const y = ((-_v2.y + 1) / 2) * height;
    const visible = _v2.z < 1 && x > 24 && x < width - 24 && y > 50 && y < height - 50;

    this.callbacks.onProjectedAnchor({ x, y, visible });
  }

  // ======================== RENDER LOOP & PACING ========================

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private applySelectedGlowIntensity(mat: THREE.MeshPhysicalMaterial) {
    const pulse = 0.5 + 0.5 * Math.sin(this.glowPhase * 3.1);
    if (this.visualMode === 'xray') {
      mat.emissiveIntensity = 0.52 + pulse * 0.34;
      mat.opacity = 0.86 + pulse * 0.12;
    } else if (this.isolateSelected) {
      mat.emissiveIntensity = 0.08 + pulse * 0.14;
    } else {
      mat.emissiveIntensity = 0.22 + pulse * 0.34;
    }
  }

  private updateSelectedBoneGlow() {
    if (!this.selectedBoneId) return;
    const mat = this.skeleton.materialsByBoneId.get(this.selectedBoneId);
    if (mat) {
      this.applySelectedGlowIntensity(mat);
    }
  }

  private hasActiveMotion(): boolean {
    return (
      this.selectedBoneId !== null ||
      (this.animationMode !== 'idle' && !this.animationPaused) ||
      this.autoRotate ||
      this.camTransitionActive ||
      Math.abs(this.currentExplode - this.targetExplode) > 0.0005
    );
  }

  private stepSimulation(dt: number) {
    if (!this.animationPaused) {
      this.animElapsed += dt * this.animationSpeed;
    }
    if (this.selectedBoneId !== null) {
      this.glowPhase += dt;
      this.updateSelectedBoneGlow();
    }
    const t = this.animElapsed;

    // 1. Exploded View smooth exponential damping
    if (Math.abs(this.currentExplode - this.targetExplode) > 0.0005) {
      this.currentExplode = THREE.MathUtils.damp(this.currentExplode, this.targetExplode, 7.5, dt);
      if (Math.abs(this.currentExplode - this.targetExplode) <= 0.0005) {
        this.currentExplode = this.targetExplode;
      }
      for (const part of this.skeleton.explodeParts) {
        part.object.position
          .copy(part.basePosition)
          .addScaledVector(part.explodeOffset, this.currentExplode);
      }
    }

    // 2. Camera Fly-to smooth damping
    if (this.camTransitionActive) {
      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, this.camTargetPos.x, 6.2, dt);
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, this.camTargetPos.y, 6.2, dt);
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, this.camTargetPos.z, 6.2, dt);

      this.controls.target.x = THREE.MathUtils.damp(this.controls.target.x, this.camTargetLook.x, 6.8, dt);
      this.controls.target.y = THREE.MathUtils.damp(this.controls.target.y, this.camTargetLook.y, 6.8, dt);
      this.controls.target.z = THREE.MathUtils.damp(this.controls.target.z, this.camTargetLook.z, 6.8, dt);

      if (
        this.camera.position.distanceToSquared(this.camTargetPos) < 0.00008 &&
        this.controls.target.distanceToSquared(this.camTargetLook) < 0.00004
      ) {
        this.camTransitionActive = false;
      }
    }

    // 3. Biomechanically Authentic Anatomical Animations
    if (!this.animationPaused) {
      if (this.animationMode === 'breathing') {
        const cycleU = ((t * 0.28) % 1 + 1) % 1;
        const breath = physiologicalBreath(cycleU);
        const microSway = Math.sin(t * 0.65) * 0.008;

        for (const r of this.skeleton.ribs) {
          // Upper ribs 1-6: stronger pump-handle anterior elevation; Lower ribs 7-10: stronger bucket-handle lateral expansion
          const isUpper = r.level <= 6;
          const pumpAmp = isUpper ? 0.052 - (r.level - 1) * 0.0018 : r.level <= 10 ? 0.034 : 0.018;
          const bucketAmp = isUpper ? 0.025 + r.level * 0.0015 : r.level <= 10 ? 0.048 : 0.028;
          r.group.rotation.x = r.baseRotX - breath * pumpAmp;
          r.group.rotation.z = r.baseRotZ + r.side * breath * bucketAmp;
        }

        this.skeleton.sternumGroup.position.z = 0.135 + this.currentExplode * 0.18 + breath * 0.013;
        this.skeleton.sternumGroup.position.y = 1.275 - 0.94 + this.currentExplode * 0.03 + breath * 0.0085;
        this.skeleton.sternumGroup.rotation.x = -breath * 0.032;

        // Subtle clavicular sternoclavicular elevation + thoracic extension during inspiration
        this.skeleton.rightClaviclePivot.rotation.z = breath * 0.038;
        this.skeleton.leftClaviclePivot.rotation.z = -breath * 0.038;
        this.skeleton.rightClaviclePivot.rotation.y = -breath * 0.014;
        this.skeleton.leftClaviclePivot.rotation.y = breath * 0.014;

        this.skeleton.spineUpperPivot.rotation.x = -breath * 0.022;
        this.skeleton.spineUpperPivot.rotation.z = microSway;
        this.skeleton.skullGroup.rotation.x = -breath * 0.018;
        this.skeleton.skullGroup.rotation.z = -microSway * 0.8;
        this.skeleton.jawGroup.rotation.x = breath * 0.022;

        this.skeleton.rightShoulderPivot.rotation.z = 0.19 + breath * 0.024;
        this.skeleton.leftShoulderPivot.rotation.z = -0.19 - breath * 0.024;
        this.skeleton.rightElbowPivot.rotation.x = -0.06 - breath * 0.025;
        this.skeleton.leftElbowPivot.rotation.x = -0.06 - breath * 0.025;
      } else if (this.animationMode === 'articulation') {
        const wave = Math.sin(t * 1.15);
        const wave2 = Math.sin(t * 1.15 + Math.PI);
        const pronateR = 0.5 + 0.5 * Math.sin(t * 1.15 - 0.7);
        const pronateL = 0.5 + 0.5 * Math.sin(t * 1.15 + Math.PI - 0.7);

        // Coordinated glenohumeral flexion/abduction + elbow flexion + radioulnar pronation/supination + wrist lag
        this.skeleton.rightShoulderPivot.rotation.x = -0.28 + wave * 0.34;
        this.skeleton.rightShoulderPivot.rotation.z = 0.22 + (wave + 1) * 0.11;
        this.skeleton.rightElbowPivot.rotation.x = -0.32 - Math.max(0, wave) * 0.62;
        this.skeleton.rightElbowPivot.rotation.y = pronateR * 0.36;
        this.skeleton.rightWristPivot.rotation.x = -wave * 0.22;
        this.skeleton.rightWristPivot.rotation.z = Math.cos(t * 1.15) * 0.08;
        this.skeleton.rightClaviclePivot.rotation.z = Math.max(0, wave) * 0.055;

        this.skeleton.leftShoulderPivot.rotation.x = -0.28 + wave2 * 0.34;
        this.skeleton.leftShoulderPivot.rotation.z = -0.22 - (wave2 + 1) * 0.11;
        this.skeleton.leftElbowPivot.rotation.x = -0.32 - Math.max(0, wave2) * 0.62;
        this.skeleton.leftElbowPivot.rotation.y = -pronateL * 0.36;
        this.skeleton.leftWristPivot.rotation.x = -wave2 * 0.22;
        this.skeleton.leftWristPivot.rotation.z = -Math.cos(t * 1.15) * 0.08;
        this.skeleton.leftClaviclePivot.rotation.z = -Math.max(0, wave2) * 0.055;

        // Alternating hip/knee/ankle ROM demonstration
        this.skeleton.rightHipPivot.rotation.x = wave2 * 0.22;
        this.skeleton.rightKneePivot.rotation.x = 0.04 + Math.max(0, -wave2) * 0.42;
        this.skeleton.rightAnklePivot.rotation.x = Math.sin(t * 1.15 - 0.6) * 0.16;

        this.skeleton.leftHipPivot.rotation.x = wave * 0.22;
        this.skeleton.leftKneePivot.rotation.x = 0.04 + Math.max(0, -wave) * 0.42;
        this.skeleton.leftAnklePivot.rotation.x = Math.sin(t * 1.15 + Math.PI - 0.6) * 0.16;

        // Cervical rotation (C1-C2 atlanto-axial), atlanto-occipital nod & TMJ opening
        this.skeleton.spineUpperPivot.rotation.y = wave * 0.065;
        this.skeleton.spineUpperPivot.rotation.x = Math.sin(t * 0.7) * 0.03;
        this.skeleton.skullGroup.rotation.y = Math.sin(t * 0.85) * 0.22;
        this.skeleton.skullGroup.rotation.x = Math.sin(t * 1.35) * 0.06;
        this.skeleton.jawGroup.rotation.x = (0.5 + 0.5 * Math.sin(t * 1.6)) * 0.11;
      } else if (this.animationMode === 'gait') {
        const phase = t * 2.85;
        const uR = ((phase / (Math.PI * 2)) % 1 + 1) % 1;
        const uL = (uR + 0.5) % 1;

        // Lower limbs: Perry's gait cycle kinematics (double-peak knee & heel-strike -> push-off ankle)
        this.skeleton.rightHipPivot.rotation.x = gaitHipRotX(uR);
        this.skeleton.leftHipPivot.rotation.x = gaitHipRotX(uL);

        this.skeleton.rightKneePivot.rotation.x = gaitKneeRotX(uR);
        this.skeleton.leftKneePivot.rotation.x = gaitKneeRotX(uL);

        this.skeleton.rightAnklePivot.rotation.x = gaitAnkleRotX(uR);
        this.skeleton.leftAnklePivot.rotation.x = gaitAnkleRotX(uL);

        // 3D Pelvic kinematics: axial yaw toward swing leg, coronal Trendelenburg list, vertical double-vault & lateral COM shift
        const sinPhase = Math.sin(phase);
        const cosPhase = Math.cos(phase);
        const pelvicYaw = -cosPhase * 0.085;
        const pelvicList = sinPhase * 0.048;

        this.skeleton.pelvisPivot.rotation.y = pelvicYaw;
        this.skeleton.pelvisPivot.rotation.z = pelvicList;
        this.skeleton.pelvisPivot.rotation.x = 0.045 + Math.abs(sinPhase) * 0.02;
        this.skeleton.pelvisPivot.position.y = 0.9 - 0.012 + -Math.cos(phase * 2) * 0.016;
        this.skeleton.pelvisPivot.position.x = sinPhase * 0.016;

        // Thoracic spine counter-rotation & upright stabilization
        this.skeleton.spineUpperPivot.rotation.y = -pelvicYaw * 1.15;
        this.skeleton.spineUpperPivot.rotation.z = -pelvicList * 0.72;
        this.skeleton.spineUpperPivot.rotation.x = 0.03;

        // Reciprocal arm swing (shoulder advances opposite leg) with elbow flexion & wrist follow-through
        const armSwingR = Math.cos(phase - 0.15);
        const armSwingL = -armSwingR;

        this.skeleton.rightShoulderPivot.rotation.x = armSwingR * 0.28 - 0.04;
        this.skeleton.rightShoulderPivot.rotation.z = 0.185;
        this.skeleton.rightElbowPivot.rotation.x = -0.22 - Math.max(0, -armSwingR) * 0.34;
        this.skeleton.rightWristPivot.rotation.x = Math.sin(phase - 0.5) * 0.11;
        this.skeleton.rightClaviclePivot.rotation.y = armSwingR * 0.035;

        this.skeleton.leftShoulderPivot.rotation.x = armSwingL * 0.28 - 0.04;
        this.skeleton.leftShoulderPivot.rotation.z = -0.185;
        this.skeleton.leftElbowPivot.rotation.x = -0.22 - Math.max(0, -armSwingL) * 0.34;
        this.skeleton.leftWristPivot.rotation.x = Math.sin(phase + Math.PI - 0.5) * 0.11;
        this.skeleton.leftClaviclePivot.rotation.y = armSwingL * 0.035;

        // Vestibular head stabilization (gaze stays forward despite pelvic/thoracic twist)
        this.skeleton.skullGroup.rotation.y = pelvicYaw * 0.45;
        this.skeleton.skullGroup.rotation.x = -0.025 + Math.cos(phase * 2) * 0.018;
      }
    }

    if (this.isSoftwareGl && this.autoRotate) {
      this.skeleton.root.rotation.y += dt * 0.35;
    }
  }

  private notifyReadyOnce() {
    if (!this.readyNotified) {
      this.readyNotified = true;
      this.callbacks.onReady?.();
    }
  }

  private startLoop() {
    this.clock.getDelta();
    const tick = () => {
      if (this.disposed || document.hidden) return;
      const dt = Math.min(0.05, this.clock.getDelta());

      if (this.hasActiveMotion()) {
        this.stepSimulation(dt);
        this.controls.update();
        this.renderer.render(this.scene, this.camera);
        this.notifyReadyOnce();
        this.updateProjectedAnchor();
        if (this.isSoftwareGl) {
          this.afterDraw(tick);
        } else {
          this.frameId = requestAnimationFrame(tick);
        }
      } else {
        this.frameId = 0;
      }
    };

    if (this.hasActiveMotion()) {
      this.frameId = requestAnimationFrame(tick);
    } else {
      this.requestRender();
    }
  }

  public requestRender() {
    if (this.disposed) return;

    if (this.hasActiveMotion() && this.frameId === 0) {
      this.startLoop();
      return;
    }

    if (this.renderBusy) {
      this.renderDirty = true;
      return;
    }
    this.renderBusy = true;
    this.frameId = requestAnimationFrame(() => {
      if (this.disposed) return;
      this.renderDirty = false;
      const dt = Math.min(0.05, this.clock.getDelta());
      this.stepSimulation(dt);
      this.controls.update();
      this.renderer.render(this.scene, this.camera);
      this.notifyReadyOnce();
      this.updateProjectedAnchor();

      const done = () => {
        this.renderBusy = false;
        if (this.renderDirty || this.hasActiveMotion()) {
          this.requestRender();
        } else {
          this.frameId = 0;
        }
      };

      if (this.isSoftwareGl) {
        this.afterDraw(done);
      } else {
        done();
      }
    });
  }

  public captureSnapshotDataUrl(): string {
    this.renderer.render(this.scene, this.camera);
    return this.renderer.domElement.toDataURL('image/png');
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    cancelAnimationFrame(this.initResizeRaf);
    clearTimeout(this.frameId);
    this.unbindEvents();
    this.controls.dispose();
    this.skeleton.dispose();
    this.textures.dispose();
    this.pedestalMesh.geometry.dispose();
    (this.pedestalMesh.material as THREE.Material).dispose();
    this.shadowPlane.geometry.dispose();
    (this.shadowPlane.material as THREE.Material).dispose();
    this.envRenderTarget.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
