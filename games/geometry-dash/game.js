const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const overlay = document.getElementById('overlay');
const ovTitle = document.getElementById('ovTitle');
const ovText = document.getElementById('ovText');
const ovBtn = document.getElementById('ovBtn');
const attemptsEl = document.getElementById('attempts');
const progressEl = document.getElementById('progress');
const levelEl = document.getElementById('level');
const bestEl = document.getElementById('best');
const picker = document.getElementById('picker');
const pick1 = document.getElementById('pick1');
const pick2 = document.getElementById('pick2');
const soundBtn = document.getElementById('sound');

const W = 800;
const H = 450;
const GROUND_Y = 360;
const PLAYER_SIZE = 36;
const PLAYER_SCREEN_X = 160;
const SPEED = 320;
const GRAVITY = 2900;
const JUMP_V = -900;
const MAX_FALL = 1800;
const ROT_SPEED = (Math.PI * 2) / 0.62;
const STORAGE_PREFIX = 'gd-best-';

const LEVELS = [
  {
    name: 'Level 1',
    length: 6200,
    solids: [
      { x: 2080, y: 320, w: 80, h: 40 },
      { x: 2800, y: 320, w: 80, h: 40 },
      { x: 3160, y: 320, w: 120, h: 40 },
      { x: 3280, y: 280, w: 120, h: 80 },
      { x: 4000, y: 320, w: 40, h: 40 },
      { x: 4800, y: 280, w: 160, h: 40 },
      { x: 5600, y: 320, w: 80, h: 40 },
    ],
    spikes: [
      { x: 800, base: GROUND_Y },
      { x: 1080, base: GROUND_Y },
      { x: 1360, base: GROUND_Y },
      { x: 1640, base: GROUND_Y },
      { x: 1680, base: GROUND_Y },
      { x: 2440, base: GROUND_Y },
      { x: 3640, base: GROUND_Y },
      { x: 3960, base: GROUND_Y },
      { x: 4040, base: GROUND_Y },
      { x: 4400, base: GROUND_Y },
      { x: 4440, base: GROUND_Y },
      { x: 4480, base: GROUND_Y },
      { x: 5240, base: GROUND_Y },
      { x: 5620, base: 320 },
      { x: 5950, base: GROUND_Y },
      { x: 5990, base: GROUND_Y },
    ],
  },
  {
    name: 'Level 2',
    length: 9400,
    solids: [
      { x: 2540, y: 320, w: 120, h: 40 },
      { x: 3180, y: 320, w: 160, h: 40 },
      { x: 3900, y: 320, w: 120, h: 40 },
      { x: 4020, y: 280, w: 200, h: 80 },
      { x: 4220, y: 240, w: 120, h: 120 },
      { x: 4920, y: 280, w: 200, h: 40 },
      { x: 5800, y: 320, w: 40, h: 40 },
      { x: 6540, y: 280, w: 160, h: 40 },
      { x: 7280, y: 320, w: 80, h: 40 },
      { x: 8420, y: 320, w: 80, h: 40 },
    ],
    spikes: [
      { x: 700, base: GROUND_Y },
      { x: 930, base: GROUND_Y },
      { x: 1160, base: GROUND_Y },
      { x: 1390, base: GROUND_Y },
      { x: 1700, base: GROUND_Y },
      { x: 1740, base: GROUND_Y },
      { x: 2140, base: GROUND_Y },
      { x: 2180, base: GROUND_Y },
      { x: 2220, base: GROUND_Y },
      { x: 2880, base: GROUND_Y },
      { x: 3600, base: GROUND_Y },
      { x: 4620, base: GROUND_Y },
      { x: 4920, base: GROUND_Y },
      { x: 4960, base: GROUND_Y },
      { x: 5000, base: GROUND_Y },
      { x: 5040, base: GROUND_Y },
      { x: 5080, base: GROUND_Y },
      { x: 5400, base: GROUND_Y },
      { x: 5440, base: GROUND_Y },
      { x: 5760, base: GROUND_Y },
      { x: 5840, base: GROUND_Y },
      { x: 6180, base: GROUND_Y },
      { x: 6220, base: GROUND_Y },
      { x: 6260, base: GROUND_Y },
      { x: 6960, base: GROUND_Y },
      { x: 7300, base: 320 },
      { x: 7640, base: GROUND_Y },
      { x: 7680, base: GROUND_Y },
      { x: 8000, base: GROUND_Y },
      { x: 8040, base: GROUND_Y },
      { x: 8080, base: GROUND_Y },
      { x: 8380, base: GROUND_Y },
      { x: 8660, base: GROUND_Y },
      { x: 8840, base: GROUND_Y },
      { x: 8880, base: GROUND_Y },
      { x: 9160, base: GROUND_Y },
      { x: 9200, base: GROUND_Y },
      { x: 9240, base: GROUND_Y },
    ],
  },
];

