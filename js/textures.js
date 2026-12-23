import * as THREE from '../vendor/three.module.min.js';

// KILN BEAT — 512px Procedural Kyoto Ceramic Atelier PBR Textures + Sobel Normal Maps + Golden-Hour PMREM
// Wet hand-thrown clay rings, machined aluminum potter's wheel, oiled walnut/hinoki timber,
// Juraku clay plaster walls, woven Tatami rush mat, and luminous ceramic studio reflections!

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function heightToNormal(hCanvas, strength = 1.6) {
  const w = hCanvas.width;
  const h = hCanvas.height;
  const src = hCanvas.getContext('2d').getImageData(0, 0, w, h).data;
  const out = makeCanvas(w, h);
  const oCtx = out.getContext('2d');
  const img = oCtx.createImageData(w, h);
  const dst = img.data;
  const s = (x, y) => src[(((y + h) % h) * w + ((x + w) % w)) * 4] / 255;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (s(x + 1, y - 1) + 2 * s(x + 1, y) + s(x + 1, y + 1) - (s(x - 1, y - 1) + 2 * s(x - 1, y) + s(x - 1, y + 1))) * strength;
      const dy = (s(x - 1, y + 1) + 2 * s(x, y + 1) + s(x + 1, y + 1) - (s(x - 1, y - 1) + 2 * s(x, y - 1) + s(x + 1, y - 1))) * strength;
      const inv = 1 / Math.hypot(dx, dy, 1);
      const k = (y * w + x) * 4;
      dst[k] = Math.round((-dx * inv * 0.5 + 0.5) * 255);
      dst[k + 1] = Math.round((-dy * inv * 0.5 + 0.5) * 255);
      dst[k + 2] = Math.round((inv * 0.5 + 0.5) * 255);
      dst[k + 3] = 255;
    }
  }
  oCtx.putImageData(img, 0, 0);
  return out;
}

function toTex(c, { rx = 1, ry = 1, srgb = true, clamp = false } = {}) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  t.wrapT = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

// 1. Hand-Thrown Moist Stoneware Clay (Concentric horizontal throwing striations + mineral grog speckles!)
function createRawClayPack() {
  const s = 512;
  const col = makeCanvas(s, s);
  const h = makeCanvas(s, s);
  const ctx = col.getContext('2d');
  const hCtx = h.getContext('2d');
  const rand = mulberry32(101);

  ctx.fillStyle = '#c4835f';
  ctx.fillRect(0, 0, s, s);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, s, s);

  // Subtle concentric finger-throwing ridges (iconic tactile pottery look!)
  for (let y = 0; y < s; y += 3) {
    const wave = Math.sin(y * 0.28) * 14 + Math.cos(y * 0.65) * 6;
    ctx.fillStyle = `rgb(${Math.round(192 + wave)}, ${Math.round(128 + wave * 0.72)}, ${Math.round(92 + wave * 0.55)})`;
    ctx.fillRect(0, y, s, 3);
    const hv = Math.round(128 + wave * 2.1);
    hCtx.fillStyle = `rgb(${hv},${hv},${hv})`;
    hCtx.fillRect(0, y, s, 3);
  }

  // Authentic fine ceramic stoneware iron-grog speckles
  for (let i = 0; i < 620; i++) {
    const x = rand() * s;
    const y = rand() * s;
    const r = 0.8 + rand() * 1.9;
    ctx.fillStyle = rand() > 0.35 ? 'rgba(84, 48, 32, 0.34)' : 'rgba(244, 212, 186, 0.24)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  return {
    map: toTex(col, { rx: 2, ry: 2, srgb: true }),
    normalMap: toTex(heightToNormal(h, 1.35), { rx: 2, ry: 2, srgb: false })
  };
}

