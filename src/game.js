import * as THREE from 'three';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { SoundEngine } from './audio.js';
import { createCharacters } from './characters.js';
import { createMosquitoRig } from './mosquitoRig.js';
import {
  BEDROOM_DOOR_PORTAL,
  buildWorld,
  PATIO_DOOR_PORTAL,
  ROOM_BOUNDS,
  WINDOW_PORTAL,
  YARD_BOUNDS,
} from './world.js';

const GOAL_MG = 8.0;
const MIN_TRIP_MG = 2.0;
const RING_CIRCUMFERENCE = 2 * Math.PI * 46; // matches SVG r=46

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  const cs = Math.floor((sec % 1) * 100);
  return `${m}:${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}

function formatShortTime(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export class MosquitoGame {
  constructor(dom) {
    this.dom = dom;
    this.sound = new SoundEngine();

    // Renderer
    this.renderer = new THREE.WebGLRenderer({
      canvas: dom.canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.02;

    // Scene & Camera
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(64, window.innerWidth / window.innerHeight, 0.05, 110);
    this.scene.add(this.camera);

    // Procedural PBR Environment Reflections (subtle intensity so walls stay moody & rich!)
    try {
      const pmrem = new THREE.PMREMGenerator(this.renderer);
      this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      this.scene.environmentIntensity = 0.28;
      pmrem.dispose();
    } catch {
      // Safe fallback
    }

    // Multisampled EffectComposer + subtle UnrealBloomPass + OutputPass (true ACES Filmic + sRGB!)
    this.composer = null;
    try {
      const isWebGL2 = this.renderer.capabilities.isWebGL2;
      const rt = new THREE.WebGLRenderTarget(window.innerWidth, window.innerHeight, {
        type: THREE.HalfFloatType,
        samples: isWebGL2 ? 4 : 0,
      });
      this.composer = new EffectComposer(this.renderer, rt);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      this.bloomPass = new UnrealBloomPass(
        new THREE.Vector2(window.innerWidth, window.innerHeight),
        0.2,
        0.48,
        0.92
      );
      this.composer.addPass(this.bloomPass);

      // Subtle cinema color grading: cool twilight shadows, warm golden highlights, gentle lens vignette
      this.gradePass = new ShaderPass({
        uniforms: {
          tDiffuse: { value: null },
          uTime: { value: 0 },
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform sampler2D tDiffuse;
          uniform float uTime;
          varying vec2 vUv;
          void main() {
            vec4 tex = texture2D(tDiffuse, vUv);
            vec3 col = tex.rgb;
            // Subtle teal-and-amber split toning for cinematic summer night depth
            float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
            col += (1.0 - lum) * vec3(-0.015, 0.002, 0.028);
            col += smoothstep(0.42, 1.0, lum) * vec3(0.035, 0.014, -0.018);
            // Gentle cinema contrast curve
            col = mix(col, col * col * (3.0 - 2.0 * col), 0.14);
            // Subtle radial optical vignette
            vec2 p = vUv - 0.5;
            float vig = 1.0 - dot(p, p) * 0.52;
            col *= clamp(vig, 0.72, 1.0);
            // Delicate organic film grain
            float grain = (fract(sin(dot(vUv * (uTime * 0.1 + 12.9898), vec2(78.233, 37.719))) * 43758.5453) - 0.5) * 0.014;
            gl_FragColor = vec4(max(col + grain, 0.0), tex.a);
          }
        `,
      });
      this.composer.addPass(this.gradePass);
      this.composer.addPass(new OutputPass());
    } catch {
      this.composer = null;
    }

    // Build 3D assets
    this.world = buildWorld(this.scene);
    this.chars = createCharacters(this.scene);
    this.rig = createMosquitoRig();
    this.camera.add(this.rig.group);

    // State
    this.mode = 'title'; // title | playing | paused | slapped | victory
    this.elapsed = 0;
    this.titleTime = 0;
    this.homeMg = 0;
    this.carriedMg = 0;
    this.bestTripMg = 0;
    this.totalDrunkMg = 0;
    this.bites = 0;
    this.nearMisses = 0;
    this.streak = 0;
    this.lastBittenId = null;
    this.escalation = 'none'; // none | buzzed | flushed | feverish
    this.lightsTriggered = false;
    this.slappedBy = 'GRANDPA';
    this.shakeTime = 0;
    this.fovKick = 0;
    this.bestTimeSec = Number(localStorage.getItem('mosquito_best_time') || 0) || null;

    // Flags for one-shot narrative lines
    this.heard = {
      screen: false,
      breath: false,
      firstBite: false,
      socks: false,
      dog: false,
      pizza: false,
      fan: false,
      zapper: false,
      bedroom: false,
      kitchen: false,
      patio: false,
      away: false,
      flushed: false,
      feverish: false,
    };
    this.subtitleTimer = 0;
    this.deltaTimer = 0;
    this.dangerFlashTimer = 0;
    this.bankFlashTimer = 0;

    // Physics & silky smooth angular velocity
    this.pos = new THREE.Vector3(0, 2.0, 9.2);
    this.vel = new THREE.Vector3();
    this.yaw = 0;
    this.pitch = -0.04;
    this.targetYaw = 0;
    this.targetPitch = -0.04;
    this.roll = 0;
    this.dartEnergy = 1.0;
    this.dartCooldown = 0;
    this.dartFlash = 0;
    this.compassBlipEls = new Map();

    // Feeding / slap state
    this.lockedTarget = null;
    this.drinkingTarget = null;
    this.drinkingBiteStartMg = 0;
    this.wasDrinking = false;
    this.slapThreat = null; // { npc, timer, maxTime, startPos }
    this.slapAnimTimer = 0;

    // Input state
    this.keys = new Set();
    this.mouseDownLeft = false;
    this.mouseDownRight = false;
    this.pointerLocked = false;
    this.lastFrame = performance.now();

    // Projected markers pool
    this.markerEls = new Map();
    this.tempVec = new THREE.Vector3();
    this.fwdVec = new THREE.Vector3();
    this.rightVec = new THREE.Vector3();
    this.upVec = new THREE.Vector3(0, 1, 0);

    // Motion preference
    this.reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    this.bindEvents();
    this.updateBestTimeDisplay();
    this.showTitleSubtitle();
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  updateBestTimeDisplay() {
    if (this.bestTimeSec && this.dom.bestTimeBadge) {
      this.dom.bestTimeBadge.textContent = `BEST ESCAPE · ${formatTime(this.bestTimeSec)}`;
      this.dom.bestTimeBadge.hidden = false;
    } else if (this.dom.bestTimeBadge) {
      this.dom.bestTimeBadge.hidden = true;
    }
  }

  bindEvents() {
    window.addEventListener('resize', () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
      if (this.composer) this.composer.setSize(w, h);
    });

    window.addEventListener('keydown', (e) => {
      const code = e.code;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
        e.preventDefault();
      }
      this.keys.add(code);

      if (this.mode === 'title' && (code === 'Enter' || code === 'Space')) {
        this.startGame();
        return;
      }
      if ((this.mode === 'slapped' || this.mode === 'victory') && (code === 'Enter' || code === 'Space')) {
        this.startGame();
        return;
      }
      if (this.mode === 'playing' && code === 'KeyP') {
        this.togglePause();
        return;
      }
      if (this.mode === 'paused' && (code === 'KeyP' || code === 'Escape')) {
        this.togglePause();
        return;
      }
      if (this.mode === 'playing' && (code === 'ShiftLeft' || code === 'ShiftRight')) {
        this.triggerDart();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    window.addEventListener('blur', () => {
      this.keys.clear();
      this.mouseDownLeft = false;
      this.mouseDownRight = false;
    });

    document.addEventListener('pointerlockchange', () => {
      this.pointerLocked = document.pointerLockElement === this.dom.canvas;
    });

    this.dom.canvas.addEventListener('mousedown', (e) => {
      if (this.mode !== 'playing') return;
      this.sound.unlock();
      if (e.button === 0) {
        this.mouseDownLeft = true;
        if (!this.pointerLocked && this.dom.canvas.requestPointerLock) {
          this.dom.canvas.requestPointerLock();
        }
      } else if (e.button === 2) {
        this.mouseDownRight = true;
      }
    });

    window.addEventListener('mouseup', (e) => {
      if (e.button === 0) this.mouseDownLeft = false;
      if (e.button === 2) this.mouseDownRight = false;
    });

    this.dom.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    window.addEventListener('mousemove', (e) => {
      if (this.mode !== 'playing' || !this.pointerLocked) return;
      const sens = 0.0021;
      this.targetYaw -= e.movementX * sens;
      this.targetPitch = THREE.MathUtils.clamp(this.targetPitch - e.movementY * sens, -1.18, 1.18);
    });
  }

  showTitleSubtitle() {
    this.setSubtitle('', '', 0);
  }

  startGame() {
    this.sound.unlock();
    this.mode = 'playing';
    this.elapsed = 0;
    this.homeMg = 0;
    this.carriedMg = 0;
    this.totalDrunkMg = 0;
    this.bites = 0;
    this.nearMisses = 0;
    this.streak = 0;
    this.lastBittenId = null;
    this.escalation = 'none';
    this.lightsTriggered = false;
    this.shakeTime = 0;
    this.fovKick = 0;
    this.dartEnergy = 1;
    this.dartCooldown = 0;
    this.lockedTarget = null;
    this.drinkingTarget = null;
    this.wasDrinking = false;
    this.slapThreat = null;
    this.slapAnimTimer = 0;
    this.chars.handGroup.visible = false;

    for (const k of Object.keys(this.heard)) this.heard[k] = false;
    for (const npc of this.chars.npcs) {
      npc.awareness = 0;
      npc.irritation = 0;
      npc.slapCooldown = 0;
    }

    // Reset spawn outside the torn window screen overlooking the big house
    this.pos.set(0, 2.02, 9.2);
    this.vel.set(0, 0, 0);
    this.yaw = 0;
    this.pitch = -0.04;
    this.targetYaw = 0;
    this.targetPitch = -0.04;
    this.roll = 0;

    // Clear blood splat
    const ctx = this.dom.splatCanvas.getContext('2d');
    ctx.clearRect(0, 0, this.dom.splatCanvas.width, this.dom.splatCanvas.height);
    this.dom.splatCanvas.classList.remove('visible');

    // Update UI visibility
    this.dom.titleOverlay.hidden = true;
    this.dom.pauseOverlay.hidden = true;
    this.dom.endOverlay.hidden = true;
    this.dom.endOverlay.classList.remove('victory');
    this.dom.hudTopLeft.hidden = false;
    this.dom.hudBottom.hidden = false;
    this.dom.compassBar.hidden = false;
    this.dom.crosshairWrap.hidden = false;
    this.dom.btnPause.hidden = false;
    this.dom.escalationBadge.hidden = true;
    this.dom.feverVignette.classList.remove('active');
    this.dom.controlsCard.hidden = true;
    this.dom.btnHelp.setAttribute('aria-expanded', 'false');

    this.say('Eight milligrams of blood must make it home tonight.', 'narrator', 5.2, true);
    this.updateHud();
  }

  togglePause() {
    if (this.mode === 'playing') {
      this.mode = 'paused';
      this.dom.pauseOverlay.hidden = false;
      this.dom.btnPause.textContent = 'Resume';
      if (document.pointerLockElement) document.exitPointerLock();
    } else if (this.mode === 'paused') {
      this.mode = 'playing';
      this.dom.pauseOverlay.hidden = true;
      this.dom.btnPause.textContent = 'Pause';
      this.lastFrame = performance.now();
    }
  }

  toggleSound() {
    this.sound.unlock();
    const muted = this.sound.toggleMute();
    this.dom.btnSound.textContent = muted ? 'Sound: Off' : 'Sound: On';
    this.dom.btnSound.setAttribute('aria-label', muted ? 'Unmute sound' : 'Mute sound');
  }

  toggleControls() {
    const isHidden = this.dom.controlsCard.hidden;
    this.dom.controlsCard.hidden = !isHidden;
    this.dom.btnHelp.setAttribute('aria-expanded', String(isHidden));
  }

  say(text, speaker = 'narrator', duration = 4.2, force = false) {
    this.setSubtitle(text, speaker === 'narrator' ? '' : speaker, duration);
    this.sound.speak(text, { speaker, force });
  }

  setSubtitle(text, speakerLabel = '', duration = 4.2) {
    this.dom.subtitleText.textContent = text;
    if (speakerLabel) {
      this.dom.subtitleSpeaker.textContent = speakerLabel;
      this.dom.subtitleSpeaker.hidden = false;
    } else {
      this.dom.subtitleSpeaker.hidden = true;
    }
    this.subtitleTimer = duration;
  }

  showDelta(text) {
    this.dom.floatingDelta.textContent = text;
    this.dom.floatingDelta.classList.add('show');
    this.deltaTimer = 1.65;
  }

  triggerDart() {
    if (this.dartCooldown > 0 || this.dartEnergy < 0.35) return;

    this.dartEnergy = Math.max(0, this.dartEnergy - 0.42);
    this.dartCooldown = 0.28;
    this.dartFlash = 0.25;
    this.fovKick = 8.5;
    this.sound.playDart();

    // Determine dash direction from pressed keys or backward-away from threat
    this.fwdVec.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    this.rightVec.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    const dashDir = new THREE.Vector3();

    if (this.keys.has('KeyW')) dashDir.add(this.fwdVec);
    if (this.keys.has('KeyS')) dashDir.sub(this.fwdVec);
    if (this.keys.has('KeyD')) dashDir.add(this.rightVec);
    if (this.keys.has('KeyA')) dashDir.sub(this.rightVec);
    if (this.keys.has('Space') || this.keys.has('KeyQ')) dashDir.y += 0.7;
    if (this.keys.has('KeyC') || this.keys.has('KeyE')) dashDir.y -= 0.7;

    if (dashDir.lengthSq() < 0.01) {
      // Smart escape: dash backward & slightly up when dodging a slap
      dashDir.copy(this.fwdVec).multiplyScalar(-1);
      dashDir.y += 0.45;
    }
    dashDir.normalize();
    this.vel.copy(dashDir.multiplyScalar(7.6));

    // Break out of drinking lock immediately!
    if (this.drinkingTarget) {
      this.finishBite();
    }

    // If a slap threat was active, reward a crisp NEAR MISS!
    if (this.slapThreat) {
      this.nearMisses += 1;
      this.slapThreat.npc.slapCooldown = 1.8;
      this.slapThreat.npc.awareness = 0.35;
      this.slapThreat = null;
      this.chars.handGroup.visible = false;
      this.sound.playNearMiss();
      this.showDelta('NEAR MISS!');
      if (!this.heard.away) {
        this.heard.away = true;
        this.say('And away. The perfect crime.', 'narrator', 3.4);
      }
    }
  }

  finishBite() {
    if (!this.drinkingTarget) return;
    const npc = this.drinkingTarget;
    const gained = this.carriedMg - this.drinkingBiteStartMg;
    if (gained >= 0.15) {
      this.bites += 1;
      if (this.lastBittenId && this.lastBittenId !== npc.id) {
        this.streak = Math.min(5, this.streak + 1);
        const bonus = 0.3;
        this.carriedMg += bonus;
        this.totalDrunkMg += bonus;
        this.sound.playStreakChime(this.streak);
        this.showDelta(`STREAK x${this.streak} · +${(gained + bonus).toFixed(1)} mg`);
      } else {
        this.streak = 1;
        this.showDelta(`+${gained.toFixed(1)} mg`);
      }
      this.lastBittenId = npc.id;
    }
    this.drinkingTarget = null;
  }

  updateEscalation() {
    const total = this.homeMg + this.carriedMg;
    if (total >= 5.0 && this.escalation !== 'feverish') {
      this.escalation = 'feverish';
      this.dom.escalationBadge.hidden = false;
      this.dom.escalationBadge.className = 'escalation-badge feverish';
      this.dom.escalationTitle.textContent = 'FEVERISH';
      this.dom.escalationSub.textContent = 'the lights are on';
      this.dom.feverVignette.classList.add('active');
      if (!this.lightsTriggered) {
        this.lightsTriggered = true;
        this.sound.playLightSwitch();
        this.say('Someone has switched on a very pretty light. Now they are hunting her.', 'narrator', 5.2, true);
      }
    } else if (total >= 3.0 && this.escalation !== 'flushed' && this.escalation !== 'feverish') {
      this.escalation = 'flushed';
      this.dom.escalationBadge.hidden = false;
      this.dom.escalationBadge.className = 'escalation-badge flushed';
      this.dom.escalationTitle.textContent = 'FLUSHED';
      this.dom.escalationSub.textContent = 'they have begun to scratch';
      if (!this.heard.flushed) {
        this.heard.flushed = true;
        this.say('With every drop, their heart beats faster. They have begun to scratch.', 'narrator', 4.6);
      }
    } else if (total >= 0.3 && this.escalation === 'none') {
      this.escalation = 'buzzed';
      this.dom.escalationBadge.hidden = false;
      this.dom.escalationBadge.className = 'escalation-badge';
      this.dom.escalationTitle.textContent = 'BUZZED';
      this.dom.escalationSub.textContent = 'first blood';
    }
  }

  bankBloodIfOutside() {
    const neededToWin = Math.max(0.05, GOAL_MG - this.homeMg);
    const readyToBank = this.carriedMg >= MIN_TRIP_MG || this.carriedMg >= neededToWin;
    if (this.pos.z > WINDOW_PORTAL.z + 0.55 && readyToBank) {
      const amount = this.carriedMg;
      this.homeMg = Math.min(GOAL_MG, this.homeMg + amount);
      this.carriedMg = 0;
      this.bankFlashTimer = 0.7;
      this.sound.playBankChime();
      this.showDelta(`BANKED +${amount.toFixed(1)} mg HOME`);

      if (this.homeMg >= GOAL_MG - 0.01) {
        this.triggerVictory();
      } else {
        const rem = (GOAL_MG - this.homeMg).toFixed(1);
        this.say(`Safe in the night air. ${rem} milligrams left to bring home.`, 'narrator', 4.2, true);
      }
    }
  }

  drawBloodSplat() {
    const canvas = this.dom.splatCanvas;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const ctx = canvas.getContext('2d');
    const cx = canvas.width * 0.5;
    const cy = canvas.height * 0.5;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Warm skin slap background tint
    const bg = ctx.createRadialGradient(cx, cy, 40, cx, cy, canvas.width * 0.65);
    bg.addColorStop(0, 'rgba(185, 28, 28, 0.58)');
    bg.addColorStop(0.55, 'rgba(110, 14, 22, 0.62)');
    bg.addColorStop(1, 'rgba(20, 6, 8, 0.85)');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Organic blood smear droplets
    ctx.fillStyle = 'rgba(153, 27, 27, 0.88)';
    for (let i = 0; i < 24; i++) {
      const a = Math.random() * Math.PI * 2;
      const dist = Math.random() * 190;
      const r = 8 + Math.random() * 34;
      ctx.beginPath();
      ctx.ellipse(
        cx + Math.cos(a) * dist,
        cy + Math.sin(a) * dist,
        r,
        r * (0.5 + Math.random() * 0.7),
        a,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }

    // Squashed dark silhouette in the center
    ctx.strokeStyle = 'rgba(15, 10, 10, 0.86)';
    ctx.lineWidth = 4;
    for (let l = 0; l < 6; l++) {
      const a = (l / 6) * Math.PI * 2 + 0.3;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * (46 + l * 4), cy + Math.sin(a) * (38 + l * 3));
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(18, 12, 12, 0.9)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 24, 10, -0.3, 0, Math.PI * 2);
    ctx.fill();

    canvas.classList.add('visible');
  }

  triggerSlapped(npc) {
    if (this.mode !== 'playing') return;
    this.mode = 'slapped';
    this.slappedBy = npc.name;
    this.sound.playSlap();
    this.drawBloodSplat();
    this.chars.handGroup.visible = false;
    if (document.pointerLockElement) document.exitPointerLock();

    this.dom.hudTopLeft.hidden = true;
    this.dom.hudBottom.hidden = true;
    this.dom.compassBar.hidden = true;
    this.dom.crosshairWrap.hidden = true;
    this.dom.escalationBadge.hidden = true;
    this.dom.btnPause.hidden = true;
    this.dom.markersLayer.innerHTML = '';
    this.markerEls.clear();

    this.dom.endOverlay.classList.remove('victory');
    this.dom.endModeLine.textContent = `DAILY · Carry ${(this.homeMg + this.carriedMg).toFixed(1)} / ${GOAL_MG.toFixed(1)} mg & escape`;
    this.dom.endLived.textContent = `SHE LIVED ${formatShortTime(this.elapsed)}`;
    this.dom.endTitle.textContent = `SLAPPED BY ${npc.name}`;
    this.dom.statBlood.textContent = `${this.totalDrunkMg.toFixed(1)} mg`;
    this.dom.statBites.textContent = String(this.bites + (this.drinkingTarget ? 1 : 0));
    this.dom.statMisses.textContent = String(this.nearMisses);
    this.dom.endQuote.textContent = 'And that, I am afraid, is nature.';
    this.dom.endOverlay.hidden = false;

    this.say('And that, I am afraid, is nature.', 'narrator', 5, true);
  }

  triggerVictory() {
    this.mode = 'victory';
    if (document.pointerLockElement) document.exitPointerLock();
    const isNewBest = !this.bestTimeSec || this.elapsed < this.bestTimeSec;
    if (isNewBest) {
      this.bestTimeSec = this.elapsed;
      try {
        localStorage.setItem('mosquito_best_time', String(this.elapsed));
      } catch {
        // ignore storage errors
      }
      this.updateBestTimeDisplay();
    }

    this.dom.hudTopLeft.hidden = true;
    this.dom.hudBottom.hidden = true;
    this.dom.compassBar.hidden = true;
    this.dom.crosshairWrap.hidden = true;
    this.dom.escalationBadge.hidden = true;
    this.dom.btnPause.hidden = true;
    this.dom.markersLayer.innerHTML = '';
    this.markerEls.clear();

    this.dom.endOverlay.classList.add('victory');
    this.dom.endModeLine.textContent = isNewBest
      ? `NEW BEST · ${GOAL_MG.toFixed(1)} / ${GOAL_MG.toFixed(1)} mg home`
      : `DAILY · ${GOAL_MG.toFixed(1)} / ${GOAL_MG.toFixed(1)} mg home`;
    this.dom.endLived.textContent = `ESCAPED IN ${formatShortTime(this.elapsed)}`;
    this.dom.endTitle.textContent = 'NIGHT SURVIVED';
    this.dom.statBlood.textContent = `${this.totalDrunkMg.toFixed(1)} mg`;
    this.dom.statBites.textContent = String(this.bites);
    this.dom.statMisses.textContent = String(this.nearMisses);
    this.dom.endQuote.textContent = 'Full bellied and gone before morning. A quiet triumph.';
    this.dom.endOverlay.hidden = false;

    this.say('Full bellied and gone before morning. A quiet triumph.', 'narrator', 5.5, true);
  }

  resolveCollisions(nextPos) {
    // Allow wider backyard bounds when outside (z > 5.0), tighter interior bounds when inside
    if (this.pos.z > WINDOW_PORTAL.z) {
      nextPos.x = THREE.MathUtils.clamp(nextPos.x, YARD_BOUNDS.minX, YARD_BOUNDS.maxX);
      nextPos.z = THREE.MathUtils.clamp(nextPos.z, ROOM_BOUNDS.minZ, YARD_BOUNDS.maxZ);
    } else {
      nextPos.x = THREE.MathUtils.clamp(nextPos.x, ROOM_BOUNDS.minX, ROOM_BOUNDS.maxX);
      nextPos.z = THREE.MathUtils.clamp(nextPos.z, ROOM_BOUNDS.minZ, YARD_BOUNDS.maxZ);
    }
    nextPos.y = THREE.MathUtils.clamp(nextPos.y, ROOM_BOUNDS.minY, ROOM_BOUNDS.maxY);

    // Front house wall (z = 5.0) with TWO portals:
    // 1) Torn Window Screen (x ≈ 0)
    // 2) Cracked Sliding Patio Glass Door (x ≈ 6.2)
    const wallThick = 0.25;
    if (Math.abs(nextPos.z - WINDOW_PORTAL.z) < wallThick) {
      const inWindow =
        Math.abs(nextPos.x - WINDOW_PORTAL.x) < WINDOW_PORTAL.halfW &&
        Math.abs(nextPos.y - WINDOW_PORTAL.y) < WINDOW_PORTAL.halfH;
      const inPatioDoor =
        Math.abs(nextPos.x - PATIO_DOOR_PORTAL.x) < PATIO_DOOR_PORTAL.halfW &&
        nextPos.y < PATIO_DOOR_PORTAL.halfH * 2;
      if (!inWindow && !inPatioDoor) {
        nextPos.z = this.pos.z >= WINDOW_PORTAL.z
          ? WINDOW_PORTAL.z + wallThick
          : WINDOW_PORTAL.z - wallThick;
      }
    }

    // Bedroom dividing wall (z = -6.2) with open doorway (x ≈ -0.8)
    if (Math.abs(nextPos.z - BEDROOM_DOOR_PORTAL.z) < wallThick) {
      const inBedroomDoor =
        Math.abs(nextPos.x - BEDROOM_DOOR_PORTAL.x) < BEDROOM_DOOR_PORTAL.halfW &&
        nextPos.y < BEDROOM_DOOR_PORTAL.halfH * 2;
      if (!inBedroomDoor) {
        nextPos.z = this.pos.z >= BEDROOM_DOOR_PORTAL.z
          ? BEDROOM_DOOR_PORTAL.z + wallThick
          : BEDROOM_DOOR_PORTAL.z - wallThick;
      }
    }

    // Bedroom side walls when behind z = -6.2
    if (nextPos.z < BEDROOM_DOOR_PORTAL.z - 0.1) {
      nextPos.x = THREE.MathUtils.clamp(nextPos.x, ROOM_BOUNDS.minX, 3.05);
    }

    // Smooth furniture obstacle slide-over
    for (const o of this.world.obstacles) {
      if (
        nextPos.x > o.minX &&
        nextPos.x < o.maxX &&
        nextPos.y > o.minY &&
        nextPos.y < o.maxY &&
        nextPos.z > o.minZ &&
        nextPos.z < o.maxZ
      ) {
        nextPos.y = o.maxY + 0.04;
      }
    }
  }

  updatePlaying(dt, t) {
    this.elapsed += dt;

    // 1. Silky smooth keyboard & mouse look
    const turnSpeed = 2.15;
    if (this.keys.has('ArrowLeft')) this.targetYaw += turnSpeed * dt;
    if (this.keys.has('ArrowRight')) this.targetYaw -= turnSpeed * dt;
    if (this.keys.has('ArrowUp')) this.targetPitch = THREE.MathUtils.clamp(this.targetPitch + 1.65 * dt, -1.18, 1.18);
    if (this.keys.has('ArrowDown')) this.targetPitch = THREE.MathUtils.clamp(this.targetPitch - 1.65 * dt, -1.18, 1.18);

    const lookLerp = Math.min(1, dt * 14);
    const prevYaw = this.yaw;
    const prevPitch = this.pitch;
    this.yaw += (this.targetYaw - this.yaw) * lookLerp;
    this.pitch += (this.targetPitch - this.pitch) * lookLerp;
    this.yawVel = (this.yaw - prevYaw) / Math.max(dt, 0.008);
    this.pitchVel = (this.pitch - prevPitch) / Math.max(dt, 0.008);

    // Breath scent mode
    const breathMode = this.keys.has('KeyR') || this.mouseDownRight;
    this.dom.breathVignette.classList.toggle('active', breathMode);
    if (breathMode && !this.heard.breath) {
      this.heard.breath = true;
      this.say('She cannot see them yet. But she can smell them breathing.', 'narrator', 4.4);
    }

    // 2. Determine bite lock candidate
    this.camera.getWorldDirection(this.fwdVec);
    let bestNpc = null;
    let bestScore = Infinity;
    for (const npc of this.chars.npcs) {
      const bp = npc.getBiteWorldPos(this.tempVec);
      const dist = this.pos.distanceTo(bp);
      if (dist < 1.65) {
        const dirTo = bp.clone().sub(this.pos).normalize();
        const dot = dirTo.dot(this.fwdVec);
        if (dot > 0.62) {
          const score = dist - dot * 0.6;
          if (score < bestScore) {
            bestScore = score;
            bestNpc = npc;
          }
        }
      }
    }
    this.lockedTarget = bestNpc;

    // Hold F / Enter / Left Click to land & drink
    const holdDrink = this.keys.has('KeyF') || this.keys.has('Enter') || this.mouseDownLeft;

    if (holdDrink && (this.drinkingTarget || this.lockedTarget)) {
      if (!this.drinkingTarget) {
        this.drinkingTarget = this.lockedTarget;
        this.drinkingBiteStartMg = this.carriedMg;
        if (!this.heard.firstBite) {
          this.heard.firstBite = true;
          this.say('Skin. Warm and thin. She lowers the needle.', 'narrator', 4.0);
        }
      }

      const npc = this.drinkingTarget;
      const bp = npc.getBiteWorldPos(this.tempVec);
      const hoverPos = bp.clone().add(this.pos.clone().sub(bp).normalize().multiplyScalar(0.32));
      this.pos.lerp(hoverPos, Math.min(1, dt * 8));
      this.vel.multiplyScalar(0.75);

      // Drain blood smoothly (bonus speed & stealth when target is drowsy & snoring!)
      const isDrowsy = npc.drowsy && this.escalation !== 'feverish' && npc.awareness < 0.35;
      const gain = npc.drinkRate * (isDrowsy ? 1.35 : 1.0) * dt;
      this.carriedMg += gain;
      this.totalDrunkMg += gain;
      npc.irritation = Math.min(1, npc.irritation + dt * 0.55);

      // Raise awareness faster when flushed / feverish; slower when asleep
      const escMult = this.escalation === 'feverish' ? 1.55 : this.escalation === 'flushed' ? 1.25 : 1.0;
      const drowsyMult = isDrowsy ? 0.5 : 1.0;
      npc.awareness = Math.min(1, npc.awareness + npc.awarenessRate * escMult * drowsyMult * dt);

      if (npc.awareness >= 1.0 && !this.slapThreat && npc.slapCooldown <= 0) {
        this.startSlapThreat(npc);
      }

      this.updateEscalation();
    } else {
      if (this.drinkingTarget) {
        this.finishBite();
      }

      // Free-flight movement (hold Ctrl for quiet STEALTH GLIDE!)
      const stealth = this.keys.has('ControlLeft') || this.keys.has('ControlRight');
      const weightPenalty = 1 - Math.min(0.28, this.carriedMg * 0.035);
      const moveSpeed = (stealth ? 1.85 : 4.4) * weightPenalty;
      const flatFwd = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
      const flatRight = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
      const desired = new THREE.Vector3();

      if (this.keys.has('KeyW')) desired.add(flatFwd);
      if (this.keys.has('KeyS')) desired.sub(flatFwd);
      if (this.keys.has('KeyD')) desired.add(flatRight);
      if (this.keys.has('KeyA')) desired.sub(flatRight);
      if (this.keys.has('Space') || this.keys.has('KeyQ')) desired.y += 0.92;
      if (this.keys.has('KeyC') || this.keys.has('KeyE')) desired.y -= 0.92;

      if (desired.lengthSq() > 0) desired.normalize().multiplyScalar(moveSpeed);

      this.vel.lerp(desired, Math.min(1, dt * 7.2));
      // Subtle cool AC breeze inside bedroom
      if (this.pos.z < -6.6 && this.pos.distanceTo(this.world.acPos) < 4.5) {
        this.vel.z += 0.55 * dt;
      }
      const nextPos = this.pos.clone().addScaledVector(this.vel, dt);
      this.resolveCollisions(nextPos);
      this.pos.copy(nextPos);

      // Subtle roll banking when strafing
      const strafe = (this.keys.has('KeyD') ? 1 : 0) - (this.keys.has('KeyA') ? 1 : 0);
      this.roll += (-strafe * 0.085 - this.roll) * Math.min(1, dt * 8);
    }

    // Regenerate dart energy & cool down NPCs when not actively feeding on them
    this.dartCooldown = Math.max(0, this.dartCooldown - dt);
    this.dartEnergy = Math.min(1, this.dartEnergy + dt * 0.34);
    for (const npc of this.chars.npcs) {
      if (npc !== this.drinkingTarget) {
        npc.awareness = Math.max(0, npc.awareness - dt * 0.14);
        npc.irritation = Math.max(0, npc.irritation - dt * 0.06);
      }
    }

    // Room discovery lines across the huge house!
    if (this.pos.z < WINDOW_PORTAL.z - 0.6 && !this.heard.screen) {
      this.heard.screen = true;
      this.say('A torn screen is an open door. Explore the house or hold R to follow their breath.', 'narrator', 4.8);
    }
    if (this.pos.x > 3.6 && this.pos.z < 4.5 && !this.heard.kitchen) {
      this.heard.kitchen = true;
      this.say('Marble counters and a bowl of sweet fruit. And a wide-open patio door.', 'narrator', 4.4);
    }
    if (this.pos.z < -6.8 && !this.heard.bedroom) {
      this.heard.bedroom = true;
      this.say('The quiet bedroom. One bare foot sticking out of the blanket — a feast.', 'narrator', 4.6);
    }
    if (this.pos.x < -3.6 && this.pos.z > 7.0 && !this.heard.patio) {
      this.heard.patio = true;
      this.say('Dad is lounging under the string lights. One quick sip before he notices.', 'narrator', 4.2);
    }

    // Easter eggs: sleeping dog, old socks, and pepperoni pizza!
    if (!this.heard.dog && this.pos.distanceTo(this.world.dogTargetPos) < 1.15) {
      this.heard.dog = true;
      this.sound.playDogRuff();
      this.say('Not the dog. Far too much fur.', 'narrator', 3.6);
    }
    if (!this.heard.socks && this.pos.distanceTo(this.world.socksPos) < 1.3) {
      this.heard.socks = true;
      this.say('Ah. Old socks. To her, this is perfume.', 'narrator', 4.2);
    }
    if (!this.heard.pizza && this.pos.distanceTo(this.world.pizzaPos) < 1.05) {
      this.heard.pizza = true;
      this.say('Pepperoni. Tempting, but wrong species.', 'narrator', 3.6);
    }

    // Collect exterior glowing flower nectar drops for instant +100% DART!
    for (const orb of this.world.nectarOrbs) {
      if (orb.cooldown <= 0 && this.pos.distanceTo(orb.base) < 0.72) {
        orb.cooldown = 14;
        this.dartEnergy = 1.0;
        this.sound.playNectarSparkle();
        this.showDelta('NECTAR · FULL DART!');
      }
    }

    // Interactive hazard: spinning ceiling fan gentle knockback
    const fanDist = this.pos.distanceTo(this.world.fanCenter);
    if (fanDist < 1.25 && Math.abs(this.pos.y - this.world.fanCenter.y) < 0.42) {
      const push = this.pos.clone().sub(this.world.fanCenter).normalize();
      push.y = -0.65;
      this.vel.copy(push.multiplyScalar(5.8));
      this.shakeTime = 0.24;
      this.sound.playDart();
      if (!this.heard.fan) {
        this.heard.fan = true;
        this.say('Whoa! Easy around the ceiling fan.', 'narrator', 3.2);
      }
    }

    // Outdoor bug zapper subtle pull during FEVERISH
    if (this.escalation === 'feverish') {
      const zapDist = this.pos.distanceTo(this.world.zapperPos);
      if (zapDist < 2.3 && this.pos.z > WINDOW_PORTAL.z) {
        const pull = this.world.zapperPos.clone().sub(this.pos).normalize();
        this.vel.addScaledVector(pull, (2.3 - zapDist) * 1.9 * dt);
        if (zapDist < 0.72) {
          this.sound.playZap();
          this.vel.copy(pull.multiplyScalar(-5.4));
          this.shakeTime = 0.3;
          this.dangerFlashTimer = 0.38;
          this.showDelta('ZAPPED! WATCH OUT');
          if (!this.heard.zapper) {
            this.heard.zapper = true;
            this.say('Careful! That pretty purple glow bites back.', 'narrator', 3.8);
          }
        }
      }
    }

    // Update active slap threat countdown & giant swinging hand animation
    if (this.slapThreat) {
      this.slapThreat.timer -= dt;
      const p = 1 - Math.max(0, this.slapThreat.timer / this.slapThreat.maxTime);
      this.dangerFlashTimer = Math.max(this.dangerFlashTimer, 0.12);

      // Position giant hand in front-right sweeping toward the lens
      this.chars.handGroup.visible = true;
      this.camera.getWorldDirection(this.fwdVec);
      this.rightVec.crossVectors(this.fwdVec, this.upVec).normalize();
      const handDist = THREE.MathUtils.lerp(1.45, 0.28, p * p);
      const sideOffset = THREE.MathUtils.lerp(0.95, 0.02, p);
      this.chars.handGroup.position
        .copy(this.pos)
        .addScaledVector(this.fwdVec, handDist)
        .addScaledVector(this.rightVec, sideOffset);
      this.chars.handGroup.lookAt(this.pos);

      // Escaped out of reach? Count as near miss!
      const distFromNpc = this.pos.distanceTo(this.slapThreat.startPos);
      if (distFromNpc > 1.75) {
        this.nearMisses += 1;
        this.slapThreat.npc.slapCooldown = 1.6;
        this.slapThreat.npc.awareness = 0.25;
        this.slapThreat = null;
        this.chars.handGroup.visible = false;
        this.sound.playNearMiss();
        this.showDelta('NEAR MISS!');
      } else if (this.slapThreat.timer <= 0) {
        this.triggerSlapped(this.slapThreat.npc);
        return;
      }
    }

    // Check banking blood outside through torn screen
    this.bankBloodIfOutside();

    // Smooth FOV kick during Shift dart
    if (this.fovKick > 0) {
      this.fovKick = Math.max(0, this.fovKick - dt * 22);
    }
    const targetFov = this.reducedMotion ? 64 : 64 + this.fovKick;
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov = targetFov;
      this.camera.updateProjectionMatrix();
    }

    // Update camera transform with gentle mosquito hover bob & micro-shake
    const bobAmp = this.drinkingTarget || this.reducedMotion ? 0 : 0.016;
    let sx = 0;
    let sy = 0;
    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
      if (!this.reducedMotion) {
        sx = (Math.random() - 0.5) * 0.09 * this.shakeTime * 3;
        sy = (Math.random() - 0.5) * 0.09 * this.shakeTime * 3;
      }
    }
    this.camera.position.set(
      this.pos.x + sx,
      this.pos.y + Math.sin(t * 4.2) * bobAmp + sy,
      this.pos.z
    );
    const euler = new THREE.Euler(this.pitch, this.yaw, this.reducedMotion ? 0 : this.roll, 'YXZ');
    this.camera.quaternion.setFromEuler(euler);

    // Update 3D subsystems & continuous audio
    const speed = this.vel.length();
    this.rig.update(t, {
      speed,
      drinking: Boolean(this.drinkingTarget),
      carriedMg: this.carriedMg,
      yawVel: this.yawVel || 0,
      pitchVel: this.pitchVel || 0,
    });
    // Smooth dynamic exposure shift between cool twilight yard & cozy indoor rooms
    const targetExp = this.pos.z > WINDOW_PORTAL.z ? 1.08 : 0.96;
    this.renderer.toneMappingExposure += (targetExp - this.renderer.toneMappingExposure) * Math.min(1, dt * 2.2);
    this.world.update(t, dt, { feverish: this.escalation === 'feverish', breathMode });
    this.chars.updateNPCs(t, dt, { breathMode, feverish: this.escalation === 'feverish' });

    const maxDanger = this.slapThreat
      ? 1 - this.slapThreat.timer / this.slapThreat.maxTime
      : this.drinkingTarget
        ? this.drinkingTarget.awareness
        : 0;
    this.sound.updateContinuous(dt, {
      playing: true,
      speed,
      drinking: Boolean(this.drinkingTarget),
      carriedMg: this.carriedMg,
      dangerLevel: maxDanger,
      feverish: this.escalation === 'feverish',
      outside: this.pos.z > WINDOW_PORTAL.z,
    });

    this.updateHud(breathMode, maxDanger);
    this.updateCompass(breathMode);
    this.updateMarkers(breathMode);
  }

  startSlapThreat(npc) {
    const mult = this.escalation === 'feverish' ? 0.78 : this.escalation === 'flushed' ? 0.9 : 1.0;
    this.slapThreat = {
      npc,
      maxTime: npc.reactionTime * mult,
      timer: npc.reactionTime * mult,
      startPos: this.pos.clone(),
    };
    this.say(npc.shoutLine, npc.name, 2.4, true);
  }

  updateHud(breathMode = false, dangerLevel = 0) {
    this.dom.hudTimer.textContent = formatTime(this.elapsed);
    this.dom.hudHome.textContent = `${this.homeMg.toFixed(1)} / ${GOAL_MG.toFixed(1)} mg home`;
    this.dom.hudBites.textContent = `${this.bites} BITE${this.bites === 1 ? '' : 'S'}`;
    this.dom.hudMisses.textContent = `${this.nearMisses} NEAR MISS${this.nearMisses === 1 ? '' : 'ES'}`;
    if (this.streak >= 2) {
      this.dom.hudStreak.hidden = false;
      this.dom.hudStreak.textContent = `STREAK x${this.streak}`;
    } else {
      this.dom.hudStreak.hidden = true;
    }

    const needed = Math.max(0.05, GOAL_MG - this.homeMg);
    const readyOut = this.carriedMg >= MIN_TRIP_MG || this.carriedMg >= needed;
    this.dom.hudTripPill.classList.toggle('ready', readyOut);
    this.dom.hudTripPill.textContent = readyOut
      ? 'ESCAPE THROUGH TORN SCREEN!'
      : `BRING ${Math.min(MIN_TRIP_MG, needed).toFixed(1)} MG HOME TO BANK`;

    this.dom.carriedMg.textContent = `${this.carriedMg.toFixed(1)} mg`;
    this.dom.carryState.textContent =
      this.escalation === 'none' ? '' : this.escalation.toUpperCase();
    this.dom.bloodBarFill.style.width = `${Math.min(100, (this.carriedMg / GOAL_MG) * 100)}%`;
    this.dom.dartFill.style.width = `${this.dartEnergy * 100}%`;

    // Crosshair & Warning Arc
    this.dom.crosshairWrap.classList.toggle('locked', Boolean(this.lockedTarget && !this.drinkingTarget));
    this.dom.crosshairWrap.classList.toggle('drinking', Boolean(this.drinkingTarget));
    const offset = RING_CIRCUMFERENCE * (1 - dangerLevel);
    this.dom.warningArc.style.strokeDashoffset = String(offset);
    this.dom.warningArc.style.stroke = dangerLevel > 0.72 ? '#ef4444' : '#f59e0b';

    if (this.slapThreat) {
      this.dom.incomingAlert.hidden = false;
      this.dom.actionPrompt.hidden = true;
    } else {
      this.dom.incomingAlert.hidden = true;
      if (this.drinkingTarget) {
        this.dom.actionPrompt.hidden = false;
        this.dom.actionKey.textContent = 'HOLD F';
        this.dom.actionText.textContent = `DRINKING · ${this.drinkingTarget.name}`;
      } else if (this.lockedTarget) {
        this.dom.actionPrompt.hidden = false;
        this.dom.actionKey.textContent = 'HOLD F / CLICK';
        const drowsyTag =
          this.lockedTarget.drowsy && this.escalation !== 'feverish' && this.lockedTarget.awareness < 0.35
            ? ' · SLEEPING (1.35×)'
            : '';
        this.dom.actionText.textContent = `LAND ON ${this.lockedTarget.biteLabel}${drowsyTag}`;
      } else {
        this.dom.actionPrompt.hidden = true;
      }
    }

    // FX fades
    this.dom.dangerFlash.style.opacity = String(this.dangerFlashTimer);
    this.dom.bankFlash.style.opacity = String(this.bankFlashTimer);
  }

  setMarker(id, worldPos, text, cls) {
    let el = this.markerEls.get(id);
    if (!el) {
      el = document.createElement('div');
      el.className = `world-marker ${cls}`;
      el.textContent = text;
      this.dom.markersLayer.appendChild(el);
      this.markerEls.set(id, el);
    }
    const p = worldPos.clone().project(this.camera);
    const inFront = p.z < 1;
    if (!inFront) {
      el.hidden = true;
      return;
    }
    el.hidden = false;
    el.className = `world-marker ${cls}`;
    el.textContent = text;
    const xRaw = (p.x * 0.5 + 0.5) * window.innerWidth;
    const yRaw = (-p.y * 0.5 + 0.5) * window.innerHeight;
    const halfW = (el.offsetWidth || 120) * 0.5 + 14;
    const halfH = (el.offsetHeight || 24) * 0.5 + 14;
    const x = THREE.MathUtils.clamp(xRaw, halfW, Math.max(halfW, window.innerWidth - halfW));
    const y = THREE.MathUtils.clamp(yRaw, halfH + 34, Math.max(halfH + 34, window.innerHeight - halfH - 54));
    el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
  }

  hideMarker(id) {
    const el = this.markerEls.get(id);
    if (el) el.hidden = true;
  }

  updateCompass(breathMode) {
    const container = this.dom.compassBlips;
    const fwdX = -Math.sin(this.yaw);
    const fwdZ = -Math.cos(this.yaw);
    const rightX = Math.cos(this.yaw);
    const rightZ = -Math.sin(this.yaw);

    const activeIds = new Set();
    const setBlip = (id, worldPos, cls) => {
      activeIds.add(id);
      let dot = this.compassBlipEls.get(id);
      if (!dot) {
        dot = document.createElement('span');
        container.appendChild(dot);
        this.compassBlipEls.set(id, dot);
      }
      const dx = worldPos.x - this.pos.x;
      const dz = worldPos.z - this.pos.z;
      const angle = Math.atan2(dx * rightX + dz * rightZ, dx * fwdX + dz * fwdZ);
      const norm = THREE.MathUtils.clamp(angle / (Math.PI * 0.72), -1, 1);
      dot.className = `compass-blip ${cls}`;
      dot.style.left = `${(50 + norm * 46).toFixed(1)}%`;
      dot.hidden = false;
    };

    for (const npc of this.chars.npcs) {
      const hp = npc.getHeadWorldPos(this.tempVec);
      const isDrowsy = npc.drowsy && this.escalation !== 'feverish' && npc.awareness < 0.35;
      setBlip(npc.id, hp, isDrowsy ? 'drowsy' : '');
    }
    if (breathMode) setBlip('socks', this.world.socksPos, 'sock');

    const needed = Math.max(0.05, GOAL_MG - this.homeMg);
    if (this.carriedMg >= MIN_TRIP_MG || this.carriedMg >= needed || this.pos.z > WINDOW_PORTAL.z) {
      const winPos = new THREE.Vector3(WINDOW_PORTAL.x, WINDOW_PORTAL.y, WINDOW_PORTAL.z);
      const patioPos = new THREE.Vector3(PATIO_DOOR_PORTAL.x, PATIO_DOOR_PORTAL.y, PATIO_DOOR_PORTAL.z);
      const exitPos = this.pos.distanceTo(winPos) <= this.pos.distanceTo(patioPos) ? winPos : patioPos;
      setBlip('exit', exitPos, 'exit');
    }

    for (const [id, el] of this.compassBlipEls.entries()) {
      if (!activeIds.has(id)) el.hidden = true;
    }
  }

  updateMarkers(breathMode) {
    // Entry guide while still outside and empty
    const needed = Math.max(0.05, GOAL_MG - this.homeMg);
    const readyOut = this.carriedMg >= MIN_TRIP_MG || this.carriedMg >= needed;
    const winPos = new THREE.Vector3(WINDOW_PORTAL.x, WINDOW_PORTAL.y, WINDOW_PORTAL.z);
    const patioPos = new THREE.Vector3(PATIO_DOOR_PORTAL.x, PATIO_DOOR_PORTAL.y, PATIO_DOOR_PORTAL.z);
    const nearestExit = this.pos.distanceTo(winPos) <= this.pos.distanceTo(patioPos) ? winPos : patioPos;

    if (this.pos.z > WINDOW_PORTAL.z + 0.3 && !readyOut) {
      this.setMarker('portal', winPos, 'THROUGH THE TORN SCREEN', 'entry');
      this.setMarker('patioPortal', patioPos, 'OPEN PATIO DOOR', 'entry');
    } else if (readyOut) {
      this.setMarker('portal', nearestExit, 'WAY OUT →', 'wayout');
      this.hideMarker('patioPortal');
    } else {
      this.hideMarker('portal');
      this.hideMarker('patioPortal');
    }

    // Human warm-skin markers in breath mode or when close
    for (const npc of this.chars.npcs) {
      const hp = npc.getHeadWorldPos(this.tempVec).add(new THREE.Vector3(0, 0.35, 0));
      const d = this.pos.distanceTo(hp);
      if (breathMode || d < 2.2) {
        this.setMarker(npc.id, hp, breathMode ? `WARM SKIN · ${npc.name}` : npc.name, 'warm');
      } else {
        this.hideMarker(npc.id);
      }
    }

    // Old socks scent marker in breath mode
    if (breathMode) {
      this.setMarker('socks', this.world.socksPos.clone().add(new THREE.Vector3(0, 0.35, 0)), 'OLD SOCKS', 'sock');
    } else {
      this.hideMarker('socks');
    }
  }

  loop(now) {
    requestAnimationFrame(this.loop);
    const dt = Math.min(0.05, (now - this.lastFrame) / 1000);
    this.lastFrame = now;

    // Fade timers
    if (this.dangerFlashTimer > 0) this.dangerFlashTimer = Math.max(0, this.dangerFlashTimer - dt * 1.4);
    if (this.bankFlashTimer > 0) this.bankFlashTimer = Math.max(0, this.bankFlashTimer - dt * 1.1);
    if (this.deltaTimer > 0) {
      this.deltaTimer -= dt;
      if (this.deltaTimer <= 0) this.dom.floatingDelta.classList.remove('show');
    }
    if (this.subtitleTimer > 0 && this.mode !== 'title') {
      this.subtitleTimer -= dt;
      if (this.subtitleTimer <= 0) {
        this.dom.subtitleText.textContent = '';
        this.dom.subtitleSpeaker.hidden = true;
      }
    }

    if (this.mode === 'title') {
      this.titleTime += dt;
      const sway = this.reducedMotion ? 0 : Math.sin(this.titleTime * 0.42) * 0.45;
      const bob = this.reducedMotion ? 0 : Math.cos(this.titleTime * 0.65) * 0.09;
      this.camera.position.set(sway, 2.25 + bob, 12.6);
      this.camera.lookAt(0.4, 2.15, 4.8);
      this.rig.update(this.titleTime, { speed: 0.4, drinking: false, carriedMg: 0 });
      this.world.update(this.titleTime, dt, { feverish: false, breathMode: false });
      this.chars.updateNPCs(this.titleTime, dt, { breathMode: false, feverish: false });
      this.sound.updateContinuous(dt, {
        playing: false,
        speed: 0,
        drinking: false,
        carriedMg: 0,
        dangerLevel: 0,
        feverish: false,
        outside: true,
      });
    } else if (this.mode === 'playing') {
      this.updatePlaying(dt, now * 0.001);
    } else {
      // paused / slapped / victory
      this.sound.updateContinuous(dt, {
        playing: false,
        speed: 0,
        drinking: false,
        carriedMg: 0,
        dangerLevel: 0,
        feverish: false,
      });
    }

    if (this.gradePass) {
      this.gradePass.uniforms.uTime.value = now * 0.001;
    }
    if (this.composer) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }
}