const LEVEL_INTROS = {
  1: 'Level 1 — Tekan Spasi, klik, atau tap untuk melompat. Tahan untuk lompat beruntun. Hindari spike dan jangan menabrak sisi blok.',
  2: 'Level 2 — Lebih panjang dan lebih sulit. Lompati spike, platform, dan tangga bertingkat. Jika gagal, Level 2 diulang dari awal.',
};

function level() {
  return LEVELS[state.level - 1];
}

let dpr = 1;
let skyGrad = null;
let groundGrad = null;
let glowA = null;
let glowB = null;

function setupCanvas() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);

  skyGrad = ctx.createLinearGradient(0, 0, 0, H);
  skyGrad.addColorStop(0, '#0a1028');
  skyGrad.addColorStop(0.55, '#151435');
  skyGrad.addColorStop(1, '#241543');

  groundGrad = ctx.createLinearGradient(0, GROUND_Y, 0, H);
  groundGrad.addColorStop(0, '#101a33');
  groundGrad.addColorStop(1, '#060912');

  glowA = ctx.createRadialGradient(620, 120, 10, 620, 120, 320);
  glowA.addColorStop(0, 'rgba(139, 92, 246, 0.24)');
  glowA.addColorStop(1, 'rgba(139, 92, 246, 0)');

  glowB = ctx.createRadialGradient(160, 340, 10, 160, 340, 300);
  glowB.addColorStop(0, 'rgba(94, 242, 255, 0.13)');
  glowB.addColorStop(1, 'rgba(94, 242, 255, 0)');
}
setupCanvas();

window.addEventListener('resize', setupCanvas);

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const BACKDROP_W = 1600;
const backdrop = [];
{
  const rand = mulberry32(20261225);
  const colors = ['94, 242, 255', '139, 92, 246', '255, 93, 122', '255, 210, 63'];
  for (let i = 0; i < 16; i++) {
    backdrop.push({
      x: rand() * BACKDROP_W,
      y: 30 + rand() * 260,
      size: 12 + rand() * 34,
      kind: (rand() * 4) | 0,
      rot: rand() * Math.PI * 2,
      spin: (rand() - 0.5) * 0.9,
      alpha: 0.07 + rand() * 0.12,
      color: colors[(rand() * colors.length) | 0],
      depth: 0.18 + rand() * 0.22,
    });
  }
}

const state = {
  mode: 'menu',
  level: 1,
  player: { x: 0, y: GROUND_Y - PLAYER_SIZE, vy: 0, onGround: true, rot: 0 },
  camX: -PLAYER_SCREEN_X,
  attempts: 0,
  progress: 0,
  bestByLevel: [loadBest(1), loadBest(2)],
  best: loadBest(1),
  lastPct: -1,
  time: 0,
  runTime: 0,
  particles: [],
  shake: 0,
  flash: 0,
  trailAcc: 0,
  last: 0,
};

function loadBest(levelNumber) {
  try {
    const v = Number(localStorage.getItem(STORAGE_PREFIX + levelNumber)) || 0;
    return Math.max(0, Math.min(100, Math.round(v)));
  } catch {
    return 0;
  }
}

function saveBest(levelNumber, value) {
  try {
    localStorage.setItem(STORAGE_PREFIX + levelNumber, String(value));
  } catch {}
}

const input = { jump: false };

let soundOn = true;
let audioCtx = null;

function beep(freq = 660, dur = 0.08, type = 'sine', gain = 0.05) {
  if (!soundOn) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const t = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gainNode.gain.setValueAtTime(gain, t);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  } catch {}
}

function updatePicker() {
  const b1 = state.bestByLevel[0];
  const b2 = state.bestByLevel[1];
  pick1.textContent = `Level 1 · ${b1}%`;
  pick2.textContent = `Level 2 · ${b2}%`;
  if (state.level === 1) {
    pick1.classList.add('active');
    pick2.classList.remove('active');
  } else {
    pick2.classList.add('active');
    pick1.classList.remove('active');
  }
}

