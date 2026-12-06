import * as THREE from 'three';

export interface SculptedBoneOptions {
  length: number;
  shaftRadius: number;
  proxRadius: number;
  distRadius: number;
  bowX?: number;
  bowZ?: number;
  flarePower?: number;
  radialSegments?: number;
  heightSegments?: number;
  bicondylarDistal?: boolean;
  anteriorCrest?: boolean;
  deltoidRidge?: boolean;
  lineaAspera?: boolean;
  patellarGroove?: boolean;
  ungualTuft?: boolean;
  fifthMetatarsalBase?: boolean;
  tibialPlateau?: boolean;
  radialTuberosity?: boolean;
}

export interface VertexColorOptions {
  baseTint?: THREE.ColorRepresentation;
  epiphysisTint?: THREE.ColorRepresentation;
  aoTint?: THREE.ColorRepresentation;
  aoAxis?: 'none' | 'radial-inward' | 'long-bone' | 'suture-edge' | 'spine-foramen' | 'cavity-rim';
  aoRadius?: number;
  aoStrength?: number;
  seed?: number;
}

const _cBase = new THREE.Color();
const _cEpi = new THREE.Color();
const _cAo = new THREE.Color();
const _cTmp = new THREE.Color();

function pseudoNoise3(x: number, y: number, z: number, seed = 1): number {
  const n = Math.sin(x * 73.1 + y * 119.7 + z * 57.3 + seed * 19.4) * 43758.5453;
  return n - Math.floor(n);
}

/**
 * Adds organic cortical ivory micro-variation, epiphyseal trabecular mineral warmth,
 * and recessed cavity/sulcus ambient occlusion via vertex colors.
 */
export function applyBoneVertexColors(
  geo: THREE.BufferGeometry,
  opts: VertexColorOptions = {},
): THREE.BufferGeometry {
  const pos = geo.attributes.position;
  if (!pos) return geo;

  geo.computeBoundingBox();
  const bb = geo.boundingBox!;
  const minY = bb.min.y;
  const maxY = bb.max.y;
  const spanY = Math.max(0.001, maxY - minY);
  const centerX = (bb.min.x + bb.max.x) * 0.5;
  const centerZ = (bb.min.z + bb.max.z) * 0.5;

  _cBase.set(opts.baseTint ?? 0xffffff);
  _cEpi.set(opts.epiphysisTint ?? 0xf0e0c2);
  _cAo.set(opts.aoTint ?? 0xa68e6e);

  const aoMode = opts.aoAxis ?? 'none';
  const aoStrength = opts.aoStrength ?? 0.28;
  const seed = opts.seed ?? 1;
  const colors = new Float32Array(pos.count * 3);

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);

    const n1 = (pseudoNoise3(x * 26, y * 15, z * 26, seed) - 0.5) * 0.055;
    const n2 = (pseudoNoise3(x * 78, y * 45, z * 78, seed + 7) - 0.5) * 0.03;
    _cTmp.copy(_cBase);

    if (aoMode === 'long-bone') {
      const t = ((y - minY) / spanY) * 2 - 1;
      const epiWeight = Math.pow(Math.abs(t), 2.0);
      _cTmp.lerp(_cEpi, epiWeight * 0.68);
      const radial = Math.hypot(x - centerX, z - centerZ);
      const maxR = Math.max(0.004, opts.aoRadius ?? 0.02);
      const grooveAo = THREE.MathUtils.clamp(1 - radial / maxR, 0, 1) * epiWeight;
      _cTmp.lerp(_cAo, grooveAo * aoStrength);
    } else if (aoMode === 'radial-inward') {
      const radial = Math.hypot(x - centerX, z - centerZ);
      const maxR = Math.max(0.005, opts.aoRadius ?? 0.04);
      const inner = THREE.MathUtils.clamp(1 - radial / maxR, 0, 1);
      _cTmp.lerp(_cAo, inner * aoStrength);
    } else if (aoMode === 'spine-foramen') {
      const dist = Math.hypot(x, z + 0.015);
      const inner = THREE.MathUtils.clamp(1 - dist / 0.025, 0, 1);
      _cTmp.lerp(_cAo, inner * aoStrength);
    } else if (aoMode === 'cavity-rim') {
      const radial = Math.hypot(x - centerX, y - (minY + maxY) * 0.5);
      const maxR = Math.max(0.005, opts.aoRadius ?? 0.024);
      const inner = THREE.MathUtils.clamp(1 - radial / maxR, 0, 1);
      _cTmp.lerp(_cAo, inner * aoStrength);
    }

    const grain = n1 + n2;
    colors[i * 3] = THREE.MathUtils.clamp(_cTmp.r + grain, 0.58, 1.0);
    colors[i * 3 + 1] = THREE.MathUtils.clamp(_cTmp.g + grain * 0.94, 0.55, 1.0);
    colors[i * 3 + 2] = THREE.MathUtils.clamp(_cTmp.b + grain * 0.84, 0.50, 1.0);
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geo;
}

