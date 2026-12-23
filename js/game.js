import * as THREE from '../vendor/three.module.min.js';
import { KilnAudio, TRACKS } from './audio.js';
import { getTextures, createAtelierEnvMap } from './textures.js';
import { KilnPostFX } from './postfx.js';
import {
  WHEEL_TOP_Y,
  WHEEL_Z,
  getBlueprintRadius,
  createAtelierRoom,
  createPottersWheel,
  createClayVessel,
  createPotterTools,
  createTelegraphRig,
  createTokonomaPedestal
} from './studio.js';

// KILN BEAT — 3D Rhythm Kyoto Pottery Wheel
// Real-time spinning & deforming 3D clay vessel, TAP brass caliper shaping, SWIPE helical rib carving,
// HOLD/RELEASE liquid glaze pouring with GPU Kintsugi shimmer, and Tokonoma Sakura Gallery Reveal!

const IS_MOBILE = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
  (navigator.maxTouchPoints > 1 && window.innerWidth <= 920);
const MAX_DPR = IS_MOBILE ? 1.35 : 1.75;

const PHASE_NAMES = ['CENTER', 'SHAPE', 'CARVE', 'GLAZE'];

// ---- DOM Elements ----
const viewport = document.getElementById('viewport');
const canvas = document.getElementById('game-canvas');
const phaseKickerEl = document.getElementById('phase-kicker');
const qualityValueEl = document.getElementById('quality-value');
const stageFills = [0, 1, 2, 3].map((i) => document.getElementById(`seg-${i}`));
const comboChip = document.getElementById('combo-chip');
const comboNumEl = document.getElementById('combo-num');
const comboLabelEl = comboChip.querySelector('.combo-label');
const btnSound = document.getElementById('btn-sound');
const iconSoundOn = document.getElementById('icon-sound-on');
const iconSoundOff = document.getElementById('icon-sound-off');
const cueBanner = document.getElementById('cue-banner');
const cueIconEl = document.getElementById('cue-icon');
const cueTextEl = document.getElementById('cue-text');
const feedbackBadge = document.getElementById('feedback-badge');
const feedbackGradeEl = document.getElementById('feedback-grade');
const feedbackSubEl = document.getElementById('feedback-sub');

const readyOverlay = document.getElementById('ready-overlay');
const btnStart = document.getElementById('btn-start');
const trackPills = Array.from(document.querySelectorAll('.track-pill'));

const resultOverlay = document.getElementById('result-overlay');
const resultRankEl = document.getElementById('result-rank');
const resultKickerEl = document.getElementById('result-kicker');
const resultVesselNameEl = document.getElementById('result-vessel-name');
const resultQuoteEl = document.getElementById('result-quote');
const resQualityEl = document.getElementById('res-quality');
const resScoreEl = document.getElementById('res-score');
const resComboEl = document.getElementById('res-combo');
const resDetailEl = document.getElementById('res-detail');
const btnRetry = document.getElementById('btn-retry');
const btnNextTrack = document.getElementById('btn-next-track');

// ---- Three.js Scene & Mobile-Hardened Renderer ----
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: !IS_MOBILE,
  powerPreference: 'high-performance',
  alpha: false,
  stencil: false
});
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.toneMapping = THREE.NoToneMapping;
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x281c14);
scene.fog = new THREE.FogExp2(0x2b1e16, 0.056);

const envMap = createAtelierEnvMap(renderer);
scene.environment = envMap;

const camera = new THREE.PerspectiveCamera(44, 9 / 16, 0.1, 36);
camera.position.set(0, 1.84, 3.86);
camera.lookAt(0, 1.00, -0.18);

const postfx = new KilnPostFX(renderer, { isMobile: IS_MOBILE });
const audio = new KilnAudio();
const textures = getTextures();

// ---- Sunlit Golden-Hour Kyoto Atelier Lighting Rig ----
const hemiLight = new THREE.HemisphereLight(0xffefd6, 0x5c3c24, 0.72);
scene.add(hemiLight);

// Warm afternoon sunlight pouring diagonally through the left Shoji lattice window!
const sunKeyLight = new THREE.DirectionalLight(0xffe2ae, 1.78);
sunKeyLight.position.set(-2.6, 4.4, 2.4);
sunKeyLight.castShadow = true;
sunKeyLight.shadow.mapSize.set(IS_MOBILE ? 512 : 1024, IS_MOBILE ? 512 : 1024);
sunKeyLight.shadow.camera.near = 1.0;
sunKeyLight.shadow.camera.far = 11.5;
sunKeyLight.shadow.camera.left = -3.4;
sunKeyLight.shadow.camera.right = 3.4;
sunKeyLight.shadow.camera.top = 3.4;
sunKeyLight.shadow.camera.bottom = -2.6;
sunKeyLight.shadow.bias = -0.0012;
scene.add(sunKeyLight);

// Soft cool Kyoto daylight sky bounce from right (gives ceramic glazes rich 3D specular contrast!)
const skyBounceLight = new THREE.DirectionalLight(0xaad6ff, 0.88);
skyBounceLight.position.set(3.2, 2.8, 0.8);
scene.add(skyBounceLight);

// Warm hanging Washi pendant lamp glow
const pendantLight = new THREE.PointLight(0xffcf82, 2.8, 8.5, 1.4);
pendantLight.position.set(0.76, 2.18, -1.72);
scene.add(pendantLight);

// Interactive Glaze Rim Accent Light (ignites softly during HOLD · GLAZE!)
const glazeLight = new THREE.PointLight(0x62d9b8, 0.35, 3.8, 1.5);
glazeLight.position.set(0.12, 1.48, WHEEL_Z + 0.35);
scene.add(glazeLight);

// Real Gallery SpotLight for the Tokonoma Sakura Reveal (ZERO milky cone haze!)
const revealSpot = new THREE.SpotLight(0xfff1d6, 0, 10, Math.PI * 0.24, 0.55, 1.2);
revealSpot.position.set(-0.25, 3.65, 1.35);
revealSpot.target.position.set(0, 0.85, WHEEL_Z);
scene.add(revealSpot);
scene.add(revealSpot.target);

// ---- Build Sculpted 3D World ----
const atelier = createAtelierRoom();
scene.add(atelier.root);

const wheel = createPottersWheel();
scene.add(wheel.root);

const vessel = createClayVessel();
scene.add(vessel.root);

const tools = createPotterTools();
scene.add(tools.root);

const telegraphs = createTelegraphRig();
scene.add(telegraphs.root);

const pedestal = createTokonomaPedestal();
scene.add(pedestal.root);

// ---- Tangential Slip-Water / Glaze Splash Droplets + Wet Clay Carving Curls + Sunlit Dust Motes ----
const MAX_DROPS = IS_MOBILE ? 52 : 76;
const drops = [];
const dropGroup = new THREE.Group();
scene.add(dropGroup);

