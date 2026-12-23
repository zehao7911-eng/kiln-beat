// KilnAudio — Silky Kyoto Jazz-Hop (Rhodes Electric Piano, Upright Bass, Jazz Brush Drums, Marimba/Porcelain Chimes!)
// 3 Distinct Songs × 3 Unique Master Vessel Blueprints × 3 Signature Ceramic Glaze Palettes!

const NOTE = {
  D2: 73.42, E2: 82.41, F2: 87.31, G2: 98.00, A2: 110.00, Bb2: 116.54, C3: 130.81,
  D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, Gs3: 207.65, A3: 220.00, Bb3: 233.08, B3: 246.94,
  C4: 261.63, Cs4: 277.18, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, Gs4: 415.30, A4: 440.00, Bb4: 466.16, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00, B5: 987.77,
  C6: 1046.50, D6: 1174.66, E6: 1318.51, G6: 1567.98
};

// Luminous pentatonic porcelain bell scale for sculpted hits!
const PORCELAIN_SCALE = [NOTE.C5, NOTE.D5, NOTE.E5, NOTE.G5, NOTE.A5, NOTE.C6, NOTE.D6, NOTE.E6];

export const TRACK_LIST = ['celadon', 'cobalt', 'kintsugi'];

export const TRACKS = {
  celadon: {
    id: 'celadon',
    label: 'KYOTO SUN',
    shortLabel: 'CELADON',
    vesselName: 'Imperial Swan Vase',
    bpm: 104,
    durationBeats: 78, // ~45s silky golden-hour groove!
    scoreMult: 1.0,
    perfectWin: 0.094,
    greatWin: 0.172,
    goodWin: 0.25,
    next: 'cobalt',
    glaze: {
      base: 0x1e755e,   // Deep vitreous Song-dynasty Seiji Celadon Jade glass
      rim: 0x6dd6b4,
      vein: 0xf6cf68,   // Delicate gold crackle lip
      liquid: 0x3eb896
    },
    // 4-bar chord cycle (32 eighth-note steps): Fmaj9 -> Em7 -> Dm9 -> Cmaj9
    chords: {
      0: ['F3', 'A3', 'C4', 'E4', 'G4'],
      8: ['E3', 'G3', 'B3', 'D4', 'G4'],
      16: ['D3', 'F3', 'A3', 'C4', 'E4'],
      24: ['C3', 'E3', 'G3', 'B3', 'D4']
    },
    bass: [
      'F2', null, null, 'C3', 'F2', null, 'E2', null,
      'E2', null, null, 'B2', 'E2', null, 'D2', null,
      'D2', null, null, 'A2', 'D2', null, 'G2', null,
      'C3', null, null, 'G2', 'C3', null, 'G2', null
    ],
    melody: [
      'A5', null, 'G5', 'E5', 'C5', null, 'D5', 'E5',
      'G5', null, 'E5', 'D5', 'B4', null, null, null,
      'A5', null, 'G5', 'F5', 'E5', null, 'D5', 'C5',
      'D5', 'E5', 'G5', null, 'E5', null, 'D5', null
    ]
  },
  cobalt: {
    id: 'cobalt',
    label: 'COBALT JAZZ',
    shortLabel: 'COBALT',
    vesselName: 'Moonlight Amphora',
    bpm: 116,
    durationBeats: 86, // ~44.5s brisk twilight Kyoto jazz!
    scoreMult: 1.25,
    perfectWin: 0.086,
    greatWin: 0.158,
    goodWin: 0.23,
    next: 'kintsugi',
    glaze: {
      base: 0x264b9e,   // Deep Sometsuke Royal Cobalt Indigo
      rim: 0x9ac6ff,
      vein: 0xe6f2ff,   // Silver moonlight crackle
      liquid: 0x4b8bff
    },
    // Am9 -> Fmaj7 -> Dm9 -> E7
    chords: {
      0: ['A3', 'C4', 'E4', 'G4', 'B4'],
      8: ['F3', 'A3', 'C4', 'E4', 'A4'],
      16: ['D3', 'F3', 'A3', 'C4', 'E4'],
      24: ['E3', 'Gs3', 'B3', 'D4', 'G4']
    },
    bass: [
      'A2', null, 'E2', null, 'A2', null, 'G2', null,
      'F2', null, 'C3', null, 'F2', null, 'E2', null,
      'D2', null, 'A2', null, 'D2', null, 'F2', null,
      'E2', null, 'B2', null, 'E2', 'G2', 'Gs3', null
    ],
    melody: [
      'E5', 'G5', 'A5', null, 'C6', 'B5', 'A5', null,
      'G5', 'E5', 'C5', null, 'E5', 'G5', 'A5', null,
      'F5', 'A5', 'C6', null, 'B5', 'A5', 'G5', 'F5',
      'E5', null, 'G5', 'B5', 'A5', null, 'E5', null
    ]
  },
  kintsugi: {
    id: 'kintsugi',
    label: 'KINTSUGI FUNK',
    shortLabel: 'KINTSUGI',
    vesselName: 'Dragon Pagoda Urn',
    bpm: 128,
    durationBeats: 94, // ~44s snappy Neo-Kyoto funk!
    scoreMult: 1.5,
    perfectWin: 0.078,
    greatWin: 0.146,
    goodWin: 0.21,
    next: 'celadon',
    glaze: {
      base: 0x1c1b24,   // Glossy Tenmoku Obsidian Black
      rim: 0xffcf64,
      vein: 0xffd154,   // Radiant Liquid Gold Kintsugi Seams!
      liquid: 0xf7b93c
    },
    // Dm9 -> G13 -> Bbmaj7 -> A7
    chords: {
      0: ['D3', 'F3', 'A3', 'C4', 'E4'],
      8: ['G3', 'B3', 'F4', 'A4', 'E4'],
      16: ['Bb3', 'D4', 'F4', 'A4', 'C5'],
      24: ['A3', 'Cs4', 'E4', 'G4', 'Bb4']
    },
    bass: [
      'D2', 'D2', 'A2', null, 'D2', null, 'F2', 'G2',
      'G2', 'G2', 'D3', null, 'G2', null, 'A2', 'Bb2',
      'Bb2', 'Bb2', 'F2', null, 'Bb2', null, 'A2', null,
      'A2', null, 'E2', 'G2', 'A2', 'G2', 'E2', null
    ],
    melody: [
      'D6', 'C6', 'A5', 'G5', 'A5', 'C6', 'D6', null,
      'E6', 'D6', 'C6', 'A5', 'G5', 'F5', 'D5', 'F5',
      'A5', 'C6', 'D6', null, 'C6', 'A5', 'G5', 'F5',
      'E5', 'G5', 'A5', 'C6', 'A5', null, 'G5', null
    ]
  }
};