export function finalizeBoneGeometry(
  geo: THREE.BufferGeometry,
  colorOpts?: VertexColorOptions,
): THREE.BufferGeometry {
  geo.computeVertexNormals();
  if (geo.attributes.uv && geo.index) {
    try {
      geo.computeTangents();
      const tan = geo.attributes.tangent;
      if (tan) {
        const arr = tan.array as Float32Array;
        for (let i = 0; i < arr.length; i += 4) {
          if (
            !Number.isFinite(arr[i]) ||
            !Number.isFinite(arr[i + 1]) ||
            !Number.isFinite(arr[i + 2]) ||
            !Number.isFinite(arr[i + 3]) ||
            arr[i] * arr[i] + arr[i + 1] * arr[i + 1] + arr[i + 2] * arr[i + 2] < 1e-8
          ) {
            arr[i] = 1;
            arr[i + 1] = 0;
            arr[i + 2] = 0;
            arr[i + 3] = 1;
          }
        }
        tan.needsUpdate = true;
      }
    } catch {
      // Ignore degenerate tangent frames
    }
  }
  if (!geo.attributes.color || colorOpts) {
    applyBoneVertexColors(geo, colorOpts);
  }
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

const _mVec = new THREE.Vector3();
const _mNormMat = new THREE.Matrix3();
const _identityMat4 = new THREE.Matrix4();

/**
 * Merges multiple meshes that share the same material into a single BufferGeometry Mesh,
 * preserving local transforms, normals, UVs, vertex colors, and tangents while drastically
 * reducing WebGL draw calls on mobile GPUs.
 */
export function mergeMeshesToSingleMesh(meshes: THREE.Mesh[], material: THREE.Material): THREE.Mesh {
  if (meshes.length === 1) {
    const single = meshes[0];
    single.updateMatrix();
    const g = single.geometry.clone();
    if (!single.matrix.equals(_identityMat4)) {
      g.applyMatrix4(single.matrix);
      g.computeBoundingBox();
      g.computeBoundingSphere();
    }
    single.geometry.dispose();
    return new THREE.Mesh(g, material);
  }

  let totalVertices = 0;
  let totalIndices = 0;
  let anyHasTangent = false;

  for (const m of meshes) {
    m.updateMatrix();
    const pos = m.geometry.attributes.position;
    if (!pos) continue;
    totalVertices += pos.count;
    totalIndices += m.geometry.index ? m.geometry.index.count : pos.count;
    if (m.geometry.attributes.tangent) {
      anyHasTangent = true;
    }
  }

  const positions = new Float32Array(totalVertices * 3);
  const normals = new Float32Array(totalVertices * 3);
  const uvs = new Float32Array(totalVertices * 2);
  const colors = new Float32Array(totalVertices * 3);
  const tangents = anyHasTangent ? new Float32Array(totalVertices * 4) : null;
  const IndexArray = totalVertices > 65535 ? Uint32Array : Uint16Array;
  const indices = new IndexArray(totalIndices);

  let vOffset = 0;
  let iOffset = 0;

  for (const m of meshes) {
    const geo = m.geometry;
    const posAttr = geo.attributes.position;
    if (!posAttr) continue;

    if (!geo.attributes.normal) {
      geo.computeVertexNormals();
    }
    const normAttr = geo.attributes.normal;
    const uvAttr = geo.attributes.uv;
    const colorAttr = geo.attributes.color;
    const tanAttr = geo.attributes.tangent;

    _mNormMat.getNormalMatrix(m.matrix);
    const vCount = posAttr.count;

    for (let i = 0; i < vCount; i++) {
      const dst3 = (vOffset + i) * 3;
      const dst2 = (vOffset + i) * 2;

      _mVec.fromBufferAttribute(posAttr, i).applyMatrix4(m.matrix);
      positions[dst3] = _mVec.x;
      positions[dst3 + 1] = _mVec.y;
      positions[dst3 + 2] = _mVec.z;

      if (normAttr) {
        _mVec.fromBufferAttribute(normAttr, i).applyMatrix3(_mNormMat);
        const len = _mVec.length();
        if (len > 1e-6) {
          _mVec.divideScalar(len);
        } else {
          _mVec.set(0, 1, 0);
        }
        normals[dst3] = _mVec.x;
        normals[dst3 + 1] = _mVec.y;
        normals[dst3 + 2] = _mVec.z;
      } else {
        normals[dst3] = 0;
        normals[dst3 + 1] = 1;
        normals[dst3 + 2] = 0;
      }

      if (uvAttr) {
        uvs[dst2] = uvAttr.getX(i);
        uvs[dst2 + 1] = uvAttr.getY(i);
      }

      if (colorAttr) {
        colors[dst3] = colorAttr.getX(i);
        colors[dst3 + 1] = colorAttr.getY(i);
        colors[dst3 + 2] = colorAttr.getZ(i);
      } else {
        colors[dst3] = 1;
        colors[dst3 + 1] = 1;
        colors[dst3 + 2] = 1;
      }

      if (tangents) {
        const dst4 = (vOffset + i) * 4;
        if (tanAttr) {
          _mVec.set(tanAttr.getX(i), tanAttr.getY(i), tanAttr.getZ(i)).applyMatrix3(_mNormMat);
          const len = _mVec.length();
          if (len > 1e-5 && Number.isFinite(len)) {
            _mVec.divideScalar(len);
            tangents[dst4] = _mVec.x;
            tangents[dst4 + 1] = _mVec.y;
            tangents[dst4 + 2] = _mVec.z;
            tangents[dst4 + 3] = Number.isFinite(tanAttr.getW(i)) ? tanAttr.getW(i) : 1;
          } else {
            tangents[dst4] = 1;
            tangents[dst4 + 1] = 0;
            tangents[dst4 + 2] = 0;
            tangents[dst4 + 3] = 1;
          }
        } else {
          tangents[dst4] = 1;
          tangents[dst4 + 1] = 0;
          tangents[dst4 + 2] = 0;
          tangents[dst4 + 3] = 1;
        }
      }
    }

    if (geo.index) {
      const idxAttr = geo.index;
      for (let k = 0; k < idxAttr.count; k++) {
        indices[iOffset++] = vOffset + idxAttr.getX(k);
      }
    } else {
      for (let k = 0; k < vCount; k++) {
        indices[iOffset++] = vOffset + k;
      }
    }

    vOffset += vCount;
    geo.dispose();
  }

  const mergedGeo = new THREE.BufferGeometry();
  mergedGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  mergedGeo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  mergedGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  mergedGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  if (tangents) {
    mergedGeo.setAttribute('tangent', new THREE.BufferAttribute(tangents, 4));
  }
  mergedGeo.setIndex(new THREE.BufferAttribute(indices, 1));
  mergedGeo.computeBoundingBox();
  mergedGeo.computeBoundingSphere();
  return new THREE.Mesh(mergedGeo, material);
}

/**
 * Replaces all child meshes of a group sharing `material` with a single merged mesh.
 */
export function mergeGroupSingleMaterial(group: THREE.Group, material: THREE.Material): THREE.Group {
  const meshes: THREE.Mesh[] = [];
  group.children.forEach((child) => {
    if ((child as THREE.Mesh).isMesh && (child as THREE.Mesh).material === material) {
      meshes.push(child as THREE.Mesh);
    }
  });
  if (meshes.length <= 1) return group;
  for (const m of meshes) {
    group.remove(m);
  }
  group.add(mergeMeshesToSingleMesh(meshes, material));
  return group;
}

/**
 * Museum-grade sculpted long bone with organic diaphysis curvature, linea aspera / anterior crest,
 * deltoid tuberosity, metaphyseal flare, bicondylar distal epiphysis + intercondylar/olecranon fossa,
 * and anterior patellar trochlear groove.
 */
export function createLongBoneGeometry(opts: SculptedBoneOptions): THREE.BufferGeometry {
  const {
    length,
    shaftRadius,
    proxRadius,
    distRadius,
    bowX = 0,
    bowZ = 0,
    flarePower = 3.15,
    radialSegments = 32,
    heightSegments = 44,
    bicondylarDistal = false,
    anteriorCrest = false,
    deltoidRidge = false,
    lineaAspera = false,
    patellarGroove = false,
    ungualTuft = false,
    fifthMetatarsalBase = false,
    tibialPlateau = false,
    radialTuberosity = false,
  } = opts;

  const geo = new THREE.CylinderGeometry(1, 1, length, radialSegments, heightSegments, false);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);

    const t = THREE.MathUtils.clamp(y / (length * 0.5), -1, 1);
    const absT = Math.abs(t);

    const flare = Math.pow(absT, flarePower);
    const endRadius = t >= 0 ? proxRadius : distRadius;
    let r = THREE.MathUtils.lerp(shaftRadius, endRadius, flare);

    if (absT > 0.93) {
      const u = (absT - 0.93) / 0.07;
      r *= Math.sqrt(Math.max(0.06, 1 - u * u * 0.56));
    }

    const angle = Math.atan2(z, x);
    let condyleWide = 1 + flare * 0.36 * Math.cos(angle) * Math.cos(angle);
    let condyleFlat = 1 - flare * 0.19 * Math.sin(angle) * Math.sin(angle);

    // Bicondylar distal groove: distinct medial/lateral condyles + deep posterior intercondylar / olecranon fossa
    if (bicondylarDistal && t < -0.64) {
      const distWeight = THREE.MathUtils.smoothstep(-t, 0.64, 1.0);
      const centerPinch = Math.exp(-Math.pow(Math.cos(angle) * 2.5, 2));
      const posteriorFossa = z < 0 ? 1.42 : patellarGroove ? 0.98 : 0.72;
      condyleFlat *= 1 - distWeight * 0.42 * centerPinch * posteriorFossa;
      condyleWide *= 1 + distWeight * 0.25 * Math.abs(Math.cos(angle));
    }

    // Proximal tibial plateau condyles & subtle intercondylar groove
    if (tibialPlateau && t > 0.66) {
      const proxWeight = THREE.MathUtils.smoothstep(t, 0.66, 1.0);
      const centerPinch = Math.exp(-Math.pow(Math.cos(angle) * 2.6, 2));
      condyleWide *= 1 + proxWeight * 0.24 * Math.abs(Math.cos(angle));
      condyleFlat *= 1 - proxWeight * 0.16 * centerPinch;
    }

    // Spatulate ungual tuberosity on distal phalanges
    if (ungualTuft && t < -0.68) {
      const tuftWeight = THREE.MathUtils.smoothstep(-t, 0.68, 1.0);
      condyleWide *= 1 + tuftWeight * 0.42;
      condyleFlat *= 1 - tuftWeight * 0.35;
    }

    // Prominent lateral styloid tuberosity on 5th metatarsal base (Jones fracture landmark)
    if (fifthMetatarsalBase && t > 0.62) {
      const baseWeight = THREE.MathUtils.smoothstep(t, 0.62, 1.0);
      condyleWide *= 1 + baseWeight * 0.48 * Math.pow(Math.abs(Math.cos(angle)), 2);
    }

    // Triangular tibial shaft with sharp S-curved anterior crest + flat medial surface
    let crest = 1 + 0.042 * (1 - absT) * Math.cos(angle * 3);
    if (anteriorCrest) {
      const sCurve = Math.sin(t * 2.2) * 0.14;
      const antPeak = Math.pow(Math.max(0, Math.sin(angle - sCurve)), 3.4);
      crest = 1 + 0.28 * (1 - absT * 0.62) * antPeak;
    }
    if (lineaAspera && z < 0) {
      const postPeak = Math.pow(Math.max(0, -Math.sin(angle)), 4.2);
      crest += 0.19 * (1 - absT * 0.78) * postPeak;
    }
    if (deltoidRidge && t > 0.05 && t < 0.5) {
      const ridgeWeight = Math.sin(((t - 0.05) / 0.45) * Math.PI);
      crest += 0.20 * ridgeWeight * Math.max(0, Math.cos(angle));
    }
    if (radialTuberosity && t > 0.56 && t < 0.80) {
      const rtWeight = Math.sin(((t - 0.56) / 0.24) * Math.PI);
      crest += 0.22 * rtWeight * Math.max(0, Math.sin(angle));
    }

    const bowFactor = 1 - t * t;
    const nx = x * r * condyleWide * crest + bowX * bowFactor;
    const nz = z * r * condyleFlat * crest + bowZ * bowFactor;

    pos.setXYZ(i, nx, y, nz);
  }

  pos.needsUpdate = true;
  return finalizeBoneGeometry(geo, {
    aoAxis: 'long-bone',
    aoRadius: Math.max(proxRadius, distRadius) * 1.15,
    aoStrength: 0.34,
  });
}