// 2. Machined Aluminum & Slate Rokuro Potter's Wheel Head (Concentric centering rings!)
function createWheelHeadPack() {
  const s = 512;
  const col = makeCanvas(s, s);
  const h = makeCanvas(s, s);
  const ctx = col.getContext('2d');
  const hCtx = h.getContext('2d');

  // Brushed gunmetal-silver radial lathe metal
  const grad = ctx.createRadialGradient(256, 256, 10, 256, 256, 256);
  grad.addColorStop(0, '#9ba3af');
  grad.addColorStop(0.55, '#7c8490');
  grad.addColorStop(0.88, '#5f6773');
  grad.addColorStop(1, '#464d58');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, s, s);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, s, s);

  // Subtle brushed circular turning marks + wet slip-clay water ring!
  for (let r = 18; r < 248; r += 6) {
    ctx.strokeStyle = r % 36 === 0 ? 'rgba(26, 30, 38, 0.58)' : 'rgba(232, 238, 248, 0.10)';
    ctx.lineWidth = r % 36 === 0 ? 3.0 : 1.0;
    ctx.beginPath();
    ctx.arc(256, 256, r, 0, Math.PI * 2);
    ctx.stroke();

    if (r % 36 === 0) {
      hCtx.strokeStyle = '#383838';
      hCtx.lineWidth = 3.2;
      hCtx.beginPath();
      hCtx.arc(256, 256, r, 0, Math.PI * 2);
      hCtx.stroke();
    }
  }

  // Two brass bat-pin holes so you literally SEE the wheel spinning cleanly with the beat!
  for (const px of [144, 368]) {
    ctx.fillStyle = '#d4a348';
    ctx.beginPath();
    ctx.arc(px, 256, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#332410';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Delicate wet clay slip smear ring around center
  const slip = ctx.createRadialGradient(256, 256, 72, 256, 256, 178);
  slip.addColorStop(0, 'rgba(182, 128, 96, 0.34)');
  slip.addColorStop(0.7, 'rgba(164, 114, 84, 0.14)');
  slip.addColorStop(1, 'rgba(164, 114, 84, 0)');
  ctx.fillStyle = slip;
  ctx.beginPath();
  ctx.arc(256, 256, 178, 0, Math.PI * 2);
  ctx.fill();

  return {
    map: toTex(col, { clamp: true, srgb: true }),
    normalMap: toTex(heightToNormal(h, 1.5), { clamp: true, srgb: false })
  };
}

// 3. Warm Satin Walnut / Hinoki Japanese Machiya Atelier Timber (Wide calm slabs, golden reflection!)
function createAtelierWoodPack() {
  const s = 512;
  const col = makeCanvas(s, s);
  const h = makeCanvas(s, s);
  const r = makeCanvas(s, s);
  const ctx = col.getContext('2d');
  const hCtx = h.getContext('2d');
  const rCtx = r.getContext('2d');
  const rand = mulberry32(204);

  ctx.fillStyle = '#4e3322';
  ctx.fillRect(0, 0, s, s);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, s, s);
  rCtx.fillStyle = '#727272';
  rCtx.fillRect(0, 0, s, s);

  // Two wide hand-oiled cedar/walnut boards per tile
  for (let py = 0; py < s; py += 256) {
    const tone = Math.floor((rand() - 0.5) * 10);
    const g = ctx.createLinearGradient(0, py, 0, py + 256);
    g.addColorStop(0, `rgb(${78 + tone}, ${50 + tone}, ${32 + tone})`);
    g.addColorStop(0.5, `rgb(${92 + tone}, ${60 + tone}, ${38 + tone})`);
    g.addColorStop(1, `rgb(${72 + tone}, ${46 + tone}, ${29 + tone})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, py + 3, s, 250);
    ctx.fillStyle = '#25150c';
    ctx.fillRect(0, py, s, 3);
    hCtx.fillStyle = '#484848';
    hCtx.fillRect(0, py, s, 3);
    rCtx.fillStyle = '#cccbca';
    rCtx.fillRect(0, py, s, 3);
  }

  // Smooth organic wood cathedral fibers
  for (let i = 0; i < 200; i++) {
    const y = rand() * s;
    const amp = 6 + rand() * 14;
    ctx.strokeStyle = rand() > 0.48 ? 'rgba(138, 94, 58, 0.16)' : 'rgba(34, 18, 10, 0.18)';
    ctx.lineWidth = 1.4 + rand() * 3.0;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(s * 0.33, y + (rand() - 0.5) * amp, s * 0.66, y + (rand() - 0.5) * amp, s, y);
    ctx.stroke();

    hCtx.strokeStyle = rand() > 0.5 ? '#8d8d8d' : '#737373';
    hCtx.lineWidth = 1.4;
    hCtx.beginPath();
    hCtx.moveTo(0, y);
    hCtx.lineTo(s, y + (rand() - 0.5) * 3);
    hCtx.stroke();
  }

  for (let i = 0; i < 14; i++) {
    const x = rand() * s;
    const y = rand() * s;
    const g = rCtx.createRadialGradient(x, y, 4, x, y, 42 + rand() * 48);
    g.addColorStop(0, 'rgba(42,42,42,0.34)');
    g.addColorStop(1, 'rgba(114,114,114,0)');
    rCtx.fillStyle = g;
    rCtx.beginPath();
    rCtx.arc(x, y, 90, 0, Math.PI * 2);
    rCtx.fill();
  }

  return {
    map: toTex(col, { rx: 1, ry: 1, srgb: true }),
    normalMap: toTex(heightToNormal(h, 0.8), { rx: 1, ry: 1, srgb: false }),
    roughnessMap: toTex(r, { rx: 1, ry: 1, srgb: false })
  };
}

// 4. Warm Kyoto Juraku Earthen Clay Wall Plaster
function createJurakuWallPack() {
  const s = 256;
  const col = makeCanvas(s, s);
  const h = makeCanvas(s, s);
  const ctx = col.getContext('2d');
  const hCtx = h.getContext('2d');
  const rand = mulberry32(512);

  ctx.fillStyle = '#9c866d';
  ctx.fillRect(0, 0, s, s);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, s, s);

  for (let i = 0; i < 360; i++) {
    const x = rand() * s;
    const y = rand() * s;
    const r = 6 + rand() * 20;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(182, 160, 132, 0.14)' : 'rgba(92, 74, 56, 0.13)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    hCtx.fillStyle = rand() > 0.5 ? 'rgba(146,146,146,0.18)' : 'rgba(104,104,104,0.18)';
    hCtx.beginPath();
    hCtx.arc(x, y, r, 0, Math.PI * 2);
    hCtx.fill();
  }
  // Tiny traditional rice-straw flecks in Kyoto earthen plaster
  for (let i = 0; i < 95; i++) {
    const x = rand() * s;
    const y = rand() * s;
    const a = rand() * Math.PI;
    ctx.strokeStyle = 'rgba(218, 198, 158, 0.34)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * 6, y + Math.sin(a) * 6);
    ctx.stroke();
  }

  return {
    map: toTex(col, { rx: 2, ry: 2, srgb: true }),
    normalMap: toTex(heightToNormal(h, 1.1), { rx: 2, ry: 2, srgb: false })
  };
}

// 5. Woven Japanese Rush-Straw Tatami Mat (for Tokonoma Tea-House Gallery Pedestal!)
function createTatamiPack() {
  const s = 256;
  const col = makeCanvas(s, s);
  const h = makeCanvas(s, s);
  const ctx = col.getContext('2d');
  const hCtx = h.getContext('2d');
  const rand = mulberry32(808);

  ctx.fillStyle = '#b4a56e';
  ctx.fillRect(0, 0, s, s);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, s, s);

  for (let y = 0; y < s; y += 4) {
    const shift = Math.floor((rand() - 0.5) * 14);
    ctx.fillStyle = `rgb(${178 + shift}, ${164 + shift}, ${106 + shift})`;
    ctx.fillRect(0, y, s, 3);
    ctx.fillStyle = 'rgba(84, 74, 42, 0.32)';
    ctx.fillRect(0, y + 3, s, 1);

    hCtx.fillStyle = '#a4a4a4';
    hCtx.fillRect(0, y, s, 3);
    hCtx.fillStyle = '#505050';
    hCtx.fillRect(0, y + 3, s, 1);
  }
  for (let x = 0; x < s; x += 16) {
    ctx.fillStyle = 'rgba(110, 98, 56, 0.14)';
    ctx.fillRect(x, 0, 2, s);
  }

  return {
    map: toTex(col, { rx: 2, ry: 2, srgb: true }),
    normalMap: toTex(heightToNormal(h, 1.4), { rx: 2, ry: 2, srgb: false })
  };
}

function createRadialTex(c0, c1, c2) {
  const s = 128;
  const c = makeCanvas(s, s);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 60);
  g.addColorStop(0, c0);
  g.addColorStop(0.38, c1);
  g.addColorStop(1, c2);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  return toTex(c, { clamp: true, srgb: true });
}

function createDropTex() {
  const s = 128;
  const c = makeCanvas(s, s);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(54, 48, 3, 64, 64, 48);
  g.addColorStop(0, 'rgba(255,255,255,0.98)');
  g.addColorStop(0.32, 'rgba(220,248,255,0.88)');
  g.addColorStop(0.70, 'rgba(130,210,224,0.38)');
  g.addColorStop(1, 'rgba(80,160,180,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(64, 64, 48, 0, Math.PI * 2);
  ctx.fill();
  return toTex(c, { clamp: true, srgb: true });
}

// Authentic Kyoto Studio Splash-Pan Patina (Cast-iron slate flecked with subtle dried terracotta clay slip!)
function createSplashPanTex() {
  const s = 256;
  const c = makeCanvas(s, s);
  const ctx = c.getContext('2d');
  const rand = mulberry32(919);
  ctx.fillStyle = '#333b45';
  ctx.fillRect(0, 0, s, s);
  // Subtle lathe brushing
  for (let y = 0; y < s; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.04)';
    ctx.fillRect(0, y, s, 2);
  }
  // Authentic potter's clay slip splashes along upper inner rim
  for (let i = 0; i < 85; i++) {
    const x = rand() * s;
    const y = rand() * s;
    const r = 1.5 + rand() * 5.5;
    ctx.fillStyle = rand() > 0.4 ? 'rgba(186, 138, 102, 0.22)' : 'rgba(138, 178, 162, 0.14)';
    ctx.beginPath();
    ctx.ellipse(x, y, r * 1.4, r * 0.7, rand() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  return toTex(c, { rx: 3, ry: 1, srgb: true });
}

// Delicate Notched Pink Kyoto Sakura Cherry Blossom Petal Sprite
function createSakuraPetalTex() {
  const s = 64;
  const c = makeCanvas(s, s);
  const ctx = c.getContext('2d');
  ctx.save();
  ctx.translate(32, 34);
  const g = ctx.createRadialGradient(0, -4, 2, 0, 0, 26);
  g.addColorStop(0, 'rgba(255, 244, 248, 0.98)');
  g.addColorStop(0.55, 'rgba(255, 198, 218, 0.94)');
  g.addColorStop(1, 'rgba(244, 152, 184, 0.85)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, 18);
  ctx.bezierCurveTo(-18, 8, -20, -14, -4, -22);
  ctx.lineTo(0, -14); // Iconic sakura petal notch!
  ctx.lineTo(4, -22);
  ctx.bezierCurveTo(20, -14, 18, 8, 0, 18);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  return toTex(c, { clamp: true, srgb: true });
}

// 6. Sunlit Golden-Hour Kyoto Ceramic Studio PMREM (Makes Wet Clay & Glossy Porcelain Sing!)
export function createAtelierEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(36, 18, 14),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      vertexShader: `varying vec3 vP; void main(){ vP=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `
        varying vec3 vP;
        void main(){
          float h = clamp(vP.y * 0.5 + 0.5, 0.0, 1.0);
          vec3 floorCol = vec3(0.32, 0.20, 0.12);
          vec3 wallCol  = vec3(0.54, 0.42, 0.30);
          vec3 skyCol   = vec3(0.64, 0.78, 0.92);
          vec3 col = mix(floorCol, wallCol, smoothstep(0.18, 0.55, h));
          col = mix(col, skyCol, smoothstep(0.62, 0.95, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `
    })
  );
  envScene.add(dome);

  // Huge sunlit golden-hour Shoji window light-card on upper left (signature porcelain highlight stripe!)
  const sunWindow = new THREE.Mesh(
    new THREE.PlaneGeometry(11, 14),
    new THREE.MeshBasicMaterial({ color: 0xfff0c8, side: THREE.DoubleSide })
  );
  sunWindow.rotation.y = Math.PI / 2;
  sunWindow.position.set(-15, 5, 2);
  envScene.add(sunWindow);

  // Soft cool daylight bounce card on right (gives glossy glazes gorgeous 2-tone Fresnel depth!)
  const coolBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(9, 10),
    new THREE.MeshBasicMaterial({ color: 0xb6dcff, side: THREE.DoubleSide })
  );
  coolBounce.rotation.y = -Math.PI / 2;
  coolBounce.position.set(15, 4, 1);
  envScene.add(coolBounce);

  // Overhead warm paper pendant reflection strip
  const topStrip = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.4, 14),
    new THREE.MeshBasicMaterial({ color: 0xffe6ba })
  );
  topStrip.position.set(0, 14, 0);
  envScene.add(topStrip);

  const rt = pmrem.fromScene(envScene, 0.03);
  pmrem.dispose();
  return rt.texture;
}

let PACK = null;
export function getTextures() {
  if (PACK) return PACK;
  PACK = {
    rawClay: createRawClayPack(),
    wheelHead: createWheelHeadPack(),
    atelierWood: createAtelierWoodPack(),
    jurakuWall: createJurakuWallPack(),
    tatami: createTatamiPack(),
    splashPan: createSplashPanTex(),
    sakuraPetal: createSakuraPetalTex(),
    drop: createDropTex(),
    glowGold: createRadialTex('rgba(255,252,226,0.96)', 'rgba(255,204,92,0.52)', 'rgba(235,148,32,0)'),
    glowJade: createRadialTex('rgba(236,255,250,0.96)', 'rgba(94,224,186,0.52)', 'rgba(32,148,124,0)'),
    dustMote: createRadialTex('rgba(255,244,210,0.85)', 'rgba(255,212,132,0.32)', 'rgba(255,190,90,0)')
  };
  return PACK;
}
