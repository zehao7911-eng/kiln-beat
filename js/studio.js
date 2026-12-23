import * as THREE from '../vendor/three.module.min.js';
import { getTextures } from './textures.js';

// KILN BEAT — Sculpted Sunlit Kyoto Ceramic Atelier, Machined Rokuro Potter's Wheel,
// Real-Time Spinning & Vertex-Deforming 3D Clay Vessel with GPU Pouring-Glaze & Kintsugi Shader,
// Curved Brass Potter's Calipers, Copper Glaze Ladle, and Tokonoma Tea-House Sakura Reveal!

export const WHEEL_TOP_Y = 0.50;
export const WHEEL_Z = 0.24;

// ---- 3 Authentic Master Ceramic Vessel Blueprints (Height-normalized t in [0..1] -> Target Radius) ----
export function getBlueprintRadius(blueprintId, t) {
  const u = THREE.MathUtils.clamp(t, 0, 1);
  if (blueprintId === 'cobalt') {
    // Moonlight Amphora: sculpted pedestal foot -> high dramatic shoulders -> narrow collar -> rolled lip!
    const foot = 0.20 + Math.sin(u * Math.PI * 0.72) * 0.22;
    const shoulder = Math.exp(-Math.pow((u - 0.60) / 0.24, 2)) * 0.14;
    const neckPinch = -Math.exp(-Math.pow((u - 0.84) / 0.10, 2)) * 0.15;
    const lipFlare = Math.pow(Math.max(0, (u - 0.87) / 0.13), 1.6) * 0.085;
    return THREE.MathUtils.clamp(foot + shoulder + neckPinch + lipFlare, 0.12, 0.44);
  }
  if (blueprintId === 'kintsugi') {
    // Dragon Pagoda Urn: sculpted double-bulb ceremonial silhouette with flared crown!
    const lowerBelly = 0.22 + Math.sin(u * Math.PI) * 0.17;
    const waist = -Math.exp(-Math.pow((u - 0.48) / 0.12, 2)) * 0.095;
    const upperBulb = Math.exp(-Math.pow((u - 0.68) / 0.14, 2)) * 0.11;
    const neck = -Math.exp(-Math.pow((u - 0.86) / 0.09, 2)) * 0.12;
    const crown = Math.pow(Math.max(0, (u - 0.88) / 0.12), 1.5) * 0.11;
    return THREE.MathUtils.clamp(lowerBelly + waist + upperBulb + neck + crown, 0.13, 0.43);
  }
  // Default 'celadon': Imperial Swan-Neck Vase — classic lush belly tapering into an ultra-graceful slender neck!
  const belly = 0.19 + Math.sin(Math.pow(u, 0.75) * Math.PI) * 0.235;
  const neckDip = -Math.exp(-Math.pow((u - 0.78) / 0.16, 2)) * 0.155;
  const lotusLip = Math.pow(Math.max(0, (u - 0.86) / 0.14), 1.7) * 0.105;
  return THREE.MathUtils.clamp(belly + neckDip + lotusLip, 0.115, 0.44);
}

// ---- Grounded Soft Contact Shadow Decal Helper ----
function createContactShadow(rx, rz, opacity = 0.56) {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
  g.addColorStop(0, `rgba(22,12,6,${opacity})`);
  g.addColorStop(0.62, `rgba(22,12,6,${opacity * 0.4})`);
  g.addColorStop(1, 'rgba(22,12,6,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(rx * 2, rz * 2),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
  );
  m.rotation.x = -Math.PI / 2;
  return m;
}

