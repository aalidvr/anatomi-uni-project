import * as THREE from 'three';
import { BONE_MAP, REGIONS } from '../data/bonesData';
import {
  createAuditoryOssicleGroup,
  createCranialShellGeometry,
  createLongBoneGeometry,
  createMandibleGroup,
  createMaxillaGeometry,
  createPelvisHalfGroup,
  createRibArcGeometry,
  createSacrumGeometry,
  createScapulaGroup,
  createShortBoneGeometry,
  createSternumGroup,
  createToothGeometry,
  createVariableTubeGeometry,
  createVertebraMeshGroup,
  finalizeBoneGeometry,
  mergeGroupSingleMaterial,
} from './boneGeometry';
import type { BoneTextureSet } from './boneTextures';

export type BoneSide = 'right' | 'left' | 'midline';

export interface SkeletonBuildOptions {
  isMobileProfile?: boolean;
}

const toAnatomicalSide = (side: 1 | -1): BoneSide => (side === -1 ? 'right' : 'left');

export interface BonePartEntry {
  object: THREE.Object3D;
  basePosition: THREE.Vector3;
  explodeOffset: THREE.Vector3;
}

export interface RibAnimationEntry {
  group: THREE.Group;
  side: 1 | -1;
  level: number;
  baseRotX: number;
  baseRotZ: number;
}

export interface SkeletonRig {
  root: THREE.Group;
  selectableMeshes: THREE.Mesh[];
  meshesByBoneId: Map<string, THREE.Mesh[]>;
  secondaryMeshesByBoneId: Map<string, THREE.Mesh[]>;
  materialsByBoneId: Map<string, THREE.MeshPhysicalMaterial>;
  cartilageMaterial: THREE.MeshPhysicalMaterial;
  teethMaterial: THREE.MeshPhysicalMaterial;
  cavityShadowMaterial: THREE.MeshStandardMaterial;
  explodeParts: BonePartEntry[];
  jawGroup: THREE.Group;
  skullGroup: THREE.Group;
  sternumGroup: THREE.Group;
  pelvisPivot: THREE.Group;
  leftClaviclePivot: THREE.Group;
  rightClaviclePivot: THREE.Group;
  ribs: RibAnimationEntry[];
  leftShoulderPivot: THREE.Group;
  rightShoulderPivot: THREE.Group;
  leftElbowPivot: THREE.Group;
  rightElbowPivot: THREE.Group;
  leftWristPivot: THREE.Group;
  rightWristPivot: THREE.Group;
  leftHipPivot: THREE.Group;
  rightHipPivot: THREE.Group;
  leftKneePivot: THREE.Group;
  rightKneePivot: THREE.Group;
  leftAnklePivot: THREE.Group;
  rightAnklePivot: THREE.Group;
  spineUpperPivot: THREE.Group;
  dispose: () => void;
}

const REGION_COLOR_MAP = new Map(REGIONS.map((r) => [r.id, new THREE.Color(r.colorHex)]));

/**
 * Injects seamless 3D object-space cortical osteon detail, subtle trabecular variation,
 * and warm calcium subsurface wrap-lighting into MeshPhysicalMaterial while sharing one GPU shader cache key.
 */
function enhanceBoneMaterialShader(mat: THREE.MeshPhysicalMaterial, isMobile: boolean) {
  const realismUniform = { value: 1.0 };
  mat.userData.uRealismStrength = realismUniform;
  mat.customProgramCacheKey = () => (isMobile ? 'osteon-pbr-mobile-v1' : 'osteon-pbr-v3');

  const colorSnippet = isMobile
    ? `#include <color_fragment>
if (uRealismStrength > 0.01) {
  float osteonGrain = boneNoise3(vBoneObjPos * vec3(220.0, 42.0, 220.0));
  float mineralTone = boneNoise3(vBoneObjPos * 34.0);
  float detailFactor = (osteonGrain * 0.65 + mineralTone * 0.35) - 0.5;
  diffuseColor.rgb *= 1.0 + detailFactor * 0.14 * uRealismStrength;
  vec3 warmMineral = vec3(0.93, 0.84, 0.70);
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * warmMineral, (1.0 - mineralTone) * 0.13 * uRealismStrength);
}`
    : `#include <color_fragment>
if (uRealismStrength > 0.01) {
  // Seamless 3D object-space cortical Haversian osteon grain & mineral micro-variation
  float osteonGrain = boneNoise3(vBoneObjPos * vec3(260.0, 48.0, 260.0));
  float lamellarGrain = boneNoise3(vBoneObjPos * vec3(84.0, 22.0, 84.0));
  float microPore = boneNoise3(vBoneObjPos * 480.0);
  float mineralTone = boneNoise3(vBoneObjPos * 34.0);
  float detailFactor = (osteonGrain * 0.45 + lamellarGrain * 0.22 + microPore * 0.18 + mineralTone * 0.15) - 0.5;
  diffuseColor.rgb *= 1.0 + detailFactor * 0.16 * uRealismStrength;
  // Subtle warm hydroxyapatite & marrow patina in porous zones
  vec3 warmMineral = vec3(0.93, 0.84, 0.70);
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * warmMineral, (1.0 - mineralTone) * 0.15 * uRealismStrength);
}`;

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uRealismStrength = realismUniform;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vBoneObjPos;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
vBoneObjPos = position;`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
uniform float uRealismStrength;
varying vec3 vBoneObjPos;
float boneHash3(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 7.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float boneNoise3(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(boneHash3(i + vec3(0,0,0)), boneHash3(i + vec3(1,0,0)), f.x),
        mix(boneHash3(i + vec3(0,1,0)), boneHash3(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(boneHash3(i + vec3(0,0,1)), boneHash3(i + vec3(1,0,1)), f.x),
        mix(boneHash3(i + vec3(0,1,1)), boneHash3(i + vec3(1,1,1)), f.x), f.y),
    f.z
  );
}`,
      )
      .replace('#include <color_fragment>', colorSnippet)
      .replace(
        '#include <dithering_fragment>',
        `if (uRealismStrength > 0.01) {
  // Calcium subsurface wrap translucency + soft periosteal rim warmth
  vec3 viewVec = normalize(vViewPosition);
  float grazing = pow(1.0 - clamp(abs(dot(normal, viewVec)), 0.0, 1.0), 2.25);
  float upLift = clamp(normal.y * 0.35 + 0.65, 0.35, 1.0);
  gl_FragColor.rgb += vec3(0.072, 0.048, 0.026) * grazing * upLift * uRealismStrength;
}
#include <dithering_fragment>`,
      );
  };
}

const NO_SHADOW_DETAIL_PREFIXES = [
  'ossicle_',
  'carpal_',
  'hand_phalanx_',
  'foot_phalanx_',
  'metacarpal_',
  'metatarsal_',
  'tarsal_navicular',
  'tarsal_cuboid',
  'tarsal_cuneiform',
  'hyoid',
  'coccyx',
];