export class KilnAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.compressor = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.noiseBuffer = null;

    this.muted = false;
    this.unlocked = false;
    this.playing = false;
    this.trackId = 'celadon';
    this.bpm = TRACKS.celadon.bpm;
    this.phaseLevel = 1;
    this.comboTier = 0;

    this.songStartTime = 0;
    this.previewBeat = 0;
    this.lastPreviewTs = performance.now() / 1000;
    this.nextStepIndex = 0;
    this.schedulerId = null;
    this.pourNode = null;
  }

  getTrack() {
    return TRACKS[this.trackId] || TRACKS.celadon;
  }

  setTrack(id) {
    const tr = TRACKS[id] || TRACKS.celadon;
    this.trackId = tr.id;
    this.bpm = tr.bpm;
  }

  setIntensity(phaseLevel, combo) {
    this.phaseLevel = phaseLevel;
    this.comboTier = combo >= 8 ? 2 : combo >= 4 ? 1 : 0;
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();

      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.86;
      this.master.connect(this.ctx.destination);

      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -14;
      this.compressor.knee.value = 18;
      this.compressor.ratio.value = 3.8;
      this.compressor.attack.value = 0.004;
      this.compressor.release.value = 0.16;
      this.compressor.connect(this.master);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.54;
      this.musicGain.connect(this.compressor);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.96;
      this.sfxGain.connect(this.compressor);

      // Warm Kyoto cedar-room echo bus
      this.echoDelay = this.ctx.createDelay(0.5);
      this.echoDelay.delayTime.value = 0.165;
      this.echoFilter = this.ctx.createBiquadFilter();
      this.echoFilter.type = 'lowpass';
      this.echoFilter.frequency.value = 2800;
      this.echoFb = this.ctx.createGain();
      this.echoFb.gain.value = 0.24;
      this.echoWet = this.ctx.createGain();
      this.echoWet.gain.value = 0.26;

      this.sfxGain.connect(this.echoDelay);
      this.musicGain.connect(this.echoDelay);
      this.echoDelay.connect(this.echoFilter);
      this.echoFilter.connect(this.echoFb);
      this.echoFb.connect(this.echoDelay);
      this.echoFilter.connect(this.echoWet);
      this.echoWet.connect(this.compressor);

      this.noiseBuffer = this._createNoiseBuffer();
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this._iosPrimed && this.ctx) {
      this._iosPrimed = true;
      try {
        const b = this.ctx.createBuffer(1, 1, 22050);
        const s = this.ctx.createBufferSource();
        s.buffer = b;
        s.connect(this.ctx.destination);
        s.start(0);
      } catch (_) {}
    }
    this.unlocked = true;
  }

  _createNoiseBuffer() {
    const sr = this.ctx.sampleRate;
    const len = Math.floor(sr * 1.4);
    const buf = this.ctx.createBuffer(1, len, sr);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  suspendForBackground() {
    this.stopGlazePour();
    if (this.ctx && this.ctx.state === 'running') this.ctx.suspend().catch(() => {});
  }

  resumeFromBackground() {
    if (this.ctx && this.ctx.state === 'suspended' && this.unlocked) this.ctx.resume().catch(() => {});
  }

  setMuted(muted) {
    this.muted = muted;
    if (muted) this.stopGlazePour();
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.86, this.ctx.currentTime, 0.03);
    }
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  getSongBeat() {
    const spb = 60 / this.bpm;
    if (this.playing && this.ctx && this.ctx.state === 'running') {
      return Math.max(0, (this.ctx.currentTime - this.songStartTime) / spb);
    }
    const now = performance.now() / 1000;
    const dt = Math.max(0, Math.min(now - this.lastPreviewTs, 0.06));
    this.lastPreviewTs = now;
    this.previewBeat += dt / spb;
    return this.previewBeat;
  }

  getBeatInfo() {
    const beatFloat = this.getSongBeat();
    const beatIndex = Math.floor(beatFloat);
    const beatPhase = beatFloat - beatIndex;
    const secPerBeat = 60 / this.bpm;
    const beatPulse = Math.pow(Math.max(0, 1.0 - beatPhase * 2.3), 2.0);
    return { beatFloat, beatIndex, beatPhase, secPerBeat, beatPulse };
  }

  startSong() {
    this.unlock();
    if (!this.ctx) return;
    this.stopSong();
    this.songStartTime = this.ctx.currentTime + 0.04;
    this.nextStepIndex = 0;
    this.playing = true;
    this.schedulerId = window.setInterval(() => this._schedule(), 22);
    this._schedule();
  }

  stopSong() {
    this.playing = false;
    this.stopGlazePour();
    if (this.schedulerId !== null) {
      clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
    this.lastPreviewTs = performance.now() / 1000;
  }

  _schedule() {
    if (!this.ctx || !this.playing || this.ctx.state !== 'running') return;
    const tr = this.getTrack();
    const stepDur = 60 / this.bpm / 2;
    const now = this.ctx.currentTime;
    const lookAhead = 0.14;

    let guard = 0;
    while (guard < 8) {
      const stepTime = this.songStartTime + this.nextStepIndex * stepDur;
      if (stepTime > now + lookAhead) break;
      guard++;

      if (stepTime >= now - 0.05) {
        const idx = this.nextStepIndex % 32;
        const isQuarter = idx % 2 === 0;
        const beatInBar = (idx / 2) % 4;
        // Subtle 14ms jazz-hop swing on offbeat 8th notes!
        const swingOffset = !isQuarter ? stepDur * 0.12 : 0;
        const t = Math.max(now + 0.004, stepTime + swingOffset);

        // 1. Deep Silky Boom-Bap Jazz Kick + Crisp Wood Rimshot & Brush Hat!
        if (isQuarter) {
          if (beatInBar === 0 || (beatInBar === 2 && this.phaseLevel >= 2)) {
            this._playJazzKick(t, beatInBar === 0 ? 0.62 : 0.42);
          }
          if (beatInBar === 1 || beatInBar === 3) {
            this._playRimSnare(t, 0.30 + this.phaseLevel * 0.03);
          }
          this._playBrushHat(t, 0.11);
        } else {
          this._playBrushHat(t, this.phaseLevel >= 2 ? 0.085 : 0.055);
          if (idx % 8 === 5 && this.phaseLevel >= 2) {
            this._playJazzKick(t, 0.36);
          }
        }

        // 2. Lush Warm Rhodes Electric Piano 9th Chords + Breathy Flute Pad in Phase 3-4!
        const ch = tr.chords[idx];
        if (ch) {
          ch.forEach((n, ci) => {
            if (NOTE[n]) this._playRhodes(NOTE[n], t + ci * 0.015, stepDur * 7.2, 0.105);
          });
          if (this.phaseLevel >= 3 && ch[4] && NOTE[ch[4]]) {
            this._playKyotoFlute(NOTE[ch[4]] * 2, t + 0.04, stepDur * 6.0, 0.085);
          }
        } else if (idx % 8 === 3 && this.phaseLevel >= 2) {
          const barCh = tr.chords[Math.floor(idx / 8) * 8];
          if (barCh) {
            barCh.slice(1, 4).forEach((n) => {
              if (NOTE[n]) this._playRhodes(NOTE[n], t, stepDur * 1.6, 0.072);
            });
          }
        }

        // 3. Rich Warm Plucked Upright Jazz Bass
        const bn = tr.bass[idx];
        if (bn && NOTE[bn]) {
          this._playUprightBass(NOTE[bn], t, stepDur * 1.9, 0.44);
        }

        // 4. Sparkling Wooden Marimba / Koto Lead Melody (blossoms from Phase 2 & High Flow!)
        const mn = tr.melody[idx];
        if (mn && NOTE[mn] && (this.phaseLevel >= 2 || this.comboTier >= 1 || idx % 4 === 0)) {
          this._playMarimba(NOTE[mn], t, stepDur * 1.6, 0.16, this.musicGain);
          if (this.comboTier >= 2) {
            this._playPorcelainBell(NOTE[mn] * 2, t + 0.01, stepDur * 1.3, 0.065);
          }
        }
      }
      this.nextStepIndex++;
    }
  }

  // ---- Instruments ----
  _playJazzKick(t, vol) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(118, t);
    o.frequency.exponentialRampToValueAtTime(44, t + 0.095);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    o.connect(g);
    g.connect(this.musicGain);
    o.start(t);
    o.stop(t + 0.24);
  }

  _playRimSnare(t, vol) {
    // Crisp wooden cross-stick rimshot + silky brush snare!
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(840, t);
    o.frequency.exponentialRampToValueAtTime(420, t + 0.028);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol * 0.85, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.048);
    o.connect(g);
    g.connect(this.musicGain);
    o.start(t);
    o.stop(t + 0.055);

    if (this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const f = this.ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.setValueAtTime(2800, t);
      f.Q.value = 1.6;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.0001, t);
      ng.gain.linearRampToValueAtTime(vol * 0.55, t + 0.003);
      ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
      src.connect(f);
      f.connect(ng);
      ng.connect(this.musicGain);
      src.start(t);
      src.stop(t + 0.12);
    }
  }

  _playBrushHat(t, vol) {
    if (!this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.setValueAtTime(6400, t);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
    src.connect(f);
    f.connect(g);
    g.connect(this.musicGain);
    src.start(t);
    src.stop(t + 0.065);
  }

  _playRhodes(freq, t, dur, vol) {
    // Classic warm Fender Rhodes tine + mellow bell fundamental!
    const o1 = this.ctx.createOscillator();
    const o2 = this.ctx.createOscillator();
    const g1 = this.ctx.createGain();
    const g2 = this.ctx.createGain();
    o1.type = 'sine';
    o2.type = 'sine';
    o1.frequency.setValueAtTime(freq, t);
    o2.frequency.setValueAtTime(freq * 4.0, t);

    g1.gain.setValueAtTime(0.0001, t);
    g1.gain.linearRampToValueAtTime(vol, t + 0.012);
    g1.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    g2.gain.setValueAtTime(0.0001, t);
    g2.gain.linearRampToValueAtTime(vol * 0.24, t + 0.005);
    g2.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(dur, 0.24));

    o1.connect(g1);
    o2.connect(g2);
    g1.connect(this.musicGain);
    g2.connect(this.musicGain);
    o1.start(t);
    o2.start(t);
    o1.stop(t + dur + 0.04);
    o2.stop(t + Math.min(dur, 0.26) + 0.04);
  }

  _playUprightBass(freq, t, dur, vol) {
    const o = this.ctx.createOscillator();
    const f = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(freq, t);
    f.type = 'lowpass';
    f.frequency.setValueAtTime(freq * 4.2, t);
    f.frequency.exponentialRampToValueAtTime(freq * 1.4, t + 0.16);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f);
    f.connect(g);
    g.connect(this.musicGain);
    o.start(t);
    o.stop(t + dur + 0.03);
  }

  _playMarimba(freq, t, dur, vol, dest) {
    const o1 = this.ctx.createOscillator();
    const o2 = this.ctx.createOscillator();
    const g1 = this.ctx.createGain();
    const g2 = this.ctx.createGain();
    o1.type = 'sine';
    o2.type = 'sine';
    o1.frequency.setValueAtTime(freq, t);
    o2.frequency.setValueAtTime(freq * 3.98, t); // Authentic rosewood marimba 2nd mode!
    g1.gain.setValueAtTime(0.0001, t);
    g1.gain.linearRampToValueAtTime(vol, t + 0.004);
    g1.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g2.gain.setValueAtTime(0.0001, t);
    g2.gain.linearRampToValueAtTime(vol * 0.28, t + 0.002);
    g2.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.28);
    o1.connect(g1);
    o2.connect(g2);
    g1.connect(dest);
    g2.connect(dest);
    o1.start(t);
    o2.start(t);
    o1.stop(t + dur + 0.03);
    o2.stop(t + dur * 0.32 + 0.03);
  }

  _playKyotoFlute(freq, t, dur, vol) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(freq * 0.97, t);
    o.frequency.exponentialRampToValueAtTime(freq, t + 0.14);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.18);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(this.musicGain);
    o.start(t);
    o.stop(t + dur + 0.04);
  }

  _playPorcelainBell(freq, t, dur, vol) {
    // Pure crystalline Kyoto porcelain bowl resonance!
    const o1 = this.ctx.createOscillator();
    const o2 = this.ctx.createOscillator();
    const g1 = this.ctx.createGain();
    const g2 = this.ctx.createGain();
    o1.type = 'sine';
    o2.type = 'sine';
    o1.frequency.setValueAtTime(freq, t);
    o2.frequency.setValueAtTime(freq * 2.71, t);
    g1.gain.setValueAtTime(0.0001, t);
    g1.gain.linearRampToValueAtTime(vol, t + 0.003);
    g1.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g2.gain.setValueAtTime(0.0001, t);
    g2.gain.linearRampToValueAtTime(vol * 0.30, t + 0.002);
    g2.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.44);
    o1.connect(g1);
    o2.connect(g2);
    g1.connect(this.sfxGain);
    g2.connect(this.sfxGain);
    o1.start(t);
    o2.start(t);
    o1.stop(t + dur + 0.03);
    o2.stop(t + dur * 0.48 + 0.03);
  }

  // ---- Interactive Ceramic Craft SFX ----
  playUiClick() {
    this.unlock();
    if (!this.ctx || this.muted) return;
    this._playPorcelainBell(1046.5, this.ctx.currentTime, 0.18, 0.16);
  }

  playTrackPreview(id) {
    this.unlock();
    if (!this.ctx || this.muted) return;
    const tr = TRACKS[id] || TRACKS.celadon;
    const t = this.ctx.currentTime;
    const ch = tr.chords[0] || ['C4', 'E4', 'G4'];
    ch.forEach((n, i) => {
      if (NOTE[n]) this._playMarimba(NOTE[n] * 2, t + i * 0.055, 0.35, 0.18, this.sfxGain);
    });
  }

  playCueTick(type = 'shape') {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    if (type === 'carve') {
      this._playPorcelainBell(1318.5, t, 0.12, 0.11);
    } else if (type === 'glaze') {
      this._playPorcelainBell(784, t, 0.18, 0.13);
      this._playPorcelainBell(1046.5, t + 0.06, 0.22, 0.13);
    } else {
      // Gentle bamboo studio woodblock cue
      this._playMarimba(880, t, 0.08, 0.11, this.sfxGain);
    }
  }

  // TACTILE WET-CLAY COMPRESSION + HARMONIC PORCELAIN CHIME!
  playClayPinch(grade = 'PERFECT', combo = 1) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const pitch = PORCELAIN_SCALE[Math.min(Math.max(combo - 1, 0), PORCELAIN_SCALE.length - 1)];

    // Soft supple clay thump
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(195, t);
    o.frequency.exponentialRampToValueAtTime(64, t + 0.08);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(grade === 'PERFECT' ? 0.36 : 0.24, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
    o.connect(g);
    g.connect(this.sfxGain);
    o.start(t);
    o.stop(t + 0.13);

    if (grade === 'PERFECT') {
      this._playPorcelainBell(pitch, t, 0.62, 0.32);
      this._playPorcelainBell(pitch * 1.5, t + 0.022, 0.50, 0.18);
      this._playMarimba(pitch * 0.5, t, 0.32, 0.24, this.sfxGain);
    } else if (grade === 'GREAT') {
      this._playPorcelainBell(pitch, t, 0.44, 0.24);
      this._playMarimba(pitch * 0.5, t, 0.24, 0.18, this.sfxGain);
    } else {
      this._playMarimba(pitch * 0.5, t, 0.22, 0.18, this.sfxGain);
    }
  }

  // SILKY BAMBOO RIB SPIRAL CARVE ("SHWOOOSH-TING!")
  playRibCarve(grade = 'PERFECT', combo = 1) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const base = PORCELAIN_SCALE[Math.min(Math.max(combo, 0), PORCELAIN_SCALE.length - 1)];

    if (this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const f = this.ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.setValueAtTime(920, t);
      f.frequency.exponentialRampToValueAtTime(3400, t + 0.22);
      f.Q.value = 2.6;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.28, t + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
      src.connect(f);
      f.connect(g);
      g.connect(this.sfxGain);
      src.start(t);
      src.stop(t + 0.28);
    }

    this._playPorcelainBell(base * 1.25, t, 0.56, grade === 'PERFECT' ? 0.28 : 0.20);
    this._playPorcelainBell(base * 1.5, t + 0.045, 0.60, grade === 'PERFECT' ? 0.24 : 0.14);
  }

  // LIQUID GLAZE POUR SHIMMER ("GLUG-SHHHHH—")
  startGlazePour() {
    if (!this.ctx || this.muted || !this.noiseBuffer) return;
    this.stopGlazePour();
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(780, t);
    f.frequency.exponentialRampToValueAtTime(2400, t + 0.85);
    f.Q.value = 2.0;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.24, t + 0.06);

    src.connect(f);
    f.connect(g);
    g.connect(this.sfxGain);
    src.start(t);
    this.pourNode = { src, gain: g };
  }

  stopGlazePour() {
    if (!this.pourNode || !this.ctx) return;
    const { src, gain } = this.pourNode;
    this.pourNode = null;
    try {
      const t = this.ctx.currentTime;
      gain.gain.cancelScheduledValues(t);
      gain.gain.setTargetAtTime(0.0001, t, 0.03);
      src.stop(t + 0.14);
    } catch (_) {}
  }

  playKilnFlash(grade = 'PERFECT') {
    this.stopGlazePour();
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    [NOTE.C5, NOTE.G5, NOTE.B5, NOTE.D6, NOTE.E6].forEach((f, i) => {
      this._playPorcelainBell(f, t + i * 0.034, 0.86, grade === 'PERFECT' ? 0.24 : 0.16);
    });
  }

  // Comical wet-clay off-axis wobble thud!
  playWobbleMiss() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(210, t);
    o.frequency.exponentialRampToValueAtTime(84, t + 0.16);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.28, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.19);
    o.connect(g);
    g.connect(this.sfxGain);
    o.start(t);
    o.stop(t + 0.22);
  }

  playGalleryReveal(isMasterwork = true) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    if (isMasterwork) {
      [NOTE.C4, NOTE.G4, NOTE.B4, NOTE.D5, NOTE.E5, NOTE.G5].forEach((f, i) => {
        this._playPorcelainBell(f * 1.5, t + i * 0.068, 0.95, 0.20);
      });
    } else {
      // Hilarious deadpan Japanese bamboo clack + drooping jazz sigh!
      this._playMarimba(680, t, 0.09, 0.28, this.sfxGain);
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(310, t + 0.18);
      o.frequency.exponentialRampToValueAtTime(165, t + 0.68);
      g.gain.setValueAtTime(0.0001, t + 0.18);
      g.gain.linearRampToValueAtTime(0.24, t + 0.22);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.72);
      o.connect(g);
      g.connect(this.sfxGain);
      o.start(t + 0.18);
      o.stop(t + 0.76);
    }
  }
}
