import * as THREE from 'three';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return { canvas: c, ctx: c.getContext('2d') };
}

function finalizeTex(canvas, repeatX = 1, repeatY = 1, isColor = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  return tex;
}

// High-detail hardwood floor PBR set (color + bump + roughness)
export function createWoodFloorPBR() {
  const { canvas: col, ctx } = makeCanvas(1024, 1024);
  const { canvas: bmp, ctx: bctx } = makeCanvas(1024, 1024);
  const { canvas: rgh, ctx: rctx } = makeCanvas(1024, 1024);

  const rows = 12;
  const plankH = 1024 / rows;
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 1024, 1024);
  rctx.fillStyle = '#6e6e6e';
  rctx.fillRect(0, 0, 1024, 1024);

  for (let row = 0; row < rows; row++) {
    const base = 98 + ((row * 29) % 34);
    const tone = (row * 17) % 14;
    ctx.fillStyle = `rgb(${base + 24 + tone}, ${base - 4 + tone * 0.6}, ${base - 30})`;
    ctx.fillRect(0, row * plankH, 1024, plankH);

    // Subtle plank polish variation
    const rv = 88 + ((row * 37) % 44);
    rctx.fillStyle = `rgb(${rv},${rv},${rv})`;
    rctx.fillRect(0, row * plankH, 1024, plankH);

    // Fine wood grain fibers
    for (let g = 0; g < 16; g++) {
      const gy = row * plankH + 4 + (g / 16) * (plankH - 8);
      ctx.strokeStyle = g % 3 === 0 ? 'rgba(38, 20, 8, 0.2)' : 'rgba(170, 128, 86, 0.14)';
      ctx.lineWidth = 1.2 + (g % 2);
      bctx.strokeStyle = g % 2 === 0 ? 'rgba(60,60,60,0.4)' : 'rgba(170,170,170,0.3)';
      bctx.lineWidth = 1.2;

      ctx.beginPath();
      bctx.beginPath();
      const wave = ((row * 7 + g * 3) % 7) - 3;
      ctx.moveTo(0, gy);
      ctx.bezierCurveTo(340, gy + wave, 680, gy - wave, 1024, gy);
      bctx.moveTo(0, gy);
      bctx.bezierCurveTo(340, gy + wave, 680, gy - wave, 1024, gy);
      ctx.stroke();
      bctx.stroke();
    }

    // Staggered vertical joints + bevel shadows
    for (let s = 0; s < 2; s++) {
      const seamX = (((row * 263) + s * 512 + 120) % 920) + 52;
      ctx.fillStyle = 'rgba(22, 12, 6, 0.65)';
      ctx.fillRect(seamX, row * plankH, 3, plankH);
      bctx.fillStyle = '#202020';
      bctx.fillRect(seamX, row * plankH, 4, plankH);
      rctx.fillStyle = '#e0e0e0';
      rctx.fillRect(seamX, row * plankH, 4, plankH);
    }

    // Horizontal bevel seam
    ctx.fillStyle = 'rgba(24, 14, 6, 0.72)';
    ctx.fillRect(0, row * plankH, 1024, 3);
    bctx.fillStyle = '#181818';
    bctx.fillRect(0, row * plankH, 1024, 4);
    rctx.fillStyle = '#f0f0f0';
    rctx.fillRect(0, row * plankH, 1024, 4);
  }

  return {
    map: finalizeTex(col, 5, 5, true),
    bumpMap: finalizeTex(bmp, 5, 5, false),
    roughnessMap: finalizeTex(rgh, 5, 5, false),
  };
}

// Plaster wall subtle micro-texture
export function createPlasterBump() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 6500; i++) {
    const v = 112 + Math.floor(Math.random() * 34);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 3, 3);
  }
  return finalizeTex(canvas, 3, 2, false);
}