/**
 * Curved Tube with variable elliptical cross-section along CatmullRomCurve3.
 */
export function createVariableTubeGeometry(
  points: THREE.Vector3[],
  tubularSegments: number,
  radialSegments: number,
  radiusFn: (t: number, angle: number) => { rx: number; ry: number },
  closed = false,
  colorOpts?: VertexColorOptions,
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points, closed);
  const frames = curve.computeFrenetFrames(tubularSegments, closed);

  const vertices: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const P = new THREE.Vector3();
  const N = new THREE.Vector3();
  const B = new THREE.Vector3();
  const vertex = new THREE.Vector3();

  for (let i = 0; i <= tubularSegments; i++) {
    const t = i / tubularSegments;
    curve.getPointAt(t, P);
    N.copy(frames.normals[i]);
    B.copy(frames.binormals[i]);

    for (let j = 0; j <= radialSegments; j++) {
      const v = (j / radialSegments) * Math.PI * 2;
      const { rx, ry } = radiusFn(t, v);
      const sin = Math.sin(v);
      const cos = Math.cos(v);

      vertex.x = P.x + rx * cos * N.x + ry * sin * B.x;
      vertex.y = P.y + rx * cos * N.y + ry * sin * B.y;
      vertex.z = P.z + rx * cos * N.z + ry * sin * B.z;

      vertices.push(vertex.x, vertex.y, vertex.z);
      uvs.push(t * 2, j / radialSegments);
    }
  }

  for (let j = 1; j <= tubularSegments; j++) {
    for (let i = 1; i <= radialSegments; i++) {
      const a = (radialSegments + 1) * (j - 1) + (i - 1);
      const b = (radialSegments + 1) * j + (i - 1);
      const c = (radialSegments + 1) * j + i;
      const d = (radialSegments + 1) * (j - 1) + i;

      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setIndex(indices);
  geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  return finalizeBoneGeometry(geo, colorOpts);
}

/**
 * Anatomically sculpted cranial shell plate with neurocranial proportions, temporal fossa hollow,
 * supraorbital brow ridge + glabella, occipital nuchal crest, and serrated suture borders with deep AO.
 */
export function createCranialShellGeometry(
  phiStart: number,
  phiLength: number,
  thetaStart: number,
  thetaLength: number,
  options: {
    browRidge?: boolean;
    occipitalProtuberance?: boolean;
    parietalBoss?: boolean;
    mirrorX?: boolean;
    seed?: number;
  } = {},
): THREE.BufferGeometry {
  const wSeg = 44;
  const hSeg = 34;
  const geo = new THREE.SphereGeometry(0.082, wSeg, hSeg, phiStart, phiLength, thetaStart, thetaLength);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const colors = new Float32Array(pos.count * 3);

  const seed = options.seed ?? 1;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    if (options.mirrorX) {
      x = -x;
    }

    const u = uv ? uv.getX(i) : 0.5;
    const v = uv ? uv.getY(i) : 0.5;

    const edgeDist = Math.min(u, 1 - u, v, 1 - v);
    const sutureFactor = THREE.MathUtils.clamp(1 - edgeDist / 0.085, 0, 1);

    const zNorm = z / 0.082;
    const yNorm = y / 0.082;

    // Neurocranium proportions: narrower anteriorly, wider at parietal eminences, elongated AP
    const widthScale = 0.87 - 0.11 * Math.max(0, zNorm) + 0.11 * Math.exp(-Math.pow(zNorm + 0.14, 2) * 3.1);
    x *= widthScale;
    y *= 1.05;
    z *= 1.165;

    // Superior-anterior forehead slope + subtle frontal eminences
    if (zNorm > 0.18 && yNorm > 0) {
      z -= yNorm * 0.0095 * zNorm;
    }

    // Temporal fossa depression behind zygomatic process of frontal bone
    if (Math.abs(x) > 0.042 && zNorm > 0.12 && zNorm < 0.72 && yNorm < 0.28) {
      const hollow = Math.exp(-Math.pow((zNorm - 0.42) * 4.2, 2)) * 0.0054;
      x -= Math.sign(x) * hollow;
    }

    // Temporal line subtle raised ridge curving over frontal/parietal
    if (Math.abs(x) > 0.044 && Math.abs(yNorm - 0.18) < 0.14) {
      x += Math.sign(x) * 0.0014 * Math.exp(-Math.pow((yNorm - 0.18) * 14, 2));
    }

    // Supraorbital brow ridge + glabella on frontal bone
    if (options.browRidge && zNorm > 0.58 && yNorm < 0.28 && yNorm > -0.3) {
      const arch = Math.exp(-Math.pow((Math.abs(x) - 0.024) * 58, 2));
      const brow = (0.65 + 0.35 * arch) * Math.exp(-Math.pow((yNorm + 0.04) * 6.5, 2)) * 0.0085;
      z += brow;
    }

    // External occipital protuberance (Inion) + superior/inferior nuchal lines + suboccipital tuck
    if (options.occipitalProtuberance && zNorm < -0.6) {
      const inion = Math.exp(-Math.pow((yNorm + 0.18) * 7.5, 2)) * Math.exp(-Math.pow(x * 46, 2)) * 0.009;
      const nuchalLine = Math.exp(-Math.pow((yNorm + 0.22) * 15, 2)) * 0.0032;
      z -= inion + nuchalLine;
      if (yNorm < -0.28) {
        y += 0.0085 * Math.abs(yNorm + 0.28);
      }
    }

    if (options.parietalBoss && yNorm > 0.08 && Math.abs(zNorm) < 0.48) {
      x += Math.sign(x) * 0.0055 * Math.exp(-Math.pow((yNorm - 0.42) * 4, 2));
    }

    // Interdigitating cranial suture bevel & micro-teeth along plate boundaries
    if (sutureFactor > 0.01) {
      const serration =
        (Math.sin((u + v) * 115 + seed) * 0.55 + Math.cos((u - v) * 170 - seed) * 0.45) *
        0.0011 *
        sutureFactor;
      const len = Math.max(0.01, Math.hypot(x, y, z));
      const bevel = -0.0018 * sutureFactor + serration;
      x += (x / len) * bevel;
      y += (y / len) * bevel;
      z += (z / len) * bevel;
    }

    pos.setXYZ(i, x, y, z);

    const grain = (pseudoNoise3(x * 32, y * 32, z * 32, seed) - 0.5) * 0.045;
    const shade = 1.0 - sutureFactor * 0.28 - Math.max(0, -yNorm) * 0.08 + grain;
    colors[i * 3] = THREE.MathUtils.clamp(shade, 0.68, 1.0);
    colors[i * 3 + 1] = THREE.MathUtils.clamp(shade * 0.985, 0.66, 1.0);
    colors[i * 3 + 2] = THREE.MathUtils.clamp(shade * 0.952, 0.62, 1.0);
  }

  if (options.mirrorX && geo.index) {
    const idx = geo.index.array as Uint16Array | Uint32Array;
    for (let i = 0; i < idx.length; i += 3) {
      const tmp = idx[i + 1];
      idx[i + 1] = idx[i + 2];
      idx[i + 2] = tmp;
    }
    geo.index.needsUpdate = true;
  }

  pos.needsUpdate = true;
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return finalizeBoneGeometry(geo);
}

