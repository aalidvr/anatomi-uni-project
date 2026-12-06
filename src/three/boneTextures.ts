import * as THREE from 'three';

export interface BoneTextureSet {
  boneColorMap: THREE.CanvasTexture;
  boneNormalMap: THREE.DataTexture;
  boneRoughnessMap: THREE.DataTexture;
  cartilageColorMap: THREE.CanvasTexture;
  pedestalMap: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
  dispose: () => void;
}

export interface TextureGenOptions {
  lowPower?: boolean;
}

function hash2I(x: number, y: number): number {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) * 2.3283064365386963e-10;
}

function valueNoise(x: number, y: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash2I(xi, yi);
  const b = hash2I(xi + 1, yi);
  const c = hash2I(xi, yi + 1);
  const d = hash2I(xi + 1, yi + 1);
  return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
}

function fbmBone(u: number, v: number): number {
  // Multi-octave longitudinal Haversian osteon striations + lamellar bone bands
  const g1 = valueNoise(u * 34, v * 4.5);
  const g2 = valueNoise(u * 76, v * 11.5) * 0.54;
  const g3 = valueNoise(u * 148, v * 28) * 0.32;
  const g4 = valueNoise(u * 14, v * 14) * 0.38;
  return (g1 + g2 + g3 + g4) / 2.24;
}

