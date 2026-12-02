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

function hash2D(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function valueNoise(x: number, y: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash2D(xi, yi);
  const b = hash2D(xi + 1, yi);
  const c = hash2D(xi, yi + 1);
  const d = hash2D(xi + 1, yi + 1);
  return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
}

function fbmBone(u: number, v: number): number {
  // Multi-octave longitudinal Haversian osteon grain + fine trabecular micro-porosity
  const g1 = valueNoise(u * 28, v * 5.5);
  const g2 = valueNoise(u * 62, v * 14) * 0.52;
  const g3 = valueNoise(u * 124, v * 34) * 0.28;
  const g4 = valueNoise(u * 12, v * 12) * 0.42;
  const g5 = valueNoise(u * 220, v * 85) * 0.14;
  return (g1 + g2 + g3 + g4 + g5) / 2.36;
}

export function createProceduralTextures(renderer: THREE.WebGLRenderer): BoneTextureSet {
  const maxAnisotropy = Math.min(16, renderer.capabilities.getMaxAnisotropy() || 1);

  // 1. 1024x1024 Cortical Bone Albedo + Heightfield -> Normal + Roughness
  const texSize = 1024;
  const heightField = new Float32Array(texSize * texSize);

  const boneCanvas = document.createElement('canvas');
  boneCanvas.width = texSize;
  boneCanvas.height = texSize;
  const bCtx = boneCanvas.getContext('2d')!;
  const imgData = bCtx.createImageData(texSize, texSize);

  for (let y = 0; y < texSize; y++) {
    for (let x = 0; x < texSize; x++) {
      const u = x / texSize;
      const v = y / texSize;
      const n = fbmBone(u, v);

      // Trabecular & nutrient micro-foramina pores
      const poreRoll = hash2D(x * 0.58, y * 0.58);
      const pore = poreRoll > 0.9945 ? -0.34 : poreRoll > 0.987 ? -0.14 : 0;
      const h = Math.max(0, Math.min(1, n + pore));
      heightField[y * texSize + x] = h;

      // Authentic medical specimen cortical ivory-calcium gradation
      const idx = (y * texSize + x) * 4;
      imgData.data[idx] = Math.round(220 + h * 29);
      imgData.data[idx + 1] = Math.round(208 + h * 31);
      imgData.data[idx + 2] = Math.round(180 + h * 31);
      imgData.data[idx + 3] = 255;
    }
  }
  bCtx.putImageData(imgData, 0, 0);

  // Periosteal vascular nutrient grooves & subtle collagen fibers
  for (let i = 0; i < 1600; i++) {
    const sx = hash2D(i, 1.3) * texSize;
    const sy = hash2D(i, 7.9) * texSize;
    const len = 18 + hash2D(i, 3.1) * 68;
    const alpha = 0.018 + hash2D(i, 5.7) * 0.036;
    bCtx.strokeStyle = i % 2 === 0 ? `rgba(138, 118, 86, ${alpha})` : `rgba(255, 252, 244, ${alpha})`;
    bCtx.lineWidth = 0.75;
    bCtx.beginPath();
    bCtx.moveTo(sx, sy);
    bCtx.lineTo(sx + (hash2D(i, 9.2) - 0.5) * 4.2, sy + len);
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
  const strength = 3.4;

  for (let y = 0; y < texSize; y++) {
    const ym = (y - 1 + texSize) % texSize;
    const yp = (y + 1) % texSize;
    for (let x = 0; x < texSize; x++) {
      const xm = (x - 1 + texSize) % texSize;
      const xp = (x + 1) % texSize;

      const dX = (heightField[y * texSize + xp] - heightField[y * texSize + xm]) * strength;
      const dY = (heightField[yp * texSize + x] - heightField[ym * texSize + x]) * strength;

      let nx = -dX;
      let ny = -dY;
      let nz = 1.0;
      const len = Math.hypot(nx, ny, nz);
      nx /= len;
      ny /= len;
      nz /= len;

      const idx = (y * texSize + x) * 4;
      normalData[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      normalData[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      normalData[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      normalData[idx + 3] = 255;

      const h = heightField[y * texSize + x];
      const roughByte = Math.round((0.36 + (1 - h) * 0.28) * 255);
      roughData[idx] = roughByte;
      roughData[idx + 1] = roughByte;
      roughData[idx + 2] = roughByte;
      roughData[idx + 3] = 255;
    }
  }

  const boneNormalMap = new THREE.DataTexture(normalData, texSize, texSize, THREE.RGBAFormat);
  boneNormalMap.wrapS = THREE.RepeatWrapping;
  boneNormalMap.wrapT = THREE.RepeatWrapping;
  boneNormalMap.anisotropy = maxAnisotropy;
  boneNormalMap.needsUpdate = true;

  const boneRoughnessMap = new THREE.DataTexture(roughData, texSize, texSize, THREE.RGBAFormat);
  boneRoughnessMap.wrapS = THREE.RepeatWrapping;
  boneRoughnessMap.wrapT = THREE.RepeatWrapping;
  boneRoughnessMap.anisotropy = maxAnisotropy;
  boneRoughnessMap.needsUpdate = true;

  // 3. Hyaline & Fibrocartilage Map (pearlescent blue-white concentric fiber rings)
  const cartCanvas = document.createElement('canvas');
  cartCanvas.width = 256;
  cartCanvas.height = 256;
  const cCtx = cartCanvas.getContext('2d')!;
  cCtx.fillStyle = '#c8dde8';
  cCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 600; i++) {
    const cx = hash2D(i + 8000, 1.1) * 256;
    const cy = hash2D(i + 8000, 2.2) * 256;
    cCtx.fillStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.12)' : 'rgba(116, 152, 178, 0.1)';
    cCtx.beginPath();
    cCtx.arc(cx, cy, 1.5 + hash2D(i, 3.3) * 4.5, 0, Math.PI * 2);
    cCtx.fill();
  }
  const cartilageColorMap = new THREE.CanvasTexture(cartCanvas);
  cartilageColorMap.colorSpace = THREE.SRGBColorSpace;
  cartilageColorMap.anisotropy = maxAnisotropy;

  // 4. Anatomical Clinical Pedestal Ring Dial
  const pedCanvas = document.createElement('canvas');
  pedCanvas.width = 1024;
  pedCanvas.height = 1024;
  const pCtx = pedCanvas.getContext('2d')!;
  const pcx = 512;
  const pcy = 512;

  const pGrad = pCtx.createRadialGradient(pcx, pcy, 40, pcx, pcy, 500);
  pGrad.addColorStop(0, '#182334');
  pGrad.addColorStop(0.7, '#111927');
  pGrad.addColorStop(1, '#0c121c');
  pCtx.fillStyle = pGrad;
  pCtx.fillRect(0, 0, 1024, 1024);

  pCtx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
  pCtx.lineWidth = 2;
  [180, 320, 440, 480].forEach((r) => {
    pCtx.beginPath();
    pCtx.arc(pcx, pcy, r, 0, Math.PI * 2);
    pCtx.stroke();
  });

  for (let deg = 0; deg < 360; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    const isMajor = deg % 30 === 0;
    const r1 = isMajor ? 450 : 466;
    const r2 = 480;
    pCtx.strokeStyle = isMajor ? 'rgba(20, 184, 166, 0.45)' : 'rgba(148, 163, 184, 0.18)';
    pCtx.lineWidth = isMajor ? 2.5 : 1;
    pCtx.beginPath();
    pCtx.moveTo(pcx + Math.cos(rad) * r1, pcy + Math.sin(rad) * r1);
    pCtx.lineTo(pcx + Math.cos(rad) * r2, pcy + Math.sin(rad) * r2);
    pCtx.stroke();
  }

  const pedestalMap = new THREE.CanvasTexture(pedCanvas);
  pedestalMap.colorSpace = THREE.SRGBColorSpace;
  pedestalMap.anisotropy = maxAnisotropy;

  // 5. Soft Radial Contact Shadow Map
  const shadCanvas = document.createElement('canvas');
  shadCanvas.width = 512;
  shadCanvas.height = 512;
  const sCtx = shadCanvas.getContext('2d')!;
  const sGrad = sCtx.createRadialGradient(256, 256, 15, 256, 256, 240);
  sGrad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
  sGrad.addColorStop(0.45, 'rgba(0, 0, 0, 0.35)');
  sGrad.addColorStop(1, 'rgba(0, 0, 0, 0.0)');
  sCtx.fillStyle = sGrad;
  sCtx.fillRect(0, 0, 512, 512);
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