/**
 * Sculpted Maxilla with frontal nasal processes, crisp piriform nasal aperture,
 * anterior nasal spine, recessed canine fossae, zygomatic buttresses, and alveolar jugae.
 */
export function createMaxillaGeometry(): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(0.032, 0.0285, 0.036, 40, 12, false, -Math.PI * 0.55, Math.PI * 1.1);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    const yn = y / 0.018;
    const angle = Math.atan2(x, z);
    const absAng = Math.abs(angle);

    x *= 1.08;
    z *= 0.93;

    // Piriform nasal aperture notch
    if (yn > 0.02 && absAng < 0.46) {
      const notch = Math.cos((absAng / 0.46) * (Math.PI * 0.5)) * THREE.MathUtils.smoothstep(yn, 0.0, 0.95);
      z -= notch * 0.011;
      y -= notch * 0.005;
    }

    // Anterior nasal spine prominence
    if (absAng < 0.14 && yn > -0.15 && yn < 0.25) {
      z += Math.cos((absAng / 0.14) * (Math.PI * 0.5)) * 0.0052;
    }

    // Recessed canine fossa
    if (yn > -0.25 && yn < 0.58 && absAng > 0.34 && absAng < 0.96) {
      const fossa = Math.sin(((absAng - 0.34) / 0.62) * Math.PI) * Math.sin(((yn + 0.25) / 0.83) * Math.PI);
      z -= fossa * 0.0055;
      x -= Math.sign(x) * fossa * 0.0024;
    }

    // Alveolar jugae (tooth root ridges along upper gumline)
    if (yn < -0.1 && z > 0.004) {
      const jugae = Math.pow(Math.abs(Math.sin(angle * 8.5)), 1.7) * THREE.MathUtils.smoothstep(-yn, 0.1, 0.9);
      const rBoost = jugae * 0.0021;
      const rLen = Math.max(0.01, Math.hypot(x, z));
      x += (x / rLen) * rBoost;
      z += (z / rLen) * rBoost;
    }

    if (absAng > 0.82 && yn > 0.08) {
      x += Math.sign(x) * 0.006 * yn;
    }

    pos.setXYZ(i, x, y, z);
  }

  pos.needsUpdate = true;
  return finalizeBoneGeometry(geo, {
    aoAxis: 'radial-inward',
    aoRadius: 0.032,
    aoStrength: 0.28,
    seed: 12,
  });
}

/**
 * Sculpted Mandible with mental protuberance chin, oblique ridge, alveolar arch,
 * gonial angle flare, ascending ramus, deep sigmoid notch, sharp coronoid process, and condylar head.
 */
export function createMandibleGroup(boneMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();

  const bodyCurve = [
    new THREE.Vector3(-0.044, -0.044, 0.006),
    new THREE.Vector3(-0.036, -0.053, 0.030),
    new THREE.Vector3(-0.020, -0.058, 0.049),
    new THREE.Vector3(0, -0.062, 0.060),
    new THREE.Vector3(0.020, -0.058, 0.049),
    new THREE.Vector3(0.036, -0.053, 0.030),
    new THREE.Vector3(0.044, -0.044, 0.006),
  ];

  const bodyGeo = createVariableTubeGeometry(
    bodyCurve,
    42,
    16,
    (t, angle) => {
      const chin = Math.exp(-Math.pow((t - 0.5) * 4.2, 2));
      const basalRim = Math.sin(angle) < -0.2 ? 1.16 : 0.92;
      const mentalTrigone = chin * (Math.sin(angle) < 0 ? 1.28 : 0.85);
      return {
        rx: (0.0058 + mentalTrigone * 0.0038) * basalRim,
        ry: 0.0124 + chin * 0.0034,
      };
    },
    false,
    { aoAxis: 'radial-inward', aoRadius: 0.052, aoStrength: 0.24, seed: 21 },
  );
  g.add(new THREE.Mesh(bodyGeo, boneMat));

  const ramusShape = new THREE.Shape();
  ramusShape.moveTo(0.0085, -0.042);
  ramusShape.quadraticCurveTo(0.0095, -0.018, 0.0092, 0.008);
  ramusShape.lineTo(0.005, 0.0155);
  ramusShape.quadraticCurveTo(-0.004, 0.001, -0.0125, 0.0085);
  ramusShape.lineTo(-0.0165, 0.0125);
  ramusShape.quadraticCurveTo(-0.0205, -0.018, -0.0165, -0.0465);
  ramusShape.quadraticCurveTo(-0.006, -0.0535, 0.0085, -0.042);

  const ramusGeoRaw = new THREE.ExtrudeGeometry(ramusShape, {
    depth: 0.006,
    bevelEnabled: true,
    bevelThickness: 0.0022,
    bevelSize: 0.0018,
    bevelSegments: 3,
  });
  ramusGeoRaw.center();
  ramusGeoRaw.rotateY(Math.PI / 2);

  for (const side of [1, -1] as const) {
    const rGeo = ramusGeoRaw.clone();
    const rPos = rGeo.attributes.position;
    for (let i = 0; i < rPos.count; i++) {
      const px = rPos.getX(i);
      const py = rPos.getY(i);
      const splay = -py * 0.14 * side;
      rPos.setX(i, px + splay);
    }
    rPos.needsUpdate = true;
    const ramusMesh = new THREE.Mesh(
      finalizeBoneGeometry(rGeo, { aoAxis: 'none', seed: 25 + side }),
      boneMat,
    );
    ramusMesh.position.set(side * 0.044, -0.024, -0.001);
    g.add(ramusMesh);

    const condGeo = new THREE.SphereGeometry(0.0068, 14, 12);
    condGeo.scale(1.4, 0.78, 0.85);
    const cond = new THREE.Mesh(finalizeBoneGeometry(condGeo), boneMat);
    cond.position.set(side * 0.045, 0.006, -0.014);
    g.add(cond);
  }
  ramusGeoRaw.dispose();

  return mergeGroupSingleMaterial(g, boneMat);
}

