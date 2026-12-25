const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const overlay = document.getElementById('overlay');
const ovTitle = document.getElementById('ovTitle');
const ovText = document.getElementById('ovText');
const ovBtn = document.getElementById('ovBtn');
const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');
const levelEl = document.getElementById('level');
const soundBtn = document.getElementById('sound');

const GRID = 20;
const SIZE = 480;
const CELL = SIZE / GRID;
const MIN_STEP = 72;
const BONUS_EVERY = 5;
const BONUS_TTL = 8000;
const STORAGE_KEY = 'snake-best';

const LEVELS = [
  {
    target: 500,
    startScore: 0,
    stepMs: 140,
    intro: '',
    obstacles: [],
  },
  {
    target: 1000,
    startScore: 500,
    stepMs: 122,
    intro: 'Hebat! Kamu mencapai 500 poin. Rintangan mulai muncul, jangan sampai menabrak. Capai 1000 poin untuk ke Level 3.',
    obstacles: [
      { x: 4, y: 4, w: 2, h: 2 },
      { x: 14, y: 4, w: 2, h: 2 },
      { x: 4, y: 14, w: 2, h: 2 },
      { x: 14, y: 14, w: 2, h: 2 },
      { x: 9, y: 8, w: 2, h: 1 },
      { x: 9, y: 11, w: 2, h: 1 },
    ],
  },
  {
    target: 1500,
    startScore: 1000,
    stepMs: 106,
    intro: 'Kamu mencapai 1000 poin! Rintangan jauh lebih banyak sekarang. Capai 1500 poin untuk menyelesaikan game.',
    obstacles: [
      { x: 2, y: 2, w: 2, h: 2 },
      { x: 16, y: 2, w: 2, h: 2 },
      { x: 2, y: 16, w: 2, h: 2 },
      { x: 16, y: 16, w: 2, h: 2 },
      { x: 7, y: 2, w: 1, h: 3 },
      { x: 12, y: 2, w: 1, h: 3 },
      { x: 7, y: 15, w: 1, h: 3 },
      { x: 12, y: 15, w: 1, h: 3 },
      { x: 9, y: 5, w: 2, h: 2 },
      { x: 9, y: 13, w: 2, h: 2 },
      { x: 1, y: 8, w: 3, h: 1 },
      { x: 16, y: 8, w: 3, h: 1 },
      { x: 1, y: 11, w: 3, h: 1 },
      { x: 16, y: 11, w: 3, h: 1 },
    ],
  },
];

let dpr = 1;
let bgGrad = null;
let obstacleLayer = null;

function setupCanvas() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(SIZE * dpr);
  canvas.height = Math.round(SIZE * dpr);
  bgGrad = ctx.createRadialGradient(SIZE / 2, SIZE / 2, 60, SIZE / 2, SIZE / 2, SIZE * 0.72);
  bgGrad.addColorStop(0, '#101a33');
  bgGrad.addColorStop(1, '#070b15');
}
setupCanvas();

window.addEventListener('resize', setupCanvas);

function loadBest() {
  try {
    return Number(localStorage.getItem(STORAGE_KEY)) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    localStorage.setItem(STORAGE_KEY, String(value));
  } catch {}
}

const state = {
  mode: 'menu',
  snake: [],
  prev: [],
  dir: { x: 1, y: 0 },
  queue: [],
  food: null,
  bonus: null,
  obstacles: new Set(),
  level: 1,
  score: 0,
  best: loadBest(),
  newBest: false,
  foodCount: 0,
  stepMs: LEVELS[0].stepMs,
  acc: 0,
  last: 0,
  time: 0,
  particles: [],
  shake: 0,
  flash: 0,
};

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

function syncHud() {
  scoreEl.textContent = state.score;
  bestEl.textContent = state.best;
  levelEl.textContent = `${state.level}/${LEVELS.length}`;
}

function addScore(points) {
  state.score += points;
  if (state.score > state.best) {
    state.best = state.score;
    state.newBest = true;
    saveBest(state.best);
  }
  syncHud();
}

function occupiedSet(extra) {
  const set = new Set(state.obstacles);
  for (const c of state.snake) set.add(c.y * GRID + c.x);
  if (extra) set.add(extra.y * GRID + extra.x);
  if (state.bonus) set.add(state.bonus.y * GRID + state.bonus.x);
  return set;
}

function pickCell(blocked) {
  const cells = [];
  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < GRID; x++) {
      if (!blocked.has(y * GRID + x)) cells.push({ x, y });
    }
  }
  if (!cells.length) return null;
  return cells[(Math.random() * cells.length) | 0];
}

