import * as THREE from 'three';

/**
 * Generates procedural corrugated steel albedo + normal + roughness textures
 * so every shipping container has authentic industrial rib relief and metallic sheen.
 */
export function createCorrugatedMaps(
  baseColorHex: string,
  maxAnisotropy: number,
): {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const width = 512;
  const height = 256;

  // 1. Albedo Canvas (sRGB)
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = width;
  albedoCanvas.height = height;
  const aCtx = albedoCanvas.getContext('2d')!;

  const baseColor = new THREE.Color(baseColorHex);
  const rBase = Math.round(baseColor.r * 255);
  const gBase = Math.round(baseColor.g * 255);
  const bBase = Math.round(baseColor.b * 255);

  const ribCount = 18;
  const ribWidth = width / ribCount;

  for (let i = 0; i < ribCount; i++) {
    const x = i * ribWidth;
    const grad = aCtx.createLinearGradient(x, 0, x + ribWidth, 0);
    grad.addColorStop(0.0, `rgb(${Math.max(0, rBase - 22)}, ${Math.max(0, gBase - 22)}, ${Math.max(0, bBase - 22)})`);
    grad.addColorStop(0.22, `rgb(${Math.min(255, rBase + 14)}, ${Math.min(255, gBase + 14)}, ${Math.min(255, bBase + 14)})`);
    grad.addColorStop(0.5, `rgb(${Math.min(255, rBase + 10)}, ${Math.min(255, gBase + 10)}, ${Math.min(255, bBase + 10)})`);
    grad.addColorStop(0.78, `rgb(${Math.max(0, rBase - 18)}, ${Math.max(0, gBase - 18)}, ${Math.max(0, bBase - 18)})`);
    grad.addColorStop(1.0, `rgb(${Math.max(0, rBase - 24)}, ${Math.max(0, gBase - 24)}, ${Math.max(0, bBase - 24)})`);
    aCtx.fillStyle = grad;
    aCtx.fillRect(x, 0, ribWidth + 1, height);
  }

  // Subtle horizontal structural weld & subtle industrial patina grain
  aCtx.fillStyle = 'rgba(0, 0, 0, 0.08)';
  aCtx.fillRect(0, 0, width, 10);
  aCtx.fillRect(0, height - 10, width, 10);

  for (let i = 0; i < 900; i++) {
    const px = Math.random() * width;
    const py = Math.random() * height;
    const alpha = Math.random() * 0.05;
    aCtx.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`;
    aCtx.fillRect(px, py, 2, 2);
  }

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;

  // 2. Normal Map Canvas (Linear / NoColorSpace)
  const normalCanvas = document.createElement('canvas');
  normalCanvas.width = width;
  normalCanvas.height = height;
  const nCtx = normalCanvas.getContext('2d')!;
  nCtx.fillStyle = 'rgb(128, 128, 255)';
  nCtx.fillRect(0, 0, width, height);

  for (let i = 0; i < ribCount; i++) {
    const x = i * ribWidth;
    // Left bevel slope (+X normal tilts left -> R < 128)
    nCtx.fillStyle = 'rgb(68, 128, 240)';
    nCtx.fillRect(x, 0, ribWidth * 0.2, height);
    // Flat crest
    nCtx.fillStyle = 'rgb(128, 128, 255)';
    nCtx.fillRect(x + ribWidth * 0.2, 0, ribWidth * 0.35, height);
    // Right bevel slope (R > 128)
    nCtx.fillStyle = 'rgb(188, 128, 240)';
    nCtx.fillRect(x + ribWidth * 0.55, 0, ribWidth * 0.2, height);
    // Recessed valley
    nCtx.fillStyle = 'rgb(128, 128, 255)';
    nCtx.fillRect(x + ribWidth * 0.75, 0, ribWidth * 0.25, height);
  }

  const normalMap = new THREE.CanvasTexture(normalCanvas);
  normalMap.anisotropy = maxAnisotropy;
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.ClampToEdgeWrapping;

  // 3. Roughness Map Canvas (Linear / NoColorSpace)
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = width;
  roughCanvas.height = height;
  const rCtx = roughCanvas.getContext('2d')!;
  rCtx.fillStyle = 'rgb(138, 138, 138)';
  rCtx.fillRect(0, 0, width, height);
  for (let i = 0; i < ribCount; i++) {
    const x = i * ribWidth;
    rCtx.fillStyle = 'rgb(112, 112, 112)';
    rCtx.fillRect(x + ribWidth * 0.2, 0, ribWidth * 0.35, height);
  }
  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.anisotropy = maxAnisotropy;

  return { map, normalMap, roughnessMap };
}

/**
 * Generates crisp side-plate stencil decals showing container ID, title, and Aleena Fatima shipping seal.
 */
export function createContainerStencilTexture(
  code: string,
  title: string,
  subtitle: string,
  bgHex: string,
  textHex: string,
  accentHex: string,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Subtle architectural placard background matching container hue with crisp border
  ctx.fillStyle = bgHex;
  ctx.globalAlpha = 0.88;
  ctx.fillRect(48, 64, 928, 384);
  ctx.globalAlpha = 1;

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 4;
  ctx.strokeRect(48, 64, 928, 384);

  // Top specification line
  ctx.fillStyle = accentHex;
  ctx.font = '600 28px "JetBrains Mono", monospace';
  ctx.fillText(`${code}  /  ALEENA FATIMA DEPOT`, 92, 132);

  // Divider hairline
  ctx.strokeStyle = accentHex;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(92, 158);
  ctx.lineTo(932, 158);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Giant container title
  ctx.fillStyle = textHex;
  ctx.font = '700 132px "Oswald", sans-serif';
  ctx.fillText(title, 90, 305);

  // Subtitle
  ctx.fillStyle = accentHex;
  ctx.font = '500 32px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(subtitle.toUpperCase(), 92, 386);

  // Corner ISO weight stamp
  ctx.strokeStyle = textHex;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 2;
  ctx.strokeRect(790, 98, 142, 46);
  ctx.fillStyle = textHex;
  ctx.font = '600 20px "JetBrains Mono", monospace';
  ctx.fillText('ISO 40HC', 810, 128);
  ctx.globalAlpha = 1;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  return texture;
}

/**
 * Generates an architectural dark concrete depot apron floor with expansion seams and champagne bay markings.
 */
export function createDepotGroundTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#170910';
  ctx.fillRect(0, 0, size, size);

  // Concrete aggregate speckle
  for (let i = 0; i < 6000; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const shade = 20 + Math.floor(Math.random() * 24);
    ctx.fillStyle = `rgb(${shade + 6}, ${shade}, ${shade + 4})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Concrete slab expansion grid
  ctx.strokeStyle = 'rgba(216, 195, 165, 0.08)';
  ctx.lineWidth = 2;
  const step = 128;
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

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(8, 8);
  texture.anisotropy = maxAnisotropy;
  return texture;
}

/**
 * Radial contact shadow plane texture to ground containers cleanly onto concrete.
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.1,
    size / 2,
    size / 2,
    size * 0.5,
  );
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.65)');
  grad.addColorStop(0.65, 'rgba(0, 0, 0, 0.25)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  return new THREE.CanvasTexture(canvas);
}