/**
 * Anatomically sculpted individual human tooth (crown contour + cervical waist + multi-cusp molar/premolar).
 */
export function createToothGeometry(kind: 'incisor' | 'canine' | 'premolar' | 'molar'): THREE.BufferGeometry {
  const w = kind === 'molar' ? 0.0062 : kind === 'premolar' ? 0.0049 : kind === 'canine' ? 0.0046 : 0.0046;
  const h = kind === 'canine' ? 0.0112 : kind === 'incisor' ? 0.0098 : 0.0084;
  const d = kind === 'molar' ? 0.0066 : 0.0045;

  const geo = new THREE.BoxGeometry(w, h, d, 4, 6, 4);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    const yn = y / (h * 0.5);
    const waist = 1 - 0.2 * Math.exp(-Math.pow((yn - 0.42) * 3.0, 2));
    x *= waist;
    z *= waist;

    if (kind === 'incisor' && yn < 0) {
      z *= THREE.MathUtils.lerp(1.0, 0.38, -yn);
    } else if (kind === 'canine' && yn < 0) {
      const taper = THREE.MathUtils.lerp(1.0, 0.42, -yn);
      x *= taper;
      z *= taper;
    } else if ((kind === 'molar' || kind === 'premolar') && yn < -0.62) {
      const corner = Math.abs(x) > w * 0.16 && Math.abs(z) > d * 0.16 ? -0.00055 : 0.00045;
      y += corner;
    }

    x *= 0.91;
    z *= 0.91;
    pos.setXYZ(i, x, y, z);

    const rootShade = THREE.MathUtils.smoothstep(yn, 0.2, 1.0);
    colors[i * 3] = 0.98 - rootShade * 0.07;
    colors[i * 3 + 1] = 0.97 - rootShade * 0.12;
    colors[i * 3 + 2] = 0.92 - rootShade * 0.19;
  }

  pos.needsUpdate = true;
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return finalizeBoneGeometry(geo);
}

/**
 * Creates a sculpted rib arc with head, neck, costal tubercle, costal groove cross-section, and hyaline cartilage bridge.
 */
export function createRibArcGeometry(
  ribIndex: number,
  side: 1 | -1,
): { boneGeo: THREE.BufferGeometry; cartilageGeo: THREE.BufferGeometry | null } {
  const tLevel = (ribIndex - 1) / 11;
  const widthProfile = Math.sin(Math.pow(tLevel, 0.72) * Math.PI * 0.88 + 0.35);
  const halfWidth =
    ribIndex === 1
      ? 0.072
      : ribIndex === 2
      ? 0.098
      : ribIndex === 12
      ? 0.094
      : 0.074 + widthProfile * 0.086;
  const slopeDrop =
    ribIndex === 1
      ? 0.012
      : ribIndex === 2
      ? 0.021
      : 0.019 + tLevel * 0.054;

  const isFirst = ribIndex === 1;
  const isSecond = ribIndex === 2;
  const isFloating = ribIndex >= 11;
  const isFalse = ribIndex >= 8 && ribIndex <= 10;

  const p0 = new THREE.Vector3(side * 0.014, 0.002, -0.055);
  const p1 = new THREE.Vector3(
    side * (halfWidth * (isFirst ? 0.62 : 0.54)),
    -slopeDrop * (isFirst ? 0.12 : 0.17),
    isFirst ? -0.066 : -0.079,
  );
  const p2 = new THREE.Vector3(
    side * halfWidth,
    -slopeDrop * (isFirst ? 0.52 : 0.56),
    isFirst ? -0.002 : -0.008,
  );
  const p3 = new THREE.Vector3(
    side * (halfWidth * (ribIndex === 12 ? 0.68 : isFloating ? 0.76 : 0.72)),
    -slopeDrop * (isFloating ? 0.96 : 0.92),
    ribIndex === 12 ? -0.008 : ribIndex === 11 ? 0.025 : isFirst ? 0.064 : 0.068,
  );

  const bonePoints = isFloating
    ? [p0, p1, p2, p3]
    : [
        p0,
        p1,
        p2,
        p3,
        new THREE.Vector3(
          side * (halfWidth * (isFirst ? 0.34 : 0.42)),
          -slopeDrop * (isFirst ? 1.0 : 1.05),
          isFirst ? 0.088 : 0.092,
        ),
      ];

  const boneGeo = createVariableTubeGeometry(
    bonePoints,
    38,
    14,
    (t, angle) => {
      const headBump = Math.exp(-t * 20) * 0.0022;
      const tubercle = !isFloating ? Math.exp(-Math.pow((t - 0.14) * 16, 2)) * 0.0016 : 0;

      if (isFirst) {
        // Rib 1: uniquely broad flat superior-inferior surfaces + scalene tubercle
        const scalene = Math.exp(-Math.pow((t - 0.56) * 18, 2)) * 0.0018;
        return {
          rx: 0.0078 + headBump + tubercle + scalene,
          ry: 0.0029 + headBump * 0.5,
        };
      }
      if (isSecond) {
        // Rib 2: transitional oblique flattening + serratus tuberosity
        const serratus = Math.exp(-Math.pow((t - 0.48) * 14, 2)) * 0.0014;
        return {
          rx: 0.0054 + headBump + tubercle + serratus,
          ry: 0.0046 + headBump * 0.6,
        };
      }

      const taper = isFloating ? 1 - t * (ribIndex === 12 ? 0.58 : 0.45) : 0.92 + Math.sin(t * Math.PI) * 0.15;
      const groove = !isFloating && Math.sin(angle) < -0.35 && Math.cos(angle) < 0 ? 0.78 : 1.0;
      const widthScale = ribIndex >= 10 ? 0.84 : 1.0;
      return {
        rx: (0.0033 * taper + headBump + tubercle) * groove * widthScale,
        ry: (0.0076 * taper + headBump) * widthScale,
      };
    },
    false,
    { aoAxis: 'radial-inward', aoRadius: 0.12, aoStrength: 0.22, seed: ribIndex * 3 + (side === 1 ? 0 : 20) },
  );

  if (isFloating) {
    return { boneGeo, cartilageGeo: null };
  }

  const boneEnd = bonePoints[bonePoints.length - 1];
  const sternalY = isFalse
    ? -slopeDrop * 0.25 + (ribIndex - 7) * 0.018
    : -slopeDrop * 0.88;
  const sternalZ = isFalse ? 0.095 : isFirst ? 0.102 : 0.106;
  const sternalX = side * (isFalse ? 0.036 + (ribIndex - 7) * 0.014 : isFirst ? 0.02 : 0.016);

  const cartMid = new THREE.Vector3(
    (boneEnd.x + sternalX) * 0.5,
    (boneEnd.y + sternalY) * 0.5 - (isFalse ? 0.008 : 0.002),
    (boneEnd.z + sternalZ) * 0.5 + 0.004,
  );

  const cartilageGeo = createVariableTubeGeometry(
    [boneEnd, cartMid, new THREE.Vector3(sternalX, sternalY, sternalZ)],
    14,
    10,
    () => ({ rx: isFirst ? 0.0044 : 0.0032, ry: isFirst ? 0.0038 : 0.0058 }),
  );

  return { boneGeo, cartilageGeo };
}