export function buildHumanSkeleton(
  textures: BoneTextureSet,
  options: SkeletonBuildOptions = {},
): SkeletonRig {
  const isMobile = Boolean(options.isMobileProfile);
  const root = new THREE.Group();
  const selectableMeshes: THREE.Mesh[] = [];
  const meshesByBoneId = new Map<string, THREE.Mesh[]>();
  const secondaryMeshesByBoneId = new Map<string, THREE.Mesh[]>();
  const materialsByBoneId = new Map<string, THREE.MeshPhysicalMaterial>();
  const explodeParts: BonePartEntry[] = [];
  const geometriesToDispose: THREE.BufferGeometry[] = [];

  const cartilageMaterial = new THREE.MeshPhysicalMaterial({
    map: textures.cartilageColorMap,
    color: 0xbdd7e7,
    roughness: 0.32,
    metalness: 0.01,
    clearcoat: isMobile ? 0 : 0.72,
    clearcoatRoughness: 0.16,
    sheen: isMobile ? 0 : 0.35,
    sheenRoughness: 0.4,
    sheenColor: new THREE.Color(0xe0f2fe),
  });

  const teethMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xf7f4eb,
    vertexColors: true,
    roughness: 0.14,
    metalness: 0.0,
    clearcoat: isMobile ? 0 : 0.88,
    clearcoatRoughness: 0.1,
  });

  const cavityShadowMaterial = new THREE.MeshStandardMaterial({
    color: 0x100e0c,
    roughness: 0.95,
    metalness: 0.0,
  });

  function getBoneMaterial(boneId: string): THREE.MeshPhysicalMaterial {
    let mat = materialsByBoneId.get(boneId);
    if (!mat) {
      const info = BONE_MAP[boneId];
      const regColor = info ? REGION_COLOR_MAP.get(info.region) ?? new THREE.Color(0xeee7d5) : new THREE.Color(0xeee7d5);
      mat = new THREE.MeshPhysicalMaterial({
        map: textures.boneColorMap,
        normalMap: textures.boneNormalMap,
        normalScale: new THREE.Vector2(1.35, 1.35),
        roughnessMap: textures.boneRoughnessMap,
        color: 0xeee7d5,
        vertexColors: true,
        roughness: 0.64,
        metalness: 0.015,
        clearcoat: isMobile ? 0 : 0.24,
        clearcoatRoughness: 0.38,
        specularIntensity: 0.88,
        sheen: isMobile ? 0 : 0.24,
        sheenRoughness: 0.65,
        sheenColor: new THREE.Color(0xfff1d6),
      });
      enhanceBoneMaterialShader(mat, isMobile);
      mat.userData.naturalColor = new THREE.Color(0xeee7d5);
      mat.userData.regionalColor = regColor.clone().lerp(new THREE.Color(0xf4f0e6), 0.22);
      materialsByBoneId.set(boneId, mat);
    }
    return mat;
  }

  function registerBoneObject(
    obj: THREE.Object3D,
    boneId: string,
    explodeOffset: THREE.Vector3,
    isSecondary = false,
    boneSide: BoneSide = 'midline',
  ) {
    const isSmallDetailBone = NO_SHADOW_DETAIL_PREFIXES.some((p) => boneId.startsWith(p));
    obj.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow =
          !isSmallDetailBone &&
          mesh.material !== cavityShadowMaterial &&
          !(isMobile && (isSecondary || mesh.material === teethMaterial));
        mesh.receiveShadow = true;
        if (!isSecondary && mesh.material !== cartilageMaterial && mesh.material !== cavityShadowMaterial) {
          mesh.userData.boneId = boneId;
          mesh.userData.side = boneSide;
          mesh.layers.enable(1);
          selectableMeshes.push(mesh);
          const arr = meshesByBoneId.get(boneId) ?? [];
          arr.push(mesh);
          meshesByBoneId.set(boneId, arr);
        } else {
          mesh.userData.parentBoneId = boneId;
          mesh.layers.disable(1);
          const secArr = secondaryMeshesByBoneId.get(boneId) ?? [];
          secArr.push(mesh);
          secondaryMeshesByBoneId.set(boneId, secArr);
        }
        if (mesh.geometry && !geometriesToDispose.includes(mesh.geometry)) {
          geometriesToDispose.push(mesh.geometry);
        }
      }
    });

    explodeParts.push({
      object: obj,
      basePosition: obj.position.clone(),
      explodeOffset,
    });
  }

  // =========================================================================
  // 1. PELVIC GIRDLE + PUBIC SYMPHYSIS + SACRUM + COCCYX (Inside pelvisPivot)
  // =========================================================================
  const pelvisCenterY = 0.90;
  const pelvisPivot = new THREE.Group();
  pelvisPivot.position.set(0, pelvisCenterY, 0);
  root.add(pelvisPivot);

  for (const side of [1, -1] as const) {
    const anatomicalSide = toAnatomicalSide(side);
    const hipBone = createPelvisHalfGroup(side, getBoneMaterial('pelvis_coxal'));
    hipBone.position.set(0, 0, 0);
    pelvisPivot.add(hipBone);
    registerBoneObject(hipBone, 'pelvis_coxal', new THREE.Vector3(side * 0.14, 0, 0.03), false, anatomicalSide);

    const acetLabrumGeo = finalizeBoneGeometry(new THREE.TorusGeometry(0.0195, 0.0032, 8, 20));
    acetLabrumGeo.rotateY(side * Math.PI * 0.42);
    const acetLabrum = new THREE.Mesh(acetLabrumGeo, cartilageMaterial);
    acetLabrum.position.set(side * 0.097, -0.015, 0.014);
    pelvisPivot.add(acetLabrum);
    registerBoneObject(acetLabrum, 'pelvis_coxal', new THREE.Vector3(side * 0.14, 0, 0.03), true, anatomicalSide);
  }

  const symphGeo = createShortBoneGeometry(0.006, 0.017, 0.009, 31);
  const symphMesh = new THREE.Mesh(symphGeo, cartilageMaterial);
  symphMesh.position.set(0, 0.832 - pelvisCenterY, 0.052);
  pelvisPivot.add(symphMesh);
  registerBoneObject(symphMesh, 'pelvis_coxal', new THREE.Vector3(0, -0.02, 0.04), true);

  const sacrumGeo = createSacrumGeometry();
  const sacrumMesh = new THREE.Mesh(sacrumGeo, getBoneMaterial('sacrum'));
  sacrumMesh.position.set(0, 0.875 - pelvisCenterY, -0.056);
  sacrumMesh.rotation.x = 0.26;
  pelvisPivot.add(sacrumMesh);
  registerBoneObject(sacrumMesh, 'sacrum', new THREE.Vector3(0, -0.02, -0.11));

  const coccyxGroup = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const cGeo = new THREE.SphereGeometry(0.011 - i * 0.0025, 10, 8);
    cGeo.scale(1.1, 0.75, 0.8);
    const cm = new THREE.Mesh(finalizeBoneGeometry(cGeo), getBoneMaterial('coccyx'));
    cm.position.set(0, -i * 0.012, i * 0.003);
    coccyxGroup.add(cm);
  }
  mergeGroupSingleMaterial(coccyxGroup, getBoneMaterial('coccyx'));
  coccyxGroup.position.set(0, 0.805 - pelvisCenterY, -0.064);
  pelvisPivot.add(coccyxGroup);
  registerBoneObject(coccyxGroup, 'coccyx', new THREE.Vector3(0, -0.06, -0.13));

  // =========================================================================
  // 2. VERTEBRAL COLUMN (L5..C1) + INTERVERTEBRAL DISCS
  // =========================================================================
  const spineUpperPivot = new THREE.Group();
  spineUpperPivot.position.set(0, 0.94 - pelvisCenterY, -0.035);
  pelvisPivot.add(spineUpperPivot);

  function spineZAtY(y: number): number {
    if (y < 1.12) {
      const t = (y - 0.94) / 0.18;
      return -0.014 + Math.sin(t * Math.PI) * 0.024;
    } else if (y < 1.38) {
      const t = (y - 1.12) / 0.26;
      return -0.014 - Math.sin(t * Math.PI) * 0.036;
    } else {
      const t = (y - 1.38) / 0.12;
      return -0.012 + Math.sin(t * Math.PI) * 0.018;
    }
  }

  for (let i = 0; i < 5; i++) {
    const lLevel = 5 - i;
    const boneId = `lumbar_l${lLevel}`;
    const worldY = 0.955 + i * 0.034;
    const localY = worldY - 0.94;
    const z = spineZAtY(worldY);
    const v = createVertebraMeshGroup('lumbar', 1.04 - i * 0.03, getBoneMaterial(boneId), lLevel);
    v.position.set(0, localY, z);
    spineUpperPivot.add(v);
    registerBoneObject(v, boneId, new THREE.Vector3(0, (i - 2) * 0.015, -0.09));

    const discGeo = new THREE.CylinderGeometry(0.0215, 0.0215, 0.0088, 18);
    discGeo.scale(1.12, 1, 0.9);
    const disc = new THREE.Mesh(finalizeBoneGeometry(discGeo), cartilageMaterial);
    disc.position.set(0, localY - 0.016, z);
    spineUpperPivot.add(disc);
    registerBoneObject(disc, boneId, new THREE.Vector3(0, (i - 2) * 0.015, -0.09), true);
  }

  const thoracicPositions: THREE.Vector3[] = [];
  for (let i = 0; i < 12; i++) {
    const tIndex = 12 - i;
    const boneId = `thoracic_t${tIndex}`;
    const worldY = 1.125 + i * 0.023;
    const localY = worldY - 0.94;
    const z = spineZAtY(worldY);
    const scale = 1.08 - (i / 11) * 0.24;
    const v = createVertebraMeshGroup('thoracic', scale, getBoneMaterial(boneId), tIndex);
    v.position.set(0, localY, z);
    spineUpperPivot.add(v);
    registerBoneObject(v, boneId, new THREE.Vector3(0, 0.02 + i * 0.006, -0.1));
    thoracicPositions[tIndex] = new THREE.Vector3(0, localY, z);

    const discGeo = new THREE.CylinderGeometry(0.0162 * scale, 0.0162 * scale, 0.0056, 16);
    discGeo.scale(1.1, 1, 0.9);
    const disc = new THREE.Mesh(finalizeBoneGeometry(discGeo), cartilageMaterial);
    disc.position.set(0, localY - 0.011, z);
    spineUpperPivot.add(disc);
    registerBoneObject(disc, boneId, new THREE.Vector3(0, 0.02 + i * 0.006, -0.1), true);
  }

  for (let i = 0; i < 5; i++) {
    const cLevel = 7 - i;
    const boneId = `cervical_c${cLevel}`;
    const worldY = 1.40 + i * 0.016;
    const localY = worldY - 0.94;
    const z = spineZAtY(worldY);
    const v = createVertebraMeshGroup('cervical', 1.0 - i * 0.04, getBoneMaterial(boneId), cLevel);
    v.position.set(0, localY, z);
    spineUpperPivot.add(v);
    registerBoneObject(v, boneId, new THREE.Vector3(0, 0.06 + i * 0.01, -0.07));
  }

  const c2 = createVertebraMeshGroup('c2', 0.92, getBoneMaterial('cervical_c2'), 2);
  c2.position.set(0, 1.478 - 0.94, spineZAtY(1.478));
  spineUpperPivot.add(c2);
  registerBoneObject(c2, 'cervical_c2', new THREE.Vector3(0, 0.11, -0.05));

  const c1 = createVertebraMeshGroup('c1', 0.95, getBoneMaterial('cervical_c1'), 1);
  c1.position.set(0, 1.498 - 0.94, spineZAtY(1.498));
  spineUpperPivot.add(c1);
  registerBoneObject(c1, 'cervical_c1', new THREE.Vector3(0, 0.13, -0.04));

  const hyoidCurve = [
    new THREE.Vector3(-0.022, 0, -0.018),
    new THREE.Vector3(-0.014, -0.002, 0.005),
    new THREE.Vector3(0, -0.003, 0.012),
    new THREE.Vector3(0.014, -0.002, 0.005),
    new THREE.Vector3(0.022, 0, -0.018),
  ];
  const hyoidGeo = createVariableTubeGeometry(hyoidCurve, 20, 10, (t) => ({
    rx: 0.0025 + Math.sin(t * Math.PI) * 0.0015,
    ry: 0.0032 + Math.sin(t * Math.PI) * 0.0018,
  }));
  const hyoidMesh = new THREE.Mesh(hyoidGeo, getBoneMaterial('hyoid'));
  hyoidMesh.position.set(0, 1.448 - 0.94, 0.068);
  spineUpperPivot.add(hyoidMesh);
  registerBoneObject(hyoidMesh, 'hyoid', new THREE.Vector3(0, 0.06, 0.14));

  // =========================================================================
  // 3. THORACIC CAGE (STERNUM + 12 INDIVIDUAL PAIRS OF RIBS + COSTAL CARTILAGES)
  // =========================================================================
  const sternumGroup = createSternumGroup(getBoneMaterial('sternum'));
  sternumGroup.position.set(0, 1.275 - 0.94, 0.135);
  spineUpperPivot.add(sternumGroup);
  registerBoneObject(sternumGroup, 'sternum', new THREE.Vector3(0, 0.03, 0.18));

  const ribs: RibAnimationEntry[] = [];
  for (let level = 1; level <= 12; level++) {
    const tPos = thoracicPositions[level];
    const boneId = `rib_${level}`;
    const boneMat = getBoneMaterial(boneId);

    for (const side of [1, -1] as const) {
      const anatomicalSide = toAnatomicalSide(side);
      const ribPivot = new THREE.Group();
      ribPivot.position.set(0, tPos.y, tPos.z + 0.035);
      const { boneGeo, cartilageGeo } = createRibArcGeometry(level, side);
      const ribBoneMesh = new THREE.Mesh(boneGeo, boneMat);
      ribPivot.add(ribBoneMesh);

      if (cartilageGeo) {
        const cartMesh = new THREE.Mesh(cartilageGeo, cartilageMaterial);
        ribPivot.add(cartMesh);
      }

      spineUpperPivot.add(ribPivot);
      registerBoneObject(ribPivot, boneId, new THREE.Vector3(side * 0.12, 0.02, 0.04), false, anatomicalSide);

      ribs.push({
        group: ribPivot,
        side,
        level,
        baseRotX: ribPivot.rotation.x,
        baseRotZ: ribPivot.rotation.z,
      });
    }
  }

  // =========================================================================
  // 4. PECTORAL GIRDLE (CLAVICLES WITH STERNOCLAVICULAR PIVOTS & SCAPULAE)
  // =========================================================================
  const claviclePivots: Partial<Record<1 | -1, THREE.Group>> = {};
  for (const side of [1, -1] as const) {
    const anatomicalSide = toAnatomicalSide(side);
    const scOrigin = new THREE.Vector3(side * 0.022, 1.365 - 0.94, 0.128);
    const clavPivot = new THREE.Group();
    clavPivot.position.copy(scOrigin);
    spineUpperPivot.add(clavPivot);
    claviclePivots[side] = clavPivot;

    const clavPts = [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(side * 0.053, 0.013, 0.010),
      new THREE.Vector3(side * 0.113, 0.019, -0.040),
      new THREE.Vector3(side * 0.166, 0.021, -0.090),
    ];
    const clavGeo = createVariableTubeGeometry(clavPts, 28, 14, (t) => {
      const medialFlare = Math.max(0, 1 - t * 4.5);
      const acromialFlat = THREE.MathUtils.smoothstep(t, 0.72, 1.0);
      return {
        rx: 0.0068 + medialFlare * 0.0028 + acromialFlat * 0.0030,
        ry: 0.0060 + medialFlare * 0.0026 - acromialFlat * 0.0018,
      };
    });
    const clavMesh = new THREE.Mesh(clavGeo, getBoneMaterial('clavicle'));
    clavPivot.add(clavMesh);
    registerBoneObject(clavMesh, 'clavicle', new THREE.Vector3(side * 0.12, 0.09, 0.11), false, anatomicalSide);

    const scap = createScapulaGroup(side, getBoneMaterial('scapula'));
    scap.position.set(side * 0.132, 1.30 - 0.94, -0.052);
    spineUpperPivot.add(scap);
    registerBoneObject(scap, 'scapula', new THREE.Vector3(side * 0.15, 0.04, -0.14), false, anatomicalSide);
  }
  const rightClaviclePivot = claviclePivots[1]!;
  const leftClaviclePivot = claviclePivots[-1]!;

  // =========================================================================
  // 5. MUSEUM-GRADE SKULL (CRANIUM + SUTURES + ORBITS + PIRIFORM NASAL + 32 TEETH)
  // =========================================================================
  const skullGroup = new THREE.Group();
  skullGroup.position.set(0, 1.595 - 0.94, 0.045);
  spineUpperPivot.add(skullGroup);

  for (const side of [1, -1] as const) {
    const orbitPocketGeo = new THREE.SphereGeometry(0.0175, 18, 16);
    orbitPocketGeo.scale(1.06, 0.94, 1.32);
    const orbitPocket = new THREE.Mesh(orbitPocketGeo, cavityShadowMaterial);
    orbitPocket.position.set(side * 0.0265, -0.0115, 0.066);
    skullGroup.add(orbitPocket);
    registerBoneObject(orbitPocket, 'sphenoid', new THREE.Vector3(0, 0.1, 0.05), true);
  }
  const nasalCavityGeo = new THREE.ConeGeometry(0.0135, 0.034, 14);
  nasalCavityGeo.scale(0.82, 1.0, 1.15);
  const nasalCavity = new THREE.Mesh(nasalCavityGeo, cavityShadowMaterial);
  nasalCavity.position.set(0, -0.028, 0.069);
  skullGroup.add(nasalCavity);
  registerBoneObject(nasalCavity, 'ethmoid', new THREE.Vector3(0, 0.11, 0.12), true);

  // Frontal Bone (with supraorbital brow ridge, zygomatic process descending laterally, and upper orbital rims)
  const frontalGroup = new THREE.Group();
  const frontalShellGeo = createCranialShellGeometry(
    Math.PI * 0.23,
    Math.PI * 0.54,
    0.20,
    Math.PI * 0.37,
    { browRidge: true, seed: 2 },
  );
  frontalGroup.add(new THREE.Mesh(frontalShellGeo, getBoneMaterial('frontal')));

  for (const side of [1, -1] as const) {
    const browGeo = new THREE.TorusGeometry(0.019, 0.0046, 12, 22, Math.PI * 0.88);
    const brow = new THREE.Mesh(finalizeBoneGeometry(browGeo), getBoneMaterial('frontal'));
    brow.position.set(side * 0.0265, -0.0075, 0.077);
    brow.rotation.z = side === 1 ? -0.15 : 0.15;
    brow.rotation.y = side * 0.18;
    frontalGroup.add(brow);

    // Zygomatic process of frontal bone forming lateral orbital rim junction
    const zygProcPts = [
      new THREE.Vector3(side * 0.044, -0.008, 0.071),
      new THREE.Vector3(side * 0.049, -0.017, 0.068),
      new THREE.Vector3(side * 0.048, -0.025, 0.065),
    ];
    const zygProcGeo = createVariableTubeGeometry(zygProcPts, 8, 8, () => ({ rx: 0.0042, ry: 0.0048 }));
    frontalGroup.add(new THREE.Mesh(zygProcGeo, getBoneMaterial('frontal')));
  }
  mergeGroupSingleMaterial(frontalGroup, getBoneMaterial('frontal'));
  frontalGroup.position.set(0, 0.012, 0.006);
  skullGroup.add(frontalGroup);
  registerBoneObject(frontalGroup, 'frontal', new THREE.Vector3(0, 0.18, 0.14));

  // Parietal Bones (non-overlapping posterior-to-coronal vault hemispheres)
  for (const side of [1, -1] as const) {
    const anatomicalSide = toAnatomicalSide(side);
    const parGeo = createCranialShellGeometry(
      -Math.PI * 0.28,
      Math.PI * 0.51,
      0.03,
      Math.PI * 0.40,
      { parietalBoss: true, mirrorX: side === 1, seed: 5 + side },
    );
    const parMesh = new THREE.Mesh(parGeo, getBoneMaterial('parietal'));
    parMesh.position.set(side * 0.002, 0.015, -0.004);
    skullGroup.add(parMesh);
    registerBoneObject(parMesh, 'parietal', new THREE.Vector3(side * 0.11, 0.2, -0.02), false, anatomicalSide);
  }

  // Occipital Bone (posterior vault + inion + foramen magnum ring + paired occipital condyles)
  const occGroup = new THREE.Group();
  const occGeo = createCranialShellGeometry(
    Math.PI * 1.24,
    Math.PI * 0.52,
    0.38,
    Math.PI * 0.44,
    { occipitalProtuberance: true, seed: 9 },
  );
  occGroup.add(new THREE.Mesh(occGeo, getBoneMaterial('occipital')));
  const occBaseGeo = new THREE.CylinderGeometry(0.048, 0.032, 0.022, 18);
  const occBase = new THREE.Mesh(finalizeBoneGeometry(occBaseGeo), getBoneMaterial('occipital'));
  occBase.position.set(0, -0.058, -0.034);
  occGroup.add(occBase);

  const magnumRingGeo = new THREE.TorusGeometry(0.016, 0.0045, 10, 20);
  magnumRingGeo.rotateX(Math.PI / 2);
  const magnumRing = new THREE.Mesh(finalizeBoneGeometry(magnumRingGeo), getBoneMaterial('occipital'));
  magnumRing.position.set(0, -0.069, -0.034);
  occGroup.add(magnumRing);

  for (const side of [1, -1] as const) {
    const condGeo = new THREE.SphereGeometry(0.0062, 10, 8);
    condGeo.scale(0.85, 0.65, 1.45);
    const occCond = new THREE.Mesh(finalizeBoneGeometry(condGeo), getBoneMaterial('occipital'));
    occCond.position.set(side * 0.015, -0.072, -0.032);
    occGroup.add(occCond);
  }
  mergeGroupSingleMaterial(occGroup, getBoneMaterial('occipital'));
  occGroup.position.set(0, 0.006, -0.01);
  skullGroup.add(occGroup);
  registerBoneObject(occGroup, 'occipital', new THREE.Vector3(0, 0.15, -0.15));

  // Temporal Bones + Individual Auditory Ossicles (Malleus, Incus, Stapes tucked cleanly inside middle ear cavity)
  for (const side of [1, -1] as const) {
    const anatomicalSide = toAnatomicalSide(side);
    const tempGroup = new THREE.Group();

    const squamGeo = new THREE.SphereGeometry(0.042, 24, 20);
    squamGeo.scale(0.42, 0.88, 1.12);
    tempGroup.add(new THREE.Mesh(finalizeBoneGeometry(squamGeo), getBoneMaterial('temporal')));

    const meatusRim = new THREE.Mesh(
      finalizeBoneGeometry(new THREE.TorusGeometry(0.0072, 0.0026, 10, 18)),
      getBoneMaterial('temporal'),
    );
    meatusRim.rotation.y = side * Math.PI * 0.5;
    meatusRim.position.set(side * 0.012, -0.014, -0.004);
    tempGroup.add(meatusRim);

    const earHole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0056, 0.0056, 0.01, 12),
      cavityShadowMaterial,
    );
    earHole.rotation.z = Math.PI / 2;
    earHole.position.set(side * 0.009, -0.014, -0.004);
    tempGroup.add(earHole);

    const mastGeo = new THREE.ConeGeometry(0.013, 0.028, 14);
    mastGeo.rotateX(Math.PI);
    const mast = new THREE.Mesh(finalizeBoneGeometry(mastGeo), getBoneMaterial('temporal'));
    mast.position.set(-side * 0.002, -0.03, -0.018);
    tempGroup.add(mast);

    const styloGeo = new THREE.ConeGeometry(0.0025, 0.022, 8);
    styloGeo.rotateX(Math.PI * 0.92);
    const stylo = new THREE.Mesh(finalizeBoneGeometry(styloGeo), getBoneMaterial('temporal'));
    stylo.position.set(-side * 0.008, -0.036, 0.002);
    tempGroup.add(stylo);

    const archPts = [
      new THREE.Vector3(side * 0.006, -0.006, 0.012),
      new THREE.Vector3(side * 0.012, -0.008, 0.034),
      new THREE.Vector3(-side * 0.006, -0.011, 0.062),
    ];
    const archGeo = createVariableTubeGeometry(archPts, 16, 10, () => ({ rx: 0.0034, ry: 0.0052 }));
    tempGroup.add(new THREE.Mesh(archGeo, getBoneMaterial('temporal')));

    mergeGroupSingleMaterial(tempGroup, getBoneMaterial('temporal'));
    tempGroup.position.set(side * 0.064, -0.014, -0.012);
    skullGroup.add(tempGroup);
    registerBoneObject(tempGroup, 'temporal', new THREE.Vector3(side * 0.15, 0.08, -0.03), false, anatomicalSide);

    // Individual Middle Ear Ossicles safely inside tympanic cavity (visible on temporal hide or X-Ray)
    const malleusGroup = createAuditoryOssicleGroup('malleus', side, getBoneMaterial('ossicle_malleus'));
    malleusGroup.position.set(side * 0.056, -0.014, -0.005);
    skullGroup.add(malleusGroup);
    registerBoneObject(malleusGroup, 'ossicle_malleus', new THREE.Vector3(side * 0.21, 0.08, 0.01), false, anatomicalSide);

    const incusGroup = createAuditoryOssicleGroup('incus', side, getBoneMaterial('ossicle_incus'));
    incusGroup.position.set(side * 0.052, -0.013, -0.007);
    skullGroup.add(incusGroup);
    registerBoneObject(incusGroup, 'ossicle_incus', new THREE.Vector3(side * 0.21, 0.08, 0), false, anatomicalSide);

    const stapesGroup = createAuditoryOssicleGroup('stapes', side, getBoneMaterial('ossicle_stapes'));
    stapesGroup.position.set(side * 0.048, -0.014, -0.006);
    skullGroup.add(stapesGroup);
    registerBoneObject(stapesGroup, 'ossicle_stapes', new THREE.Vector3(side * 0.21, 0.08, -0.01), false, anatomicalSide);
  }

  // Sphenoid (compact central body + clean pterion greater wings between frontal & temporal)
  const sphGroup = new THREE.Group();
  const sphBodyGeo = createShortBoneGeometry(0.030, 0.013, 0.014, 41);
  sphGroup.add(new THREE.Mesh(sphBodyGeo, getBoneMaterial('sphenoid')));
  for (const side of [1, -1] as const) {
    const wingGeo = new THREE.SphereGeometry(0.018, 16, 14);
    wingGeo.scale(0.32, 0.88, 0.92);
    const wing = new THREE.Mesh(finalizeBoneGeometry(wingGeo), getBoneMaterial('sphenoid'));
    wing.position.set(side * 0.050, 0.002, 0.004);
    sphGroup.add(wing);
  }
  mergeGroupSingleMaterial(sphGroup, getBoneMaterial('sphenoid'));
  sphGroup.position.set(0, -0.008, 0.032);
  skullGroup.add(sphGroup);
  registerBoneObject(sphGroup, 'sphenoid', new THREE.Vector3(0, 0.1, 0.05));

  // Ethmoid
  const ethMesh = new THREE.Mesh(createShortBoneGeometry(0.012, 0.011, 0.013, 42), getBoneMaterial('ethmoid'));
  ethMesh.position.set(0, -0.012, 0.068);
  skullGroup.add(ethMesh);
  registerBoneObject(ethMesh, 'ethmoid', new THREE.Vector3(0, 0.11, 0.12));

  // Nasal Bones (positioned cleanly forward on nasal bridge)
  for (const side of [1, -1] as const) {
    const anatomicalSide = toAnatomicalSide(side);
    const nasalPts = [
      new THREE.Vector3(side * 0.004, 0.009, 0.086),
      new THREE.Vector3(side * 0.0055, -0.002, 0.092),
      new THREE.Vector3(side * 0.0068, -0.012, 0.096),
    ];
    const nasalGeo = createVariableTubeGeometry(nasalPts, 10, 8, (t) => ({
      rx: 0.0045 + t * 0.001,
      ry: 0.0028,
    }));
    const nasalMesh = new THREE.Mesh(nasalGeo, getBoneMaterial('nasal'));
    skullGroup.add(nasalMesh);
    registerBoneObject(nasalMesh, 'nasal', new THREE.Vector3(side * 0.03, 0.12, 0.22), false, anatomicalSide);
  }

  // Lacrimal, Inferior Nasal Conchae, Palatine, Vomer
  for (const side of [1, -1] as const) {
    const anatomicalSide = toAnatomicalSide(side);
    const lacMesh = new THREE.Mesh(createShortBoneGeometry(0.0036, 0.0075, 0.0055, 43 + side), getBoneMaterial('lacrimal'));
    lacMesh.position.set(side * 0.0155, -0.012, 0.075);
    skullGroup.add(lacMesh);
    registerBoneObject(lacMesh, 'lacrimal', new THREE.Vector3(side * 0.05, 0.1, 0.18), false, anatomicalSide);

    const conchaGeo = new THREE.CapsuleGeometry(0.0036, 0.016, 4, 8);
    conchaGeo.rotateX(Math.PI / 2);
    const conchaMesh = new THREE.Mesh(finalizeBoneGeometry(conchaGeo), getBoneMaterial('inferior_nasal_concha'));
    conchaMesh.position.set(side * 0.0075, -0.034, 0.077);
    skullGroup.add(conchaMesh);
    registerBoneObject(conchaMesh, 'inferior_nasal_concha', new THREE.Vector3(side * 0.04, 0.06, 0.19), false, anatomicalSide);

    const palMesh = new THREE.Mesh(createShortBoneGeometry(0.0075, 0.0075, 0.0085, 46 + side), getBoneMaterial('palatine'));
    palMesh.position.set(side * 0.012, -0.050, 0.043);
    skullGroup.add(palMesh);
    registerBoneObject(palMesh, 'palatine', new THREE.Vector3(side * 0.04, 0.04, 0.12), false, anatomicalSide);
  }

  const vomerMesh = new THREE.Mesh(createShortBoneGeometry(0.0020, 0.012, 0.014, 49), getBoneMaterial('vomer'));
  vomerMesh.position.set(0, -0.035, 0.076);
  skullGroup.add(vomerMesh);
  registerBoneObject(vomerMesh, 'vomer', new THREE.Vector3(0, 0.07, 0.19));

  // Zygomatic Bones
  for (const side of [1, -1] as const) {
    const anatomicalSide = toAnatomicalSide(side);
    const zygGroup = new THREE.Group();
    const cheekGeo = new THREE.SphereGeometry(0.0205, 18, 16);
    cheekGeo.scale(1.02, 0.85, 0.8);
    zygGroup.add(new THREE.Mesh(finalizeBoneGeometry(cheekGeo), getBoneMaterial('zygomatic')));

    const rimPts = [
      new THREE.Vector3(-side * 0.022, -0.004, 0.016),
      new THREE.Vector3(-side * 0.004, -0.006, 0.018),
      new THREE.Vector3(side * 0.008, 0.015, 0.012),
    ];
    const rimGeo = createVariableTubeGeometry(rimPts, 14, 10, () => ({ rx: 0.0046, ry: 0.0042 }));
    zygGroup.add(new THREE.Mesh(rimGeo, getBoneMaterial('zygomatic')));

    mergeGroupSingleMaterial(zygGroup, getBoneMaterial('zygomatic'));
    zygGroup.position.set(side * 0.046, -0.028, 0.062);
    skullGroup.add(zygGroup);
    registerBoneObject(zygGroup, 'zygomatic', new THREE.Vector3(side * 0.14, 0.08, 0.15), false, anatomicalSide);
  }

  // Maxilla + 14 sculpted upper adult teeth (streamlined frontal process avoids occluding nasal/lacrimal)
  const maxGroup = new THREE.Group();
  maxGroup.add(new THREE.Mesh(createMaxillaGeometry(), getBoneMaterial('maxilla')));

  for (const side of [1, -1] as const) {
    const pillarGeo = new THREE.CylinderGeometry(0.0052, 0.0074, 0.031, 12);
    const pillar = new THREE.Mesh(finalizeBoneGeometry(pillarGeo), getBoneMaterial('maxilla'));
    pillar.position.set(side * 0.0165, 0.017, 0.012);
    maxGroup.add(pillar);
  }

  for (let t = -7; t <= 7; t++) {
    if (t === 0) continue;
    const idxTooth = Math.abs(t);
    const angle = t * 0.165;
    const toothKind = idxTooth >= 6 ? 'molar' : idxTooth >= 4 ? 'premolar' : idxTooth === 3 ? 'canine' : 'incisor';
    const tooth = new THREE.Mesh(createToothGeometry(toothKind), teethMaterial);
    tooth.position.set(Math.sin(angle) * 0.0272, -0.021, Math.cos(angle) * 0.0248);
    tooth.rotation.y = angle;
    maxGroup.add(tooth);
  }
  mergeGroupSingleMaterial(maxGroup, getBoneMaterial('maxilla'));
  mergeGroupSingleMaterial(maxGroup, teethMaterial);
  maxGroup.position.set(0, -0.048, 0.062);
  skullGroup.add(maxGroup);
  registerBoneObject(maxGroup, 'maxilla', new THREE.Vector3(0, 0.06, 0.18));

  // Mandible + 14 sculpted lower adult teeth
  const jawGroup = new THREE.Group();
  jawGroup.position.set(0, -0.026, 0.022);
  skullGroup.add(jawGroup);

  jawGroup.add(createMandibleGroup(getBoneMaterial('mandible')));

  for (let t = -7; t <= 7; t++) {
    if (t === 0) continue;
    const idxTooth = Math.abs(t);
    const angle = t * 0.16;
    const toothKind = idxTooth >= 6 ? 'molar' : idxTooth >= 4 ? 'premolar' : idxTooth === 3 ? 'canine' : 'incisor';
    const tooth = new THREE.Mesh(createToothGeometry(toothKind), teethMaterial);
    tooth.position.set(Math.sin(angle) * 0.0248, -0.045, 0.034 + Math.cos(angle) * 0.0225);
    tooth.rotation.y = angle;
    tooth.rotation.x = Math.PI;
    jawGroup.add(tooth);
  }
  mergeGroupSingleMaterial(jawGroup, teethMaterial);
  registerBoneObject(jawGroup, 'mandible', new THREE.Vector3(0, -0.03, 0.2));

  // =========================================================================
  // 6. UPPER LIMBS
  // =========================================================================
  function buildUpperLimb(side: 1 | -1) {
    const anatomicalSide = toAnatomicalSide(side);
    const shoulderPivot = new THREE.Group();
    shoulderPivot.position.set(side * 0.202, 1.355 - 0.94, -0.005 - (-0.035));
    shoulderPivot.rotation.z = side * 0.19;
    spineUpperPivot.add(shoulderPivot);

    const humerusGroup = new THREE.Group();
    const humShaftGeo = createLongBoneGeometry({
      length: 0.295,
      shaftRadius: 0.012,
      proxRadius: 0.0215,
      distRadius: 0.0248,
      bowZ: 0.004,
      bicondylarDistal: true,
      deltoidRidge: true,
    });
    const humShaft = new THREE.Mesh(humShaftGeo, getBoneMaterial('humerus'));
    humShaft.position.set(0, -0.148, 0);
    humerusGroup.add(humShaft);

    const humHead = new THREE.Mesh(finalizeBoneGeometry(new THREE.SphereGeometry(0.0228, 18, 16)), getBoneMaterial('humerus'));
    humHead.position.set(-side * 0.013, -0.006, 0);
    humerusGroup.add(humHead);

    const humCartGeo = finalizeBoneGeometry(new THREE.SphereGeometry(0.0231, 14, 12, 0, Math.PI, 0, Math.PI * 0.6));
    const humCart = new THREE.Mesh(humCartGeo, cartilageMaterial);
    humCart.position.set(-side * 0.014, -0.005, 0);
    humCart.rotation.y = side === 1 ? -Math.PI * 0.5 : Math.PI * 0.5;
    humerusGroup.add(humCart);

    const greaterTub = new THREE.Mesh(finalizeBoneGeometry(new THREE.SphereGeometry(0.0132, 14, 12)), getBoneMaterial('humerus'));
    greaterTub.position.set(side * 0.01, -0.012, 0.004);
    humerusGroup.add(greaterTub);

    const lesserTub = new THREE.Mesh(finalizeBoneGeometry(new THREE.SphereGeometry(0.0102, 12, 10)), getBoneMaterial('humerus'));
    lesserTub.position.set(side * 0.001, -0.015, 0.0145);
    humerusGroup.add(lesserTub);

    const medEpicondyle = new THREE.Mesh(finalizeBoneGeometry(new THREE.SphereGeometry(0.0085, 12, 10)), getBoneMaterial('humerus'));
    medEpicondyle.scale.set(1.25, 0.9, 0.78);
    medEpicondyle.position.set(-side * 0.0245, -0.285, -0.001);
    humerusGroup.add(medEpicondyle);

    const latEpicondyle = new THREE.Mesh(finalizeBoneGeometry(new THREE.SphereGeometry(0.0072, 10, 8)), getBoneMaterial('humerus'));
    latEpicondyle.scale.set(1.1, 0.95, 0.8);
    latEpicondyle.position.set(side * 0.0215, -0.286, 0.001);
    humerusGroup.add(latEpicondyle);

    const trochleaGeo = finalizeBoneGeometry(new THREE.CylinderGeometry(0.011, 0.012, 0.032, 14));
    trochleaGeo.rotateZ(Math.PI / 2);
    const trochlea = new THREE.Mesh(trochleaGeo, getBoneMaterial('humerus'));
    trochlea.position.set(-side * 0.001, -0.294, 0.003);
    humerusGroup.add(trochlea);

    mergeGroupSingleMaterial(humerusGroup, getBoneMaterial('humerus'));
    shoulderPivot.add(humerusGroup);
    registerBoneObject(humerusGroup, 'humerus', new THREE.Vector3(side * 0.16, 0.02, 0.02), false, anatomicalSide);

    const elbowPivot = new THREE.Group();
    elbowPivot.position.set(0, -0.295, 0);
    elbowPivot.rotation.z = -side * 0.05;
    shoulderPivot.add(elbowPivot);

    const radGroup = new THREE.Group();
    const radGeo = createLongBoneGeometry({
      length: 0.238,
      shaftRadius: 0.0082,
      proxRadius: 0.012,
      distRadius: 0.0172,
      bowX: side * 0.0065,
      radialTuberosity: true,
    });
    radGroup.add(new THREE.Mesh(radGeo, getBoneMaterial('radius')));
    const radHead = new THREE.Mesh(
      finalizeBoneGeometry(new THREE.CylinderGeometry(0.0125, 0.012, 0.01, 16)),
      getBoneMaterial('radius'),
    );
    radHead.position.set(0, 0.122, 0);
    radGroup.add(radHead);
    const radStyloid = new THREE.Mesh(
      finalizeBoneGeometry(new THREE.ConeGeometry(0.0052, 0.016, 10)),
      getBoneMaterial('radius'),
    );
    radStyloid.rotation.x = Math.PI;
    radStyloid.position.set(side * 0.012, -0.122, 0.002);
    radGroup.add(radStyloid);
    mergeGroupSingleMaterial(radGroup, getBoneMaterial('radius'));
    radGroup.position.set(side * 0.014, -0.122, 0.005);
    elbowPivot.add(radGroup);
    registerBoneObject(radGroup, 'radius', new THREE.Vector3(side * 0.22, -0.02, 0.04), false, anatomicalSide);

    const ulnaGroup = new THREE.Group();
    const ulnaGeo = createLongBoneGeometry({
      length: 0.248,
      shaftRadius: 0.008,
      proxRadius: 0.0158,
      distRadius: 0.010,
      bowX: -side * 0.004,
    });
    ulnaGroup.add(new THREE.Mesh(ulnaGeo, getBoneMaterial('ulna')));

    const olecranon = new THREE.Mesh(finalizeBoneGeometry(new THREE.SphereGeometry(0.0148, 16, 14)), getBoneMaterial('ulna'));
    olecranon.scale.set(0.95, 1.22, 1.06);
    olecranon.position.set(0, 0.126, -0.008);
    ulnaGroup.add(olecranon);

    const coronoid = new THREE.Mesh(finalizeBoneGeometry(new THREE.SphereGeometry(0.0092, 12, 10)), getBoneMaterial('ulna'));
    coronoid.scale.set(1.05, 0.78, 1.25);
    coronoid.position.set(0, 0.112, 0.0115);
    ulnaGroup.add(coronoid);

    const ulnaStyloid = new THREE.Mesh(finalizeBoneGeometry(new THREE.ConeGeometry(0.0038, 0.013, 8)), getBoneMaterial('ulna'));
    ulnaStyloid.rotation.x = Math.PI;
    ulnaStyloid.position.set(-side * 0.0055, -0.127, -0.003);
    ulnaGroup.add(ulnaStyloid);

    mergeGroupSingleMaterial(ulnaGroup, getBoneMaterial('ulna'));
    ulnaGroup.position.set(-side * 0.012, -0.118, -0.004);
    elbowPivot.add(ulnaGroup);
    registerBoneObject(ulnaGroup, 'ulna', new THREE.Vector3(side * 0.14, -0.02, -0.04), false, anatomicalSide);

    // Hand (wristPivot separated at radiocarpal joint for flexion/extension & radial/ulnar deviation)
    const handGroup = new THREE.Group();
    handGroup.position.set(0.002 * side, -0.258, 0.006);
    handGroup.rotation.y = side * 0.25;
    elbowPivot.add(handGroup);

    const carpalSpecs = [
      { id: 'carpal_scaphoid', x: 0.016, y: 0.004, z: 0.002, rx: 0.0065, ry: 0.0075, rz: 0.0055, seed: 1 },
      { id: 'carpal_lunate', x: 0.004, y: 0.005, z: 0.0, rx: 0.006, ry: 0.0065, rz: 0.0055, seed: 2 },
      { id: 'carpal_triquetrum', x: -0.009, y: 0.004, z: -0.001, rx: 0.0058, ry: 0.006, rz: 0.0052, seed: 3 },
      { id: 'carpal_pisiform', x: -0.013, y: 0.002, z: 0.0065, rx: 0.0042, ry: 0.0042, rz: 0.0042, seed: 4 },
      { id: 'carpal_trapezium', x: 0.018, y: -0.01, z: 0.004, rx: 0.0062, ry: 0.0062, rz: 0.0055, seed: 5 },
      { id: 'carpal_trapezoid', x: 0.008, y: -0.01, z: 0.001, rx: 0.0052, ry: 0.0055, rz: 0.005, seed: 6 },
      { id: 'carpal_capitate', x: -0.002, y: -0.01, z: 0.001, rx: 0.0062, ry: 0.0082, rz: 0.0058, seed: 7 },
      { id: 'carpal_hamate', x: -0.013, y: -0.01, z: 0.002, rx: 0.006, ry: 0.0068, rz: 0.0058, seed: 8 },
    ];

    carpalSpecs.forEach((c) => {
      const cGeo = createShortBoneGeometry(c.rx, c.ry, c.rz, c.seed);
      const cMesh = new THREE.Mesh(cGeo, getBoneMaterial(c.id));
      cMesh.position.set(side * c.x, c.y, c.z);
      handGroup.add(cMesh);
      registerBoneObject(cMesh, c.id, new THREE.Vector3(side * (0.2 + c.x * 3), -0.06, c.z * 4), false, anatomicalSide);
    });

    const fingerConfigs = [
      { id: 'metacarpal_1', x: 0.022, y: -0.024, angleZ: 0.42, mcLen: 0.036, phalanges: [0.026, 0.02] },
      { id: 'metacarpal_2', x: 0.012, y: -0.022, angleZ: 0.08, mcLen: 0.056, phalanges: [0.034, 0.022, 0.016] },
      { id: 'metacarpal_3', x: 0.002, y: -0.021, angleZ: 0.0, mcLen: 0.059, phalanges: [0.038, 0.025, 0.017] },
      { id: 'metacarpal_4', x: -0.008, y: -0.022, angleZ: -0.06, mcLen: 0.053, phalanges: [0.035, 0.023, 0.016] },
      { id: 'metacarpal_5', x: -0.017, y: -0.023, angleZ: -0.14, mcLen: 0.046, phalanges: [0.028, 0.018, 0.014] },
    ];

    fingerConfigs.forEach((fc, idx) => {
      const fingerAxis = new THREE.Group();
      fingerAxis.position.set(side * fc.x, fc.y, 0.002);
      fingerAxis.rotation.z = side * fc.angleZ;
      handGroup.add(fingerAxis);

      const mcGeo = createLongBoneGeometry({
        length: fc.mcLen,
        shaftRadius: idx === 0 ? 0.0044 : 0.0036,
        proxRadius: 0.0058,
        distRadius: 0.0054,
        radialSegments: 12,
        heightSegments: 10,
      });
      const mcMesh = new THREE.Mesh(mcGeo, getBoneMaterial(fc.id));
      mcMesh.position.set(0, -fc.mcLen * 0.5, 0);
      fingerAxis.add(mcMesh);
      registerBoneObject(mcMesh, fc.id, new THREE.Vector3(side * 0.22, -0.12, 0.04), false, anatomicalSide);

      let cursorY = -fc.mcLen - 0.004;
      fc.phalanges.forEach((pLen, pIdx) => {
        const isDistal = pIdx === fc.phalanges.length - 1;
        const phalanxId =
          pIdx === 0
            ? 'hand_phalanx_proximal'
            : isDistal
            ? 'hand_phalanx_distal'
            : 'hand_phalanx_middle';

        const pGeo = createLongBoneGeometry({
          length: pLen,
          shaftRadius: (idx === 0 ? 0.0038 : 0.0031) * (1 - pIdx * 0.14),
          proxRadius: 0.0046 * (1 - pIdx * 0.12),
          distRadius: 0.0039 * (1 - pIdx * 0.15),
          radialSegments: 10,
          heightSegments: 8,
          ungualTuft: isDistal,
        });
        const pMesh = new THREE.Mesh(pGeo, getBoneMaterial(phalanxId));
        pMesh.position.set(0, cursorY - pLen * 0.5, pIdx * 0.002);
        pMesh.rotation.x = pIdx * 0.08;
        fingerAxis.add(pMesh);
        registerBoneObject(
          pMesh,
          phalanxId,
          new THREE.Vector3(side * (0.24 + pIdx * 0.03), -0.18 - pIdx * 0.03, 0.05),
          false,
          anatomicalSide,
        );
        cursorY -= pLen + 0.0035;
      });
    });

    return { shoulderPivot, elbowPivot, wristPivot: handGroup };
  }

  const rightArm = buildUpperLimb(1);
  const leftArm = buildUpperLimb(-1);

  // =========================================================================
  // 7. LOWER LIMBS
  // =========================================================================
  function buildLowerLimb(side: 1 | -1) {
    const anatomicalSide = toAnatomicalSide(side);
    const hipPivot = new THREE.Group();
    hipPivot.position.set(side * 0.095, 0.885 - pelvisCenterY, 0.012);
    pelvisPivot.add(hipPivot);

    const femurGroup = new THREE.Group();
    const femHead = new THREE.Mesh(finalizeBoneGeometry(new THREE.SphereGeometry(0.0238, 20, 18)), getBoneMaterial('femur'));
    femurGroup.add(femHead);

    const neckGeo = createVariableTubeGeometry(
      [new THREE.Vector3(0, 0, 0), new THREE.Vector3(side * 0.044, -0.026, -0.004)],
      14,
      14,
      (t) => ({ rx: 0.0115 + t * 0.0026, ry: 0.0128 + t * 0.0026 }),
    );
    femurGroup.add(new THREE.Mesh(neckGeo, getBoneMaterial('femur')));

    const greaterTroch = new THREE.Mesh(finalizeBoneGeometry(new THREE.SphereGeometry(0.0205, 16, 14)), getBoneMaterial('femur'));
    greaterTroch.scale.set(0.92, 1.38, 0.96);
    greaterTroch.position.set(side * 0.048, -0.021, -0.006);
    femurGroup.add(greaterTroch);

    const lesserTroch = new THREE.Mesh(finalizeBoneGeometry(new THREE.SphereGeometry(0.0112, 12, 10)), getBoneMaterial('femur'));
    lesserTroch.position.set(side * 0.032, -0.048, -0.012);
    femurGroup.add(lesserTroch);

    const intertrochCrestGeo = createVariableTubeGeometry(
      [
        new THREE.Vector3(side * 0.046, -0.023, -0.014),
        new THREE.Vector3(side * 0.040, -0.036, -0.017),
        new THREE.Vector3(side * 0.032, -0.048, -0.014),
      ],
      8,
      8,
      () => ({ rx: 0.0042, ry: 0.0042 }),
    );
    femurGroup.add(new THREE.Mesh(intertrochCrestGeo, getBoneMaterial('femur')));

    const femShaftGeo = createLongBoneGeometry({
      length: 0.405,
      shaftRadius: 0.0165,
      proxRadius: 0.022,
      distRadius: 0.0315,
      bowZ: 0.013,
      bicondylarDistal: true,
      lineaAspera: true,
      patellarGroove: true,
    });
    const femShaft = new THREE.Mesh(femShaftGeo, getBoneMaterial('femur'));
    femShaft.position.set(side * 0.028, -0.222, 0.002);
    femShaft.rotation.z = -side * 0.105;
    femurGroup.add(femShaft);

    const femMedEpi = new THREE.Mesh(finalizeBoneGeometry(new THREE.SphereGeometry(0.009, 10, 8)), getBoneMaterial('femur'));
    femMedEpi.position.set(-side * 0.025, -0.415, 0.002);
    femurGroup.add(femMedEpi);

    const femLatEpi = new THREE.Mesh(finalizeBoneGeometry(new THREE.SphereGeometry(0.0085, 10, 8)), getBoneMaterial('femur'));
    femLatEpi.position.set(side * 0.036, -0.416, 0.002);
    femurGroup.add(femLatEpi);

    mergeGroupSingleMaterial(femurGroup, getBoneMaterial('femur'));
    hipPivot.add(femurGroup);
    registerBoneObject(femurGroup, 'femur', new THREE.Vector3(side * 0.14, -0.04, 0.03), false, anatomicalSide);

    const kneePivot = new THREE.Group();
    kneePivot.position.set(side * 0.008, -0.422, 0.005);
    hipPivot.add(kneePivot);

    const meniscusGeo = finalizeBoneGeometry(new THREE.TorusGeometry(0.02, 0.0038, 8, 20));
    meniscusGeo.rotateX(Math.PI / 2);
    meniscusGeo.scale(1.22, 1, 0.85);
    const meniscus = new THREE.Mesh(meniscusGeo, cartilageMaterial);
    meniscus.position.set(-side * 0.008, -0.011, 0.004);
    kneePivot.add(meniscus);
    registerBoneObject(meniscus, 'tibia', new THREE.Vector3(side * 0.06, -0.1, 0.04), true, anatomicalSide);

    const patGeo = new THREE.SphereGeometry(0.0185, 18, 16);
    patGeo.scale(1.02, 1.18, 0.56);
    const patMesh = new THREE.Mesh(finalizeBoneGeometry(patGeo), getBoneMaterial('patella'));
    patMesh.position.set(0, 0.005, 0.038);
    kneePivot.add(patMesh);
    registerBoneObject(patMesh, 'patella', new THREE.Vector3(side * 0.08, -0.06, 0.15), false, anatomicalSide);

    const tibiaGroup = new THREE.Group();
    const tibiaGeo = createLongBoneGeometry({
      length: 0.37,
      shaftRadius: 0.014,
      proxRadius: 0.0285,
      distRadius: 0.0215,
      bowZ: 0.006,
      anteriorCrest: true,
      tibialPlateau: true,
    });
    tibiaGroup.add(new THREE.Mesh(tibiaGeo, getBoneMaterial('tibia')));

    const tuberosity = new THREE.Mesh(finalizeBoneGeometry(new THREE.SphereGeometry(0.012, 12, 10)), getBoneMaterial('tibia'));
    tuberosity.scale.set(0.85, 1.3, 0.85);
    tuberosity.position.set(0, 0.142, 0.018);
    tibiaGroup.add(tuberosity);

    const medMalleolus = new THREE.Mesh(finalizeBoneGeometry(new THREE.SphereGeometry(0.011, 12, 10)), getBoneMaterial('tibia'));
    medMalleolus.scale.set(0.75, 1.35, 0.9);
    medMalleolus.position.set(-side * 0.016, -0.185, 0);
    tibiaGroup.add(medMalleolus);

    mergeGroupSingleMaterial(tibiaGroup, getBoneMaterial('tibia'));
    tibiaGroup.position.set(-side * 0.008, -0.198, 0.004);
    kneePivot.add(tibiaGroup);
    registerBoneObject(tibiaGroup, 'tibia', new THREE.Vector3(side * 0.06, -0.12, 0.04), false, anatomicalSide);

    const fibGroup = new THREE.Group();
    const fibGeo = createLongBoneGeometry({
      length: 0.362,
      shaftRadius: 0.007,
      proxRadius: 0.012,
      distRadius: 0.0115,
      bowZ: -0.003,
    });
    fibGroup.add(new THREE.Mesh(fibGeo, getBoneMaterial('fibula')));
    const latMalleolus = new THREE.Mesh(finalizeBoneGeometry(new THREE.SphereGeometry(0.0105, 12, 10)), getBoneMaterial('fibula'));
    latMalleolus.scale.set(0.75, 1.4, 0.95);
    latMalleolus.position.set(side * 0.004, -0.184, -0.002);
    fibGroup.add(latMalleolus);
    mergeGroupSingleMaterial(fibGroup, getBoneMaterial('fibula'));
    fibGroup.position.set(side * 0.022, -0.205, -0.008);
    kneePivot.add(fibGroup);
    registerBoneObject(fibGroup, 'fibula', new THREE.Vector3(side * 0.17, -0.12, -0.04), false, anatomicalSide);

    const anklePivot = new THREE.Group();
    anklePivot.position.set(0, -0.39, 0.0);
    kneePivot.add(anklePivot);

    const talusGeo = createShortBoneGeometry(0.018, 0.015, 0.022, 11);
    const talusMesh = new THREE.Mesh(talusGeo, getBoneMaterial('tarsal_talus'));
    talusMesh.position.set(0, -0.004, 0.008);
    anklePivot.add(talusMesh);
    registerBoneObject(talusMesh, 'tarsal_talus', new THREE.Vector3(side * 0.08, -0.16, 0.01), false, anatomicalSide);

    const calcGeo = createShortBoneGeometry(0.019, 0.021, 0.036, 12);
    const calcMesh = new THREE.Mesh(calcGeo, getBoneMaterial('tarsal_calcaneus'));
    calcMesh.position.set(0, -0.034, -0.018);
    anklePivot.add(calcMesh);
    registerBoneObject(calcMesh, 'tarsal_calcaneus', new THREE.Vector3(side * 0.08, -0.2, -0.07), false, anatomicalSide);

    const navGeo = createShortBoneGeometry(0.016, 0.012, 0.012, 13);
    const navMesh = new THREE.Mesh(navGeo, getBoneMaterial('tarsal_navicular'));
    navMesh.position.set(-side * 0.008, -0.014, 0.038);
    anklePivot.add(navMesh);
    registerBoneObject(navMesh, 'tarsal_navicular', new THREE.Vector3(side * 0.04, -0.18, 0.05), false, anatomicalSide);

    const cubGeo = createShortBoneGeometry(0.014, 0.012, 0.016, 14);
    const cubMesh = new THREE.Mesh(cubGeo, getBoneMaterial('tarsal_cuboid'));
    cubMesh.position.set(side * 0.016, -0.026, 0.042);
    anklePivot.add(cubMesh);
    registerBoneObject(cubMesh, 'tarsal_cuboid', new THREE.Vector3(side * 0.14, -0.19, 0.06), false, anatomicalSide);

    const cuneiformSpecs = [
      { id: 'tarsal_cuneiform_medial', offsetX: -0.016, rx: 0.0076, ry: 0.012, rz: 0.014, seed: 15 },
      { id: 'tarsal_cuneiform_intermediate', offsetX: -0.004, rx: 0.0052, ry: 0.0095, rz: 0.011, seed: 16 },
      { id: 'tarsal_cuneiform_lateral', offsetX: 0.006, rx: 0.0064, ry: 0.0108, rz: 0.013, seed: 17 },
    ];
    cuneiformSpecs.forEach((cun, cIdx) => {
      const cunGeo = createShortBoneGeometry(cun.rx, cun.ry, cun.rz, cun.seed);
      const cunMesh = new THREE.Mesh(cunGeo, getBoneMaterial(cun.id));
      cunMesh.position.set(side * cun.offsetX, -0.02, 0.062);
      anklePivot.add(cunMesh);
      registerBoneObject(
        cunMesh,
        cun.id,
        new THREE.Vector3(side * (0.06 + cIdx * 0.02), -0.19, 0.09),
        false,
        anatomicalSide,
      );
    });

    const toeConfigs = [
      { id: 'metatarsal_1', x: -0.018, mtLen: 0.062, thick: 1.35, phalanges: [0.026, 0.02] },
      { id: 'metatarsal_2', x: -0.007, mtLen: 0.068, thick: 0.95, phalanges: [0.022, 0.014, 0.011] },
      { id: 'metatarsal_3', x: 0.004, mtLen: 0.065, thick: 0.9, phalanges: [0.02, 0.012, 0.01] },
      { id: 'metatarsal_4', x: 0.014, mtLen: 0.061, thick: 0.85, phalanges: [0.017, 0.011, 0.009] },
      { id: 'metatarsal_5', x: 0.024, mtLen: 0.056, thick: 0.85, phalanges: [0.015, 0.01, 0.008] },
    ];

    toeConfigs.forEach((tc, tIdx) => {
      const toeAxis = new THREE.Group();
      toeAxis.position.set(side * tc.x, -0.028, 0.075);
      toeAxis.rotation.x = 0.16;
      anklePivot.add(toeAxis);

      const mtGeo = createLongBoneGeometry({
        length: tc.mtLen,
        shaftRadius: 0.0038 * tc.thick,
        proxRadius: 0.0058 * tc.thick,
        distRadius: 0.0054 * tc.thick,
        radialSegments: 12,
        heightSegments: 10,
        fifthMetatarsalBase: tIdx === 4,
      });
      mtGeo.rotateX(Math.PI / 2);
      const mtMesh = new THREE.Mesh(mtGeo, getBoneMaterial(tc.id));
      mtMesh.position.set(0, 0, tc.mtLen * 0.5);
      toeAxis.add(mtMesh);
      registerBoneObject(mtMesh, tc.id, new THREE.Vector3(side * 0.1, -0.2, 0.14), false, anatomicalSide);

      let cursorZ = tc.mtLen + 0.004;
      tc.phalanges.forEach((pLen, pIdx) => {
        const isDistal = pIdx === tc.phalanges.length - 1;
        const phalanxId =
          pIdx === 0
            ? 'foot_phalanx_proximal'
            : isDistal
            ? 'foot_phalanx_distal'
            : 'foot_phalanx_middle';

        const pGeo = createLongBoneGeometry({
          length: pLen,
          shaftRadius: 0.0032 * tc.thick * (1 - pIdx * 0.12),
          proxRadius: 0.0045 * tc.thick,
          distRadius: 0.0037 * tc.thick,
          radialSegments: 10,
          heightSegments: 8,
          ungualTuft: isDistal,
        });
        pGeo.rotateX(Math.PI / 2);
        const pMesh = new THREE.Mesh(pGeo, getBoneMaterial(phalanxId));
        pMesh.position.set(0, -0.006, cursorZ + pLen * 0.5);
        toeAxis.add(pMesh);
        registerBoneObject(
          pMesh,
          phalanxId,
          new THREE.Vector3(side * 0.1, -0.21, 0.21 + pIdx * 0.03),
          false,
          anatomicalSide,
        );
        cursorZ += pLen + 0.003;
      });
    });

    return { hipPivot, kneePivot, anklePivot };
  }

  const rightLeg = buildLowerLimb(1);
  const leftLeg = buildLowerLimb(-1);

  return {
    root,
    selectableMeshes,
    meshesByBoneId,
    secondaryMeshesByBoneId,
    materialsByBoneId,
    cartilageMaterial,
    teethMaterial,
    cavityShadowMaterial,
    explodeParts,
    jawGroup,
    skullGroup,
    sternumGroup,
    pelvisPivot,
    leftClaviclePivot,
    rightClaviclePivot,
    ribs,
    leftShoulderPivot: leftArm.shoulderPivot,
    rightShoulderPivot: rightArm.shoulderPivot,
    leftElbowPivot: leftArm.elbowPivot,
    rightElbowPivot: rightArm.elbowPivot,
    leftWristPivot: leftArm.wristPivot,
    rightWristPivot: rightArm.wristPivot,
    leftHipPivot: leftLeg.hipPivot,
    rightHipPivot: rightLeg.hipPivot,
    leftKneePivot: leftLeg.kneePivot,
    rightKneePivot: rightLeg.kneePivot,
    leftAnklePivot: leftLeg.anklePivot,
    rightAnklePivot: rightLeg.anklePivot,
    spineUpperPivot,
    dispose: () => {
      geometriesToDispose.forEach((g) => g.dispose());
      materialsByBoneId.forEach((m) => m.dispose());
      cartilageMaterial.dispose();
      teethMaterial.dispose();
      cavityShadowMaterial.dispose();
    },
  };
}