function setObstacles(rects) {
  const set = new Set();
  for (const r of rects || []) {
    for (let y = r.y; y < r.y + r.h; y++) {
      for (let x = r.x; x < r.x + r.w; x++) {
        if (x >= 0 && y >= 0 && x < GRID && y < GRID) set.add(y * GRID + x);
      }
    }
  }
  state.obstacles = set;
  obstacleLayer = set.size ? buildObstacleLayer(set) : null;
}

function buildObstacleLayer(set) {
  const off = document.createElement('canvas');
  off.width = Math.round(SIZE * dpr);
  off.height = Math.round(SIZE * dpr);
  const c = off.getContext('2d');
  c.setTransform(dpr, 0, 0, dpr, 0, 0);

  for (const key of set) {
    const x = key % GRID;
    const y = (key / GRID) | 0;
    const px = x * CELL;
    const py = y * CELL;

    const grad = c.createLinearGradient(px, py, px + CELL, py + CELL);
    grad.addColorStop(0, '#3c1626');
    grad.addColorStop(1, '#1c0a14');

    c.save();
    c.shadowColor = 'rgba(255, 93, 122, 0.55)';
    c.shadowBlur = 10;
    c.fillStyle = grad;
    traceRound(c, px + 1, py + 1, CELL - 2, CELL - 2, 6);
    c.fill();
    c.restore();

    c.save();
    traceRound(c, px + 1, py + 1, CELL - 2, CELL - 2, 6);
    c.clip();
    c.strokeStyle = 'rgba(255, 93, 122, 0.16)';
    c.lineWidth = 4;
    c.beginPath();
    for (let d = -CELL; d < CELL * 2; d += 9) {
      c.moveTo(px + d, py + CELL);
      c.lineTo(px + d + CELL, py);
    }
    c.stroke();
    c.restore();

    c.save();
    c.strokeStyle = 'rgba(255, 93, 122, 0.7)';
    c.lineWidth = 1.5;
    traceRound(c, px + 2.2, py + 2.2, CELL - 4.4, CELL - 4.4, 5);
    c.stroke();
    c.restore();
  }

  return off;
}

function placeSnake() {
  const y = GRID >> 1;
  state.snake = [{ x: 6, y }, { x: 5, y }, { x: 4, y }];
  state.prev = state.snake.map((s) => ({ x: s.x, y: s.y }));
  state.dir = { x: 1, y: 0 };
  state.queue = [];
  state.bonus = null;
  state.food = null;
  state.food = pickCell(occupiedSet());
}

function reset() {
  state.level = 1;
  setObstacles([]);
  placeSnake();
  state.score = 0;
  state.newBest = false;
  state.foodCount = 0;
  state.stepMs = LEVELS[0].stepMs;
  state.acc = 0;
  state.particles = [];
  state.shake = 0;
  state.flash = 0;
  syncHud();
}

function burst(cx, cy, color, count = 14) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 0.05 + Math.random() * 0.2;
    state.particles.push({
      x: (cx + 0.5) * CELL,
      y: (cy + 0.5) * CELL,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      size: 1.6 + Math.random() * 2.8,
      life: 1,
      decay: 0.0012 + Math.random() * 0.0016,
      color,
    });
  }
  if (state.particles.length > 400) {
    state.particles.splice(0, state.particles.length - 400);
  }
}

function updateParticles(dt) {
  const drag = Math.pow(0.985, dt / 16);
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 0.00035 * dt;
    p.vx *= drag;
    p.vy *= drag;
    p.life -= p.decay * dt;
    if (p.life <= 0) state.particles.splice(i, 1);
  }
}

function pushDir(d) {
  const last = state.queue.length ? state.queue[state.queue.length - 1] : state.dir;
  if (d.x === last.x && d.y === last.y) return;
  if (d.x === -last.x && d.y === -last.y) return;
  if (state.queue.length >= 2) return;
  state.queue.push(d);
}

function showOverlay(title, text, button, accent = 'cyan') {
  ovTitle.textContent = title;
  ovText.textContent = text;
  ovBtn.textContent = button;
  overlay.dataset.accent = accent;
  overlay.hidden = false;
}

function start() {
  reset();
  state.mode = 'playing';
  overlay.hidden = true;
  beep(520, 0.08, 'triangle', 0.04);
}

function pause() {
  if (state.mode !== 'playing') return;
  state.mode = 'paused';
  showOverlay('JEDA', 'Istirahat sejenak. Tekan Spasi untuk melanjutkan.', 'Lanjutkan', 'cyan');
}