/**
 * Creates an anatomically sculpted vertebra with level-specific distinctions:
 * - C1 Atlas ring, C2 Axis dens
 * - C3–C6 bifid (double-pronged) spinous process
 * - C7 Vertebra Prominens long horizontal spinous process
 * - T1–T12 progressive thoracic downward spinous overlap & costal facet tubercles
 * - L1–L5 massive kidney-shaped bodies, hatchet spinous processes, and L5 anterior wedge
 */
export function createVertebraMeshGroup(
  kind: 'c1' | 'c2' | 'cervical' | 'thoracic' | 'lumbar',
  scale: number,
  boneMat: THREE.Material,
  levelNumber = 1,
): THREE.Group {
  const g = new THREE.Group();

  if (kind === 'c1') {
    const ringGeo = new THREE.TorusGeometry(0.018, 0.0046, 12, 28);
    ringGeo.rotateX(Math.PI / 2);
    ringGeo.scale(1.18, 1, 0.95);
    g.add(new THREE.Mesh(finalizeBoneGeometry(ringGeo, { aoAxis: 'spine-foramen', aoStrength: 0.28 }), boneMat));

    for (const s of [-1, 1]) {
      const massGeo = new THREE.CylinderGeometry(0.0072, 0.0066, 0.011, 12);
      const mass = new THREE.Mesh(finalizeBoneGeometry(massGeo), boneMat);
      mass.position.set(s * 0.016, 0, 0);
      g.add(mass);
    }

    const tpGeo = new THREE.CapsuleGeometry(0.0038, 0.044, 4, 10);
    tpGeo.rotateZ(Math.PI / 2);
    const tp = new THREE.Mesh(finalizeBoneGeometry(tpGeo), boneMat);
    tp.position.set(0, 0, -0.002);
    g.add(tp);
    return mergeGroupSingleMaterial(g, boneMat);
  }

  const bodyRadius = kind === 'lumbar' ? 0.0228 * scale : kind === 'thoracic' ? 0.0168 * scale : 0.0135 * scale;
  const bodyHeight = kind === 'lumbar' ? 0.0248 * scale : kind === 'thoracic' ? 0.0186 * scale : 0.0132 * scale;

  const bodyGeo = new THREE.CylinderGeometry(bodyRadius * 1.06, bodyRadius * 1.08, bodyHeight, 28, 8);
  const bPos = bodyGeo.attributes.position;
  for (let i = 0; i < bPos.count; i++) {
    const x = bPos.getX(i);
    let y = bPos.getY(i);
    const z = bPos.getZ(i);
    const yn = y / (bodyHeight * 0.5);
    const endplateRim = Math.abs(yn) > 0.8 ? 1.045 : 0.87 + 0.13 * Math.pow(Math.abs(yn), 1.9);
    const postIndent = z < 0 ? 0.82 : 1.0;
    // L5 characteristic anterior wedge taller anteriorly to create lumbosacral angle
    if (kind === 'lumbar' && levelNumber === 5 && yn > 0) {
      y += z * 0.12;
    }
    bPos.setXYZ(i, x * 1.16 * endplateRim, y, z * 0.88 * endplateRim * postIndent);
  }
  bPos.needsUpdate = true;
  g.add(
    new THREE.Mesh(
      finalizeBoneGeometry(bodyGeo, { aoAxis: 'long-bone', aoRadius: bodyRadius, aoStrength: 0.24, seed: levelNumber }),
      boneMat,
    ),
  );

  if (kind === 'c2') {
    const densGeo = new THREE.CapsuleGeometry(0.0044, 0.015, 6, 10);
    const dens = new THREE.Mesh(finalizeBoneGeometry(densGeo), boneMat);
    dens.position.set(0, bodyHeight * 0.88, 0.003);
    g.add(dens);
  }

  const archGeo = new THREE.TorusGeometry(bodyRadius * 0.76, bodyRadius * 0.25, 10, 22, Math.PI * 1.18);
  archGeo.rotateX(Math.PI / 2);
  archGeo.rotateZ(-Math.PI * 0.09);
  const arch = new THREE.Mesh(finalizeBoneGeometry(archGeo, { aoAxis: 'spine-foramen', aoStrength: 0.3 }), boneMat);
  arch.position.set(0, 0, -bodyRadius * 0.78);
  g.add(arch);

  for (const s of [-1, 1]) {
    const artGeo = new THREE.CylinderGeometry(bodyRadius * 0.22, bodyRadius * 0.22, bodyHeight * 1.15, 10);
    const art = new THREE.Mesh(finalizeBoneGeometry(artGeo), boneMat);
    art.position.set(s * bodyRadius * 0.75, 0, -bodyRadius * 0.95);
    g.add(art);
  }

  const tpWidthMul =
    kind === 'lumbar'
      ? levelNumber === 3
        ? 3.65
        : 3.35
      : kind === 'thoracic' && levelNumber >= 11
      ? 2.4
      : 3.05;
  const tpGeo = new THREE.CapsuleGeometry(bodyRadius * 0.2, bodyRadius * tpWidthMul, 4, 10);
  tpGeo.rotateZ(Math.PI / 2);
  const tp = new THREE.Mesh(finalizeBoneGeometry(tpGeo), boneMat);
  tp.position.set(0, 0.001, -bodyRadius * 1.08);
  g.add(tp);

  // Level-accurate Spinous Process
  if (kind === 'cervical' && levelNumber >= 3 && levelNumber <= 6) {
    // Bifid (double-pronged) cervical spinous process for C3–C6
    for (const s of [-1, 1]) {
      const prongGeo = new THREE.CapsuleGeometry(bodyRadius * 0.16, 0.017 * scale, 4, 8);
      prongGeo.rotateX(Math.PI * 0.45);
      prongGeo.rotateY(s * 0.14);
      const prong = new THREE.Mesh(finalizeBoneGeometry(prongGeo), boneMat);
      prong.position.set(s * 0.0028, -0.001, -bodyRadius * 1.48 - 0.006);
      g.add(prong);
    }
  } else {
    const isC7 = kind === 'cervical' && levelNumber === 7;
    const isMidThoracic = kind === 'thoracic' && levelNumber >= 5 && levelNumber <= 8;
    const isLowerThoracic = kind === 'thoracic' && levelNumber >= 10;

    const spLen = isC7
      ? 0.029 * scale
      : kind === 'thoracic'
      ? (isMidThoracic ? 0.034 : isLowerThoracic ? 0.024 : 0.029) * scale
      : kind === 'lumbar'
      ? 0.023 * scale
      : 0.019 * scale;

    const spRotX = isC7
      ? Math.PI * 0.48
      : kind === 'thoracic'
      ? isMidThoracic
        ? Math.PI * 0.24
        : isLowerThoracic
        ? Math.PI * 0.42
        : Math.PI * 0.31
      : Math.PI * 0.47;

    const spDropY = kind === 'thoracic' ? (isMidThoracic ? -0.012 : isLowerThoracic ? -0.005 : -0.009) : -0.002;
    const spGeo = new THREE.CapsuleGeometry(bodyRadius * 0.2, spLen, 4, 10);
    if (kind === 'lumbar') {
      spGeo.scale(0.55, 1.4, 1.35);
    } else {
      spGeo.scale(0.65, 1, 1.3);
    }
    spGeo.rotateX(spRotX);
    const sp = new THREE.Mesh(finalizeBoneGeometry(spGeo), boneMat);
    sp.position.set(0, spDropY, -bodyRadius * 1.56 - spLen * 0.35);
    g.add(sp);
  }

  return mergeGroupSingleMaterial(g, boneMat);
}