function syncHud() {
  attemptsEl.textContent = state.attempts;
  bestEl.textContent = `${state.best}%`;
  levelEl.textContent = `${state.level}/${LEVELS.length}`;
  const pct = Math.round(state.progress * 100);
  state.lastPct = pct;
  progressEl.textContent = `${pct}%`;
  updatePicker();
}

function showOverlay(title, text, button, accent = 'cyan', showPicker = false) {
  ovTitle.textContent = title;
  ovText.textContent = text;
  ovBtn.textContent = button;
  overlay.dataset.accent = accent;
  overlay.hidden = false;
  picker.hidden = !showPicker;
}

function setLevel(levelNumber) {
  state.level = Math.max(1, Math.min(LEVELS.length, levelNumber));
  state.best = state.bestByLevel[state.level - 1];
  state.attempts = 0;
  state.progress = 0;
  state.lastPct = -1;
  state.player = { x: 0, y: GROUND_Y - PLAYER_SIZE, vy: 0, onGround: true, rot: 0 };
  state.camX = -PLAYER_SCREEN_X;
  state.particles = [];
  state.shake = 0;
  state.flash = 0;
  state.trailAcc = 0;
  syncHud();
}

function chooseLevel(levelNumber) {
  if (state.mode !== 'menu') return;
  setLevel(levelNumber);
  showOverlay('GEOMETRY DASH', LEVEL_INTROS[state.level], `Mulai Level ${state.level}`, 'cyan', true);
}

function confirmAction() {
  if (state.mode === 'paused') return resume();
  if (state.mode === 'menu' || state.mode === 'over') return startRun();
  if (state.mode === 'win') {
    if (state.level < LEVELS.length) {
      setLevel(state.level + 1);
      return startRun();
    }
    setLevel(1);
    return startRun();
  }
}

function startRun() {
  state.player = { x: 0, y: GROUND_Y - PLAYER_SIZE, vy: 0, onGround: true, rot: 0 };
  state.camX = -PLAYER_SCREEN_X;
  state.attempts++;
  state.progress = 0;
  state.runTime = 0;
  state.particles = [];
  state.shake = 0;
  state.flash = 0;
  state.trailAcc = 0;
  state.mode = 'playing';
  overlay.hidden = true;
  picker.hidden = true;
  syncHud();
  beep(440, 0.06, 'triangle', 0.035);
}

function pause() {
  if (state.mode !== 'playing') return;
  input.jump = false;
  state.mode = 'paused';
  showOverlay(
    'JEDA',
    `Level ${state.level} — progres ${Math.round(state.progress * 100)}%. Tekan Esc atau tombol untuk melanjutkan.`,
    'Lanjutkan',
    'cyan'
  );
}

function resume() {
  if (state.mode !== 'paused') return;
  state.mode = 'playing';
  overlay.hidden = true;
}

function die() {
  if (state.mode !== 'playing') return;
  const p = state.player;
  state.progress = Math.min(1, Math.max(0, p.x / level().length));
  state.mode = 'over';
  state.shake = 14;
  state.flash = 1;
  input.jump = false;
  explode(p.x + PLAYER_SIZE / 2, p.y + PLAYER_SIZE / 2);
  beep(200, 0.2, 'sawtooth', 0.07);
  beep(90, 0.35, 'sawtooth', 0.07);
  const pct = Math.round(state.progress * 100);
  if (pct > state.best) {
    state.best = pct;
    state.bestByLevel[state.level - 1] = pct;
    saveBest(state.level, pct);
  }
  showOverlay(
    'GAME OVER',
    `Level ${state.level} gagal di ${pct}% (terbaik ${state.best}%). Percobaan ke-${state.attempts}. Coba lagi dari awal!`,
    'Coba Lagi',
    'gold'
  );
  syncHud();
}