function resume() {
  if (state.mode !== 'paused') return;
  state.mode = 'playing';
  overlay.hidden = true;
}

function advanceLevel() {
  if (state.level >= LEVELS.length) return win();
  state.level++;
  const cfg = LEVELS[state.level - 1];
  state.mode = 'level';
  state.acc = 0;
  state.bonus = null;
  state.particles = [];
  state.shake = 0;
  state.flash = 0;
  state.foodCount = 0;
  state.stepMs = cfg.stepMs;
  setObstacles(cfg.obstacles);
  placeSnake();
  syncHud();
  beep(660, 0.1, 'triangle', 0.05);
  beep(990, 0.16, 'sine', 0.05);
  showOverlay(`LEVEL ${state.level}`, cfg.intro, `Mulai Level ${state.level}`, 'cyan');
}

function beginLevel() {
  if (state.mode !== 'level') return;
  state.mode = 'playing';
  overlay.hidden = true;
  state.acc = 0;
  beep(520, 0.08, 'triangle', 0.04);
}

function win() {
  state.mode = 'win';
  state.bonus = null;
  state.shake = 8;
  state.flash = 1;
  const colors = ['#ffd23f', '#5ef2ff', '#39ff88', '#8b5cf6'];
  for (let i = 0; i < 7; i++) {
    const cx = (Math.random() * GRID) | 0;
    const cy = (Math.random() * GRID) | 0;
    burst(cx, cy, colors[i % colors.length], 22);
  }
  const notes = [523, 659, 784, 1047];
  notes.forEach((f, i) => setTimeout(() => beep(f, 0.18, 'triangle', 0.06), i * 120));
  showOverlay('KAMU MENANG!', `Selamat! Semua level selesai dengan skor ${state.score}.`, 'Main Lagi', 'gold');
  syncHud();
}

function retryLevel() {
  const cfg = LEVELS[state.level - 1];
  state.mode = 'level';
  state.score = cfg.startScore;
  state.newBest = false;
  state.foodCount = 0;
  state.stepMs = cfg.stepMs;
  state.acc = 0;
  state.particles = [];
  state.shake = 0;
  state.flash = 0;
  placeSnake();
  syncHud();
  showOverlay(
    'GAME OVER',
    `Level ${state.level} gagal! Poin kembali ke ${cfg.startScore}. Coba lagi!`,
    'Coba Lagi',
    'gold'
  );
}

function die() {
  state.shake = 14;
  state.flash = 0;
  const head = state.snake[0];
  beep(220, 0.18, 'sawtooth', 0.07);
  beep(110, 0.32, 'sawtooth', 0.07);

  if (state.level > 1) {
    retryLevel();
    state.shake = 10;
    burst(head.x, head.y, '#ff5d7a', 34);
    return;
  }

  state.mode = 'over';
  burst(head.x, head.y, '#ff5d7a', 34);
  const message = state.newBest
    ? `Rekor baru! Skor ${state.score} di Level ${state.level}`
    : `Skor kamu ${state.score} di Level ${state.level}`;
  showOverlay('GAME OVER', message, 'Main Lagi', 'gold');
  syncHud();
}