/**
 * Distinct anatomical middle ear ossicle geometries:
 * - Malleus (hammer head + manubrium handle)
 * - Incus (anvil body + short and long crura)
 * - Stapes (head + arched crura + oval footplate)
 */
export function createAuditoryOssicleGroup(
  kind: 'malleus' | 'incus' | 'stapes',
  side: 1 | -1,
  boneMat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();

  if (kind === 'malleus') {
    const head = new THREE.Mesh(finalizeBoneGeometry(new THREE.SphereGeometry(0.0022, 10, 10)), boneMat);
    head.position.set(0, 0.0022, 0);
    const handle = new THREE.Mesh(finalizeBoneGeometry(new THREE.CapsuleGeometry(0.0008, 0.0044, 4, 8)), boneMat);
    handle.position.set(side * 0.0008, -0.0014, 0.0006);
    handle.rotation.z = side * 0.28;
    g.add(head, handle);
  } else if (kind === 'incus') {
    const bodyGeo = new THREE.SphereGeometry(0.0021, 10, 10);
    bodyGeo.scale(0.85, 1.15, 1.1);
    const body = new THREE.Mesh(finalizeBoneGeometry(bodyGeo), boneMat);
    body.position.set(0, 0.0018, 0);
    const longCrus = new THREE.Mesh(finalizeBoneGeometry(new THREE.CapsuleGeometry(0.00075, 0.004, 4, 8)), boneMat);
    longCrus.position.set(-side * 0.0012, -0.0012, -0.0004);
    longCrus.rotation.z = -side * 0.2;
    g.add(body, longCrus);
  } else {
    const archGeo = new THREE.TorusGeometry(0.0019, 0.00055, 6, 12, Math.PI);
    archGeo.rotateZ(-side * Math.PI * 0.5);
    const arch = new THREE.Mesh(finalizeBoneGeometry(archGeo), boneMat);
    const footplateGeo = new THREE.CylinderGeometry(0.0018, 0.0018, 0.0006, 12);
    footplateGeo.rotateZ(Math.PI / 2);
    footplateGeo.scale(1, 0.72, 1.18);
    const footplate = new THREE.Mesh(finalizeBoneGeometry(footplateGeo), boneMat);
    footplate.position.set(-side * 0.0017, 0, 0);
    g.add(arch, footplate);
  }

  return mergeGroupSingleMaterial(g, boneMat);
}

/**
 * Creates a sculpted triangular scapula with hollowed fossae, raised scapular spine, acromion hood,
 * hooked coracoid process, and glenoid cavity rim.
 */
export function createScapulaGroup(side: 1 | -1, boneMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();

  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(0, 0.068);
  bladeShape.quadraticCurveTo(0.055 * side, 0.064, 0.08 * side, 0.042);
  bladeShape.quadraticCurveTo(0.064 * side, -0.022, 0.012 * side, -0.092);
  bladeShape.quadraticCurveTo(-0.005 * side, -0.04, 0, 0.068);

  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.005,
    bevelEnabled: true,
    bevelThickness: 0.0032,
    bevelSize: 0.0032,
    bevelSegments: 3,
  });
  bladeGeo.center();
  const pos = bladeGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    const pz = pos.getZ(i);
    const fossaThin = Math.abs(px) < 0.024 && py < 0.015 ? 0.58 : 1.0;
    const curve = Math.abs(px) * 0.29 + Math.max(0, -py) * 0.065;
    pos.setZ(i, pz * fossaThin + curve);
  }
  pos.needsUpdate = true;
  g.add(new THREE.Mesh(finalizeBoneGeometry(bladeGeo, { aoAxis: 'radial-inward', aoRadius: 0.06, aoStrength: 0.26 }), boneMat));

  const spinePts = [
    new THREE.Vector3(-0.03 * side, 0.03, -0.006),
    new THREE.Vector3(0.026 * side, 0.044, -0.014),
    new THREE.Vector3(0.064 * side, 0.066, 0.026),
  ];
  const spineGeo = createVariableTubeGeometry(spinePts, 20, 12, (t) => ({
    rx: 0.0055 + t * 0.0068,
    ry: 0.0065 + t * 0.0028,
  }));
  g.add(new THREE.Mesh(spineGeo, boneMat));

  const glenoidGeo = new THREE.CylinderGeometry(0.0185, 0.0155, 0.014, 18);
  glenoidGeo.scale(1.0, 1.0, 0.78);
  glenoidGeo.rotateZ(side * Math.PI * 0.48);
  const glenoid = new THREE.Mesh(finalizeBoneGeometry(glenoidGeo), boneMat);
  glenoid.position.set(0.049 * side, 0.036, 0.028);
  g.add(glenoid);

  const corPts = [
    new THREE.Vector3(0.036 * side, 0.048, 0.024),
    new THREE.Vector3(0.042 * side, 0.054, 0.042),
    new THREE.Vector3(0.052 * side, 0.048, 0.052),
  ];
  const corGeo = createVariableTubeGeometry(corPts, 12, 10, (t) => ({
    rx: 0.0055 - t * 0.001,
    ry: 0.0055 - t * 0.001,
  }));
  g.add(new THREE.Mesh(corGeo, boneMat));

  return mergeGroupSingleMaterial(g, boneMat);
}

/**
 * Creates a sculpted half-pelvis (Os coxae: curved Ilium with deep iliac fossa, rolled Iliac Crest, ASIS/PSIS,
 * greater sciatic notch, deep Acetabulum cup, Ischial tuberosity, Pubic arch, Obturator ring).
 */