// ---- Golden-Hour Sunlit Shoji Window Shader (Warm Kyoto Sunlight + Swaying Maple Branch Silhouette!) ----
function createSunlitShojiShader() {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uSpirit: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `
      uniform float uTime;
      uniform float uSpirit;
      varying vec2 vUv;
      void main() {
        vec2 uv = vUv;
        // Warm honey-amber afternoon Kyoto sunlight pouring through translucent washi paper!
        vec3 topCol = mix(vec3(0.94, 0.84, 0.64), vec3(0.98, 0.90, 0.72), uSpirit);
        vec3 botCol = vec3(0.72, 0.48, 0.28);
        vec3 col = mix(botCol, topCol, smoothstep(0.05, 0.92, uv.y));

        // Soft afternoon sun-disc glow behind upper pane
        float sun = smoothstep(0.55, 0.06, length(uv - vec2(0.52, 0.76)));
        col += vec3(0.18, 0.14, 0.06) * sun;

        // Delicate swaying Kyoto maple (Momiji) branch & leaf silhouette outside the paper screen
        float sway = sin(uTime * 0.95) * 0.018;
        float stem = smoothstep(0.032, 0.008, abs((uv.x + sway * uv.y) - (0.24 + uv.y * 0.38)));
        float twig = smoothstep(0.024, 0.006, abs((uv.y - 0.56) - (uv.x - 0.42) * 0.48)) * step(0.40, uv.x) * step(uv.x, 0.84);
        float l1 = smoothstep(0.095, 0.018, length((uv - vec2(0.46 + sway, 0.62)) * vec2(1.0, 1.7)));
        float l2 = smoothstep(0.088, 0.018, length((uv - vec2(0.30 + sway, 0.78)) * vec2(1.0, 1.7)));
        float l3 = smoothstep(0.082, 0.018, length((uv - vec2(0.68 + sway, 0.66)) * vec2(1.0, 1.7)));
        float l4 = smoothstep(0.074, 0.016, length((uv - vec2(0.56 + sway, 0.44)) * vec2(1.1, 1.8)));
        float sh = clamp(stem * 0.72 + twig * 0.56 + (l1 + l2 + l3 + l4) * 0.54, 0.0, 0.85);
        col *= (1.0 - sh * 0.68);

        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
}

// ---- Hand-Turned Background Shelf Vessel Helper (Real LatheGeometry Profiles!) ----
function createShelfPot(type, mat) {
  let pts;
  if (type === 0) {
    // Celadon long-neck bottle
    pts = [
      new THREE.Vector2(0, 0), new THREE.Vector2(0.07, 0), new THREE.Vector2(0.11, 0.09),
      new THREE.Vector2(0.105, 0.18), new THREE.Vector2(0.042, 0.26), new THREE.Vector2(0.038, 0.35),
      new THREE.Vector2(0.052, 0.38), new THREE.Vector2(0.042, 0.38), new THREE.Vector2(0.032, 0.32)
    ];
  } else if (type === 1) {
    // Silky 18-point smooth Kyoto Moon Jar (zero vertical faceting!)
    pts = [new THREE.Vector2(0, 0)];
    for (let k = 0; k <= 16; k++) {
      const v = k / 16;
      const r = 0.068 + Math.sin(Math.pow(v, 0.88) * Math.PI) * 0.098;
      pts.push(new THREE.Vector2(r, v * 0.30));
    }
    pts.push(new THREE.Vector2(0.062, 0.29));
  } else if (type === 2) {
    // Tea-ceremony Chawan bowl
    pts = [
      new THREE.Vector2(0, 0), new THREE.Vector2(0.055, 0), new THREE.Vector2(0.065, 0.025),
      new THREE.Vector2(0.115, 0.075), new THREE.Vector2(0.118, 0.13), new THREE.Vector2(0.105, 0.13),
      new THREE.Vector2(0.09, 0.05), new THREE.Vector2(0, 0.03)
    ];
  } else {
    // Classic stoneware tea caddy jar
    pts = [
      new THREE.Vector2(0, 0), new THREE.Vector2(0.068, 0), new THREE.Vector2(0.11, 0.08),
      new THREE.Vector2(0.115, 0.18), new THREE.Vector2(0.078, 0.23), new THREE.Vector2(0.086, 0.26),
      new THREE.Vector2(0.074, 0.26)
    ];
  }
  const mesh = new THREE.Mesh(new THREE.LatheGeometry(pts, 28), mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

// ---- Procedural Porous Sea-Sponge Texture (replaces smooth solid yellow sphere!) ----
function createSpongeTex() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#c49348';
  ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 240; i++) {
    const x = (Math.sin(i * 78.233) * 0.5 + 0.5) * 128;
    const y = (Math.sin(i * 45.164) * 0.5 + 0.5) * 128;
    const r = 1.5 + (i % 5) * 1.1;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(84, 52, 18, 0.55)' : 'rgba(235, 198, 128, 0.35)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ---- Sleek Museum-Grade Holographic Fresnel Blueprint Shell (Zero Busy Triangle Wireframe!) ----
function createBlueprintGlassShader() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uOpacity: { value: 0.48 },
      uColor: { value: new THREE.Color(0xfff0c2) }
    },
    vertexShader: `
      varying vec3 vNormalW;
      varying vec3 vViewDir;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vNormalW = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uOpacity;
      uniform vec3 uColor;
      varying vec3 vNormalW;
      varying vec3 vViewDir;
      varying vec2 vUv;
      void main() {
        float ndv = abs(dot(normalize(vNormalW), normalize(vViewDir)));
        // Crisp luminous rim silhouette contour only!
        float fresnel = pow(1.0 - ndv, 2.6);
        // Subtle fine horizontal ceramic guide graduations (base, belly, shoulder, lip)
        float guideLine = smoothstep(0.018, 0.004, abs(fract(vUv.y * 4.0) - 0.5)) * 0.32;
        float lipRing = smoothstep(0.95, 1.0, vUv.y) * 0.55;
        float alpha = clamp((fresnel * 0.95 + guideLine + lipRing) * uOpacity, 0.0, 0.72);
        if (alpha < 0.01) discard;
        gl_FragColor = vec4(uColor, alpha);
      }
    `
  });
}

// 1. SUNLIT GOLDEN-HOUR KYOTO CERAMIC ATELIER ROOM
export function createAtelierRoom() {
  const tex = getTextures();
  const root = new THREE.Group();

  const woodMat = new THREE.MeshStandardMaterial({
    map: tex.atelierWood.map,
    normalMap: tex.atelierWood.normalMap,
    normalScale: new THREE.Vector2(0.42, 0.42),
    roughnessMap: tex.atelierWood.roughnessMap,
    roughness: 0.46,
    metalness: 0.06
  });

  const beamMat = new THREE.MeshStandardMaterial({
    map: tex.atelierWood.map,
    color: 0x5c3c26,
    roughness: 0.78
  });

  const wallMat = new THREE.MeshStandardMaterial({
    map: tex.jurakuWall.map,
    normalMap: tex.jurakuWall.normalMap,
    normalScale: new THREE.Vector2(0.55, 0.55),
    color: 0xb29a7c,
    roughness: 0.90
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xdca74c,
    roughness: 0.28,
    metalness: 0.88
  });

  // ---- Oiled Walnut Atelier Workbench ----
  const bench = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.24, 3.8), woodMat);
  bench.position.set(0, -0.12, 1.05);
  bench.receiveShadow = true;
  root.add(bench);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(7.6, 8.2),
    new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: 0.88 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, -0.45, -1.8);
  floor.receiveShadow = true;
  root.add(floor);

  // ---- Enclosed Kyoto Machiya Walls & Ceiling ----
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 5.4), wallMat);
  backWall.position.set(0, 2.15, -3.15);
  backWall.receiveShadow = true;
  root.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 5.4), wallMat);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-2.12, 2.15, -0.2);
  root.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 5.4), wallMat);
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.position.set(2.12, 2.15, -0.2);
  root.add(rightWall);

  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(7.2, 7.8),
    new THREE.MeshStandardMaterial({ color: 0x342419, roughness: 0.94 })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, 4.25, -0.2);
  root.add(ceiling);

  // Architectural Machiya Timber Columns & Ceiling Beams
  for (const px of [-1.96, -0.96, 0.96, 1.96]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 4.9, 0.16), beamMat);
    post.position.set(px, 1.95, -3.05);
    root.add(post);
  }
  for (const pz of [-2.4, -1.0, 0.5, 1.9]) {
    const cross = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.16, 0.16), beamMat);
    cross.position.set(0, 3.66, pz);
    root.add(cross);
  }

  // ---- Sunlit Golden-Hour Shoji Lattice Window (Upper-Left Warm Sunbeams!) ----
  const shojiGroup = new THREE.Group();
  shojiGroup.position.set(-1.38, 1.92, -1.96);
  shojiGroup.rotation.y = 0.56;
  root.add(shojiGroup);

  const shojiMat = createSunlitShojiShader();
  const shojiPaper = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 1.56), shojiMat);
  shojiGroup.add(shojiPaper);

  const kumikoMat = new THREE.MeshStandardMaterial({ color: 0x62422a, roughness: 0.78 });
  const frameT = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.055, 0.06), kumikoMat);
  frameT.position.y = 0.79;
  shojiGroup.add(frameT);
  const frameB = frameT.clone();
  frameB.position.y = -0.79;
  shojiGroup.add(frameB);
  const frameL = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.62, 0.06), kumikoMat);
  frameL.position.x = -0.60;
  shojiGroup.add(frameL);
  const frameR = frameL.clone();
  frameR.position.x = 0.60;
  shojiGroup.add(frameR);

  for (let gx = -0.30; gx <= 0.31; gx += 0.30) {
    const barV = new THREE.Mesh(new THREE.BoxGeometry(0.018, 1.56, 0.025), kumikoMat);
    barV.position.set(gx, 0, 0.015);
    shojiGroup.add(barV);
  }
  for (let gy = -0.52; gy <= 0.53; gy += 0.34) {
    const barH = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.018, 0.025), kumikoMat);
    barH.position.set(0, gy, 0.015);
    shojiGroup.add(barH);
  }

  // ---- Back Wall Ceramic Gallery Shelves with Hand-Turned LatheGeometry Pottery Collection! ----
  const shelfMat = new THREE.MeshStandardMaterial({ map: tex.atelierWood.map, color: 0x6b472f, roughness: 0.65 });
  const celadonMat = new THREE.MeshStandardMaterial({ color: 0x6cb8a0, roughness: 0.14, metalness: 0.08 });
  const cobaltMat = new THREE.MeshStandardMaterial({ color: 0x2c4e96, roughness: 0.16, metalness: 0.12 });
  const creamPorcMat = new THREE.MeshStandardMaterial({ color: 0xebe4d4, roughness: 0.20, metalness: 0.04 });
  const bisqueMat = new THREE.MeshStandardMaterial({ color: 0xc2815d, roughness: 0.76 });
  const tenmokuMat = new THREE.MeshStandardMaterial({ color: 0x221f26, roughness: 0.14, metalness: 0.25 });

  for (const sy of [1.44, 2.08]) {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.055, 0.34), shelfMat);
    shelf.position.set(0.18, sy, -2.86);
    shelf.castShadow = false; // Prevents shadow-frustum triangle artifact on back plaster wall!
    shelf.receiveShadow = true;
    root.add(shelf);
    for (const bx of [-0.62, 0.96]) {
      const br = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.18, 0.26), beamMat);
      br.position.set(bx, sy - 0.11, -2.90);
      root.add(br);
    }
  }

  // Architectural Dark Cedar Alcove Frieze Header across upper wall (gives title calm negative space!)
  const topFrieze = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.52, 0.18), beamMat);
  topFrieze.position.set(0, 2.94, -2.92);
  root.add(topFrieze);

  // Populate shelves with museum-grade smooth LatheGeometry pots + grounded shelf contact AO!
  const shelfItems = [
    { type: 1, mat: creamPorcMat, x: -0.52, y: 1.47, s: 1.05 },
    { type: 0, mat: celadonMat,   x: -0.08, y: 1.47, s: 1.02 },
    { type: 2, mat: tenmokuMat,   x:  0.34, y: 1.47, s: 1.08 },
    { type: 3, mat: bisqueMat,    x:  0.76, y: 1.47, s: 1.00 },
    { type: 0, mat: cobaltMat,    x: -0.44, y: 2.11, s: 0.96 },
    { type: 2, mat: celadonMat,   x:  0.04, y: 2.11, s: 1.10 },
    { type: 1, mat: bisqueMat,    x:  0.54, y: 2.11, s: 0.96 }
  ];
  for (const item of shelfItems) {
    const pot = createShelfPot(item.type, item.mat);
    pot.castShadow = false; // Clean shelf AO decal instead of projecting stray triangles on wall!
    pot.position.set(item.x, item.y, -2.84);
    pot.scale.setScalar(item.s);
    root.add(pot);
    const pSh = createContactShadow(0.11, 0.11, 0.44);
    pSh.position.set(item.x, item.y + 0.004, -2.84);
    root.add(pSh);
  }

  // ---- Sculpted Pleated Washi Paper Pendant Lamp Hanging Cleanly BELOW Top-Right HUD! ----
  const lampGroup = new THREE.Group();
  lampGroup.position.set(0.76, 2.34, -1.78);
  root.add(lampGroup);

  const lampCord = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1.55, 6), beamMat);
  lampCord.position.y = 0.85;
  lampGroup.add(lampCord);

  const shadePts = [];
  for (let i = 0; i <= 16; i++) {
    const v = i / 16;
    const pleat = Math.sin(v * Math.PI * 6) * 0.008;
    const r = 0.065 + Math.pow(v, 0.72) * 0.24 + pleat;
    shadePts.push(new THREE.Vector2(r, 0.20 - v * 0.32));
  }
  const shadeMat = new THREE.MeshStandardMaterial({
    color: 0xfff1d4,
    emissive: new THREE.Color(0xffbe64),
    emissiveIntensity: 0.95,
    roughness: 0.62,
    side: THREE.DoubleSide
  });
  const shade = new THREE.Mesh(new THREE.LatheGeometry(shadePts, 24), shadeMat);
  lampGroup.add(shade);

  const shadeRim = new THREE.Mesh(new THREE.TorusGeometry(0.305, 0.010, 8, 24), beamMat);
  shadeRim.rotation.x = Math.PI / 2;
  shadeRim.position.y = -0.12;
  lampGroup.add(shadeRim);

  const lampGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: tex.glowGold,
      color: 0xffd280,
      transparent: true,
      opacity: 0.36,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  lampGlow.position.y = -0.06;
  lampGlow.scale.set(1.05, 1.05, 1);
  lampGroup.add(lampGlow);

  // ---- Foreground Left: Hand-Turned Stoneware Slip-Water Bowl + Porous Sea Sponge (Framed Inside Portrait!) ----
  const bowlGroup = new THREE.Group();
  bowlGroup.position.set(-0.56, 0.0, 0.90);
  root.add(bowlGroup);

  const slipBowl = createShelfPot(2, new THREE.MeshStandardMaterial({ color: 0x5d4c40, roughness: 0.42 }));
  slipBowl.scale.setScalar(1.42);
  bowlGroup.add(slipBowl);

  const slipWater = new THREE.Mesh(
    new THREE.CircleGeometry(0.145, 22),
    new THREE.MeshStandardMaterial({ color: 0x877260, roughness: 0.12, metalness: 0.34 })
  );
  slipWater.rotation.x = -Math.PI / 2;
  slipWater.position.y = 0.142;
  bowlGroup.add(slipWater);

  // Porous Natural Sea-Sponge Texture resting on rim
  const spongeTex = createSpongeTex();
  const sponge = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.048, 2),
    new THREE.MeshStandardMaterial({ map: spongeTex, bumpMap: spongeTex, bumpScale: 0.018, roughness: 0.96 })
  );
  sponge.scale.set(1.18, 0.72, 0.92);
  sponge.position.set(0.10, 0.18, 0.03);
  bowlGroup.add(sponge);

  const bowlShadow = createContactShadow(0.22, 0.22, 0.54);
  bowlShadow.position.set(-0.56, 0.004, 0.90);
  root.add(bowlShadow);

  // ---- Foreground Right: Hand-Turned Glaze Pigment Jar + Tapered Artist Brush (Framed Inside Portrait!) ----
  const glazeJarGroup = new THREE.Group();
  glazeJarGroup.position.set(0.58, 0.0, 0.88);
  root.add(glazeJarGroup);

  const jarMat = new THREE.MeshStandardMaterial({ color: 0x2c4f46, roughness: 0.20, metalness: 0.14 });
  const jar = createShelfPot(3, jarMat);
  jar.scale.setScalar(1.08);
  glazeJarGroup.add(jar);

  const jarLiquidMat = new THREE.MeshStandardMaterial({
    color: 0x3eb896,
    emissive: new THREE.Color(0x1e604e),
    emissiveIntensity: 0.24,
    roughness: 0.08,
    metalness: 0.22
  });
  const jarLiquid = new THREE.Mesh(new THREE.CircleGeometry(0.078, 20), jarLiquidMat);
  jarLiquid.rotation.x = -Math.PI / 2;
  jarLiquid.position.y = 0.262;
  glazeJarGroup.add(jarLiquid);

  // Handcrafted Japanese dark-bamboo glaze brush with tapered dark bristles!
  const brushGroup = new THREE.Group();
  brushGroup.position.set(-0.02, 0.295, 0.03);
  brushGroup.rotation.set(0, -0.45, Math.PI / 2 - 0.14);
  const brushHandle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.008, 0.011, 0.28, 10),
    new THREE.MeshStandardMaterial({ color: 0x6b4728, roughness: 0.56 })
  );
  brushGroup.add(brushHandle);
  const brushFerrule = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.026, 10), brassMat);
  brushFerrule.position.y = -0.145;
  brushGroup.add(brushFerrule);
  const brushTip = new THREE.Mesh(
    new THREE.ConeGeometry(0.014, 0.055, 10),
    new THREE.MeshStandardMaterial({ color: 0x221c18, roughness: 0.85 })
  );
  brushTip.rotation.x = Math.PI;
  brushTip.position.y = -0.182;
  brushGroup.add(brushTip);
  glazeJarGroup.add(brushGroup);

  const jarShadow = createContactShadow(0.18, 0.18, 0.54);
  jarShadow.position.set(0.58, 0.004, 0.88);
  root.add(jarShadow);

  return {
    root,
    setGlazeColor(hex) {
      jarLiquidMat.color.setHex(hex);
      jarLiquidMat.emissive.setHex(hex);
      jarLiquidMat.emissiveIntensity = 0.22;
    },
    update(time, beatPulse, spiritLevel = 0) {
      shojiMat.uniforms.uTime.value = time;
      shojiMat.uniforms.uSpirit.value = spiritLevel;
      lampGroup.rotation.z = Math.sin(time * 1.15) * 0.024;
      lampGlow.material.opacity = 0.30 + beatPulse * 0.14 + spiritLevel * 0.12;
    }
  };
}

// 2. SCULPTED MACHINED ROKURO POTTER'S WHEEL (LatheGeometry Splash Pan + Spinning Wheel Head!)
export function createPottersWheel() {
  const tex = getTextures();
  const root = new THREE.Group();
  root.position.set(0, 0, WHEEL_Z);

  const shadow = createContactShadow(0.68, 0.64, 0.65);
  shadow.position.y = 0.005;
  root.add(shadow);

  const standWoodMat = new THREE.MeshStandardMaterial({
    map: tex.atelierWood.map,
    normalMap: tex.atelierWood.normalMap,
    color: 0x4b301f,
    roughness: 0.66
  });
  const panMat = new THREE.MeshStandardMaterial({
    map: tex.splashPan,
    color: 0xffffff,
    roughness: 0.36,
    metalness: 0.46
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xdda84b,
    roughness: 0.24,
    metalness: 0.92
  });
  const headMat = new THREE.MeshStandardMaterial({
    map: tex.wheelHead.map,
    normalMap: tex.wheelHead.normalMap,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughness: 0.28,
    metalness: 0.84
  });

  // Sculpted Turned Walnut Pedestal Base
  const baseProfile = [
    new THREE.Vector2(0.46, 0.0),
    new THREE.Vector2(0.44, 0.06),
    new THREE.Vector2(0.32, 0.14),
    new THREE.Vector2(0.30, 0.28),
    new THREE.Vector2(0.48, 0.36)
  ];
  const baseMesh = new THREE.Mesh(new THREE.LatheGeometry(baseProfile, 28), standWoodMat);
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  root.add(baseMesh);

  // Brass Decorative Collar Band around Wheel Pedestal
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.015, 8, 28), brassMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.22;
  root.add(collar);

  // Curved Ceramic/Cast-Iron Splash Pan Basin (LatheGeometry curved trough!)
  const panProfile = [
    new THREE.Vector2(0.18, 0.34),
    new THREE.Vector2(0.56, 0.36),
    new THREE.Vector2(0.62, 0.48),
    new THREE.Vector2(0.61, 0.54),
    new THREE.Vector2(0.57, 0.54),
    new THREE.Vector2(0.54, 0.42),
    new THREE.Vector2(0.18, 0.40)
  ];
  const panMesh = new THREE.Mesh(new THREE.LatheGeometry(panProfile, 32), panMat);
  panMesh.castShadow = true;
  panMesh.receiveShadow = true;
  root.add(panMesh);

  // Machined Aluminum Rotating Wheel Head (Top flush at y = 0.50 = WHEEL_TOP_Y!)
  const wheelHead = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.46, 0.052, 32), headMat);
  wheelHead.position.y = WHEEL_TOP_Y - 0.026;
  wheelHead.receiveShadow = true;
  root.add(wheelHead);

  // Subtle Contact AO Pool on Aluminum Wheelhead right beneath Clay Foot!
  const footAO = createContactShadow(0.36, 0.36, 0.42);
  footAO.position.y = WHEEL_TOP_Y + 0.003;
  root.add(footAO);

  // Subtle Natural Brass Rim Accent on Splash-Pan Lip (warm & understated, never sci-fi LED!)
  const beatRingMat = new THREE.MeshBasicMaterial({
    color: 0xf2cb72,
    transparent: true,
    opacity: 0.14,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const beatRing = new THREE.Mesh(new THREE.RingGeometry(0.575, 0.605, 44), beatRingMat);
  beatRing.rotation.x = -Math.PI / 2;
  beatRing.position.y = 0.545;
  root.add(beatRing);

  // Expanding Porcelain Hit-Ripple Shockwave Ring on Wheel Head (crisp tactile feedback on every beat!)
  const hitWaveMat = new THREE.MeshBasicMaterial({
    color: 0xfff0b2,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const hitWave = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.34, 44), hitWaveMat);
  hitWave.rotation.x = -Math.PI / 2;
  hitWave.position.y = WHEEL_TOP_Y + 0.012;
  root.add(hitWave);

  let pulseBoost = 0;
  let waveT = 1.0;

  return {
    root,
    wheelHead,
    triggerHit(isPerfect = false, glazeHex = 0xfff0b2) {
      pulseBoost = isPerfect ? 0.48 : 0.24;
      waveT = 0;
      hitWaveMat.color.setHex(isPerfect ? 0xfff5c2 : glazeHex);
    },
    update(dt, spinSpeed, beatPulse, spiritLevel = 0) {
      wheelHead.rotation.y += dt * spinSpeed;
      pulseBoost = Math.max(0, pulseBoost - dt * 2.4);
      beatRingMat.opacity = 0.08 + beatPulse * 0.14 + pulseBoost * 0.36;
      beatRingMat.color.setHex(spiritLevel > 0.5 ? 0x76e0be : 0xf2cb72);

      if (waveT < 1.0) {
        waveT = Math.min(1.0, waveT + dt * 3.8);
        hitWave.scale.setScalar(0.85 + waveT * 1.45);
        hitWaveMat.opacity = (1 - waveT) * 0.85;
      } else {
        hitWaveMat.opacity = 0;
      }
    }
  };
}

// 3. HERO REAL-TIME SPINNING & VERTEX-DEFORMING 3D CERAMIC VESSEL + GPU GLAZE & KINTSUGI SHADER!
export function createClayVessel() {
  const tex = getTextures();
  const root = new THREE.Group();
  root.position.set(0, WHEEL_TOP_Y, WHEEL_Z);

  const RAD_SEGS = 36;
  const H_SEGS = 24;
  const vertCount = (H_SEGS + 1) * (RAD_SEGS + 1) + 2; // + bottom center & inner lip center
  const positions = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const indices = [];

  for (let iy = 0; iy <= H_SEGS; iy++) {
    const v = iy / H_SEGS;
    for (let ix = 0; ix <= RAD_SEGS; ix++) {
      const u = ix / RAD_SEGS;
      const idx = iy * (RAD_SEGS + 1) + ix;
      uvs[idx * 2] = u;
      uvs[idx * 2 + 1] = v;
    }
  }
  const bottomCenter = (H_SEGS + 1) * (RAD_SEGS + 1);
  const innerFloorCenter = bottomCenter + 1;
  uvs[bottomCenter * 2] = 0.5; uvs[bottomCenter * 2 + 1] = 0;
  uvs[innerFloorCenter * 2] = 0.5; uvs[innerFloorCenter * 2 + 1] = 1;

  // Outward-facing CCW side quads (a -> c -> d -> b yields outward +radial normal!)
  for (let iy = 0; iy < H_SEGS; iy++) {
    for (let ix = 0; ix < RAD_SEGS; ix++) {
      const a = iy * (RAD_SEGS + 1) + ix;
      const b = a + 1;
      const c = a + (RAD_SEGS + 1);
      const d = c + 1;
      indices.push(a, c, d, a, d, b);
    }
  }
  // Bottom cap (downward -Y outward normal)
  for (let ix = 0; ix < RAD_SEGS; ix++) {
    indices.push(bottomCenter, ix, ix + 1);
  }
  // Recessed Dark Inner Cavity Floor at the Vessel Mouth (upward +Y inward-facing normal!)
  const topRowStart = H_SEGS * (RAD_SEGS + 1);
  for (let ix = 0; ix < RAD_SEGS; ix++) {
    indices.push(innerFloorCenter, topRowStart + ix + 1, topRowStart + ix);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);

  // GPU Shader Uniforms for Live Top-Down Pouring Iridescent Glaze + Kintsugi Gold Veins + Kiln Flash Wave!
  const glazeUniforms = {
    uGlazeLevel: { value: 0.0 },
    uGlazeBase: { value: new THREE.Color(0x1e755e) },
    uGlazeRim: { value: new THREE.Color(0x6dd6b4) },
    uGlazeVein: { value: new THREE.Color(0xf6cf68) },
    uKintsugi: { value: 0.0 },
    uHitNormY: { value: 0.5 },
    uHitWave: { value: 0.0 },
    uKilnWave: { value: -0.5 }, // Sweeps 0 -> 1.25 up the vessel on Glaze Finish!
    uTime: { value: 0.0 }
  };

  const clayMat = new THREE.MeshStandardMaterial({
    map: tex.rawClay.map,
    normalMap: tex.rawClay.normalMap,
    normalScale: new THREE.Vector2(1.1, 1.1),
    color: new THREE.Color(0xffffff),
    roughness: 0.42, // Damp glistening wet thrown stoneware clay!
    metalness: 0.08
  });

  clayMat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, glazeUniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vClayUv;\nvarying vec3 vLocalP;\nvarying vec3 vWorldN;\nvarying vec3 vWorldV;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvClayUv = uv;\nvLocalP = position;\nvec4 wpC = modelMatrix * vec4(position, 1.0);\nvWorldN = normalize(mat3(modelMatrix) * normal);\nvWorldV = normalize(cameraPosition - wpC.xyz);');

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uGlazeLevel;
        uniform vec3 uGlazeBase;
        uniform vec3 uGlazeRim;
        uniform vec3 uGlazeVein;
        uniform float uKintsugi;
        uniform float uHitNormY;
        uniform float uHitWave;
        uniform float uKilnWave;
        uniform float uTime;
        varying vec2 vClayUv;
        varying vec3 vLocalP;
        varying vec3 vWorldN;
        varying vec3 vWorldV;
        `
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        // Organic dripping glaze wavefront pouring from top rim (v=1) down to foot (v=0)!
        float dripWave = sin(vClayUv.x * 25.132) * 0.035 + sin(vClayUv.x * 43.98 + 1.4) * 0.018;
        float glazeEdge = 1.0 - uGlazeLevel * 1.06 + dripWave;
        float glazeMask = smoothstep(glazeEdge - 0.04, glazeEdge + 0.03, vClayUv.y) * step(0.005, uGlazeLevel);

        // Rich vitreous kiln-glaze gradient (deep pooling celadon/cobalt glass, never chalky pastel!)
        vec3 glazeCol = mix(uGlazeBase * 0.68, mix(uGlazeBase, uGlazeRim, 0.55), smoothstep(0.18, 0.96, vClayUv.y));
        float kilnMottle = sin(vClayUv.x * 18.84 + vClayUv.y * 12.0) * 0.055;
        glazeCol += glazeCol * kilnMottle;

        // Delicate Metallic Gold Kintsugi Crackle Veins across glazed body!
        float veinSignal = abs(sin(vClayUv.x * 18.84 + sin(vClayUv.y * 9.5) * 1.4) + cos(vClayUv.y * 14.2 - vClayUv.x * 6.28) * 0.7);
        float veinMask = smoothstep(0.085, 0.018, veinSignal) * uKintsugi * glazeMask;

        // Deep realistic shadow inside the hollow ceramic vase mouth!
        float mouthShade = smoothstep(1.0, 0.96, vClayUv.y) * 0.80 + 0.20;
        if (vClayUv.y > 0.996) mouthShade = 0.16;

        diffuseColor.rgb = mix(diffuseColor.rgb, glazeCol, glazeMask * 0.94);
        diffuseColor.rgb = mix(diffuseColor.rgb, uGlazeVein, veinMask * 0.92);
        diffuseColor.rgb *= mouthShade;
        `
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        float dripR = sin(vClayUv.x * 25.132) * 0.035;
        float gMaskR = smoothstep(1.0 - uGlazeLevel * 1.06 + dripR - 0.04, 1.0 - uGlazeLevel * 1.06 + dripR + 0.03, vClayUv.y) * step(0.005, uGlazeLevel);
        // Vitreous liquid-glass ceramic polish (0.06 roughness) where glazed!
        roughnessFactor = mix(roughnessFactor, 0.06, gMaskR);
        `
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        float bandDist = abs(vClayUv.y - uHitNormY);
        float bandGlow = exp(-bandDist * bandDist * 65.0) * uHitWave;
        float kilnSweep = exp(-pow((vClayUv.y - uKilnWave) * 7.5, 2.0)) * step(0.0, uKilnWave) * step(uKilnWave, 1.35);
        float fresC = pow(1.0 - abs(dot(normalize(vWorldN), normalize(vWorldV))), 3.0);
        float gSheen = smoothstep(1.0 - uGlazeLevel * 1.06 - 0.04, 1.0 - uGlazeLevel * 1.06 + 0.03, vClayUv.y) * step(0.01, uGlazeLevel);
        float veinE = smoothstep(0.08, 0.018, abs(sin(vClayUv.x * 18.84 + sin(vClayUv.y * 9.5) * 1.4) + cos(vClayUv.y * 14.2 - vClayUv.x * 6.28) * 0.7)) * uKintsugi * step(0.15, uGlazeLevel);
        // Vitreous porcelain Fresnel clearcoat edge + radiant golden kiln flash wave!
        totalEmissiveRadiance += mix(vec3(1.0, 0.86, 0.48), uGlazeRim, 0.4) * bandGlow * 0.85
          + uGlazeVein * veinE * 0.34
          + uGlazeRim * fresC * gSheen * 0.32
          + vec3(1.15, 0.92, 0.48) * kilnSweep * 1.15;
        `
      );
  };

  const vesselMesh = new THREE.Mesh(geo, clayMat);
  vesselMesh.castShadow = true;
  vesselMesh.receiveShadow = true;
  root.add(vesselMesh);

  // ---- Sleek Museum-Grade Holographic Fresnel Blueprint Silhouette (Zero Busy Wireframe!) ----
  const ghostMat = createBlueprintGlassShader();
  let ghostMesh = null;

  // Per-row live sculpting state
  const currentRadii = new Float32Array(H_SEGS + 1);
  const targetRadii = new Float32Array(H_SEGS + 1);
  const wobbleX = new Float32Array(H_SEGS + 1);
  const wobbleZ = new Float32Array(H_SEGS + 1);
  const fluteAmp = new Float32Array(H_SEGS + 1);
  let fluteTwistDir = 1;

  let blueprintId = 'celadon';
  let currentHeight = 0.50;
  let targetHeight = 0.50;
  let totalWobbles = 0;

  function setBlueprint(id, glazeCfg) {
    blueprintId = id;
    if (glazeCfg) {
      glazeUniforms.uGlazeBase.value.setHex(glazeCfg.base);
      glazeUniforms.uGlazeRim.value.setHex(glazeCfg.rim);
      glazeUniforms.uGlazeVein.value.setHex(glazeCfg.vein);
    }
    // Rebuild translucent ghost wireframe showing the Master's exact commissioned silhouette!
    if (ghostMesh) {
      root.remove(ghostMesh);
      ghostMesh.geometry.dispose();
    }
    const pts = [];
    const maxH = 1.06;
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      pts.push(new THREE.Vector2(getBlueprintRadius(id, t) + 0.010, t * maxH));
    }
    ghostMesh = new THREE.Mesh(new THREE.LatheGeometry(pts, 32), ghostMat);
    root.add(ghostMesh);
  }

  function rebuildGeometry() {
    const pos = geo.attributes.position;
    for (let iy = 0; iy <= H_SEGS; iy++) {
      const v = iy / H_SEGS;
      const y = v * currentHeight;
      const baseR = currentRadii[iy];
      const wx = wobbleX[iy];
      const wz = wobbleZ[iy];
      const fl = fluteAmp[iy];

      // Subtle rim roll thickness at the very top row
      const lipRound = iy === H_SEGS ? 0.96 : 1.0;

      for (let ix = 0; ix <= RAD_SEGS; ix++) {
        const u = ix / RAD_SEGS;
        const theta = u * Math.PI * 2;
        // Helical 3D carved flutes catch golden sunlight as the pot rotates!
        const fluteOffset = fl > 0.0005 ? Math.sin(theta * 14.0 + v * 9.5 * fluteTwistDir) * fl : 0;
        const r = Math.max(0.08, (baseR + fluteOffset) * lipRound);
        const idx = iy * (RAD_SEGS + 1) + ix;
        pos.setXYZ(idx, Math.cos(theta) * r + wx, y, Math.sin(theta) * r + wz);
      }
    }

    pos.setXYZ(bottomCenter, wobbleX[0], 0.0, wobbleZ[0]);
    // Inner hollow floor dropped cleanly inside the mouth rim!
    pos.setXYZ(innerFloorCenter, wobbleX[H_SEGS] * 0.6, Math.max(0.10, currentHeight - 0.16), wobbleZ[H_SEGS] * 0.6);

    pos.needsUpdate = true;
    geo.computeVertexNormals();

    // Stitch UV seam normals (ix=0 and ix=RAD_SEGS) for flawless 360-degree porcelain sheen!
    const norm = geo.attributes.normal;
    for (let iy = 0; iy <= H_SEGS; iy++) {
      const i0 = iy * (RAD_SEGS + 1);
      const i1 = i0 + RAD_SEGS;
      const nx = norm.getX(i0) + norm.getX(i1);
      const ny = norm.getY(i0) + norm.getY(i1);
      const nz = norm.getZ(i0) + norm.getZ(i1);
      const inv = 1 / (Math.hypot(nx, ny, nz) || 1);
      norm.setXYZ(i0, nx * inv, ny * inv, nz * inv);
      norm.setXYZ(i1, nx * inv, ny * inv, nz * inv);
    }
    norm.needsUpdate = true;
  }

  function reset(id = 'celadon', glazeCfg = null) {
    setBlueprint(id, glazeCfg);
    totalWobbles = 0;
    currentHeight = 0.48;
    targetHeight = 0.48;
    fluteAmp.fill(0);
    wobbleX.fill(0);
    wobbleZ.fill(0);
    glazeUniforms.uGlazeLevel.value = 0;
    glazeUniforms.uKintsugi.value = 0;
    glazeUniforms.uHitWave.value = 0;

    // Start as a sculptural domed Kyoto clay mound (organic, not a flat drum!)
    for (let iy = 0; iy <= H_SEGS; iy++) {
      const v = iy / H_SEGS;
      const domeTop = v > 0.78 ? Math.cos(((v - 0.78) / 0.22) * Math.PI * 0.42) : 1.0;
      const rawR = (0.28 + Math.sin(v * Math.PI) * 0.065) * (0.76 + 0.24 * domeTop);
      currentRadii[iy] = rawR;
      targetRadii[iy] = rawR;
    }
    root.position.set(0, WHEEL_TOP_Y, WHEEL_Z);
    root.rotation.set(0, 0, 0);
    root.scale.setScalar(1.0);
    ghostMesh.visible = true;
    ghostMat.uniforms.uOpacity.value = 0.56;
    rebuildGeometry();
  }

  // Pull clay smoothly toward the Master Blueprint silhouette around normY on a good/perfect TAP!
  function shapeBand(normY = 0.5, progress = 0.2, qualityStrength = 1.0) {
    targetHeight = THREE.MathUtils.lerp(0.48, 1.06, THREE.MathUtils.clamp(progress, 0, 1));
    const blend = 0.38 + qualityStrength * 0.34;
    for (let iy = 0; iy <= H_SEGS; iy++) {
      const v = iy / H_SEGS;
      const bpR = getBlueprintRadius(blueprintId, v);
      const dist = Math.abs(v - normY);
      const localW = Math.exp(-(dist * dist) / 0.055);
      // Global gradual pulling + strong local shaping right under the brass calipers!
      const step = Math.min(1, 0.14 + localW * blend);
      targetRadii[iy] = THREE.MathUtils.lerp(targetRadii[iy], bpR, step);
      // Skilled perfect pinches gradually center minor earlier wobbles!
      if (qualityStrength > 0.85) {
        wobbleX[iy] *= (1 - 0.22 * localW);
        wobbleZ[iy] *= (1 - 0.22 * localW);
      }
    }
    glazeUniforms.uHitNormY.value = normY;
    glazeUniforms.uHitWave.value = 0.75 + qualityStrength * 0.65;
  }

  // Carve dramatic gleaming 3D helical flutes along the body on SWIPE!
  function carveFlutes(dir = 1, strength = 1.0) {
    fluteTwistDir = dir >= 0 ? 1 : -1;
    for (let iy = 2; iy <= H_SEGS - 3; iy++) {
      const v = iy / H_SEGS;
      const mask = Math.sin(((v - 0.08) / 0.80) * Math.PI);
      if (mask > 0) {
        fluteAmp[iy] = Math.min(0.036, fluteAmp[iy] + mask * 0.0135 * strength);
      }
    }
    glazeUniforms.uHitNormY.value = 0.52;
    glazeUniforms.uHitWave.value = 1.4;
  }

  function triggerKilnWave() {
    glazeUniforms.uKilnWave.value = 0.0;
  }

  // Miss a beat -> permanent hilarious off-axis clay wobble & lopsided bulge!!
  function addWobble(normY = 0.5, severity = 1.0) {
    totalWobbles += severity;
    const ang = Math.random() * Math.PI * 2;
    const bulgeSign = Math.random() > 0.35 ? 1 : -1;
    for (let iy = 1; iy <= H_SEGS; iy++) {
      const v = iy / H_SEGS;
      const dist = Math.abs(v - normY);
      const w = Math.exp(-(dist * dist) / 0.045);
      wobbleX[iy] = THREE.MathUtils.clamp(wobbleX[iy] + Math.cos(ang) * 0.085 * w * severity, -0.18, 0.18);
      wobbleZ[iy] = THREE.MathUtils.clamp(wobbleZ[iy] + Math.sin(ang) * 0.085 * w * severity, -0.18, 0.18);
      targetRadii[iy] = THREE.MathUtils.clamp(targetRadii[iy] + bulgeSign * 0.075 * w * severity, 0.10, 0.52);
    }
    // Missing beats also slightly squashes the clay shorter!
    targetHeight = Math.max(0.42, targetHeight - 0.028 * severity);
  }

  function setGlazeProgress(level, kintsugiAmt = 0) {
    glazeUniforms.uGlazeLevel.value = THREE.MathUtils.clamp(level, 0, 1);
    glazeUniforms.uKintsugi.value = THREE.MathUtils.clamp(kintsugiAmt, 0, 1);
  }

  function update(dt, time, spinSpeed, showBlueprint) {
    glazeUniforms.uTime.value = time;
    glazeUniforms.uHitWave.value = Math.max(0, glazeUniforms.uHitWave.value - dt * 2.5);
    if (glazeUniforms.uKilnWave.value >= 0 && glazeUniforms.uKilnWave.value < 1.45) {
      glazeUniforms.uKilnWave.value += dt * 1.75;
    } else if (glazeUniforms.uKilnWave.value >= 1.45) {
      glazeUniforms.uKilnWave.value = -0.5;
    }

    // Smooth elastic clay morphing + spinning on the Rokuro wheel!
    let dirty = false;
    const lerpRate = Math.min(1, dt * 9.5);
    if (Math.abs(currentHeight - targetHeight) > 0.0005) {
      currentHeight = THREE.MathUtils.lerp(currentHeight, targetHeight, lerpRate);
      dirty = true;
    }
    for (let iy = 0; iy <= H_SEGS; iy++) {
      if (Math.abs(currentRadii[iy] - targetRadii[iy]) > 0.0005) {
        currentRadii[iy] = THREE.MathUtils.lerp(currentRadii[iy], targetRadii[iy], lerpRate);
        dirty = true;
      }
    }
    if (dirty || glazeUniforms.uHitWave.value > 0.01) {
      rebuildGeometry();
    }

    vesselMesh.rotation.y += dt * spinSpeed;
    if (ghostMesh) {
      ghostMesh.visible = showBlueprint;
      ghostMesh.rotation.y -= dt * 0.25;
      const hPct = THREE.MathUtils.clamp((currentHeight - 0.48) / 0.56, 0, 1);
      ghostMat.uniforms.uOpacity.value = Math.max(0.16, 0.56 * (1 - hPct * 0.62));
    }
  }

  reset('celadon');

  return {
    root,
    vesselMesh,
    setBlueprint,
    shapeBand,
    carveFlutes,
    triggerKilnWave,
    addWobble,
    setGlazeProgress,
    rebuildGeometry,
    update,
    reset,
    getHeight() { return currentHeight; },
    getWobbleCount() { return totalWobbles; },
    getMouthOffset() { return new THREE.Vector3(wobbleX[H_SEGS], currentHeight, wobbleZ[H_SEGS]); }
  };
}

// 4. SCULPTED CURVED BRASS CALIPERS, BAMBOO CARVING RIB & COPPER GLAZE POURING LADLE!
export function createPotterTools() {
  const root = new THREE.Group();
  root.position.set(0, WHEEL_TOP_Y, WHEEL_Z);

  const brassMat = new THREE.MeshStandardMaterial({ color: 0xdfa94c, roughness: 0.24, metalness: 0.92 });
  const bambooMat = new THREE.MeshStandardMaterial({ color: 0xc99c58, roughness: 0.54 });
  const copperMat = new THREE.MeshStandardMaterial({ color: 0xc66d3e, roughness: 0.26, metalness: 0.90 });

  // ---- Grounded First-Person Curved Walnut & Brass Potter's Sculpting Tools (Zero Floating Detached Pieces!) ----
  const calipers = new THREE.Group();
  root.add(calipers);

  const woodRibMat = new THREE.MeshStandardMaterial({ color: 0x784826, roughness: 0.44, metalness: 0.06 });
  const darkGripMat = new THREE.MeshStandardMaterial({ color: 0x3a2214, roughness: 0.62 });
  const arms = [];
  for (const side of [-1, 1]) {
    const arm = new THREE.Group();

    // Long graceful curved walnut handle extending naturally off lower-left / lower-right foreground (first-person POV!)
    const handleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.02, 0.0, 0.04),
      new THREE.Vector3(side * 0.22, -0.05, 0.16),
      new THREE.Vector3(side * 0.56, -0.18, 0.40),
      new THREE.Vector3(side * 0.98, -0.36, 0.72)
    ]);
    const handleMesh = new THREE.Mesh(new THREE.TubeGeometry(handleCurve, 22, 0.020, 10, false), darkGripMat);
    handleMesh.castShadow = true;
    arm.add(handleMesh);

    // Polished brass ferrule collar connecting handle to sculpted wooden rib paddle
    const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.055, 12), brassMat);
    ferrule.rotation.z = side * (Math.PI / 2 - 0.26);
    ferrule.rotation.y = side * -0.48;
    ferrule.position.set(side * 0.12, -0.02, 0.10);
    arm.add(ferrule);

    // Sculpted bevelled Japanese wooden Hera shaping paddle pressing smoothly against spinning clay!
    const ribShape = new THREE.Shape();
    ribShape.moveTo(0, -0.088);
    ribShape.quadraticCurveTo(side * 0.11, -0.068, side * 0.125, 0);
    ribShape.quadraticCurveTo(side * 0.11, 0.068, 0, 0.088);
    ribShape.quadraticCurveTo(side * 0.028, 0, 0, -0.088);
    ribShape.closePath();

    const ribGeo = new THREE.ExtrudeGeometry(ribShape, {
      depth: 0.014, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2
    });
    ribGeo.translate(0, 0, -0.007);
    const ribMesh = new THREE.Mesh(ribGeo, woodRibMat);
    ribMesh.rotation.y = side * -0.42;
    ribMesh.castShadow = true;
    arm.add(ribMesh);

    // Gleaming brass contact tip along the clay-shaping edge
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.145, 8), brassMat);
    tip.position.set(side * 0.006, 0, 0);
    arm.add(tip);

    calipers.add(arm);
    arms.push({ group: arm, side });
  }

  // Glowing Horizontal Carve Slash Ribbon (flashes across spinning vase on SWIPE!)
  const slashGeo = new THREE.RingGeometry(0.36, 0.56, 32, 1, -Math.PI * 0.36, Math.PI * 0.72);
  const slashMat = new THREE.MeshBasicMaterial({
    color: 0xffe89c,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const slashArc = new THREE.Mesh(slashGeo, slashMat);
  slashArc.rotation.x = Math.PI / 2 - 0.18;
  slashArc.position.set(0, 0.45, 0.06);
  root.add(slashArc);

  // ---- Handcrafted Copper-Spouted Glaze Ladle + Curved Parabolic Liquid Glaze Ribbon! ----
  const ladleRig = new THREE.Group();
  ladleRig.position.set(1.55, 1.85, 0.02); // Parked cleanly OFF-SCREEN when idle (zero edge peek!)
  root.add(ladleRig);

  const cupPts = [
    new THREE.Vector2(0.0, 0), new THREE.Vector2(0.09, 0),
    new THREE.Vector2(0.135, 0.08), new THREE.Vector2(0.14, 0.13),
    new THREE.Vector2(0.125, 0.13), new THREE.Vector2(0.085, 0.02), new THREE.Vector2(0.0, 0.02)
  ];
  const cup = new THREE.Mesh(new THREE.LatheGeometry(cupPts, 22), copperMat);
  cup.castShadow = true;
  ladleRig.add(cup);

  // Visible glossy liquid glaze pool inside the tilted copper ladle!
  const streamMat = new THREE.MeshStandardMaterial({
    color: 0x3eb896,
    emissive: new THREE.Color(0x1c6852),
    emissiveIntensity: 0.32,
    roughness: 0.06,
    metalness: 0.18,
    transparent: true,
    opacity: 0.94
  });
  const cupLiquid = new THREE.Mesh(new THREE.CircleGeometry(0.122, 20), streamMat);
  cupLiquid.rotation.x = -Math.PI / 2;
  cupLiquid.position.y = 0.095;
  ladleRig.add(cupLiquid);

  const ladleHandle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.013, 0.017, 0.58, 10),
    new THREE.MeshStandardMaterial({ color: 0x7a502c, roughness: 0.52 })
  );
  ladleHandle.rotation.z = Math.PI / 2 - 0.12;
  ladleHandle.position.set(0.36, 0.078, 0);
  ladleRig.add(ladleHandle);

  const ladleSocket = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.048, 10), brassMat);
  ladleSocket.rotation.z = Math.PI / 2 - 0.12;
  ladleSocket.position.set(0.135, 0.068, 0);
  ladleRig.add(ladleSocket);

  // Smooth Curved Parabolic 3D Liquid Glaze Ribbon anchored cleanly beneath tilted copper lip!
  const pourCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.11, 0.34, 0.0),
    new THREE.Vector3(0.05, 0.22, 0.02),
    new THREE.Vector3(0.02, 0.07, 0.02),
    new THREE.Vector3(0.01, -0.14, 0.01)
  ]);
  const glazeStream = new THREE.Mesh(new THREE.TubeGeometry(pourCurve, 20, 0.024, 12, false), streamMat);
  glazeStream.visible = false;
  root.add(glazeStream);

  let pinchAnim = 1.0;
  let carveAnim = 1.0;
  let carveDir = 1;
  let activeY = 0.42;
  let activeRadius = 0.34;
  let pourBlend = 0;

  return {
    root,
    setLiquidColor(hex) {
      streamMat.color.setHex(hex);
      streamMat.emissive.setHex(hex);
    },
    triggerPinch(worldRelY, targetR) {
      activeY = worldRelY;
      activeRadius = targetR;
      pinchAnim = 0;
    },
    triggerCarve(dir, worldRelY) {
      activeY = worldRelY;
      carveDir = dir >= 0 ? 1 : -1;
      carveAnim = 0;
    },
    update(dt, time, beatPulse, isPouring, glazeApproaching, vesselHeight) {
      pinchAnim = Math.min(1.0, pinchAnim + dt * 4.8);
      carveAnim = Math.min(1.0, carveAnim + dt * 4.2);
      pourBlend = THREE.MathUtils.lerp(pourBlend, isPouring ? 1 : 0, Math.min(1, dt * 16));

      // Smoothly position sculpting calipers at the active height band!
      calipers.position.y = THREE.MathUtils.lerp(calipers.position.y, activeY, Math.min(1, dt * 11));

      let squeeze = 0;
      if (pinchAnim < 1.0) {
        squeeze = Math.sin(pinchAnim * Math.PI) * 0.18;
      }

      const retract = Math.max(pourBlend, glazeApproaching ? 0.55 : 0);
      const openDist = THREE.MathUtils.lerp(activeRadius + 0.10 - squeeze + beatPulse * 0.02, 1.05, retract);
      for (const a of arms) {
        a.group.position.x = a.side * openDist;
        a.group.rotation.y = a.side * (squeeze * 0.55);
      }

      if (carveAnim < 1.0) {
        const k = 1 - Math.pow(1 - carveAnim, 2.2);
        slashArc.position.y = activeY;
        slashArc.rotation.z = THREE.MathUtils.lerp(-0.9, 0.9, k) * carveDir;
        slashMat.opacity = Math.sin(carveAnim * Math.PI) * 0.90;
      } else {
        slashMat.opacity = Math.max(0, slashMat.opacity - dt * 8);
      }

      // Anticipation choreography: Copper Glaze Ladle glides poised into frame before HOLD · GLAZE!,
      // then instantly tilts & pours a curved liquid glaze ribbon the moment you hold!
      const restX = glazeApproaching ? 0.44 : 1.55;
      const restY = glazeApproaching ? vesselHeight + 0.44 : vesselHeight + 0.72;
      const targetX = THREE.MathUtils.lerp(restX, 0.22, pourBlend);
      const targetY = THREE.MathUtils.lerp(restY, vesselHeight + 0.34, pourBlend);
      const targetRot = THREE.MathUtils.lerp(glazeApproaching ? 0.16 : 0.05, 0.82, pourBlend);

      ladleRig.position.x = THREE.MathUtils.lerp(ladleRig.position.x, targetX, Math.min(1, dt * 14));
      ladleRig.position.y = THREE.MathUtils.lerp(ladleRig.position.y, targetY, Math.min(1, dt * 14));
      ladleRig.rotation.z = THREE.MathUtils.lerp(ladleRig.rotation.z, targetRot, Math.min(1, dt * 16));

      glazeStream.visible = isPouring && pourBlend > 0.35;
      if (glazeStream.visible) {
        glazeStream.position.set(ladleRig.position.x - 0.22, vesselHeight, 0.0);
        const ripple = 0.90 + Math.sin(time * 28) * 0.12;
        glazeStream.scale.set(ripple * pourBlend, 1.0, ripple * pourBlend);
      }
    }
  };
}

// 5. 3D SPATIAL CERAMIC RHYTHM TELEGRAPHS (Horizontal Contracting Brass Ring + Spiral Carve Track + Rim Glaze Halo!)
export function createTelegraphRig() {
  const root = new THREE.Group();
  root.position.set(0, WHEEL_TOP_Y, WHEEL_Z);

  // ---- A. SHAPE Horizontal Contracting Caliper Rings (Up to 2!) ----
  const shapeRings = [];
  for (let i = 0; i < 2; i++) {
    const g = new THREE.Group();
    g.visible = false;

    // Dark obsidian backing ring so golden caliper ring pops cleanly over bright sunlight & clay!
    const darkMat = new THREE.MeshBasicMaterial({
      color: 0x1c120c,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const darkRing = new THREE.Mesh(new THREE.RingGeometry(0.94, 1.07, 48), darkMat);
    darkRing.rotation.x = -Math.PI / 2;
    g.add(darkRing);

    const innerMat = new THREE.MeshBasicMaterial({
      color: 0xfff3c4,
      transparent: true,
      opacity: 0.98,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const inner = new THREE.Mesh(new THREE.RingGeometry(0.96, 1.04, 48), innerMat);
    inner.rotation.x = -Math.PI / 2;
    inner.position.y = 0.004;
    g.add(inner);

    // Outer contracting luminous ring shrinking radially right onto the spinning vessel!
    const outerMat = new THREE.MeshBasicMaterial({
      color: 0xffb848,
      transparent: true,
      opacity: 0.96,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const outer = new THREE.Mesh(new THREE.RingGeometry(0.98, 1.12, 48), outerMat);
    outer.rotation.x = -Math.PI / 2;
    outer.position.y = 0.010;
    g.add(outer);

    // 4 Gleaming 3D Golden Caliper Pearl Nodes riding inward on the contracting ring for effortless beat lock!
    const pearlGroup = new THREE.Group();
    const pearlMat = new THREE.MeshBasicMaterial({ color: 0xfff8d6 });
    const pearlGeo = new THREE.SphereGeometry(0.085, 10, 10);
    for (let p = 0; p < 4; p++) {
      const ang = (p / 4) * Math.PI * 2;
      const pm = new THREE.Mesh(pearlGeo, pearlMat);
      pm.position.set(Math.cos(ang) * 1.05, 0.018, Math.sin(ang) * 1.05);
      pearlGroup.add(pm);
    }
    g.add(pearlGroup);

    root.add(g);
    shapeRings.push({ group: g, darkMat, innerMat, outer, outerMat, pearlGroup, pearlMat });
  }

  // ---- B. CARVE Elevated Curved Front Swipe Chevron Track! ----
  const carveGroup = new THREE.Group();
  carveGroup.visible = false;

  const railBack = new THREE.Mesh(
    new THREE.TorusGeometry(0.48, 0.026, 8, 32, Math.PI * 0.78),
    new THREE.MeshBasicMaterial({ color: 0x1a100a, transparent: true, opacity: 0.74, depthWrite: false })
  );
  railBack.rotation.set(Math.PI / 2, -Math.PI * 0.11, 0);
  carveGroup.add(railBack);

  const railMat = new THREE.MeshBasicMaterial({ color: 0xffe078, transparent: true, opacity: 0.96, depthWrite: false });
  const railFront = new THREE.Mesh(new THREE.TorusGeometry(0.49, 0.014, 8, 32, Math.PI * 0.78), railMat);
  railFront.rotation.set(Math.PI / 2, -Math.PI * 0.11, 0);
  carveGroup.add(railFront);

  const chevShape = new THREE.Shape();
  chevShape.moveTo(-0.075, -0.095);
  chevShape.lineTo(0.09, 0);
  chevShape.lineTo(-0.075, 0.095);
  chevShape.lineTo(-0.016, 0);
  chevShape.closePath();
  const chevGeo = new THREE.ShapeGeometry(chevShape);

  const carveChevs = [];
  for (let i = 0; i < 3; i++) {
    const cm = new THREE.MeshBasicMaterial({ color: 0xfff6c2, transparent: true, opacity: 0.98, side: THREE.DoubleSide, depthWrite: false });
    const m = new THREE.Mesh(chevGeo, cm);
    carveGroup.add(m);
    carveChevs.push({ mesh: m, mat: cm });
  }
  root.add(carveGroup);

  // ---- C. GLAZE Pouring Rim Halo + Filling Radial Ring at Vessel Mouth! ----
  const glazeGroup = new THREE.Group();
  glazeGroup.visible = false;

  const gBaseMat = new THREE.MeshBasicMaterial({ color: 0x72f0cf, transparent: true, opacity: 0.92, side: THREE.DoubleSide, depthWrite: false });
  const gBase = new THREE.Mesh(new THREE.RingGeometry(0.24, 0.285, 40), gBaseMat);
  gBase.rotation.x = -Math.PI / 2;
  glazeGroup.add(gBase);

  const gContractMat = new THREE.MeshBasicMaterial({ color: 0xd8fff4, transparent: true, opacity: 0.96, side: THREE.DoubleSide, depthWrite: false });
  const gContract = new THREE.Mesh(new THREE.RingGeometry(0.26, 0.315, 40), gContractMat);
  gContract.rotation.x = -Math.PI / 2;
  gContract.position.y = 0.01;
  glazeGroup.add(gContract);

  const gFillMat = new THREE.MeshBasicMaterial({
    color: 0x76f5d4, transparent: true, opacity: 0.45, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
  });
  const gFill = new THREE.Mesh(new THREE.CircleGeometry(0.23, 36), gFillMat);
  gFill.rotation.x = -Math.PI / 2;
  gFill.position.y = 0.005;
  glazeGroup.add(gFill);
  root.add(glazeGroup);

  return {
    root,
    setGlazeColor(hex) {
      gBaseMat.color.setHex(hex);
      gFillMat.color.setHex(hex);
    },
    hideAll() {
      shapeRings.forEach((r) => { r.group.visible = false; });
      carveGroup.visible = false;
      glazeGroup.visible = false;
    },
    update(beatFloat, secPerBeat, upcomingNotes, activeGlazeNote, vesselHeight, blueprintId, time) {
      shapeRings.forEach((r) => { r.group.visible = false; });
      carveGroup.visible = false;
      glazeGroup.visible = false;

      if (!upcomingNotes.length) return;
      const primary = activeGlazeNote || upcomingNotes[0];
      const beatsLeft = primary.beat - beatFloat;
      const secLeft = beatsLeft * secPerBeat;

      // Single-Focus Clean Readability: NEVER conflict note types!
      if (primary.type === 'glaze') {
        if (beatsLeft <= 2.6 && !primary.judged) {
          glazeGroup.visible = true;
          glazeGroup.position.set(0, vesselHeight + 0.12, 0);
          const isHolding = activeGlazeNote === primary && primary.holding;
          if (!isHolding) {
            const t = THREE.MathUtils.clamp(beatsLeft / 2.2, 0, 1);
            gContract.scale.setScalar(1.0 + t * 1.55);
            gContractMat.color.setHex(Math.abs(secLeft) <= 0.16 ? 0xffffff : 0xc8fff0);
            gFill.scale.setScalar(0.01);
            gFillMat.opacity = 0;
          } else {
            const holdProg = THREE.MathUtils.clamp((beatFloat - primary.beat) / Math.max(0.5, primary.holdBeats), 0, 1);
            gFill.scale.setScalar(Math.max(0.06, holdProg));
            gFillMat.opacity = 0.52;
            const nearRel = holdProg >= 0.80;
            gContract.scale.setScalar(nearRel ? 1.10 + Math.sin(time * 24) * 0.08 : 1.02);
            gContractMat.color.setHex(nearRel ? 0xfff4b0 : 0xd8fff4);
          }
        }
        return;
      }

      if (primary.type === 'carve') {
        if (beatsLeft <= 2.35 && secLeft >= -0.24) {
          carveGroup.visible = true;
          carveGroup.position.set(0, Math.max(0.24, vesselHeight * primary.normY), 0);
          const dir = primary.dir || 1;
          const inSweet = Math.abs(secLeft) <= 0.14;
          railMat.color.setHex(inSweet ? 0xffffff : 0xffd260);

          for (let c = 0; c < carveChevs.length; c++) {
            const ch = carveChevs[c];
            const ph = ((time * 2.8 + c * 0.33) % 1.0);
            const ang = THREE.MathUtils.lerp(Math.PI * 0.82, Math.PI * 0.18, dir > 0 ? ph : 1 - ph);
            ch.mesh.position.set(Math.cos(ang) * 0.52, 0.02, Math.sin(ang) * 0.52);
            ch.mesh.rotation.y = Math.PI / 2 - ang;
            ch.mesh.scale.set(dir * (inSweet ? 1.32 : 1.06), inSweet ? 1.32 : 1.06, 1);
            ch.mat.opacity = Math.sin(ph * Math.PI) * (inSweet ? 1.0 : 0.92);
            ch.mat.color.setHex(inSweet ? 0xffffff : 0xffe688);
          }
        }
        return;
      }

      // Primary is SHAPE — horizontal brass caliper ring shrinking smoothly onto the spinning clay wall!
      let slot = 0;
      for (let i = 0; i < Math.min(2, upcomingNotes.length); i++) {
        const n = upcomingNotes[i];
        if (n.type !== 'shape') break;
        const bl = n.beat - beatFloat;
        const sl = bl * secPerBeat;
        if (bl > 2.35 || sl < -0.22) continue;

        const r = shapeRings[slot++];
        r.group.visible = true;
        const targetR = getBlueprintRadius(blueprintId, n.normY) + 0.025;
        const bandY = Math.max(0.10, vesselHeight * n.normY);
        r.group.position.set(0, bandY, 0);
        r.group.scale.setScalar(targetR);

        const isPrimary = i === 0;
        const t = THREE.MathUtils.clamp(bl / 1.95, 0, 1);
        const contractScale = 1.0 + t * 1.48;
        r.outer.scale.setScalar(contractScale);
        r.pearlGroup.scale.setScalar(contractScale);
        r.pearlGroup.rotation.y = time * 1.2;
        r.pearlGroup.visible = isPrimary;

        const inSweet = Math.abs(sl) <= 0.11;
        r.darkMat.opacity = isPrimary ? 0.84 : 0.22;
        r.innerMat.color.setHex(inSweet ? 0xffffff : 0xfff8dc);
        r.innerMat.opacity = isPrimary ? 0.98 : 0.30;
        r.outerMat.color.setHex(inSweet ? 0xffffff : 0xff6a24);
        r.outerMat.opacity = isPrimary ? (1.0 - t * 0.22) : 0.22;
        r.pearlMat.color.setHex(inSweet ? 0xffffff : 0xffe488);
      }
    }
  };
}

// 6. CEREMONIAL TOKONOMA TEA-HOUSE ROSEWOOD & TATAMI PEDESTAL + BLOOMING 3D KYOTO SAKURA BRANCH!
export function createTokonomaPedestal() {
  const tex = getTextures();
  const root = new THREE.Group();
  root.position.set(0, 0, WHEEL_Z);
  root.visible = false;

  const shadow = createContactShadow(0.68, 0.44, 0.68);
  shadow.position.y = 0.005;
  root.add(shadow);

  const rosewoodMat = new THREE.MeshStandardMaterial({
    color: 0x261210,
    roughness: 0.18,
    metalness: 0.24
  });
  const tatamiMat = new THREE.MeshStandardMaterial({
    map: tex.tatami.map,
    normalMap: tex.tatami.normalMap,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughness: 0.86
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xebb94a,
    roughness: 0.22,
    metalness: 0.92
  });
  const brocadeMat = new THREE.MeshStandardMaterial({ color: 0x1b362d, roughness: 0.82 }); // Deep Kyoto green silk border!

  // Woven Tatami Exhibition Mat framed with Dark Emerald Kyoto Brocade Edge!
  const matBorder = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.036, 0.88), brocadeMat);
  matBorder.position.y = 0.018;
  matBorder.receiveShadow = true;
  root.add(matBorder);
  const tatamiCore = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.040, 0.74), tatamiMat);
  tatamiCore.position.y = 0.020;
  tatamiCore.receiveShadow = true;
  root.add(tatamiCore);

  // Curved Sculpted Rosewood Display Table (ExtrudeGeometry bevelled top + scrolled feet!)
  const topShape = new THREE.Shape();
  topShape.moveTo(-0.46, -0.32); topShape.lineTo(0.46, -0.32);
  topShape.lineTo(0.46, 0.32); topShape.lineTo(-0.46, 0.32); topShape.closePath();
  const topGeo = new THREE.ExtrudeGeometry(topShape, {
    depth: 0.065, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.014, bevelSegments: 3
  });
  topGeo.rotateX(-Math.PI / 2);
  const plinthTop = new THREE.Mesh(topGeo, rosewoodMat);
  plinthTop.position.y = 0.24;
  plinthTop.castShadow = true;
  plinthTop.receiveShadow = true;
  root.add(plinthTop);

  // Carved Corner Scroll Legs + Gold Seal Crest on Front Apron
  for (const [lx, lz] of [[-0.38, -0.24], [0.38, -0.24], [-0.38, 0.24], [0.38, 0.24]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.025, 0.22, 12), rosewoodMat);
    leg.position.set(lx, 0.13, lz);
    leg.castShadow = true;
    root.add(leg);
  }
  const seal = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.009, 8, 20), goldMat);
  seal.position.set(0, 0.275, 0.335);
  root.add(seal);

  // ---- Lush 22-Blossom Sculpted 3D Blooming Kyoto Sakura Ikebana Branch! ----
  const sakuraGroup = new THREE.Group();
  root.add(sakuraGroup);

  const barkMat = new THREE.MeshStandardMaterial({ color: 0x3b221a, roughness: 0.84 });
  const petalMat = new THREE.MeshStandardMaterial({
    color: 0xffd6e2,
    emissive: new THREE.Color(0x782844),
    emissiveIntensity: 0.24,
    roughness: 0.42,
    side: THREE.DoubleSide
  });
  const petalDeepMat = new THREE.MeshStandardMaterial({
    color: 0xffa8c4,
    emissive: new THREE.Color(0x6e203a),
    emissiveIntensity: 0.22,
    roughness: 0.45,
    side: THREE.DoubleSide
  });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x628c52, roughness: 0.62, side: THREE.DoubleSide });
  const stamenMat = new THREE.MeshBasicMaterial({ color: 0xffe684 });

  // Main sweeping graceful Ikebana trunk + two sculptural counter-twigs
  const mainStem = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, -0.15, 0.0),
    new THREE.Vector3(0.04, 0.14, 0.02),
    new THREE.Vector3(0.20, 0.38, -0.02),
    new THREE.Vector3(0.42, 0.56, 0.05)
  ]);
  sakuraGroup.add(new THREE.Mesh(new THREE.TubeGeometry(mainStem, 22, 0.015, 8, false), barkMat));

  const twigLeft = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.05, 0.16, 0.01),
    new THREE.Vector3(-0.14, 0.32, 0.04),
    new THREE.Vector3(-0.34, 0.44, 0.02)
  ]);
  sakuraGroup.add(new THREE.Mesh(new THREE.TubeGeometry(twigLeft, 16, 0.010, 6, false), barkMat));

  const twigTop = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.16, 0.34, 0.0),
    new THREE.Vector3(0.10, 0.50, -0.04),
    new THREE.Vector3(0.02, 0.62, 0.01)
  ]);
  sakuraGroup.add(new THREE.Mesh(new THREE.TubeGeometry(twigTop, 12, 0.008, 6, false), barkMat));

  // Layered lush 5-petal Cherry Blossom clusters!
  const petalGeo = new THREE.CircleGeometry(0.032, 8);
  function addBlossom(pos, scale = 1.0, rotZ = 0, deep = false) {
    const fl = new THREE.Group();
    fl.position.copy(pos);
    fl.rotation.set(0.24, rotZ * 0.6, rotZ * 0.4);
    fl.scale.setScalar(scale);
    const mat = deep ? petalDeepMat : petalMat;
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      const pm = new THREE.Mesh(petalGeo, mat);
      pm.position.set(Math.cos(a) * 0.026, Math.sin(a) * 0.026, 0);
      pm.rotation.z = a;
      pm.rotation.x = 0.24;
      fl.add(pm);
    }
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 6), stamenMat);
    core.position.z = 0.010;
    fl.add(core);
    sakuraGroup.add(fl);
  }

  // Spring emerald leaf buds accenting the blossoms
  const leafGeo = new THREE.CircleGeometry(0.026, 6);
  for (const [lx, ly, lz, rz] of [
    [0.26, 0.42, -0.02, 0.5], [-0.18, 0.36, 0.02, -0.7], [0.09, 0.52, -0.04, 0.2], [0.38, 0.52, 0.02, 0.9]
  ]) {
    const lf = new THREE.Mesh(leafGeo, leafMat);
    lf.scale.set(1.5, 0.6, 1);
    lf.position.set(lx, ly, lz);
    lf.rotation.z = rz;
    sakuraGroup.add(lf);
  }

  // 22 rich blossoms blooming organically along all 3 twigs!
  const bloomList = [
    [0.14, 0.30, 0.03, 1.15, 0.2, false], [0.21, 0.37, 0.05, 1.25, 0.9, true],
    [0.28, 0.43, 0.04, 1.05, 1.6, false], [0.35, 0.50, 0.06, 1.28, 2.2, false],
    [0.42, 0.56, 0.06, 1.18, 0.4, true],  [0.45, 0.50, 0.03, 0.90, 1.3, false],
    [0.32, 0.55, 0.01, 0.95, 2.6, true],  [0.24, 0.44, -0.03, 0.95, 0.7, false],
    [-0.06, 0.26, 0.06, 1.10, -0.4, false], [-0.14, 0.33, 0.06, 1.24, 0.5, true],
    [-0.22, 0.38, 0.05, 1.18, 1.2, false], [-0.30, 0.43, 0.04, 1.22, 2.0, false],
    [-0.36, 0.46, 0.02, 0.96, 2.8, true],  [-0.26, 0.34, 0.02, 0.88, -1.1, false],
    [-0.16, 0.40, 0.00, 0.92, 0.9, false], [0.14, 0.44, -0.02, 1.08, 0.3, true],
    [0.09, 0.52, -0.02, 1.20, 1.4, false], [0.03, 0.59, 0.02, 1.22, 2.1, false],
    [-0.02, 0.63, 0.03, 0.94, 0.8, true],  [0.10, 0.60, 0.00, 0.88, -0.6, false],
    [0.06, 0.20, 0.05, 0.92, -0.8, false], [0.19, 0.28, -0.02, 0.86, 1.9, true]
  ];
  for (const [bx, by, bz, bs, br, deep] of bloomList) {
    addBlossom(new THREE.Vector3(bx, by, bz), bs, br, deep);
  }

  return {
    root,
    sakuraGroup,
    pedestalTopY: 0.32
  };
}