// Subtle woven fabric bump for sofa, armchair, curtains, bedding
export function createFabricBump() {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#707070';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? 'rgba(220,220,220,0.45)' : 'rgba(60,60,60,0.4)';
    ctx.fillRect(0, y, 256, 2);
  }
  for (let x = 0; x < 256; x += 4) {
    ctx.fillStyle = x % 8 === 0 ? 'rgba(200,200,200,0.3)' : 'rgba(50,50,50,0.3)';
    ctx.fillRect(x, 0, 2, 256);
  }
  return finalizeTex(canvas, 4, 4, false);
}

// Kitchen Marble Countertop
export function createMarbleTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#eceae4';
  ctx.fillRect(0, 0, 512, 512);
  for (let v = 0; v < 18; v++) {
    ctx.strokeStyle = v % 3 === 0 ? 'rgba(110, 118, 128, 0.34)' : 'rgba(155, 160, 168, 0.22)';
    ctx.lineWidth = 1.2 + (v % 3);
    ctx.beginPath();
    let x = Math.random() * 512;
    let y = Math.random() * 512;
    ctx.moveTo(x, y);
    for (let s = 0; s < 7; s++) {
      x += (Math.random() - 0.35) * 90;
      y += (Math.random() - 0.25) * 70;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  return finalizeTex(canvas, 2, 1, true);
}

// Kitchen Subway Tile Backsplash
export function createTileTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#cfd8dc';
  ctx.fillRect(0, 0, 512, 512);
  const rows = 8;
  const cols = 4;
  const tw = 512 / cols;
  const th = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (tw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const shade = 236 + ((r * 7 + c * 11) % 16);
      ctx.fillStyle = `rgb(${shade}, ${shade + 2}, ${shade + 4})`;
      ctx.fillRect(c * tw + off + 3, r * th + 3, tw - 6, th - 6);
    }
  }
  return finalizeTex(canvas, 3, 2, true);
}

export function createBlueSidingTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  const rows = 14;
  const h = 512 / rows;
  for (let i = 0; i < rows; i++) {
    const grad = ctx.createLinearGradient(0, i * h, 0, (i + 1) * h);
    grad.addColorStop(0, '#5a87b5');
    grad.addColorStop(0.8, '#3f678e');
    grad.addColorStop(1, '#1f364e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, i * h, 512, h);
  }
  return finalizeTex(canvas, 6, 2, true);
}

export function createDeckWoodTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#3b291e';
  ctx.fillRect(0, 0, 512, 512);
  const planks = 10;
  const ph = 512 / planks;
  for (let i = 0; i < planks; i++) {
    const b = 74 + ((i * 19) % 24);
    ctx.fillStyle = `rgb(${b + 20}, ${b - 2}, ${b - 22})`;
    ctx.fillRect(0, i * ph + 2, 512, ph - 4);
    ctx.strokeStyle = 'rgba(28, 16, 8, 0.25)';
    for (let g = 0; g < 4; g++) {
      ctx.beginPath();
      ctx.moveTo(0, i * ph + 10 + g * 10);
      ctx.lineTo(512, i * ph + 10 + g * 10 + ((g % 2) * 2 - 1));
      ctx.stroke();
    }
  }
  return finalizeTex(canvas, 3, 2, true);
}