function win() {
  if (state.mode !== 'playing') return;
  state.progress = 1;
  if (state.best < 100) {
    state.best = 100;
    state.bestByLevel[state.level - 1] = 100;
    saveBest(state.level, 100);
  }
  state.mode = 'win';
  state.flash = 1;
  state.shake = 6;
  input.jump = false;
  confetti();
  const notes = [523, 659, 784, 1047, 1319];
  notes.forEach((f, i) => setTimeout(() => beep(f, 0.2, 'triangle', 0.06), i * 120));
  syncHud();
  if (state.level < LEVELS.length) {
    showOverlay(
      `LEVEL ${state.level} SELESAI!`,
      `Hebat! Level ${state.level} selesai dalam ${state.attempts} percobaan. Lanjut ke Level 2 yang lebih panjang dan sulit!`,
      `Lanjut ke Level ${state.level + 1}`,
      'cyan'
    );
  } else {
    showOverlay(
      'KAMU MENANG!',
      `Selamat! Semua level selesai. Level 2 dituntaskan dalam ${state.attempts} percobaan.`,
      'Main Lagi',
      'gold'
    );
  }
}

function addParticle(p) {
  state.particles.push(p);
  if (state.particles.length > 500) state.particles.splice(0, state.particles.length - 500);
}

function emitTrail() {
  const p = state.player;
  addParticle({
    kind: 'trail',
    x: p.x + 6 + Math.random() * 6,
    y: p.y + 8 + Math.random() * 20,
    vx: -30 - Math.random() * 50,
    vy: -10 - Math.random() * 25,
    gravity: 0,
    size: 4 + Math.random() * 4,
    life: 1,
    decay: 0.0026 + Math.random() * 0.002,
    color: Math.random() < 0.6 ? '255, 210, 63' : '94, 242, 255',
  });
}

function dust(x, y, count) {
  for (let i = 0; i < count; i++) {
    addParticle({
      kind: 'dust',
      x: x + (Math.random() - 0.5) * 20,
      y: y - 2,
      vx: (Math.random() - 0.5) * 140,
      vy: -20 - Math.random() * 90,
      gravity: 420,
      size: 2 + Math.random() * 3,
      life: 1,
      decay: 0.0032 + Math.random() * 0.002,
      color: '159, 216, 255',
    });
  }
}

function explode(cx, cy) {
  const colors = ['255, 210, 63', '255, 157, 46', '255, 93, 122', '255, 255, 255', '94, 242, 255'];
  for (let i = 0; i < 46; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 90 + Math.random() * 380;
    addParticle({
      kind: 'explode',
      x: cx,
      y: cy,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 60,
      gravity: 520,
      size: 3 + Math.random() * 5,
      life: 1,
      decay: 0.0018 + Math.random() * 0.0014,
      color: colors[(Math.random() * colors.length) | 0],
    });
  }
}

function confetti() {
  const colors = ['255, 210, 63', '94, 242, 255', '57, 255, 136', '139, 92, 246', '255, 93, 122'];
  for (let i = 0; i < 90; i++) {
    addParticle({
      kind: 'confetti',
      x: state.camX + Math.random() * W,
      y: -10 - Math.random() * 120,
      vx: (Math.random() - 0.5) * 90,
      vy: 90 + Math.random() * 220,
      gravity: 180,
      size: 4 + Math.random() * 5,
      life: 1,
      decay: 0.0009 + Math.random() * 0.0008,
      color: colors[(Math.random() * colors.length) | 0],
    });
  }
}

function updateParticles(dt) {
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.vy += p.gravity * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= p.decay * dt;
    if (p.life <= 0) state.particles.splice(i, 1);
  }
}