for (let i = 0; i < MAX_DROPS; i++) {
  const mat = new THREE.SpriteMaterial({
    map: textures.drop,
    color: 0xe6d6c4,
    transparent: true,
    opacity: 0,
    depthWrite: false
  });
  const sp = new THREE.Sprite(mat);
  sp.visible = false;
  dropGroup.add(sp);
  drops.push({ sprite: sp, mat, pos: new THREE.Vector3(), vel: new THREE.Vector3(), life: 0, maxLife: 0.6, size: 0.05 });
}
let dropCursor = 0;

function spawnDroplets(origin, count, { dirX = 0, speed = 2.2, color = 0xebd8c5, upBoost = 1.2 } = {}) {
  for (let i = 0; i < count; i++) {
    const p = drops[dropCursor];
    dropCursor = (dropCursor + 1) % MAX_DROPS;
    const ang = Math.random() * Math.PI * 2;
    p.pos.set(origin.x + Math.cos(ang) * 0.24, origin.y + (Math.random() - 0.5) * 0.12, origin.z + Math.sin(ang) * 0.24);
    const spd = speed * (0.45 + Math.random() * 0.85);
    // Tangential spinning throw velocity!
    p.vel.set(
      Math.cos(ang) * spd + dirX * 1.4,
      upBoost + Math.random() * 1.4,
      Math.sin(ang) * spd + 0.35
    );
    p.maxLife = 0.38 + Math.random() * 0.45;
    p.life = p.maxLife;
    p.size = 0.036 + Math.random() * 0.052;
    p.mat.color.setHex(color);
    p.sprite.visible = true;
  }
}

// 3D Carved Wet Clay Ribbon Curls peeling tangentially off the spinning vase on SWIPE!
const MAX_CURLS = 20;
const curls = [];
const curlGeo = new THREE.TorusGeometry(0.024, 0.008, 6, 10, Math.PI * 1.35);
const curlMat = new THREE.MeshStandardMaterial({ color: 0xc2815d, roughness: 0.42, metalness: 0.08 });
for (let i = 0; i < MAX_CURLS; i++) {
  const m = new THREE.Mesh(curlGeo, curlMat);
  m.visible = false;
  scene.add(m);
  curls.push({ mesh: m, pos: new THREE.Vector3(), vel: new THREE.Vector3(), rot: new THREE.Vector3(), life: 0, maxLife: 0.7 });
}
let curlCursor = 0;

function spawnClayCurls(origin, dir = 1, count = 8) {
  for (let i = 0; i < count; i++) {
    const c = curls[curlCursor];
    curlCursor = (curlCursor + 1) % MAX_CURLS;
    c.pos.set(origin.x + (Math.random() - 0.5) * 0.22, origin.y + (Math.random() - 0.5) * 0.12, origin.z + 0.26);
    c.vel.set(dir * (1.2 + Math.random() * 1.8), 1.1 + Math.random() * 1.4, 0.6 + Math.random() * 1.1);
    c.rot.set(Math.random() * 12, Math.random() * 12, Math.random() * 12);
    c.maxLife = 0.52 + Math.random() * 0.40;
    c.life = c.maxLife;
    c.mesh.visible = true;
  }
}