export function createProceduralTextures(
  renderer: THREE.WebGLRenderer,
  options: TextureGenOptions = {},
): BoneTextureSet {
  const lowPower = Boolean(options.lowPower);
  const maxAnisotropy = lowPower ? 2 : Math.min(8, renderer.capabilities.getMaxAnisotropy() || 1);

  // 1. Cortical Bone Albedo + Heightfield -> Normal + Roughness (512 on mobile, 768/1024 -> 512/1024 power-of-2)
  const texSize = lowPower ? 512 : 1024;
  const heightField = new Float32Array(texSize * texSize);

  const boneCanvas = document.createElement('canvas');
  boneCanvas.width = texSize;
  boneCanvas.height = texSize;
  const bCtx = boneCanvas.getContext('2d')!;
  const imgData = bCtx.createImageData(texSize, texSize);
  const pxData = imgData.data;

  for (let y = 0; y < texSize; y++) {
    const v = y / texSize;
    const rowOffset = y * texSize;
    for (let x = 0; x < texSize; x++) {
      const u = x / texSize;
      const n = fbmBone(u, v);

      const poreRoll = hash2I(x, y);
      const pore =
        poreRoll > 0.994
          ? -0.36
          : poreRoll > 0.985
          ? -0.16
          : poreRoll < 0.006
          ? -0.1
          : 0;
      const h = Math.max(0, Math.min(1, n + pore));
      heightField[rowOffset + x] = h;

      const mineralWarmth = (1 - h) * 14;
      const idx = (rowOffset + x) << 2;
      pxData[idx] = Math.round(218 + h * 31 - mineralWarmth * 0.35);
      pxData[idx + 1] = Math.round(205 + h * 33 - mineralWarmth * 0.65);
      pxData[idx + 2] = Math.round(176 + h * 34 - mineralWarmth * 1.05);
      pxData[idx + 3] = 255;
    }
  }
  bCtx.putImageData(imgData, 0, 0);

  // Periosteal vascular nutrient grooves & subtle collagen fiber tracks
  const strokeCount = lowPower ? 650 : 1600;
  for (let i = 0; i < strokeCount; i++) {
    const sx = hash2I(i, 13) * texSize;
    const sy = hash2I(i, 79) * texSize;
    const len = 12 + hash2I(i, 31) * (texSize * 0.07);
    const alpha = 0.022 + hash2I(i, 57) * 0.036;
    bCtx.strokeStyle = i % 3 === 0 ? `rgba(124, 102, 70, ${alpha})` : `rgba(255, 251, 240, ${alpha * 0.85})`;
    bCtx.lineWidth = i % 5 === 0 ? 1.05 : 0.7;
    bCtx.beginPath();
    bCtx.moveTo(sx, sy);
    bCtx.lineTo(sx + (hash2I(i, 92) - 0.5) * 4.5, sy + len);
    bCtx.stroke();
  }

  const boneColorMap = new THREE.CanvasTexture(boneCanvas);
  boneColorMap.colorSpace = THREE.SRGBColorSpace;
  boneColorMap.wrapS = THREE.RepeatWrapping;
  boneColorMap.wrapT = THREE.RepeatWrapping;
  boneColorMap.anisotropy = maxAnisotropy;

  // 2. Crisp Tangent-Space Normal Map & Calibrated Roughness Map
  const normalData = new Uint8Array(texSize * texSize * 4);
  const roughData = new Uint8Array(texSize * texSize * 4);
  const strength = lowPower ? 3.8 : 4.35;
  const mask = texSize - 1;

  for (let y = 0; y < texSize; y++) {
    const ym = (y - 1) & mask;
    const yp = (y + 1) & mask;
    const rowY = y * texSize;
    const rowYm = ym * texSize;
    const rowYp = yp * texSize;
    for (let x = 0; x < texSize; x++) {
      const xm = (x - 1) & mask;
      const xp = (x + 1) & mask;

      const dX = (heightField[rowY + xp] - heightField[rowY + xm]) * strength;
      const dY = (heightField[rowYp + x] - heightField[rowYm + x]) * strength;

      const invLen = 1 / Math.sqrt(dX * dX + dY * dY + 1);
      const nx = -dX * invLen;
      const ny = -dY * invLen;
      const nz = invLen;

      const idx = (rowY + x) << 2;
      normalData[idx] = ((nx * 0.5 + 0.5) * 255) | 0;
      normalData[idx + 1] = ((ny * 0.5 + 0.5) * 255) | 0;
      normalData[idx + 2] = ((nz * 0.5 + 0.5) * 255) | 0;
      normalData[idx + 3] = 255;

      const h = heightField[rowY + x];
      const roughVal = 0.32 + (1 - h) * 0.36;
      const roughByte = ((roughVal < 0.25 ? 0.25 : roughVal > 0.85 ? 0.85 : roughVal) * 255) | 0;
      roughData[idx] = roughByte;
      roughData[idx + 1] = roughByte;
      roughData[idx + 2] = roughByte;
      roughData[idx + 3] = 255;
    }
  }

  const boneNormalMap = new THREE.DataTexture(normalData, texSize, texSize, THREE.RGBAFormat);
  boneNormalMap.wrapS = THREE.RepeatWrapping;
  boneNormalMap.wrapT = THREE.RepeatWrapping;
  boneNormalMap.generateMipmaps = true;
  boneNormalMap.minFilter = THREE.LinearMipmapLinearFilter;
  boneNormalMap.magFilter = THREE.LinearFilter;
  boneNormalMap.anisotropy = maxAnisotropy;
  boneNormalMap.needsUpdate = true;

  const boneRoughnessMap = new THREE.DataTexture(roughData, texSize, texSize, THREE.RGBAFormat);
  boneRoughnessMap.wrapS = THREE.RepeatWrapping;
  boneRoughnessMap.wrapT = THREE.RepeatWrapping;
  boneRoughnessMap.minFilter = THREE.LinearFilter;
  boneRoughnessMap.magFilter = THREE.LinearFilter;
  boneRoughnessMap.needsUpdate = true;

  // 3. Hyaline & Fibrocartilage Map (pearlescent blue-white concentric fiber rings)
  const cartSize = 256;
  const cartCanvas = document.createElement('canvas');
  cartCanvas.width = cartSize;
  cartCanvas.height = cartSize;
  const cCtx = cartCanvas.getContext('2d')!;
  cCtx.fillStyle = '#c8dde8';
  cCtx.fillRect(0, 0, cartSize, cartSize);
  for (let i = 0; i < 420; i++) {
    const cx = hash2I(i + 8000, 11) * cartSize;
    const cy = hash2I(i + 8000, 22) * cartSize;
    cCtx.fillStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.12)' : 'rgba(116, 152, 178, 0.1)';
    cCtx.beginPath();
    cCtx.arc(cx, cy, 1.5 + hash2I(i, 33) * 4.2, 0, Math.PI * 2);
    cCtx.fill();
  }
  const cartilageColorMap = new THREE.CanvasTexture(cartCanvas);
  cartilageColorMap.colorSpace = THREE.SRGBColorSpace;
  cartilageColorMap.anisotropy = maxAnisotropy;

  // 4. Anatomical Clinical Pedestal Ring Dial
  const pedSize = lowPower ? 512 : 1024;
  const pedScale = pedSize / 1024;
  const pedCanvas = document.createElement('canvas');
  pedCanvas.width = pedSize;
  pedCanvas.height = pedSize;
  const pCtx = pedCanvas.getContext('2d')!;
  const pcx = pedSize * 0.5;
  const pcy = pedSize * 0.5;

  const pGrad = pCtx.createRadialGradient(pcx, pcy, 40 * pedScale, pcx, pcy, 500 * pedScale);
  pGrad.addColorStop(0, '#182334');
  pGrad.addColorStop(0.7, '#111927');
  pGrad.addColorStop(1, '#0c121c');
  pCtx.fillStyle = pGrad;
  pCtx.fillRect(0, 0, pedSize, pedSize);

  pCtx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
  pCtx.lineWidth = Math.max(1, 2 * pedScale);
  [180, 320, 440, 480].forEach((r) => {
    pCtx.beginPath();
    pCtx.arc(pcx, pcy, r * pedScale, 0, Math.PI * 2);
    pCtx.stroke();
  });

  for (let deg = 0; deg < 360; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    const isMajor = deg % 30 === 0;
    const r1 = (isMajor ? 450 : 466) * pedScale;
    const r2 = 480 * pedScale;
    pCtx.strokeStyle = isMajor ? 'rgba(20, 184, 166, 0.45)' : 'rgba(148, 163, 184, 0.18)';
    pCtx.lineWidth = Math.max(1, (isMajor ? 2.5 : 1) * pedScale);
    pCtx.beginPath();
    pCtx.moveTo(pcx + Math.cos(rad) * r1, pcy + Math.sin(rad) * r1);
    pCtx.lineTo(pcx + Math.cos(rad) * r2, pcy + Math.sin(rad) * r2);
    pCtx.stroke();
  }

  const pedestalMap = new THREE.CanvasTexture(pedCanvas);
  pedestalMap.colorSpace = THREE.SRGBColorSpace;
  pedestalMap.anisotropy = maxAnisotropy;

  // 5. Soft Radial Contact Shadow Map
  const shadSize = lowPower ? 256 : 512;
  const shadHalf = shadSize * 0.5;
  const shadCanvas = document.createElement('canvas');
  shadCanvas.width = shadSize;
  shadCanvas.height = shadSize;
  const sCtx = shadCanvas.getContext('2d')!;
  const sGrad = sCtx.createRadialGradient(shadHalf, shadHalf, shadSize * 0.03, shadHalf, shadHalf, shadSize * 0.47);
  sGrad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
  sGrad.addColorStop(0.45, 'rgba(0, 0, 0, 0.35)');
  sGrad.addColorStop(1, 'rgba(0, 0, 0, 0.0)');
  sCtx.fillStyle = sGrad;
  sCtx.fillRect(0, 0, shadSize, shadSize);
  const contactShadowMap = new THREE.CanvasTexture(shadCanvas);

  return {
    boneColorMap,
    boneNormalMap,
    boneRoughnessMap,
    cartilageColorMap,
    pedestalMap,
    contactShadowMap,
    dispose: () => {
      boneColorMap.dispose();
      boneNormalMap.dispose();
      boneRoughnessMap.dispose();
      cartilageColorMap.dispose();
      pedestalMap.dispose();
      contactShadowMap.dispose();
    },
  };
}