export function createPelvisHalfGroup(side: 1 | -1, boneMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();

  const iliumShape = new THREE.Shape();
  iliumShape.moveTo(0.032 * side, -0.01);
  iliumShape.quadraticCurveTo(0.052 * side, 0.032, 0.036 * side, 0.088);
  iliumShape.quadraticCurveTo(0.095 * side, 0.118, 0.138 * side, 0.076);
  iliumShape.quadraticCurveTo(0.144 * side, 0.03, 0.105 * side, -0.008);
  iliumShape.quadraticCurveTo(0.072 * side, 0.014, 0.032 * side, -0.01);
  iliumShape.closePath();

  const iliumGeo = new THREE.ExtrudeGeometry(iliumShape, {
    depth: 0.012,
    bevelEnabled: true,
    bevelThickness: 0.0055,
    bevelSize: 0.0045,
    bevelSegments: 3,
  });

  const pos = iliumGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    const pz = pos.getZ(i);
    const flareZ = Math.max(0, (Math.abs(px) - 0.045) * 0.72);
    const fossaThin = py > 0.012 && py < 0.076 && Math.abs(px) > 0.06 && Math.abs(px) < 0.112 ? 0.56 : 1.0;
    pos.setZ(i, pz * fossaThin + flareZ - 0.038);
  }
  pos.needsUpdate = true;
  g.add(
    new THREE.Mesh(
      finalizeBoneGeometry(iliumGeo, { aoAxis: 'radial-inward', aoRadius: 0.1, aoStrength: 0.28 }),
      boneMat,
    ),
  );

  const crestPts = [
    new THREE.Vector3(0.042 * side, 0.088, -0.035),
    new THREE.Vector3(0.085 * side, 0.106, -0.012),
    new THREE.Vector3(0.125 * side, 0.09, 0.018),
    new THREE.Vector3(0.138 * side, 0.072, 0.036),
  ];
  const crestGeo = createVariableTubeGeometry(crestPts, 22, 12, (t) => ({
    rx: 0.0086 + Math.sin(t * Math.PI) * 0.0028,
    ry: 0.0076,
  }));
  g.add(new THREE.Mesh(crestGeo, boneMat));

  // ASIS (Anterior Superior Iliac Spine) & PSIS (Posterior Superior Iliac Spine) landmarks
  const asisMesh = new THREE.Mesh(finalizeBoneGeometry(new THREE.SphereGeometry(0.0105, 12, 10)), boneMat);
  asisMesh.scale.set(0.85, 1.1, 1.25);
  asisMesh.position.set(0.138 * side, 0.071, 0.039);
  g.add(asisMesh);

  const psisMesh = new THREE.Mesh(finalizeBoneGeometry(new THREE.SphereGeometry(0.0095, 12, 10)), boneMat);
  psisMesh.scale.set(0.9, 1.15, 1.2);
  psisMesh.position.set(0.042 * side, 0.086, -0.039);
  g.add(psisMesh);

  // Ischial spine separating greater and lesser sciatic notches posteriorly
  const ischSpine = new THREE.Mesh(finalizeBoneGeometry(new THREE.ConeGeometry(0.006, 0.016, 10)), boneMat);
  ischSpine.rotation.x = -Math.PI * 0.45;
  ischSpine.rotation.z = side * 0.35;
  ischSpine.position.set(0.072 * side, -0.034, -0.028);
  g.add(ischSpine);

  const acetGeo = new THREE.TorusGeometry(0.0225, 0.0078, 12, 22);
  acetGeo.rotateY(side * Math.PI * 0.42);
  const acet = new THREE.Mesh(finalizeBoneGeometry(acetGeo), boneMat);
  acet.position.set(0.096 * side, -0.015, 0.014);
  g.add(acet);

  const acetBack = new THREE.Mesh(finalizeBoneGeometry(new THREE.SphereGeometry(0.022, 16, 12)), boneMat);
  acetBack.position.set(0.091 * side, -0.015, 0.012);
  g.add(acetBack);

  const ringPts = [
    new THREE.Vector3(0.088 * side, -0.018, 0.015),
    new THREE.Vector3(0.014 * side, -0.062, 0.052),
    new THREE.Vector3(0.022 * side, -0.086, 0.032),
    new THREE.Vector3(0.08 * side, -0.084, -0.018),
    new THREE.Vector3(0.088 * side, -0.032, -0.015),
  ];
  const pubisIschiumGeo = createVariableTubeGeometry(ringPts, 26, 12, (t) => ({
    rx: 0.0092 + Math.sin(t * Math.PI) * 0.0044,
    ry: 0.0115,
  }));
  g.add(new THREE.Mesh(pubisIschiumGeo, boneMat));

  return mergeGroupSingleMaterial(g, boneMat);
}

/**
 * Creates the Sternum (Manubrium with Jugular & Clavicular Notches, Sternal Angle ridge, Body with costal notches, Xiphoid).
 */
export function createSternumGroup(boneMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();

  const manShape = new THREE.Shape();
  manShape.moveTo(-0.028, 0.025);
  manShape.quadraticCurveTo(0, 0.013, 0.028, 0.025);
  manShape.lineTo(0.024, 0.006);
  manShape.lineTo(0.019, -0.022);
  manShape.lineTo(-0.019, -0.022);
  manShape.lineTo(-0.024, 0.006);
  manShape.closePath();

  const manGeo = new THREE.ExtrudeGeometry(manShape, {
    depth: 0.0095,
    bevelEnabled: true,
    bevelThickness: 0.0034,
    bevelSize: 0.0032,
    bevelSegments: 2,
  });
  manGeo.center();
  const man = new THREE.Mesh(finalizeBoneGeometry(manGeo), boneMat);
  man.position.set(0, 0.068, 0.006);
  man.rotation.x = -0.22;
  g.add(man);

  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(-0.014, 0.056);
  bodyShape.lineTo(0.014, 0.056);
  bodyShape.lineTo(0.018, -0.035);
  bodyShape.lineTo(0.008, -0.058);
  bodyShape.lineTo(-0.008, -0.058);
  bodyShape.lineTo(-0.018, -0.035);
  bodyShape.closePath();

  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 0.0085,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.0025,
    bevelSegments: 2,
  });
  bodyGeo.center();
  const body = new THREE.Mesh(finalizeBoneGeometry(bodyGeo), boneMat);
  body.position.set(0, -0.008, 0.015);
  body.rotation.x = -0.08;
  g.add(body);

  const xiphGeo = new THREE.ConeGeometry(0.0075, 0.028, 10);
  xiphGeo.rotateX(Math.PI);
  xiphGeo.scale(1.1, 1, 0.45);
  const xiph = new THREE.Mesh(finalizeBoneGeometry(xiphGeo), boneMat);
  xiph.position.set(0, -0.08, 0.014);
  g.add(xiph);

  return mergeGroupSingleMaterial(g, boneMat);
}

/**
 * Creates Sacrum with concave pelvic surface, sacral wings (alae), 4 pairs of anterior foramina dimples, and median sacral crest.
 */
export function createSacrumGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.048, 0.045);
  shape.quadraticCurveTo(0, 0.052, 0.048, 0.045);
  shape.quadraticCurveTo(0.042, 0.0, 0.014, -0.052);
  shape.lineTo(-0.014, -0.052);
  shape.quadraticCurveTo(-0.042, 0.0, -0.048, 0.045);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.004,
    bevelSegments: 3,
  });
  geo.center();

  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    const pz = pos.getZ(i);
    const curveZ = -Math.pow(py * 9, 2) * 0.018;
    const crest = pz < 0 && Math.abs(px) < 0.008 ? -0.0045 : 0;
    // Transverse sacral ridges on anterior face
    const ridge = pz > 0 && Math.abs(px) < 0.02 ? Math.sin(py * 165) * 0.0012 : 0;
    pos.setZ(i, pz + curveZ + crest + ridge);
  }
  pos.needsUpdate = true;
  return finalizeBoneGeometry(geo, { aoAxis: 'radial-inward', aoRadius: 0.045, aoStrength: 0.28 });
}

/**
 * Creates a rounded irregular faceted carpal or tarsal bone.
 */
export function createShortBoneGeometry(rx: number, ry: number, rz: number, seed = 1): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(1, 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const wobble = 1 + 0.16 * Math.sin(x * 4.2 + seed) * Math.cos(y * 3.4 - seed);
    pos.setXYZ(i, x * rx * wobble, y * ry * wobble, z * rz * wobble);
  }
  pos.needsUpdate = true;
  return finalizeBoneGeometry(geo, { aoAxis: 'radial-inward', aoRadius: Math.max(rx, ry, rz) * 1.1, aoStrength: 0.22, seed });
}