function step() {
  if (state.queue.length) {
    const nd = state.queue.shift();
    if (!(nd.x === -state.dir.x && nd.y === -state.dir.y)) state.dir = nd;
  }

  const head = state.snake[0];
  let nx = head.x + state.dir.x;
  let ny = head.y + state.dir.y;
  if (nx < 0) nx += GRID;
  else if (nx >= GRID) nx -= GRID;
  if (ny < 0) ny += GRID;
  else if (ny >= GRID) ny -= GRID;

  const eatsFood = !!state.food && state.food.x === nx && state.food.y === ny;
  const eatsBonus = !!state.bonus && state.bonus.x === nx && state.bonus.y === ny;
  const grow = eatsFood || eatsBonus;

  if (state.obstacles.has(ny * GRID + nx)) return die();

  const limit = grow ? state.snake.length : state.snake.length - 1;
  for (let i = 0; i < limit; i++) {
    if (state.snake[i].x === nx && state.snake[i].y === ny) return die();
  }

  state.prev = state.snake.map((s) => ({ x: s.x, y: s.y }));
  state.snake.unshift({ x: nx, y: ny });
  if (!grow) state.snake.pop();

  if (eatsFood) {
    state.foodCount++;
    state.stepMs = Math.max(MIN_STEP, LEVELS[state.level - 1].stepMs - state.foodCount * 3);
    addScore(10);
    burst(nx, ny, '#39ff88');
    state.flash = 1;
    state.food = pickCell(occupiedSet());
    if (state.foodCount % BONUS_EVERY === 0 && !state.bonus) {
      const cell = pickCell(occupiedSet(state.food));
      if (cell) state.bonus = { x: cell.x, y: cell.y, ttl: BONUS_TTL };
    }
    beep(620 + Math.min(state.foodCount, 12) * 30, 0.07, 'triangle', 0.045);
  }

  if (eatsBonus) {
    addScore(50);
    burst(nx, ny, '#ffd23f', 26);
    state.flash = 1;
    state.shake = 9;
    state.bonus = null;
    beep(880, 0.1, 'triangle', 0.06);
    beep(1320, 0.14, 'sine', 0.05);
  }

  if (state.score >= LEVELS[state.level - 1].target) return advanceLevel();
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

function drawFood(f, isBonus) {
  if (!f) return;
  const cx = (f.x + 0.5) * CELL;
  const cy = (f.y + 0.5) * CELL;
  const pulse = 1 + Math.sin(state.time / 170 + (isBonus ? 1.3 : 0)) * 0.09;
  const color = isBonus ? '#ffd23f' : '#39ff88';

  let alpha = 1;
  if (isBonus && f.ttl < 2200) alpha = 0.5 + 0.5 * Math.abs(Math.sin(state.time / 80));

  ctx.save();
  ctx.globalAlpha = alpha;

  if (isBonus) {
    const frac = Math.max(0, Math.min(1, f.ttl / BONUS_TTL));
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = 'rgba(255, 210, 63, 0.18)';
    ctx.beginPath();
    ctx.arc(cx, cy, CELL * 0.45, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(cx, cy, CELL * 0.45, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
    ctx.stroke();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(state.time / 500);
    const s = CELL * 0.22 * pulse;
    ctx.shadowColor = color;
    ctx.shadowBlur = 18;
    const g = ctx.createLinearGradient(-s, -s, s, s);
    g.addColorStop(0, '#fff6c8');
    g.addColorStop(0.5, color);
    g.addColorStop(1, '#ff9d2e');
    ctx.fillStyle = g;
    traceRound(ctx, -s, -s, s * 2, s * 2, 3);
    ctx.fill();
    ctx.restore();
  } else {
    const r = CELL * 0.3 * pulse;
    ctx.shadowColor = color;
    ctx.shadowBlur = 18;
    const g = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.35, r * 0.08, cx, cy, r);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.3, '#b8ffd8');
    g.addColorStop(0.55, color);
    g.addColorStop(1, '#0b8f4f');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function wrappedDelta(to, from) {
  let d = to - from;
  if (d > GRID / 2) d -= GRID;
  else if (d < -GRID / 2) d += GRID;
  return d;
}

function wrappedCoords(v) {
  if (v < 0) return [v, v + GRID];
  if (v > GRID - 1) return [v, v - GRID];
  return [v];
}

function drawSnake(t) {
  const { snake, prev } = state;
  const n = snake.length;

  for (let i = n - 1; i >= 0; i--) {
    const cur = snake[i];
    const from = prev[Math.max(0, i - 1)] || cur;
    const wx = from.x + wrappedDelta(cur.x, from.x) * t;
    const wy = from.y + wrappedDelta(cur.y, from.y) * t;
    const k = n > 1 ? i / (n - 1) : 0;
    const hue = 184 + k * 80;
    const light = 66 - k * 12;
    const inset = i === 0 ? 1 : 1.7;
    const size = CELL - inset * 2;

    ctx.globalAlpha = 1 - k * 0.28;
    ctx.shadowColor = `hsl(${hue}, 100%, 62%)`;
    ctx.shadowBlur = i === 0 ? 18 : 9;
    ctx.fillStyle = `hsl(${hue}, 100%, ${light}%)`;

    for (const cx of wrappedCoords(wx)) {
      for (const cy of wrappedCoords(wy)) {
        traceRound(ctx, cx * CELL + inset, cy * CELL + inset, size, size, i === 0 ? 8 : 6);
        ctx.fill();
      }
    }
  }

  ctx.shadowBlur = 0;
  ctx.globalAlpha = 1;

  const head = snake[0];
  const hf = prev[0] || head;
  const hx = hf.x + wrappedDelta(head.x, hf.x) * t;
  const hy = hf.y + wrappedDelta(head.y, hf.y) * t;
  const d = state.dir;
  const px = -d.y;
  const py = d.x;

  for (const cx of wrappedCoords(hx)) {
    for (const cy of wrappedCoords(hy)) {
      const bx = (cx + 0.5) * CELL;
      const by = (cy + 0.5) * CELL;
      for (const side of [-1, 1]) {
        const ex = bx + d.x * 4.5 + px * 5 * side;
        const ey = by + d.y * 4.5 + py * 5 * side;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex, ey, 2.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#06121a';
        ctx.beginPath();
        ctx.arc(ex + d.x * 1.1, ey + d.y * 1.1, 1.35, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

function drawParticles() {
  if (!state.particles.length) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.shadowBlur = 0;
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * Math.max(0.1, p.life), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function draw() {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, SIZE, SIZE);

  ctx.strokeStyle = 'rgba(140, 170, 255, 0.055)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 1; i < GRID; i++) {
    const p = i * CELL + 0.5;
    ctx.moveTo(p, 0);
    ctx.lineTo(p, SIZE);
    ctx.moveTo(0, p);
    ctx.lineTo(SIZE, p);
  }
  ctx.stroke();

  ctx.save();
  if (state.shake > 0.3) {
    ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
  }

  if (obstacleLayer) ctx.drawImage(obstacleLayer, 0, 0, SIZE, SIZE);

  drawFood(state.food, false);
  drawFood(state.bonus, true);

  const t = state.mode === 'playing' || state.mode === 'paused'
    ? Math.min(state.acc / state.stepMs, 1)
    : 1;
  drawSnake(t);
  drawParticles();

  ctx.restore();

  if (state.flash > 0.01) {
    ctx.fillStyle = `rgba(190, 255, 235, ${0.07 * state.flash})`;
    ctx.fillRect(0, 0, SIZE, SIZE);
  }
}

function frame(now) {
  if (!state.last) state.last = now;
  const dt = Math.min(now - state.last, 80);
  state.last = now;
  state.time += dt;

  if (state.mode === 'playing') {
    state.acc += dt;
    let guard = 0;
    while (state.acc >= state.stepMs && state.mode === 'playing' && guard++ < 4) {
      state.acc -= state.stepMs;
      step();
    }
    if (state.mode === 'playing' && state.bonus) {
      state.bonus.ttl -= dt;
      if (state.bonus.ttl <= 0) state.bonus = null;
    }
  }

  state.shake = Math.max(0, state.shake - dt * 0.035);
  state.flash = Math.max(0, state.flash - dt * 0.004);
  updateParticles(dt);
  draw();
  requestAnimationFrame(frame);
}

const KEY_DIRS = {
  ArrowUp: { x: 0, y: -1 },
  KeyW: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  KeyS: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  KeyA: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  KeyD: { x: 1, y: 0 },
};

window.addEventListener('keydown', (e) => {
  const dir = KEY_DIRS[e.code];
  if (dir) {
    e.preventDefault();
    if (state.mode === 'menu' || state.mode === 'over' || state.mode === 'win') start();
    if (state.mode === 'playing') pushDir(dir);
    return;
  }

  if (e.code === 'Space' || e.code === 'Enter') {
    e.preventDefault();
    if (e.repeat) return;
    if (state.mode === 'menu' || state.mode === 'over' || state.mode === 'win') start();
    else if (state.mode === 'level') beginLevel();
    else if (state.mode === 'paused') resume();
    else if (state.mode === 'playing' && e.code === 'Space') pause();
    return;
  }

  if (e.code === 'Escape') {
    if (state.mode === 'playing') pause();
    else if (state.mode === 'paused') resume();
  }
});

let swipe = null;

canvas.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse') return;
  swipe = { id: e.pointerId, x: e.clientX, y: e.clientY };
});

canvas.addEventListener('pointerup', (e) => {
  if (!swipe || swipe.id !== e.pointerId) return;
  const dx = e.clientX - swipe.x;
  const dy = e.clientY - swipe.y;
  swipe = null;
  if (Math.hypot(dx, dy) < 22) return;
  const dir = Math.abs(dx) > Math.abs(dy)
    ? { x: Math.sign(dx), y: 0 }
    : { x: 0, y: Math.sign(dy) };
  if (state.mode === 'playing') pushDir(dir);
});

canvas.addEventListener('pointercancel', () => {
  swipe = null;
});

ovBtn.addEventListener('click', () => {
  ovBtn.blur();
  if (state.mode === 'paused') resume();
  else if (state.mode === 'level') beginLevel();
  else start();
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

reset();
state.mode = 'menu';
showOverlay(
  'SNAKE',
  'Capai 500 poin untuk ke Level 2, 1000 poin ke Level 3, dan 1500 poin untuk menang. Ular bisa menembus sisi papan — jangan tabrak rintangan atau tubuhmu sendiri.',
  'Mulai',
  'cyan'
);
requestAnimationFrame(frame);
