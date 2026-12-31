// Procedural Web Audio sound engine + whispered Web Speech API narrator

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
    this.buzzOsc = null;
    this.buzzSub = null;
    this.buzzGain = null;
    this.zapperGain = null;
    this.heartbeatTimer = 0;
    this.slurpTimer = 0;
    this.cricketTimer = 0;
    this.voices = [];
    this.ready = false;

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const loadVoices = () => {
        this.voices = window.speechSynthesis.getVoices();
      };
      loadVoices();
      window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
    }
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.72;
      this.master.connect(this.ctx.destination);

      // Continuous mosquito wing buzz
      const buzzFilter = this.ctx.createBiquadFilter();
      buzzFilter.type = 'bandpass';
      buzzFilter.frequency.value = 540;
      buzzFilter.Q.value = 3.2;

      this.buzzGain = this.ctx.createGain();
      this.buzzGain.gain.value = 0;

      this.buzzOsc = this.ctx.createOscillator();
      this.buzzOsc.type = 'sawtooth';
      this.buzzOsc.frequency.value = 390;

      this.buzzSub = this.ctx.createOscillator();
      this.buzzSub.type = 'triangle';
      this.buzzSub.frequency.value = 780;

      const subGain = this.ctx.createGain();
      subGain.gain.value = 0.25;

      this.buzzOsc.connect(buzzFilter);
      this.buzzSub.connect(subGain);
      subGain.connect(buzzFilter);
      buzzFilter.connect(this.buzzGain);
      this.buzzGain.connect(this.master);

      this.buzzOsc.start();
      this.buzzSub.start();

      // Bug zapper hum (activates during FEVERISH)
      const zapOsc = this.ctx.createOscillator();
      zapOsc.type = 'sawtooth';
      zapOsc.frequency.value = 120;
      const zapFilter = this.ctx.createBiquadFilter();
      zapFilter.type = 'bandpass';
      zapFilter.frequency.value = 420;
      zapFilter.Q.value = 4;
      this.zapperGain = this.ctx.createGain();
      this.zapperGain.gain.value = 0;
      zapOsc.connect(zapFilter);
      zapFilter.connect(this.zapperGain);
      this.zapperGain.connect(this.master);
      zapOsc.start();

      this.ready = true;
    }

    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.72, this.ctx.currentTime, 0.05);
    }
    if (muted && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  updateContinuous(dt, { playing, speed, drinking, carriedMg, dangerLevel, feverish, outside }) {
    if (!this.ready || !this.ctx) return;
    const now = this.ctx.currentTime;

    if (!playing) {
      this.buzzGain.gain.setTargetAtTime(0, now, 0.12);
      this.zapperGain.gain.setTargetAtTime(0, now, 0.2);
      return;
    }

    // Soft summer night crickets chorus (louder outside, softer indoors)
    this.cricketTimer += dt;
    if (this.cricketTimer >= (outside ? 0.55 : 1.05) + Math.random() * 0.25) {
      this.cricketTimer = 0;
      this.playCricketChirp(outside ? 0.045 : 0.014);
    }

    // Wing pitch shifts with flight speed and carried blood weight
    const targetFreq = drinking ? 190 : 350 + Math.min(speed * 34, 150) - carriedMg * 8;
    const targetVol = drinking ? 0.012 : Math.min(0.055 + speed * 0.012, 0.1);
    this.buzzOsc.frequency.setTargetAtTime(Math.max(150, targetFreq), now, 0.06);
    this.buzzSub.frequency.setTargetAtTime(Math.max(300, targetFreq * 2.02), now, 0.06);
    this.buzzGain.gain.setTargetAtTime(targetVol, now, 0.08);

    // Zapper hum when lights are on
    this.zapperGain.gain.setTargetAtTime(feverish ? 0.025 : 0, now, 0.35);

    // Heartbeat pulse when drinking or in danger
    if (drinking || dangerLevel > 0.35) {
      const bpm = drinking ? 92 + dangerLevel * 68 : 78 + dangerLevel * 60;
      const interval = 60 / bpm;
      this.heartbeatTimer += dt;
      if (this.heartbeatTimer >= interval) {
        this.heartbeatTimer = 0;
        this.playHeartbeat(0.1 + dangerLevel * 0.16);
      }
    } else {
      this.heartbeatTimer = 0.25;
    }

    // Soft rhythmic slurp while drinking
    if (drinking) {
      this.slurpTimer += dt;
      if (this.slurpTimer >= 0.22) {
        this.slurpTimer = 0;
        this.playSlurp();
      }
    } else {
      this.slurpTimer = 0.15;
    }
  }

  playHeartbeat(volume = 0.16) {
    if (!this.ready || !this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const thump = (offset, freq, gainVal) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + offset);
      osc.frequency.exponentialRampToValueAtTime(34, now + offset + 0.14);
      g.gain.setValueAtTime(0.0001, now + offset);
      g.gain.linearRampToValueAtTime(gainVal, now + offset + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.16);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now + offset);
      osc.stop(now + offset + 0.18);
    };
    thump(0, 74, volume);
    thump(0.16, 62, volume * 0.65);
  }

  playSlurp() {
    if (!this.ready || !this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220 + Math.random() * 50, now);
    osc.frequency.exponentialRampToValueAtTime(420 + Math.random() * 80, now + 0.09);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.055, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  playDart() {
    if (!this.ready || !this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const bufLen = Math.floor(this.ctx.sampleRate * 0.16);
    const buf = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufLen);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.frequency.exponentialRampToValueAtTime(420, now + 0.15);
    filter.Q.value = 1.6;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.master);
    src.start(now);
  }

  playSlap() {
    if (!this.ready || !this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    // Crisp noise crack
    const bufLen = Math.floor(this.ctx.sampleRate * 0.24);
    const buf = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      const env = Math.pow(1 - i / bufLen, 2.2);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3600, now);
    filter.frequency.exponentialRampToValueAtTime(280, now + 0.22);
    const ng = this.ctx.createGain();
    ng.gain.value = 0.85;
    noise.connect(filter);
    filter.connect(ng);
    ng.connect(this.master);
    noise.start(now);

    // Palm impact thud
    const osc = this.ctx.createOscillator();
    const og = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(185, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.18);
    og.gain.setValueAtTime(0.7, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(og);
    og.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  playBankChime() {
    if (!this.ready || !this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.08);
      g.gain.setValueAtTime(0.0001, now + i * 0.08);
      g.gain.linearRampToValueAtTime(0.14, now + i * 0.08 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 0.45);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.48);
    });
  }

  playNearMiss() {
    if (!this.ready || !this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(760, now);
    osc.frequency.exponentialRampToValueAtTime(1180, now + 0.12);
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  playLightSwitch() {
    if (!this.ready || !this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1200, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.03);
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  playCricketChirp(volume = 0.035) {
    if (!this.ready || !this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    for (let i = 0; i < 3; i++) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(3850 + Math.random() * 260, now + i * 0.055);
      g.gain.setValueAtTime(0.0001, now + i * 0.055);
      g.gain.linearRampToValueAtTime(volume, now + i * 0.055 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.055 + 0.045);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + 0.05);
    }
  }

  playStreakChime(level = 2) {
    if (!this.ready || !this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const base = 587 + Math.min(level, 5) * 90;
    [base, base * 1.25].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.06);
      g.gain.setValueAtTime(0.0001, now + i * 0.06);
      g.gain.linearRampToValueAtTime(0.11, now + i * 0.06 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.06 + 0.28);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 0.3);
    });
  }

  playDogRuff() {
    if (!this.ready || !this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.14);
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 520;
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.14, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(f);
    f.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  playZap() {
    if (!this.ready || !this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.08);
    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  playNectarSparkle() {
    if (!this.ready || !this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    [880, 1175, 1568].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.04);
      g.gain.setValueAtTime(0.0001, now + i * 0.04);
      g.gain.linearRampToValueAtTime(0.085, now + i * 0.04 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.04 + 0.24);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now + i * 0.04);
      osc.stop(now + i * 0.04 + 0.26);
    });
  }

  speak(text, { speaker = 'narrator', force = false } = {}) {
    if (this.muted || !('speechSynthesis' in window)) return;
    try {
      if (force) {
        window.speechSynthesis.cancel();
      } else if (window.speechSynthesis.speaking) {
        return;
      }
      const utter = new SpeechSynthesisUtterance(text);
      const preferred = this.voices.find(
        (v) =>
          v.lang.startsWith('en') &&
          (speaker === 'narrator'
            ? /Daniel|Oliver|Arthur|Google UK English Male|Samantha|Alex/i.test(v.name)
            : /Fred|Aaron|Tom|Google US English/i.test(v.name))
      );
      if (preferred) utter.voice = preferred;
      if (speaker === 'narrator') {
        utter.rate = 0.88;
        utter.pitch = 0.78;
        utter.volume = 0.56;
      } else {
        utter.rate = 1.12;
        utter.pitch = 0.92;
        utter.volume = 0.72;
      }
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore synthesis errors gracefully
    }
  }
}