function physicsStep(dt) {
  const p = state.player;

  if (p.onGround && input.jump) {
    p.vy = JUMP_V;
    p.onGround = false;
    dust(p.x + PLAYER_SIZE / 2, p.y + PLAYER_SIZE, 4);
    beep(540, 0.055, 'square', 0.028);
  }

  const wasAir = !p.onGround;
  const prevTop = p.y;
  const prevBottom = p.y + PLAYER_SIZE;

  p.x += SPEED * dt;
  p.vy = Math.min(p.vy + GRAVITY * dt, MAX_FALL);
  p.y += p.vy * dt;

  p.onGround = false;
  let landed = false;

  for (const b of level().solids) {
    if (p.x + PLAYER_SIZE <= b.x || p.x >= b.x + b.w) continue;
    if (p.y + PLAYER_SIZE <= b.y || p.y >= b.y + b.h) continue;

    if (p.vy >= 0 && prevBottom <= b.y + 2) {
      p.y = b.y - PLAYER_SIZE;
      p.vy = 0;
      p.onGround = true;
      landed = true;
    } else if (p.vy < 0 && prevTop >= b.y + b.h - 2) {
      p.y = b.y + b.h;
      p.vy = 0;
    } else {
      return die();
    }
  }

  if (p.y + PLAYER_SIZE >= GROUND_Y && p.vy >= 0) {
    p.y = GROUND_Y - PLAYER_SIZE;
    p.vy = 0;
    p.onGround = true;
    landed = true;
  }

  if (landed && wasAir) {
    p.rot = Math.round(p.rot / (Math.PI / 2)) * (Math.PI / 2);
    dust(p.x + PLAYER_SIZE / 2, p.y + PLAYER_SIZE, 5);
  } else if (!p.onGround) {
    p.rot += ROT_SPEED * dt;
  }

  const hx = p.x + 3;
  const hy = p.y + 3;
  const hw = PLAYER_SIZE - 6;
  const hh = PLAYER_SIZE - 6;
  for (const s of level().spikes) {
    const sx = s.x + 10;
    const sy = s.base - 30;
    if (hx < sx + 20 && hx + hw > sx && hy < sy + 30 && hy + hh > sy) return die();
  }

  if (p.x >= level().length) return win();
}

function update(dt) {
  state.time += dt;
  state.shake = Math.max(0, state.shake - dt * 36);
  state.flash = Math.max(0, state.flash - dt * 3.2);
  updateParticles(dt);

  if (state.mode !== 'playing') return;

  state.runTime += dt;
  const steps = Math.max(1, Math.ceil(dt * 120));
  const sub = dt / steps;
  for (let i = 0; i < steps && state.mode === 'playing'; i++) physicsStep(sub);

  const p = state.player;
  state.camX = p.x - PLAYER_SCREEN_X;
  state.progress = Math.min(1, Math.max(0, p.x / level().length));
  const pct = Math.round(state.progress * 100);
  if (pct !== state.lastPct) {
    state.lastPct = pct;
    progressEl.textContent = `${pct}%`;
  }
  if (pct > state.best) {
    state.best = pct;
    state.bestByLevel[state.level - 1] = pct;
    bestEl.textContent = `${pct}%`;
    saveBest(state.level, pct);
    updatePicker();
  }

  if (state.mode === 'playing') {
    state.trailAcc += dt;
    while (state.trailAcc >= 0.03) {
      state.trailAcc -= 0.03;
      emitTrail();
    }
  }
}

function traceRound(c, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + rr, y);
  c.arcTo(x + w, y, x + w, y + h, rr);
  c.arcTo(x + w, y + h, x, y + h, rr);
  c.arcTo(x, y + h, x, y, rr);
  c.arcTo(x, y, x + w, y, rr);
  c.closePath();
}

function drawBackdrop() {
  const cam = state.camX;
  for (const s of backdrop) {
    const sx = (((s.x - cam * s.depth) % BACKDROP_W) + BACKDROP_W) % BACKDROP_W - 240;
    ctx.save();
    ctx.translate(sx, s.y);
    ctx.rotate(s.rot + state.time * s.spin);
    ctx.strokeStyle = `rgba(${s.color}, ${s.alpha})`;
    ctx.lineWidth = 2;
    const r = s.size;
    ctx.beginPath();
    if (s.kind === 0) {
      ctx.rect(-r / 2, -r / 2, r, r);
    } else if (s.kind === 1) {
      ctx.moveTo(0, -r * 0.62);
      ctx.lineTo(r * 0.62, 0);
      ctx.lineTo(0, r * 0.62);
      ctx.lineTo(-r * 0.62, 0);
      ctx.closePath();
    } else if (s.kind === 2) {
      ctx.moveTo(0, -r * 0.6);
      ctx.lineTo(r * 0.58, r * 0.5);
      ctx.lineTo(-r * 0.58, r * 0.5);
      ctx.closePath();
    } else {
      ctx.arc(0, 0, r * 0.48, 0, Math.PI * 2);
    }
    ctx.stroke();
    ctx.restore();
  }
}

