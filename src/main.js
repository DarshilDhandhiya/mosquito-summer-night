import './styles.css';
import { MosquitoGame } from './game.js';

const dom = {
  canvas: document.getElementById('game-canvas'),
  splatCanvas: document.getElementById('splat-canvas'),
  breathVignette: document.getElementById('breath-vignette'),
  feverVignette: document.getElementById('fever-vignette'),
  dangerFlash: document.getElementById('danger-flash'),
  bankFlash: document.getElementById('bank-flash'),

  hudTopLeft: document.getElementById('hud-top-left'),
  hudTimer: document.getElementById('hud-timer'),
  hudHome: document.getElementById('hud-home'),
  hudBites: document.getElementById('hud-bites'),
  hudMisses: document.getElementById('hud-misses'),
  hudStreak: document.getElementById('hud-streak'),
  hudTripPill: document.getElementById('hud-trip-pill'),
  compassBar: document.getElementById('compass-bar'),
  compassBlips: document.getElementById('compass-blips'),
  bestTimeBadge: document.getElementById('best-time-badge'),

  escalationBadge: document.getElementById('escalation-badge'),
  escalationTitle: document.getElementById('escalation-title'),
  escalationSub: document.getElementById('escalation-sub'),

  btnSound: document.getElementById('btn-sound'),
  btnHelp: document.getElementById('btn-help'),
  btnPause: document.getElementById('btn-pause'),
  controlsCard: document.getElementById('controls-card'),

  markersLayer: document.getElementById('markers-layer'),
  crosshairWrap: document.getElementById('crosshair-wrap'),
  warningArc: document.getElementById('warning-arc'),
  actionPrompt: document.getElementById('action-prompt'),
  actionKey: document.getElementById('action-key'),
  actionText: document.getElementById('action-text'),
  incomingAlert: document.getElementById('incoming-alert'),

  hudBottom: document.getElementById('hud-bottom'),
  floatingDelta: document.getElementById('floating-delta'),
  carriedMg: document.getElementById('carried-mg'),
  carryState: document.getElementById('carry-state'),
  bloodBarFill: document.getElementById('blood-bar-fill'),
  dartFill: document.getElementById('dart-fill'),

  subtitleSpeaker: document.getElementById('subtitle-speaker'),
  subtitleText: document.getElementById('subtitle-text'),

  titleOverlay: document.getElementById('title-overlay'),
  btnStart: document.getElementById('btn-start'),

  pauseOverlay: document.getElementById('pause-overlay'),
  btnResume: document.getElementById('btn-resume'),
  btnRestartPause: document.getElementById('btn-restart-pause'),

  endOverlay: document.getElementById('end-overlay'),
  endModeLine: document.getElementById('end-mode-line'),
  endLived: document.getElementById('end-lived'),
  endTitle: document.getElementById('end-title'),
  statBlood: document.getElementById('stat-blood'),
  statBites: document.getElementById('stat-bites'),
  statMisses: document.getElementById('stat-misses'),
  endQuote: document.getElementById('end-quote'),
  btnRetry: document.getElementById('btn-retry'),
};

const game = new MosquitoGame(dom);

dom.btnStart.addEventListener('click', () => game.startGame());
dom.btnRetry.addEventListener('click', () => game.startGame());
dom.btnResume.addEventListener('click', () => game.togglePause());
dom.btnRestartPause.addEventListener('click', () => game.startGame());
dom.btnPause.addEventListener('click', () => game.togglePause());
dom.btnSound.addEventListener('click', () => game.toggleSound());
dom.btnHelp.addEventListener('click', () => game.toggleControls());