// Sunlit Afternoon Kyoto Dust Motes drifting lazily through the Shoji window sunbeams!
const DUST_COUNT = 22;
const dustMotes = [];
for (let i = 0; i < DUST_COUNT; i++) {
  const mat = new THREE.SpriteMaterial({
    map: textures.dustMote,
    color: 0xfff0c4,
    transparent: true,
    opacity: 0.46,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const sp = new THREE.Sprite(mat);
  sp.scale.setScalar(0.036 + Math.random() * 0.032);
  sp.position.set(-1.3 + Math.random() * 2.6, 0.5 + Math.random() * 2.6, -2.0 + Math.random() * 2.8);
  scene.add(sp);
  dustMotes.push({
    sprite: sp,
    speedY: 0.08 + Math.random() * 0.14,
    phase: Math.random() * Math.PI * 2,
    driftX: 0.10 + Math.random() * 0.14
  });
}

// Drifting Pink 3D Kyoto Sakura Petals floating poetically during Ceremonial Tokonoma Reveal!
const PETAL_COUNT = 18;
const sakuraPetals = [];
for (let i = 0; i < PETAL_COUNT; i++) {
  const mat = new THREE.SpriteMaterial({
    map: textures.sakuraPetal,
    color: 0xffe0ea,
    transparent: true,
    opacity: 0.90,
    depthWrite: false
  });
  const sp = new THREE.Sprite(mat);
  sp.visible = false;
  sp.scale.setScalar(0.055 + Math.random() * 0.036);
  sp.position.set((Math.random() - 0.5) * 2.2, 0.5 + Math.random() * 2.2, WHEEL_Z + (Math.random() - 0.5) * 1.4);
  scene.add(sp);
  sakuraPetals.push({
    sprite: sp,
    fallSpeed: 0.24 + Math.random() * 0.22,
    swaySpeed: 1.4 + Math.random() * 1.4,
    phase: Math.random() * Math.PI * 2
  });
}

// ---- Musical 4-Stage Sculpting Chart Builder (CENTER -> SHAPE -> CARVE -> GLAZE) ----
function buildPotteryChart(trackId) {
  const tr = TRACKS[trackId] || TRACKS.celadon;
  const notes = [];
  let idCounter = 1;
  // Sculpting bands moving gracefully up & down the clay vessel (Base -> Belly -> Shoulder -> Neck!)
  const bands = [0.24, 0.46, 0.68, 0.84];

  const addShape = (beat, bandIdx = 1, phase = 0) => {
    notes.push({
      id: idCounter++,
      type: 'shape',
      beat,
      cueBeat: beat - 1.0,
      normY: bands[bandIdx % bands.length],
      phase,
      cued: false,
      judged: false
    });
  };
  const addCarve = (beat, dir = 1, phase = 1) => {
    notes.push({
      id: idCounter++,
      type: 'carve',
      beat,
      cueBeat: beat - 1.0,
      dir,
      normY: 0.52,
      phase,
      cued: false,
      judged: false
    });
  };
  const addGlaze = (beat, holdBeats = 2.0, phase = 0) => {
    notes.push({
      id: idCounter++,
      type: 'glaze',
      beat,
      cueBeat: beat - 1.5,
      holdBeats,
      normY: 0.92,
      phase,
      cued: false,
      holding: false,
      judged: false
    });
  };

  if (trackId === 'celadon') {
    // 78 beats (~45s @ 104 BPM) — Silky golden-hour Kyoto jazz groove!
    // Stage 0: CENTER
    [3, 5, 7, 8, 9, 11, 12, 14, 15].forEach((b, i) => addShape(b, i % 4, 0));
    addGlaze(17, 2.0, 0);

    // Stage 1: SHAPE
    addShape(21, 0, 1); addShape(22, 1, 1); addCarve(24, 1, 1);
    addShape(26, 2, 1); addShape(27, 3, 1); addCarve(29, -1, 1);
    addShape(31, 1, 1); addShape(32, 2, 1); addShape(33, 3, 1);
    addGlaze(35.5, 2.0, 1);

    // Stage 2: CARVE
    addShape(40, 0, 2); addShape(41, 2, 2); addCarve(43, 1, 2);
    addCarve(45, -1, 2);
    addShape(47, 1, 2); addShape(48, 3, 2); addShape(49, 2, 2); addCarve(51, 1, 2);
    addShape(53, 1, 2); addShape(54, 3, 2);
    addGlaze(56.5, 2.0, 2);

    // Stage 3: GLAZE FINALE
    addShape(61, 0, 3); addShape(62, 1, 3); addShape(63, 2, 3); addCarve(64.5, 1, 3);
    addShape(66, 3, 3); addShape(67, 2, 3); addShape(68, 1, 3); addCarve(69.5, -1, 3);
    addShape(71, 3, 3);
    addGlaze(73, 2.5, 3);
  } else if (trackId === 'cobalt') {
    // 86 beats (~44.5s @ 116 BPM)
    [3, 5, 6, 7, 9, 10, 11, 13, 14, 16, 17].forEach((b, i) => addShape(b, i % 4, 0));
    addGlaze(19, 2.0, 0);

    addShape(23.5, 0, 1); addShape(24.5, 2, 1); addCarve(26.5, 1, 1);
    addShape(28.5, 1, 1); addShape(29.5, 3, 1); addCarve(31.5, -1, 1);
    addShape(33.5, 0, 1); addShape(34.5, 2, 1); addShape(35.5, 3, 1); addCarve(37.5, 1, 1);
    addGlaze(40, 2.0, 1);

    addShape(44.5, 1, 2); addShape(45.5, 2, 2); addCarve(47, 1, 2);
    addShape(49, 0, 2); addShape(50, 3, 2); addCarve(51.5, -1, 2);
    addShape(53.5, 1, 2); addShape(54.5, 2, 2); addShape(55.5, 3, 2);
    addCarve(57.5, 1, 2); addCarve(59.5, -1, 2);
    addGlaze(62, 2.0, 2);

    addShape(66.5, 0, 3); addShape(67.5, 1, 3); addShape(68.5, 2, 3); addCarve(70, 1, 3);
    addShape(72, 3, 3); addShape(73, 2, 3); addShape(74, 1, 3); addCarve(75.5, -1, 3);
    addShape(77, 2, 3); addShape(78, 3, 3);
    addGlaze(80.5, 2.5, 3);
  } else {
    // KINTSUGI FUNK: 94 beats (~44s @ 128 BPM)
    [3, 4, 5, 7, 8, 9, 11, 12, 13, 15, 16, 17, 18].forEach((b, i) => addShape(b, i % 4, 0));
    addGlaze(20.5, 2.0, 0);

    addShape(25, 0, 1); addShape(26, 1, 1); addCarve(27.5, 1, 1);
    addShape(29.5, 2, 1); addShape(30.5, 3, 1); addCarve(32, -1, 1);
    addShape(34, 0, 1); addShape(35, 2, 1); addShape(36, 3, 1);
    addCarve(38, 1, 1); addCarve(40, -1, 1);
    addGlaze(42.5, 2.0, 1);

    addShape(47, 0, 2); addShape(48, 2, 2); addShape(49, 1, 2); addCarve(50.5, 1, 2);
    addShape(52.5, 3, 2); addShape(53.5, 1, 2); addShape(54.5, 2, 2); addCarve(56, -1, 2);
    addShape(58, 0, 2); addShape(59, 1, 2); addShape(60, 3, 2);
    addCarve(62, 1, 2); addCarve(64, -1, 2);
    addGlaze(66.5, 2.0, 2);

    addShape(71, 0, 3); addShape(72, 1, 3); addShape(73, 2, 3); addCarve(74.5, 1, 3);
    addShape(76, 3, 3); addShape(77, 2, 3); addShape(78, 1, 3); addCarve(79.5, -1, 3);
    addShape(81, 0, 3); addShape(82, 2, 3); addShape(83, 3, 3); addCarve(84.5, 1, 3);
    addShape(86, 2, 3);
    addGlaze(88, 2.5, 3);
  }

  notes.sort((a, b) => a.beat - b.beat);
  let lastCue = -10;
  for (const n of notes) {
    if (n.cueBeat - lastCue < 0.85) n.silentCue = true;
    else lastCue = n.cueBeat;
  }
  return { track: tr, notes };
}

// ---- Runtime State ----
let state = 'ready';
let selectedTrack = 'celadon';
let chart = [];
let currentTrack = TRACKS.celadon;

let score = 0;
let combo = 0;
let maxCombo = 0;
let perfectCount = 0;
let greatCount = 0;
let goodCount = 0;
let missCount = 0;
let symmetry = 100.0;
let craftProgress = 0;
let glazeLevel = 0;     // 0..1 cascades down the spinning vase!
let targetGlazeLevel = 0;
let kintsugiLevel = 0;  // 0..1 golden veins shimmer on high glaze!
let currentPhase = 0;
let phaseGlazed = [false, false, false, false];
let activeGlaze = null;
let glazeBlend = 0;
let spiritLevel = 0;

let hitStop = 0;
let fxFlash = 0;
let fxSpirit = 0;
let fxGlaze = 0;
let camShake = 0;
let camPunch = 0;
let revealTimer = 0;

let adaptiveReduced = false; // MUST be declared before handleResize()!
let frameCounter = 0;
let fpsAccum = 0;
let fpsFrames = 0;
let currentFps = 60;
let lastDrawCalls = 0;
let lastTriangles = 0;
let badgeTimeout = null;

function handleResize() {
  const rect = viewport.getBoundingClientRect();
  const w = Math.max(300, Math.round(rect.width));
  const h = Math.max(480, Math.round(rect.height));
  const dpr = Math.min(window.devicePixelRatio || 1, adaptiveReduced ? 1.0 : MAX_DPR);

  renderer.setPixelRatio(dpr);
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = w / h < 0.52 ? 46 : 43;
  camera.updateProjectionMatrix();
  postfx.setSize(w, h, dpr);
}
window.addEventListener('resize', handleResize);
handleResize();

function updateHud() {
  viewport.classList.toggle('state-ready', state === 'ready');
  viewport.classList.toggle('state-reveal', state === 'reveal');
  qualityValueEl.textContent = symmetry.toFixed(1);
  phaseKickerEl.textContent = `${PHASE_NAMES[currentPhase]} · ${currentPhase + 1}/4`;

  for (let i = 0; i < 4; i++) {
    let pct = 0;
    if (i < currentPhase || phaseGlazed[i]) {
      pct = 100;
    } else if (i === currentPhase) {
      const pNotes = chart.filter((n) => n.phase === i);
      const done = pNotes.filter((n) => n.judged).length;
      pct = pNotes.length ? Math.round((done / pNotes.length) * 100) : 0;
    }
    stageFills[i].style.width = `${pct}%`;
    stageFills[i].classList.toggle('glazed', phaseGlazed[i]);
  }

  if (combo >= 2 && state === 'playing') {
    comboChip.classList.remove('hidden');
    comboNumEl.textContent = `${combo}×`;
    const isSpirit = combo >= 8;
    comboChip.classList.toggle('spirit', isSpirit);
    if (comboLabelEl) comboLabelEl.textContent = isSpirit ? 'FLOW' : 'GROOVE';
  } else {
    comboChip.classList.add('hidden');
    comboChip.classList.remove('spirit');
  }
}

function showFeedback(grade, subText) {
  const cls = grade === 'PERFECT' ? 'grade-perfect'
    : grade === 'GREAT' ? 'grade-great'
    : grade === 'GOOD' ? 'grade-good'
    : 'grade-miss';

  feedbackBadge.className = cls;
  feedbackGradeEl.textContent = grade;
  feedbackSubEl.textContent = subText;
  void feedbackBadge.offsetWidth;
  feedbackBadge.classList.add('pop');

  clearTimeout(badgeTimeout);
  badgeTimeout = setTimeout(() => {
    feedbackBadge.classList.add('hidden');
  }, 360);
}

function updateCueBanner(beatFloat, secPerBeat) {
  if (state !== 'playing') {
    cueBanner.classList.add('hidden');
    return;
  }
  if (activeGlaze && activeGlaze.holding) {
    const prog = (beatFloat - activeGlaze.beat) / Math.max(0.5, activeGlaze.holdBeats);
    cueBanner.className = 'mode-glaze';
    cueIconEl.textContent = prog >= 0.65 ? '✦' : '💧';
    cueTextEl.textContent = prog >= 0.65 ? 'RELEASE!' : 'HOLD · GLAZING…';
    return;
  }

  const next = chart.find((n) => !n.judged);
  if (!next || (next.beat - beatFloat) > 2.35 || (next.beat - beatFloat) * secPerBeat < -0.24) {
    cueBanner.classList.add('hidden');
    return;
  }

  if (next.type === 'carve') {
    cueBanner.className = 'mode-carve';
    cueIconEl.textContent = next.dir >= 0 ? '»»' : '««';
    cueTextEl.textContent = next.dir >= 0 ? 'SWIPE RIGHT!' : 'SWIPE LEFT!';
  } else if (next.type === 'glaze') {
    cueBanner.className = 'mode-glaze';
    cueIconEl.textContent = '◈';
    cueTextEl.textContent = 'HOLD · GLAZE!';
  } else {
    cueBanner.className = '';
    cueIconEl.textContent = '◯';
    cueTextEl.textContent = 'TAP · SHAPE!';
  }
}

function syncSoundIcons() {
  iconSoundOn.classList.toggle('hidden', audio.muted);
  iconSoundOff.classList.toggle('hidden', !audio.muted);
  btnSound.setAttribute('aria-pressed', String(!audio.muted));
}

function selectTrack(id, playPreview = false) {
  selectedTrack = TRACKS[id] ? id : 'celadon';
  currentTrack = TRACKS[selectedTrack];
  audio.setTrack(selectedTrack);

  trackPills.forEach((p) => {
    p.classList.toggle('active', p.dataset.track === selectedTrack);
  });

  // Live preview of blueprint silhouette & studio glaze palette right on the READY screen!
  atelier.setGlazeColor(currentTrack.glaze.liquid);
  tools.setLiquidColor(currentTrack.glaze.liquid);
  telegraphs.setGlazeColor(currentTrack.glaze.liquid);
  glazeLight.color.setHex(currentTrack.glaze.liquid);
  if (state === 'ready') {
    vessel.reset(selectedTrack, currentTrack.glaze);
  }

  if (playPreview) audio.playTrackPreview(selectedTrack);
}

function startGame() {
  audio.unlock();
  audio.setTrack(selectedTrack);
  const built = buildPotteryChart(selectedTrack);
  currentTrack = built.track;
  chart = built.notes;

  state = 'playing';
  score = 0;
  combo = 0;
  maxCombo = 0;
  perfectCount = 0;
  greatCount = 0;
  goodCount = 0;
  missCount = 0;
  symmetry = 100.0;
  craftProgress = 0.05;
  glazeLevel = 0;
  targetGlazeLevel = 0;
  kintsugiLevel = 0;
  currentPhase = 0;
  phaseGlazed = [false, false, false, false];
  activeGlaze = null;
  glazeBlend = 0;
  spiritLevel = 0;
  hitStop = 0;
  fxFlash = 0.18;
  fxSpirit = 0;
  fxGlaze = 0;

  // Reset 3D studio stage for active wheel throwing!
  wheel.root.visible = true;
  tools.root.visible = true;
  pedestal.root.visible = false;
  revealSpot.intensity = 0;

  // Hide drifting reveal sakura petals while throwing clay
  for (const sp of sakuraPetals) sp.sprite.visible = false;

  // Reparent sakura branch back to pedestal (hidden during throwing) & vessel back to scene
  if (pedestal.sakuraGroup.parent !== pedestal.root) {
    pedestal.root.add(pedestal.sakuraGroup);
  }
  pedestal.sakuraGroup.visible = false;
  if (vessel.root.parent !== scene) {
    scene.add(vessel.root);
  }
  vessel.reset(selectedTrack, currentTrack.glaze);
  atelier.setGlazeColor(currentTrack.glaze.liquid);
  tools.setLiquidColor(currentTrack.glaze.liquid);
  telegraphs.setGlazeColor(currentTrack.glaze.liquid);
  telegraphs.hideAll();

  readyOverlay.classList.add('hidden');
  resultOverlay.classList.add('hidden');
  updateHud();

  audio.setIntensity(1, 0);
  audio.startSong();
  spawnDroplets(new THREE.Vector3(0, WHEEL_TOP_Y + 0.35, WHEEL_Z), 12, { speed: 1.8, color: 0xf4e4d0 });
}

function getAppraisal() {
  const glazeTitle = selectedTrack === 'celadon' ? 'CELADON'
    : selectedTrack === 'cobalt' ? 'COBALT'
    : 'KINTSUGI';

  if (symmetry >= 93.5 && missCount <= 2) {
    return {
      rank: 'S+',
      kicker: 'NATIONAL GALLERY EXHIBITION',
      name: `IMPERIAL ${glazeTitle} TREASURE`,
      quote: '"Museum curators weep quietly. Truly priceless."',
      isMasterwork: true
    };
  }
  if (symmetry >= 82.0) {
    return {
      rank: 'S',
      kicker: 'KYOTO MASTERWORK EXHIBITION',
      name: `SHOGUN'S ${currentTrack.vesselName.toUpperCase()}`,
      quote: '"Balanced, luminous, worthy of the Emperor\'s tea."',
      isMasterwork: true
    };
  }
  if (symmetry >= 68.0) {
    return {
      rank: 'A',
      kicker: 'TEA-HOUSE EXHIBITION',
      name: 'ARTISAN WABI-SABI JAR',
      quote: '"Perfectly imperfect. The tea master nods warmly."',
      isMasterwork: true
    };
  }
  if (symmetry >= 50.0) {
    return {
      rank: 'B',
      kicker: 'COZY VILLAGE EXHIBITION',
      name: 'QUIRKY NOODLE BOWL',
      quote: '"A bit lopsided… holds broth if tilted slightly left."',
      isMasterwork: false
    };
  }
  return {
    rank: 'C',
    kicker: 'MYSTERIOUS KILN EXHIBITION',
    name: 'SUSPICIOUS ASHTRAY',
    quote: '"The sakura branch is trying its very best."',
    isMasterwork: false
  };
}

function enterReveal() {
  if (state === 'reveal') return;
  state = 'reveal';
  activeGlaze = null;
  audio.stopSong();
  telegraphs.hideAll();
  cueBanner.classList.add('hidden');
  comboChip.classList.add('hidden');
  revealTimer = 0;

  // Transition Stage -> Tokonoma Rosewood & Tatami Alcove Pedestal + Blooming 3D Sakura Branch!
  wheel.root.visible = false;
  tools.root.visible = false;
  pedestal.root.visible = true;
  revealSpot.intensity = 12.5;

  // Ensure ceramic glaze shines cleanly on reveal even on partially missed runs
  glazeLevel = Math.max(glazeLevel, 0.35);
  kintsugiLevel = Math.max(kintsugiLevel, symmetry >= 68 ? 0.85 : 0.45);
  vessel.setGlazeProgress(glazeLevel, kintsugiLevel);
  vessel.rebuildGeometry();

  // Mount YOUR exact sculpted vessel onto the raised Rosewood plinth & plant lush 22-blossom Sakura right in its mouth!
  vessel.root.position.set(0, pedestal.pedestalTopY, WHEEL_Z);
  vessel.root.scale.setScalar(0.86);
  vessel.vesselMesh.rotation.y = 0;

  const mouth = vessel.getMouthOffset();
  vessel.vesselMesh.add(pedestal.sakuraGroup);
  pedestal.sakuraGroup.visible = true;
  pedestal.sakuraGroup.position.set(mouth.x, mouth.y - 0.05, mouth.z);
  pedestal.sakuraGroup.rotation.set(mouth.z * 1.2, 0, -mouth.x * 1.4);
  vessel.triggerKilnWave();
  for (const sp of sakuraPetals) sp.sprite.visible = true;

  const app = getAppraisal();
  resultRankEl.textContent = app.rank;
  resultRankEl.classList.toggle('rank-low', !app.isMasterwork);
  resultKickerEl.textContent = app.kicker;
  resultVesselNameEl.textContent = app.name;
  resultQuoteEl.textContent = app.quote;

  resQualityEl.textContent = `${symmetry.toFixed(1)}%`;
  resScoreEl.textContent = Math.round(score).toLocaleString();
  resComboEl.textContent = `${maxCombo}×`;
  resDetailEl.textContent = `PERFECT ${perfectCount} · GREAT ${greatCount} · WOBBLES ${missCount}`;

  const nextTr = TRACKS[currentTrack.next];
  btnNextTrack.textContent = `PLAY ${nextTr.shortLabel}`;

  resultOverlay.classList.remove('hidden');
  updateHud();
  audio.playGalleryReveal(app.isMasterwork);
  fxFlash = app.isMasterwork ? 0.38 : 0.10;

  if (app.isMasterwork) {
    spawnDroplets(new THREE.Vector3(0, 1.05, WHEEL_Z), 22, { speed: 1.8, upBoost: 1.8, color: currentTrack.glaze.rim });
  }
}

function applyHitResult(note, grade, extraSub = '') {
  note.judged = true;
  const totalNotes = Math.max(1, chart.length);
  const progStep = 1.0 / totalNotes;

  if (grade === 'MISS') {
    missCount++;
    combo = 0;
    symmetry = Math.max(12.0, symmetry - (note.type === 'glaze' ? 7.5 : 4.8));
    vessel.addWobble(note.normY, note.type === 'glaze' ? 1.25 : 0.95);
    craftProgress = Math.min(1, craftProgress + progStep * 0.45);
    // Always advance stage progress cleanly even on a missed glaze!
    if (note.type === 'glaze') {
      currentPhase = Math.min(3, note.phase + 1);
    }
    audio.playWobbleMiss();
    camShake = 0.055;
    showFeedback('WOBBLE!', extraSub || 'OFF-AXIS CLAY');
    spawnDroplets(new THREE.Vector3(0, WHEEL_TOP_Y + vessel.getHeight() * note.normY, WHEEL_Z), 6, { speed: 1.4, color: 0xc27b56, upBoost: 0.7 });
  } else {
    combo++;
    if (combo > maxCombo) maxCombo = combo;

    const mult = currentTrack.scoreMult * (1 + Math.min(combo, 25) * 0.045);
    let qStrength = 0.65;
    if (grade === 'PERFECT') {
      perfectCount++;
      score += 340 * mult;
      symmetry = Math.min(100.0, symmetry + 0.60);
      craftProgress = Math.min(1, craftProgress + progStep * 1.15);
      qStrength = 1.0;
      hitStop = 0.030;
      fxFlash = Math.max(fxFlash, 0.36);
      camPunch = 0.075;
    } else if (grade === 'GREAT') {
      greatCount++;
      score += 220 * mult;
      symmetry = Math.max(20.0, symmetry - 0.35);
      craftProgress = Math.min(1, craftProgress + progStep * 0.95);
      qStrength = 0.80;
      hitStop = 0.016;
      fxFlash = Math.max(fxFlash, 0.18);
      camPunch = 0.042;
    } else {
      goodCount++;
      score += 125 * mult;
      symmetry = Math.max(20.0, symmetry - 1.25);
      craftProgress = Math.min(1, craftProgress + progStep * 0.78);
      qStrength = 0.55;
      camPunch = 0.022;
    }

    if (note.type === 'shape') {
      vessel.shapeBand(note.normY, craftProgress, qStrength);
    } else if (note.type === 'carve') {
      vessel.carveFlutes(note.dir, qStrength);
    } else if (note.type === 'glaze') {
      targetGlazeLevel = Math.min(1.0, (note.phase + 1) * 0.27);
      kintsugiLevel = Math.min(1.0, note.phase >= 2 ? (note.phase - 1) * 0.50 : 0.18);
      phaseGlazed[note.phase] = true;
      currentPhase = Math.min(3, note.phase + 1);
    }

    const flowTag = combo >= 8 ? `${combo}× MASTER FLOW` : combo >= 4 ? `${combo}× GROOVE` : 'SILKY CLAY';
    showFeedback(grade, extraSub || flowTag);
  }

  audio.setIntensity(currentPhase + 1, combo);
  updateHud();
}

function tryJudgeShape() {
  if (state !== 'playing') return;
  const { beatFloat, secPerBeat } = audio.getBeatInfo();
  const tr = currentTrack;

  let best = null;
  let bestAbs = Infinity;
  for (const n of chart) {
    if (n.judged || n.type !== 'shape') continue;
    const absSec = Math.abs((beatFloat - n.beat) * secPerBeat);
    if (absSec <= tr.goodWin + 0.08 && absSec < bestAbs) {
      best = n;
      bestAbs = absSec;
    }
  }

  if (!best) {
    tools.triggerPinch(vessel.getHeight() * 0.5, 0.30);
    spawnDroplets(new THREE.Vector3(0, WHEEL_TOP_Y + vessel.getHeight() * 0.5, WHEEL_Z), 5, { speed: 1.2, color: 0xebd8c4, upBoost: 0.7 });
    return;
  }

  let grade = 'GOOD';
  if (bestAbs <= tr.perfectWin) grade = 'PERFECT';
  else if (bestAbs <= tr.greatWin) grade = 'GREAT';

  const bandY = Math.max(0.10, vessel.getHeight() * best.normY);
  const bpR = getBlueprintRadius(selectedTrack, best.normY);
  tools.triggerPinch(bandY, bpR);
  wheel.triggerHit(grade === 'PERFECT', currentTrack.glaze.rim);
  audio.playClayPinch(grade, combo + 1);

  spawnDroplets(new THREE.Vector3(0, WHEEL_TOP_Y + bandY, WHEEL_Z), grade === 'PERFECT' ? 28 : 16, {
    speed: grade === 'PERFECT' ? 2.8 : 2.0,
    upBoost: 1.5,
    color: grade === 'PERFECT' ? 0xfff5cc : 0xedd5ba
  });

  applyHitResult(best, grade, grade === 'PERFECT' ? 'PERFECT FORM!' : 'SHAPED!');
}

function tryJudgeCarve(dir = 1) {
  if (state !== 'playing') return;
  const { beatFloat, secPerBeat } = audio.getBeatInfo();
  const tr = currentTrack;

  let best = null;
  let bestAbs = Infinity;
  for (const n of chart) {
    if (n.judged || n.type !== 'carve') continue;
    const absSec = Math.abs((beatFloat - n.beat) * secPerBeat);
    if (absSec <= tr.goodWin + 0.14 && absSec < bestAbs) {
      best = n;
      bestAbs = absSec;
    }
  }

  const bandY = Math.max(0.24, vessel.getHeight() * 0.52);
  tools.triggerCarve(dir, bandY);

  if (!best) {
    const nearShape = chart.find((n) => !n.judged && n.type === 'shape' && Math.abs((beatFloat - n.beat) * secPerBeat) <= tr.goodWin);
    if (nearShape) tryJudgeShape();
    return;
  }

  const exactDir = (dir === best.dir);
  let grade = 'GOOD';
  if (bestAbs <= tr.perfectWin + 0.035 && exactDir) grade = 'PERFECT';
  else if (bestAbs <= tr.greatWin + 0.05) grade = 'GREAT';

  wheel.triggerHit(grade === 'PERFECT', currentTrack.glaze.rim);
  audio.playRibCarve(grade, combo + 1);
  const origin = new THREE.Vector3(0, WHEEL_TOP_Y + bandY, WHEEL_Z);
  spawnClayCurls(origin, dir, grade === 'PERFECT' ? 11 : 6);
  spawnDroplets(origin, grade === 'PERFECT' ? 22 : 12, {
    dirX: dir * 1.4,
    speed: 2.3,
    upBoost: 1.2,
    color: 0xffecc0
  });

  applyHitResult(best, grade, grade === 'PERFECT' ? 'SPIRAL FLUTE!' : 'CARVED!');
}

function tryBeginGlaze() {
  if (state !== 'playing' || activeGlaze) return false;
  const { beatFloat, secPerBeat } = audio.getBeatInfo();

  const g = chart.find(
    (n) => !n.judged && n.type === 'glaze' &&
      (beatFloat - n.beat) * secPerBeat >= -0.45 &&
      (beatFloat - n.beat) * secPerBeat <= 0.55
  );
  if (!g) return false;

  activeGlaze = g;
  g.holding = true;
  audio.startGlazePour();
  spawnDroplets(new THREE.Vector3(0, WHEEL_TOP_Y + vessel.getHeight(), WHEEL_Z), 12, {
    speed: 1.6,
    upBoost: 1.1,
    color: currentTrack.glaze.liquid
  });
  return true;
}

function finishGlaze(g, autoCompleted = false) {
  if (!g || g.judged) return;
  const { beatFloat, secPerBeat } = audio.getBeatInfo();
  g.holding = false;
  if (activeGlaze === g) activeGlaze = null;

  const targetEnd = g.beat + g.holdBeats;
  const diffSec = Math.abs((beatFloat - targetEnd) * secPerBeat);
  const holdProg = (beatFloat - g.beat) / Math.max(0.5, g.holdBeats);

  let grade = 'GOOD';
  if (autoCompleted) {
    grade = 'GREAT';
  } else if (holdProg < 0.35) {
    grade = 'MISS';
  } else if (diffSec <= currentTrack.perfectWin + 0.12 || (holdProg >= 0.68 && holdProg <= 1.28)) {
    grade = 'PERFECT';
  } else if (holdProg >= 0.48) {
    grade = 'GREAT';
  }

  if (grade === 'MISS') {
    audio.stopGlazePour();
    applyHitResult(g, 'MISS', 'DRIPPED EARLY');
  } else {
    audio.playKilnFlash(grade);
    vessel.triggerKilnWave();
    wheel.triggerHit(true, currentTrack.glaze.rim);
    spawnDroplets(new THREE.Vector3(0, WHEEL_TOP_Y + vessel.getHeight() * 0.8, WHEEL_Z), 30, {
      speed: 2.5,
      upBoost: 2.0,
      color: currentTrack.glaze.rim
    });
    applyHitResult(g, grade, 'KILN SHINE!');
  }
}

// ---- Unified Mobile Touch + Mouse + Keyboard Controls ----
let pointerActive = false;
let pointerMode = 'none';
let downX = 0;

function onCanvasPointerDown(e) {
  if (e.button !== undefined && e.button !== 0) return;
  audio.unlock();

  if (state === 'ready') {
    startGame();
    return;
  }
  if (state !== 'playing') return;

  pointerActive = true;
  downX = e.clientX;
  pointerMode = 'none';

  if (tryBeginGlaze()) {
    pointerMode = 'glaze';
    return;
  }

  const { beatFloat, secPerBeat } = audio.getBeatInfo();
  const upcoming = chart.find((n) => !n.judged && (beatFloat - n.beat) * secPerBeat <= currentTrack.goodWin + 0.12);
  if (upcoming && upcoming.type === 'carve' && Math.abs((beatFloat - upcoming.beat) * secPerBeat) <= 0.42) {
    pointerMode = 'swipeWait';
    return;
  }

  pointerMode = 'done';
  tryJudgeShape();
}

function onCanvasPointerMove(e) {
  if (!pointerActive || state !== 'playing') return;
  if (pointerMode === 'glaze' || pointerMode === 'done') return;
  const dx = e.clientX - downX;
  if (Math.abs(dx) >= 26) {
    pointerMode = 'done';
    tryJudgeCarve(dx > 0 ? 1 : -1);
  }
}

function onCanvasPointerUp() {
  if (!pointerActive) return;
  pointerActive = false;
  if (pointerMode === 'glaze' && activeGlaze && activeGlaze.holding) {
    finishGlaze(activeGlaze, false);
  } else if (pointerMode === 'swipeWait' && state === 'playing') {
    tryJudgeShape();
  }
  pointerMode = 'none';
}

canvas.addEventListener('pointerdown', onCanvasPointerDown, { passive: true });
window.addEventListener('pointermove', onCanvasPointerMove, { passive: true });
window.addEventListener('pointerup', onCanvasPointerUp, { passive: true });
window.addEventListener('pointercancel', onCanvasPointerUp, { passive: true });

canvas.addEventListener('touchstart', (e) => { e.preventDefault(); }, { passive: false });
canvas.addEventListener('touchmove', (e) => { e.preventDefault(); }, { passive: false });
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('contextmenu', (e) => e.preventDefault());

window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  if (state === 'ready' && (e.code === 'Space' || e.code === 'Enter')) {
    e.preventDefault();
    startGame();
    return;
  }
  if (state === 'reveal' && (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyR')) {
    e.preventDefault();
    startGame();
    return;
  }
  if (state !== 'playing') return;

  if (e.code === 'Space' || e.code === 'ArrowDown' || e.code === 'KeyJ' || e.code === 'KeyK') {
    e.preventDefault();
    if (!tryBeginGlaze()) tryJudgeShape();
  } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
    e.preventDefault();
    tryJudgeCarve(-1);
  } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
    e.preventDefault();
    tryJudgeCarve(1);
  }
});