function drawGround() {
  const left = state.camX - 20;
  const width = W + 40;

  ctx.fillStyle = groundGrad;
  ctx.fillRect(left, GROUND_Y, width, H - GROUND_Y);

  ctx.save();
  ctx.strokeStyle = 'rgba(140, 170, 255, 0.07)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  const start = Math.floor(left / 40) * 40;
  for (let x = start; x <= left + width; x += 40) {
    ctx.moveTo(x + 0.5, GROUND_Y + 8);
    ctx.lineTo(x + 0.5, H);
  }
  for (const y of [GROUND_Y + 28, GROUND_Y + 56, GROUND_Y + 84]) {
    ctx.moveTo(left, y + 0.5);
    ctx.lineTo(left + width, y + 0.5);
  }
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.shadowColor = '#5ef2ff';
  ctx.shadowBlur = 16;
  ctx.strokeStyle = '#5ef2ff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(left, GROUND_Y);
  ctx.lineTo(left + width, GROUND_Y);
  ctx.stroke();
  ctx.restore();
}

function drawFinish() {
  const x = level().length;
  if (x < state.camX - 60 || x > state.camX + W + 60) return;

  ctx.save();
  ctx.shadowColor = '#5ef2ff';
  ctx.shadowBlur = 22;
  const g = ctx.createLinearGradient(0, GROUND_Y - 210, 0, GROUND_Y);
  g.addColorStop(0, 'rgba(94, 242, 255, 0)');
  g.addColorStop(0.35, 'rgba(94, 242, 255, 0.85)');
  g.addColorStop(0.7, 'rgba(139, 92, 246, 0.9)');
  g.addColorStop(1, 'rgba(255, 210, 63, 0.95)');
  ctx.fillStyle = g;
  traceRound(ctx, x, GROUND_Y - 210, 14, 210, 7);
  ctx.fill();
  ctx.restore();

  const cw = 14;
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 2; col++) {
      ctx.fillStyle = (row + col) % 2 === 0 ? 'rgba(232, 238, 252, 0.92)' : 'rgba(10, 15, 28, 0.92)';
      ctx.fillRect(x - 14 + col * cw, GROUND_Y - 28 + row * cw, cw, cw);
    }
  }
  ctx.strokeStyle = 'rgba(94, 242, 255, 0.7)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 14, GROUND_Y - 28, 28, 28);
}

function drawSolids() {
  const cam = state.camX;
  for (const b of level().solids) {
    if (b.x + b.w < cam - 40 || b.x > cam + W + 40) continue;

    const g = ctx.createLinearGradient(b.x, b.y, b.x + b.w, b.y + b.h);
    g.addColorStop(0, '#1c2748');
    g.addColorStop(1, '#0c1226');

    ctx.save();
    ctx.shadowColor = 'rgba(94, 242, 255, 0.45)';
    ctx.shadowBlur = 12;
    ctx.fillStyle = g;
    traceRound(ctx, b.x + 1, b.y + 1, b.w - 2, b.h - 2, 7);
    ctx.fill();
    ctx.restore();

    ctx.save();
    traceRound(ctx, b.x + 1, b.y + 1, b.w - 2, b.h - 2, 7);
    ctx.clip();
    ctx.strokeStyle = 'rgba(94, 242, 255, 0.1)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    for (let d = -b.h; d < b.w + b.h; d += 14) {
      ctx.moveTo(b.x + d, b.y + b.h);
      ctx.lineTo(b.x + d + b.h, b.y);
    }
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = 'rgba(94, 242, 255, 0.85)';
    ctx.lineWidth = 2;
    traceRound(ctx, b.x + 2.5, b.y + 2.5, b.w - 5, b.h - 5, 5);
    ctx.stroke();
    ctx.restore();
  }
}

function drawSpikes() {
  const cam = state.camX;
  for (const s of level().spikes) {
    if (s.x + 40 < cam - 40 || s.x > cam + W + 40) continue;

    ctx.save();
    ctx.shadowColor = 'rgba(255, 61, 110, 0.8)';
    ctx.shadowBlur = 14;
    const g = ctx.createLinearGradient(0, s.base - 40, 0, s.base);
    g.addColorStop(0, '#ffb3c1');
    g.addColorStop(0.45, '#ff5d7a');
    g.addColorStop(1, '#d61f4e');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(s.x + 1.5, s.base);
    ctx.lineTo(s.x + 20, s.base - 39);
    ctx.lineTo(s.x + 38.5, s.base);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(s.x + 1.5, s.base);
    ctx.lineTo(s.x + 20, s.base - 39);
    ctx.lineTo(s.x + 38.5, s.base);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.beginPath();
    ctx.moveTo(s.x + 13, s.base - 16);
    ctx.lineTo(s.x + 20, s.base - 31);
    ctx.stroke();
    ctx.restore();
  }
}