export function createTornScreenTexture() {
  const { canvas, ctx } = makeCanvas(512, 384);
  ctx.clearRect(0, 0, 512, 384);
  ctx.fillStyle = 'rgba(26, 34, 44, 0.36)';
  ctx.fillRect(0, 0, 512, 384);
  ctx.strokeStyle = 'rgba(215, 228, 240, 0.44)';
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
  const traceTear = () => {
    ctx.beginPath();
    const cx = 256;
    const cy = 196;
    const pts = 28;
    for (let i = 0; i <= pts; i++) {
      const a = (i / pts) * Math.PI * 2;
      const jitter = Math.sin(i * 4.7) * 18 + Math.cos(i * 7.3) * 11;
      const x = cx + Math.cos(a) * (118 + jitter);
      const y = cy + Math.sin(a) * (98 + jitter * 0.8);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  };
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  traceTear();
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(240, 248, 255, 0.88)';
  ctx.lineWidth = 2.4;
  traceTear();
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
  ctx.fillStyle = 'rgba(15, 21, 34, 0.88)';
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
  sky.addColorStop(0, '#1e3a5f');
  sky.addColorStop(0.52, '#d98254');
  sky.addColorStop(1, '#f4c67a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 512, 320);
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(360, 128, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2d3b4e';
  ctx.beginPath();
  ctx.moveTo(0, 212);
  ctx.lineTo(135, 140);
  ctx.lineTo(252, 198);
  ctx.lineTo(395, 148);
  ctx.lineTo(512, 200);
  ctx.lineTo(512, 320);
  ctx.lineTo(0, 320);
  ctx.fill();
  ctx.fillStyle = '#1f2e24';
  ctx.fillRect(0, 238, 512, 82);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createRugTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#d4c6b2';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = '#8b735a';
  ctx.lineWidth = 14;
  ctx.strokeRect(22, 22, 468, 468);
  ctx.strokeStyle = '#3b6d72';
  ctx.lineWidth = 6;
  ctx.strokeRect(48, 48, 416, 416);
  ctx.strokeStyle = 'rgba(59, 109, 114, 0.28)';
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
  return finalizeTex(canvas, 1, 1, true);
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

    // Horizon skyline & moving cinematic lights
    ctx.fillStyle = 'rgba(15, 23, 42, 0.52)';
    for (let b = 0; b < 9; b++) {
      const bx = b * 60;
      const bh = 55 + ((b * 37) % 72);
      ctx.fillRect(bx, 262 - bh, 50, bh);
    }
    ctx.fillStyle = 'rgba(255, 244, 214, 0.28)';
    for (let i = 0; i < 5; i++) {
      const bx = ((t * 36 + i * 130) % 620) - 80;
      ctx.fillRect(bx, 68 + i * 28, 72, 12);
    }
    ctx.fillStyle = 'rgba(6, 10, 20, 0.85)';
    ctx.fillRect(0, 0, 512, 24);
    ctx.fillRect(0, 264, 512, 24);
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
  ctx.fillStyle = '#991b1b';
  const pep = [
    [90, 88], [156, 86], [128, 128], [84, 152], [164, 154], [126, 178], [132, 68],
  ];
  for (const [x, y] of pep) {
    ctx.beginPath();
    ctx.arc(x, y, 16, 0, Math.PI * 2);
    ctx.fill();
  }
  // Basil leaves
  ctx.fillStyle = '#15803d';
  [[112, 105], [150, 130], [100, 165]].forEach(([x, y]) => {
    ctx.beginPath();
    ctx.ellipse(x, y, 9, 5, 0.5, 0, Math.PI * 2);
    ctx.fill();
  });
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createGrassTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#1b3524';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 3800; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const h = 4 + Math.random() * 10;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(54, 108, 62, 0.58)' : i % 3 === 1 ? 'rgba(20, 44, 28, 0.65)' : 'rgba(72, 120, 68, 0.42)';
    ctx.fillRect(x, y, 2, h);
  }
  return finalizeTex(canvas, 14, 14, true);
}

export function createGlowSpriteTexture(colorHex) {
  const { canvas, ctx } = makeCanvas(128, 128);
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
  g.addColorStop(0, colorHex);
  g.addColorStop(0.42, colorHex.replace('1)', '0.42)'));
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCurtainTexture() {
  const { canvas, ctx } = makeCanvas(256, 512);
  ctx.fillStyle = '#ebe3d6';
  ctx.fillRect(0, 0, 256, 512);
  for (let x = 0; x < 256; x += 28) {
    const g = ctx.createLinearGradient(x, 0, x + 28, 0);
    g.addColorStop(0, 'rgba(84, 70, 56, 0.28)');
    g.addColorStop(0.5, 'rgba(255, 252, 244, 0.2)');
    g.addColorStop(1, 'rgba(84, 70, 56, 0.28)');
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, 28, 512);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createClockTexture(timeStr = '21:47') {
  const { canvas, ctx } = makeCanvas(256, 128);
  ctx.fillStyle = '#090f1d';
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 248, 120);
  ctx.fillStyle = '#38bdf8';
  ctx.shadowColor = '#38bdf8';
  ctx.shadowBlur = 18;
  ctx.font = '700 62px Inter, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(timeStr, 128, 66);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createZzzTexture() {
  const { canvas, ctx } = makeCanvas(128, 128);
  ctx.clearRect(0, 0, 128, 128);
  ctx.font = 'italic 700 84px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(224, 242, 254, 0.94)';
  ctx.shadowColor = 'rgba(56, 189, 248, 0.8)';
  ctx.shadowBlur = 12;
  ctx.fillText('z', 64, 68);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createStarfieldSkyTexture() {
  const { canvas, ctx } = makeCanvas(1024, 512);
  const sg = ctx.createLinearGradient(0, 0, 0, 512);
  sg.addColorStop(0.0, '#040814');
  sg.addColorStop(0.28, '#0c1733');
  sg.addColorStop(0.48, '#233058');
  sg.addColorStop(0.64, '#6d4b69');
  sg.addColorStop(0.76, '#cc7b50');
  sg.addColorStop(0.84, '#5a3d3f');
  sg.addColorStop(1.0, '#14141d');
  ctx.fillStyle = sg;
  ctx.fillRect(0, 0, 1024, 512);

  for (let i = 0; i < 380; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 270;
    const r = 0.5 + Math.random() * 1.6;
    const alpha = (1 - y / 285) * (0.35 + Math.random() * 0.65);
    ctx.fillStyle = `rgba(255, 248, 224, ${alpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let c = 0; c < 24; c++) {
    const cx = Math.random() * 1024;
    const cy = 250 + Math.random() * 98;
    const rw = 60 + Math.random() * 130;
    const rh = 12 + Math.random() * 18;
    const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, rw);
    cg.addColorStop(0, 'rgba(253, 186, 116, 0.24)');
    cg.addColorStop(0.6, 'rgba(139, 92, 128, 0.14)');
    cg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rw, rh, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createStonePathTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#1b3524';
  ctx.fillRect(0, 0, 256, 256);
  const stones = [
    [60, 56, 48, 34], [176, 62, 52, 36],
    [118, 128, 62, 38],
    [54, 198, 50, 32], [180, 202, 54, 34],
  ];
  for (const [x, y, rx, ry] of stones) {
    ctx.fillStyle = '#605b54';
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  return finalizeTex(canvas, 2, 3, true);
}

export function createBeddingTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#334c6b';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 512; i += 64) {
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
  }
  return finalizeTex(canvas, 2, 2, true);
}

// Asphalt roof shingles PBR pair
export function createShinglePBR() {
  const { canvas: col, ctx } = makeCanvas(512, 512);
  const { canvas: bmp, ctx: bctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#1e2633';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#606060';
  bctx.fillRect(0, 0, 512, 512);

  const rows = 10;
  const cols = 6;
  const rh = 512 / rows;
  const cw = 512 / cols;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const shade = 30 + ((r * 13 + c * 17) % 18);
      ctx.fillStyle = `rgb(${shade}, ${shade + 7}, ${shade + 18})`;
      ctx.fillRect(c * cw + off + 2, r * rh + 2, cw - 4, rh - 4);
      // subtle mineral speckle
      for (let s = 0; s < 14; s++) {
        ctx.fillStyle = s % 2 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.22)';
        ctx.fillRect(c * cw + off + 4 + Math.random() * (cw - 8), r * rh + 4 + Math.random() * (rh - 8), 2, 2);
      }
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(c * cw + off, r * rh + rh - 4, cw, 4);
      bctx.fillStyle = '#c8c8c8';
      bctx.fillRect(c * cw + off + 2, r * rh + 2, cw - 4, rh - 6);
      bctx.fillStyle = '#202020';
      bctx.fillRect(c * cw + off, r * rh + rh - 4, cw, 4);
    }
  }
  return {
    map: finalizeTex(col, 6, 2, true),
    bumpMap: finalizeTex(bmp, 6, 2, false),
  };
}

// Clapboard siding bump map for realistic dusk shadows
export function createSidingBump() {
  const { canvas, ctx } = makeCanvas(512, 512);
  const rows = 14;
  const h = 512 / rows;
  for (let i = 0; i < rows; i++) {
    const g = ctx.createLinearGradient(0, i * h, 0, (i + 1) * h);
    g.addColorStop(0, '#c8c8c8');
    g.addColorStop(0.84, '#6e6e6e');
    g.addColorStop(1, '#121212');
    ctx.fillStyle = g;
    ctx.fillRect(0, i * h, 512, h);
  }
  return finalizeTex(canvas, 6, 2, false);
}

// Botanical foliage texture for trees & shrubs
export function createFoliageTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#1f472c';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 650; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const rx = 5 + Math.random() * 9;
    const ry = 3 + Math.random() * 5;
    const shades = ['#193b24', '#265836', '#2f6a40', '#1d442a', '#3b7444'];
    ctx.fillStyle = shades[i % shades.length];
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.random() * Math.PI);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  return finalizeTex(canvas, 2, 2, true);
}

// Stone paver texture for real 3D walkway slabs
export function createStonePaverTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#6c6862';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    const v = 80 + Math.floor(Math.random() * 70);
    ctx.fillStyle = `rgba(${v},${v - 2},${v - 5},0.35)`;
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 4 + Math.random() * 5, 4 + Math.random() * 5);
  }
  return finalizeTex(canvas, 1, 1, true);
}

// Soft translucent veined mosquito wing texture
export function createWingTexture() {
  const { canvas, ctx } = makeCanvas(256, 128);
  ctx.clearRect(0, 0, 256, 128);
  const g = ctx.createRadialGradient(80, 64, 10, 128, 64, 120);
  g.addColorStop(0, 'rgba(219, 234, 254, 0.34)');
  g.addColorStop(0.55, 'rgba(196, 181, 253, 0.16)');
  g.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(128, 64, 118, 44, 0, 0, Math.PI * 2);
  ctx.fill();

  // Delicate veins
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.42)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(10, 64);
  ctx.quadraticCurveTo(130, 32, 238, 60);
  ctx.moveTo(10, 64);
  ctx.quadraticCurveTo(120, 64, 230, 74);
  ctx.moveTo(60, 56);
  ctx.quadraticCurveTo(140, 82, 200, 92);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Soft feathered volumetric window light beam texture (zero hard cone edges!)
export function createLightBeamTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0.0, 'rgba(255, 224, 160, 0.45)');
  g.addColorStop(0.35, 'rgba(255, 214, 140, 0.16)');
  g.addColorStop(0.75, 'rgba(255, 205, 130, 0.04)');
  g.addColorStop(1.0, 'rgba(255, 200, 120, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);

  // Horizontal soft falloff mask
  ctx.globalCompositeOperation = 'destination-in';
  const hg = ctx.createLinearGradient(0, 0, 256, 0);
  hg.addColorStop(0.0, 'rgba(0,0,0,0)');
  hg.addColorStop(0.28, 'rgba(0,0,0,1)');
  hg.addColorStop(0.72, 'rgba(0,0,0,1)');
  hg.addColorStop(1.0, 'rgba(0,0,0,0)');
  ctx.fillStyle = hg;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