window.addEventListener('keyup', (e) => {
  if (state === 'playing' && activeGlaze && activeGlaze.holding) {
    if (e.code === 'Space' || e.code === 'ArrowDown' || e.code === 'KeyJ' || e.code === 'KeyK') {
      finishGlaze(activeGlaze, false);
    }
  }
});

btnSound.addEventListener('click', (e) => {
  e.stopPropagation();
  audio.unlock();
  audio.toggleMute();
  syncSoundIcons();
  if (!audio.muted) audio.playUiClick();
});

trackPills.forEach((pill) => {
  pill.addEventListener('click', (e) => {
    e.stopPropagation();
    selectTrack(pill.dataset.track, true);
  });
});

btnStart.addEventListener('click', (e) => { e.stopPropagation(); startGame(); });
btnRetry.addEventListener('click', (e) => { e.stopPropagation(); startGame(); });
btnNextTrack.addEventListener('click', (e) => {
  e.stopPropagation();
  selectTrack(currentTrack.next, false);
  startGame();
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) audio.suspendForBackground();
  else audio.resumeFromBackground();
});

// ---- Main Animation Loop ----
let lastTs = performance.now();
let glazeDropAcc = 0;

function tick(now) {
  requestAnimationFrame(tick);

  const rawDt = Math.min((now - lastTs) / 1000, 0.05);
  lastTs = now;
  const time = now / 1000;

  fpsAccum += rawDt;
  fpsFrames++;
  if (fpsAccum >= 0.5) {
    currentFps = Math.round(fpsFrames / fpsAccum);
    if (IS_MOBILE && currentFps < 36 && !adaptiveReduced) {
      adaptiveReduced = true;
      handleResize();
    }
    fpsAccum = 0;
    fpsFrames = 0;
  }

  let dt = rawDt;
  if (hitStop > 0) {
    hitStop = Math.max(0, hitStop - rawDt);
    dt = rawDt * 0.22;
  }

  const { beatFloat, secPerBeat, beatPulse } = audio.getBeatInfo();

  if (state === 'playing') {
    for (const n of chart) {
      if (!n.cued && !n.judged && beatFloat >= n.cueBeat) {
        n.cued = true;
        if (!n.silentCue) audio.playCueTick(n.type);
      }
      if (n.judged) continue;

      if (n.type === 'glaze') {
        if (n.holding) {
          if (beatFloat >= n.beat + n.holdBeats + 0.42) {
            finishGlaze(n, true);
          }
        } else if ((beatFloat - n.beat) * secPerBeat > 0.52) {
          applyHitResult(n, 'MISS', 'MISSED GLAZE');
        }
      } else {
        const lateSec = (beatFloat - n.beat) * secPerBeat;
        if (lateSec > currentTrack.goodWin + 0.08) {
          applyHitResult(n, 'MISS', n.type === 'carve' ? 'CHIPPED EDGE!' : 'WOBBLED CLAY!');
        }
      }
    }

    const allDone = chart.every((n) => n.judged);
    if (beatFloat >= currentTrack.durationBeats || (allDone && beatFloat >= chart[chart.length - 1].beat + 3.0)) {
      enterReveal();
    }
  }

  const isPouring = Boolean(activeGlaze && activeGlaze.holding);
  glazeBlend = THREE.MathUtils.lerp(glazeBlend, isPouring ? 1 : 0, Math.min(1, rawDt * 9));
  spiritLevel = THREE.MathUtils.lerp(spiritLevel, state === 'playing' && combo >= 8 ? 1 : 0, Math.min(1, rawDt * 3.5));

  // Real-time liquid glaze cascade smoothly pouring downward over the clay during HOLD · GLAZE!
  if (isPouring) {
    const pourTarget = Math.min(1.0, (activeGlaze.phase + 1) * 0.27);
    glazeLevel = THREE.MathUtils.lerp(glazeLevel, pourTarget, Math.min(1, rawDt * 2.4));
    glazeDropAcc += rawDt;
    if (glazeDropAcc >= 0.09) {
      glazeDropAcc = 0;
      spawnDroplets(new THREE.Vector3(0, WHEEL_TOP_Y + vessel.getHeight() * 0.92, WHEEL_Z), 2, {
        speed: 1.3,
        upBoost: 0.65,
        color: currentTrack.glaze.liquid
      });
    }
  } else if (state === 'playing') {
    glazeLevel = THREE.MathUtils.lerp(glazeLevel, targetGlazeLevel, Math.min(1, rawDt * 4.0));
  }
  if (state !== 'ready') {
    vessel.setGlazeProgress(glazeLevel, kintsugiLevel);
  }

  // Wheel & Clay spin rhythmically synchronized to BPM! (Show Fresnel Blueprint on BOTH ready & playing!)
  const spinSpeed = state === 'reveal' ? 0.52 : (currentTrack.bpm / 60) * Math.PI * (state === 'playing' ? 1.5 : 0.72);
  wheel.update(dt, spinSpeed, beatPulse, spiritLevel);
  vessel.update(dt, time, spinSpeed, state === 'playing' || state === 'ready');
  atelier.update(time, beatPulse, spiritLevel);

  if (state === 'playing' || state === 'ready') {
    const upcoming = state === 'playing' ? chart.filter((n) => !n.judged) : [];
    const primary = activeGlaze || upcoming[0];
    const glazeApproaching = Boolean(primary && primary.type === 'glaze' && (primary.beat - beatFloat) <= 2.2);
    tools.update(dt, time, beatPulse, isPouring, glazeApproaching, vessel.getHeight());
    telegraphs.update(beatFloat, secPerBeat, upcoming, activeGlaze, vessel.getHeight(), selectedTrack, time);
    updateCueBanner(beatFloat, secPerBeat);
  } else if (state === 'reveal') {
    revealTimer += rawDt;
  }

  // Lighting & PostFX Accents
  fxFlash = Math.max(0, fxFlash - rawDt * 2.6);
  const targetSpirit = state === 'playing' ? THREE.MathUtils.clamp((combo - 3) / 12, 0, 1) : 0;
  fxSpirit = THREE.MathUtils.lerp(fxSpirit, targetSpirit, Math.min(1, rawDt * 4));
  fxGlaze = THREE.MathUtils.lerp(fxGlaze, glazeBlend, Math.min(1, rawDt * 8));

  glazeLight.intensity = state === 'reveal' ? 1.2 : 0.35 + glazeBlend * 3.8 + fxFlash * 2.2;
  pendantLight.intensity = 2.6 + beatPulse * 0.45 + spiritLevel * 0.55;

  // Physics Slip-Water & Glaze Droplets
  for (let i = 0; i < MAX_DROPS; i++) {
    const p = drops[i];
    if (p.life <= 0) continue;
    p.life -= rawDt;
    if (p.life <= 0) {
      p.sprite.visible = false;
      continue;
    }
    p.vel.y -= 9.2 * rawDt;
    p.pos.addScaledVector(p.vel, rawDt);
    if (p.pos.y < 0.03 && p.vel.y < 0) {
      p.pos.y = 0.03;
      p.vel.y *= -0.35;
      p.vel.x *= 0.72;
      p.vel.z *= 0.72;
    }
    const r = p.life / p.maxLife;
    p.sprite.position.copy(p.pos);
    p.sprite.scale.setScalar(p.size * (0.45 + r * 0.75));
    p.mat.opacity = Math.min(0.92, r * 1.4);
  }

  // 3D Wet Clay Ribbon Curls
  for (let i = 0; i < MAX_CURLS; i++) {
    const c = curls[i];
    if (c.life <= 0) continue;
    c.life -= rawDt;
    if (c.life <= 0) {
      c.mesh.visible = false;
      continue;
    }
    c.vel.y -= 9.5 * rawDt;
    c.pos.addScaledVector(c.vel, rawDt);
    if (c.pos.y < 0.025 && c.vel.y < 0) {
      c.pos.y = 0.025;
      c.vel.y *= -0.25;
      c.vel.x *= 0.65;
      c.vel.z *= 0.65;
    }
    c.mesh.position.copy(c.pos);
    c.mesh.rotation.x += c.rot.x * rawDt;
    c.mesh.rotation.y += c.rot.y * rawDt;
    const s = Math.max(0.15, c.life / c.maxLife);
    c.mesh.scale.setScalar(s);
  }

  // Drifting Golden-Hour Sunbeam Dust Motes
  for (let i = 0; i < DUST_COUNT; i++) {
    const d = dustMotes[i];
    d.sprite.position.y += d.speedY * rawDt;
    d.sprite.position.x += Math.sin(time * 1.2 + d.phase) * d.driftX * rawDt;
    if (d.sprite.position.y > 3.1) {
      d.sprite.position.y = 0.45;
      d.sprite.position.x = -1.2 + Math.random() * 2.4;
    }
  }

  // Drifting Pink Kyoto Sakura Petals during Tokonoma Reveal!
  if (state === 'reveal') {
    for (let i = 0; i < PETAL_COUNT; i++) {
      const p = sakuraPetals[i];
      p.sprite.position.y -= p.fallSpeed * rawDt;
      p.sprite.position.x += Math.sin(time * p.swaySpeed + p.phase) * 0.24 * rawDt;
      p.sprite.material.rotation = Math.sin(time * 1.8 + p.phase) * 0.7;
      if (p.sprite.position.y < 0.06) {
        p.sprite.position.y = 2.45;
        p.sprite.position.x = (Math.random() - 0.5) * 2.0;
      }
    }
  }

  // Camera Choreography
  camShake = Math.max(0, camShake - rawDt * 0.34);
  camPunch = Math.max(0, camPunch - rawDt * 0.54);

  if (state === 'reveal') {
    // Elevated centered gallery framing: ENTIRE Rosewood plinth, Tatami mat, Vase & Lush Sakura spray sit cleanly ABOVE result-card!
    const orbit = Math.sin(revealTimer * 0.48) * 0.42;
    const tx = Math.sin(orbit) * 3.24;
    const ty = 1.46 + Math.cos(revealTimer * 0.38) * 0.05;
    const tz = WHEEL_Z + Math.cos(orbit) * 3.24;
    camera.position.lerp(new THREE.Vector3(tx, ty, tz), Math.min(1, rawDt * 3.8));
    camera.lookAt(0, 0.72, WHEEL_Z);
  } else {
    const shakeX = (Math.random() - 0.5) * camShake;
    const shakeY = (Math.random() - 0.5) * camShake;
    const focusY = WHEEL_TOP_Y + vessel.getHeight() * 0.46;
    const targetCam = new THREE.Vector3(
      Math.sin(time * 0.38) * 0.032 + shakeX,
      1.86 + glazeBlend * 0.14 - camPunch * 0.42 + shakeY,
      3.88 - camPunch * 0.95 - glazeBlend * 0.18
    );
    camera.position.lerp(targetCam, Math.min(1, rawDt * 7.5));
    camera.lookAt(0, THREE.MathUtils.lerp(0.98, focusY + 0.12, 0.35), -0.14);
  }

  frameCounter++;
  if (frameCounter % 2 === 1) {
    renderer.shadowMap.needsUpdate = true;
  }

  const stats = postfx.render(scene, camera, {
    spirit: fxSpirit,
    flash: fxFlash,
    glaze: fxGlaze
  });
  lastDrawCalls = stats.calls;
  lastTriangles = stats.triangles;
}

window.__KILN_BEAT__ = {
  getState: () => ({
    state,
    track: selectedTrack,
    bpm: currentTrack.bpm,
    phase: PHASE_NAMES[currentPhase],
    symmetry: Number(symmetry.toFixed(1)),
    score: Math.round(score),
    combo,
    maxCombo,
    perfectCount,
    greatCount,
    goodCount,
    missCount,
    wobbles: Number(vessel.getWobbleCount().toFixed(2)),
    height: Number(vessel.getHeight().toFixed(2)),
    glazeLevel: Number(glazeLevel.toFixed(2)),
    fps: currentFps,
    drawCalls: lastDrawCalls,
    triangles: lastTriangles,
    muted: audio.muted
  }),
  triggerRevealNow: () => enterReveal()
};

selectTrack('celadon', false);
syncSoundIcons();
updateHud();
requestAnimationFrame(tick);