function drawParticles() {
  if (!state.particles.length) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
    ctx.fillStyle = `rgb(${p.color})`;
    const s = p.size * Math.max(0.2, p.life);
    ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s);
  }
  ctx.restore();
}

function drawPlayer() {
  if (state.mode === 'over') return;
  const p = state.player;
  const size = PLAYER_SIZE;
  const cx = p.x + size / 2;
  const cy = p.y + size / 2;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(p.rot);
  ctx.shadowColor = 'rgba(255, 210, 63, 0.8)';
  ctx.shadowBlur = 18;

  const g = ctx.createLinearGradient(-size / 2, -size / 2, size / 2, size / 2);
  g.addColorStop(0, '#fff3b0');
  g.addColorStop(0.5, '#ffd23f');
  g.addColorStop(1, '#ff9d2e');
  ctx.fillStyle = g;
  traceRound(ctx, -size / 2, -size / 2, size, size, 7);
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#06121a';
  ctx.lineWidth = 2.5;
  traceRound(ctx, -size / 2, -size / 2, size, size, 7);
  ctx.stroke();

  ctx.fillStyle = '#06121a';
  traceRound(ctx, -8, -6, 5, 7, 1.5);
  ctx.fill();
  traceRound(ctx, 3, -6, 5, 7, 1.5);
  ctx.fill();
  traceRound(ctx, -6, 6, 12, 3.5, 1.8);
  ctx.fill();

  ctx.restore();
}

function draw() {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;

  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = glowA;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = glowB;
  ctx.fillRect(0, 0, W, H);

  drawBackdrop();

  ctx.save();
  if (state.shake > 0.3) {
    ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
  }

  ctx.save();
  ctx.translate(-state.camX, 0);

  drawGround();
  drawFinish();
  drawSolids();
  drawSpikes();
  drawParticles();
  drawPlayer();

  ctx.restore();
  ctx.restore();

  if (state.flash > 0.01) {
    ctx.fillStyle = `rgba(200, 235, 255, ${0.09 * state.flash})`;
    ctx.fillRect(0, 0, W, H);
  }
}

function frame(now) {
  if (!state.last) state.last = now;
  const dt = Math.min((now - state.last) / 1000, 0.05);
  state.last = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}

const JUMP_KEYS = new Set(['Space', 'ArrowUp', 'KeyW']);

window.addEventListener('keydown', (e) => {
  if (JUMP_KEYS.has(e.code)) {
    e.preventDefault();
    if (e.repeat) return;
    input.jump = true;
    if (state.mode !== 'playing') confirmAction();
    return;
  }

  if (e.code === 'Enter') {
    e.preventDefault();
    if (e.repeat) return;
    if (state.mode !== 'playing') confirmAction();
    return;
  }

  if (e.code === 'Escape' || e.code === 'KeyP') {
    if (state.mode === 'playing') pause();
    else if (state.mode === 'paused') resume();
  }
});

window.addEventListener('keyup', (e) => {
  if (JUMP_KEYS.has(e.code)) input.jump = false;
});

canvas.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  input.jump = true;
});

const releaseJump = () => {
  input.jump = false;
};

window.addEventListener('pointerup', releaseJump);
window.addEventListener('pointercancel', releaseJump);
canvas.addEventListener('pointerleave', releaseJump);
window.addEventListener('blur', releaseJump);

ovBtn.addEventListener('click', () => {
  ovBtn.blur();
  if (state.mode !== 'playing') confirmAction();
});

pick1.addEventListener('click', () => {
  pick1.blur();
  chooseLevel(1);
});

pick2.addEventListener('click', () => {
  pick2.blur();
  chooseLevel(2);
});

soundBtn.addEventListener('click', () => {
  soundOn = !soundOn;
  soundBtn.textContent = `Suara: ${soundOn ? 'On' : 'Off'}`;
  soundBtn.setAttribute('aria-pressed', String(soundOn));
  if (soundOn) beep(720, 0.08, 'sine', 0.04);
  soundBtn.blur();
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden && state.mode === 'playing') pause();
});

syncHud();
showOverlay('GEOMETRY DASH', LEVEL_INTROS[1], 'Mulai Level 1', 'cyan', true);
requestAnimationFrame(frame);
