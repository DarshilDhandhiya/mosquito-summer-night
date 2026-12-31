import * as THREE from 'three';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return { canvas: c, ctx: c.getContext('2d') };
}

export function createWoodFloorTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#6f4e37';
  ctx.fillRect(0, 0, 512, 512);
  const plankH = 64;
  for (let row = 0; row < 8; row++) {
    const shade = 92 + ((row * 19) % 28);
    ctx.fillStyle = `rgb(${shade + 18}, ${shade - 8}, ${shade - 32})`;
    ctx.fillRect(0, row * plankH, 512, plankH - 2);
    // wood grain lines
    ctx.strokeStyle = 'rgba(40, 22, 10, 0.16)';
    ctx.lineWidth = 1.5;
    for (let g = 0; g < 6; g++) {
      ctx.beginPath();
      const gy = row * plankH + 8 + g * 9;
      ctx.moveTo(0, gy);
      ctx.bezierCurveTo(170, gy + ((row + g) % 3) * 3 - 3, 340, gy - 2, 512, gy);
      ctx.stroke();
    }
    // vertical plank seam
    const seamX = ((row * 173 + 90) % 440) + 36;
    ctx.fillStyle = 'rgba(28, 16, 8, 0.55)';
    ctx.fillRect(seamX, row * plankH, 2, plankH);
    ctx.fillRect(0, row * plankH + plankH - 2, 512, 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

export function createBlueSidingTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#47729e';
  ctx.fillRect(0, 0, 512, 512);
  const rows = 12;
  const h = 512 / rows;
  for (let i = 0; i < rows; i++) {
    const grad = ctx.createLinearGradient(0, i * h, 0, (i + 1) * h);
    grad.addColorStop(0, '#5a87b5');
    grad.addColorStop(0.82, '#416991');
    grad.addColorStop(1, '#253f59');
    ctx.fillStyle = grad;
    ctx.fillRect(0, i * h, 512, h);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

export function createTornScreenTexture() {
  const { canvas, ctx } = makeCanvas(512, 384);
  ctx.clearRect(0, 0, 512, 384);

  // Subtle fine mesh wire grid
  ctx.fillStyle = 'rgba(30, 38, 48, 0.34)';
  ctx.fillRect(0, 0, 512, 384);

  ctx.strokeStyle = 'rgba(205, 220, 232, 0.42)';
  ctx.lineWidth = 1;
  for (let x = 0; x < 512; x += 8) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 384);
    ctx.stroke();
  }
  for (let y = 0; y < 384; y += 8) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Punch jagged torn hole in the middle
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  const cx = 256;
  const cy = 196;
  const pts = 26;
  for (let i = 0; i <= pts; i++) {
    const a = (i / pts) * Math.PI * 2;
    const jitter = Math.sin(i * 4.7) * 18 + Math.cos(i * 7.3) * 10;
    const rx = 112 + jitter;
    const ry = 94 + jitter * 0.8;
    const x = cx + Math.cos(a) * rx;
    const y = cy + Math.sin(a) * ry;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Frayed bright edge wires around the tear
  ctx.strokeStyle = 'rgba(235, 245, 255, 0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i <= pts; i++) {
    const a = (i / pts) * Math.PI * 2;
    const jitter = Math.sin(i * 4.7) * 18 + Math.cos(i * 7.3) * 10;
    const rx = 112 + jitter;
    const ry = 94 + jitter * 0.8;
    const x = cx + Math.cos(a) * rx;
    const y = cy + Math.sin(a) * ry;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createMarqueeBannerTexture(textTop, textBottom) {
  const { canvas, ctx } = makeCanvas(1024, 256);
  const bg = ctx.createLinearGradient(0, 0, 1024, 256);
  bg.addColorStop(0, '#f59e0b');
  bg.addColorStop(0.5, '#ea580c');
  bg.addColorStop(1, '#d97706');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 256);

  ctx.strokeStyle = '#fef3c7';
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, 996, 228);

  // Inner dark contrast pill
  ctx.fillStyle = 'rgba(17, 24, 39, 0.86)';
  ctx.fillRect(36, 36, 952, 184);

  ctx.fillStyle = '#fde68a';
  ctx.font = '800 56px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(textTop, 512, 98);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 44px Inter, system-ui, sans-serif';
  ctx.fillText(textBottom, 512, 166);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPaintingTexture() {
  const { canvas, ctx } = makeCanvas(512, 320);
  const sky = ctx.createLinearGradient(0, 0, 0, 210);
  sky.addColorStop(0, '#274472');
  sky.addColorStop(0.55, '#d98a5b');
  sky.addColorStop(1, '#f4c67a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 512, 320);

  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(360, 130, 34, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#3b4a5e';
  ctx.beginPath();
  ctx.moveTo(0, 210);
  ctx.lineTo(130, 145);
  ctx.lineTo(250, 196);
  ctx.lineTo(390, 152);
  ctx.lineTo(512, 200);
  ctx.lineTo(512, 320);
  ctx.lineTo(0, 320);
  ctx.fill();

  ctx.fillStyle = '#243429';
  ctx.fillRect(0, 235, 512, 85);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createRugTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#d5c7b2';
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = '#9c8369';
  ctx.lineWidth = 14;
  ctx.strokeRect(24, 24, 464, 464);
  ctx.strokeStyle = '#5c7c80';
  ctx.lineWidth = 5;
  ctx.strokeRect(48, 48, 416, 416);

  // subtle diamond lattice
  ctx.strokeStyle = 'rgba(92, 124, 128, 0.28)';
  ctx.lineWidth = 3;
  for (let i = -512; i < 1024; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 60);
    ctx.lineTo(i + 392, 452);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(i, 452);
    ctx.lineTo(i + 392, 60);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createTvTexture() {
  const { canvas, ctx } = makeCanvas(512, 288);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  const update = (t) => {
    const grad = ctx.createLinearGradient(0, 0, 512, 288);
    const shift = Math.sin(t * 0.45) * 0.5 + 0.5;
    grad.addColorStop(0, shift > 0.5 ? '#1d4ed8' : '#0f766e');
    grad.addColorStop(0.55, '#3b82f6');
    grad.addColorStop(1, shift > 0.5 ? '#f59e0b' : '#ec4899');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 288);

    // Moving stylized movie bars / silhouettes
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    for (let i = 0; i < 5; i++) {
      const bx = ((t * 32 + i * 130) % 620) - 80;
      ctx.fillRect(bx, 60 + i * 32, 90, 22);
    }
    ctx.fillStyle = 'rgba(10, 14, 26, 0.72)';
    ctx.fillRect(0, 0, 512, 26);
    ctx.fillRect(0, 262, 512, 26);
    tex.needsUpdate = true;
  };
  update(0);
  return { texture: tex, update };
}

export function createPizzaTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#c88c48';
  ctx.beginPath();
  ctx.arc(128, 128, 120, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#b91c1c';
  ctx.beginPath();
  ctx.arc(128, 128, 102, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(128, 128, 94, 0, Math.PI * 2);
  ctx.fill();

  // Pepperoni
  ctx.fillStyle = '#991b1b';
  const pep = [
    [90, 88], [156, 86], [128, 128], [84, 152], [164, 154], [126, 178], [132, 68],
  ];
  for (const [x, y] of pep) {
    ctx.beginPath();
    ctx.arc(x, y, 16, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createGrassTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#1f3a2a';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1800; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const h = 4 + Math.random() * 8;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(48, 96, 56, 0.55)' : 'rgba(22, 48, 30, 0.65)';
    ctx.fillRect(x, y, 2, h);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  return tex;
}

export function createGlowSpriteTexture(colorHex) {
  const { canvas, ctx } = makeCanvas(128, 128);
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
  g.addColorStop(0, colorHex);
  g.addColorStop(0.45, colorHex.replace('1)', '0.45)'));
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
