// Starlight Salvage: the game loop, the run state, and the rules that turn
// flying, collecting and dodging into a score.

import { VIEW, SHIP, PODS, ROCKS, MINES, RULES } from './config.js';
import { pointer, armInput, consumePulse, consumeStart, steerVector, wantsPause, wantsMute } from './input.js';
import { unlockAudio, toggleMute, playPickup, playPulse, playHit, playNearMiss, playWave, playGameOver } from './audio.js';
import { makeShip, makeStars, spawnPod, spawnRock, spawnMine, spawnBurst, waveOf, rockCap, mineCap } from './entities.js';
import { drawBackground, drawHud, drawShip, drawPod, drawRock, drawMine, drawParticles, drawPulseRing, drawTitle, drawPaused, drawGameOver } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const state = {
  mode: 'title',
  score: 0,
  lives: RULES.startLives,
  wave: 1,
  podsCollected: 0,
  nearMisses: 0,
  combo: 1,
  comboTimer: 0,
  energy: SHIP.energyMax,
  best: 0,
  paused: false,
};

const ship = makeShip();
const stars = makeStars(150);
let pods = [];
let rocks = [];
let mines = [];
let particles = [];
let podTimer = 0;
let rockTimer = 0;
let mineTimer = 0;
let pauseHeld = false;
let muteHeld = false;
let floaters = [];

// A read-only snapshot for automated play-testing; it never drives the game.
window.__salvage = {
  get mode() { return state.mode; },
  get score() { return state.score; },
  get lives() { return state.lives; },
  get wave() { return state.wave; },
  get pods() { return pods.length; },
  get rocks() { return rocks.length; },
  get podsCollected() { return state.podsCollected; },
  get combo() { return state.combo; },
  get energy() { return Math.round(state.energy); },
};

function resetRun() {
  state.score = 0;
  state.lives = RULES.startLives;
  state.wave = 1;
  state.podsCollected = 0;
  state.nearMisses = 0;
  state.combo = 1;
  state.comboTimer = 0;
  state.energy = SHIP.energyMax;
  state.paused = false;
  Object.assign(ship, makeShip());
  ship.shield = 1.5;
  pods = [];
  rocks = [];
  mines = [];
  particles = [];
  floaters = [];
  podTimer = 0.4;
  rockTimer = 1.2;
  mineTimer = 4;
  for (let i = 0; i < 3; i++) pods.push(spawnPod());
  for (let i = 0; i < 2; i++) rocks.push(spawnRock(1));
}

function startRun() {
  unlockAudio();
  resetRun();
  state.mode = 'playing';
}

function endRun() {
  state.mode = 'gameover';
  if (state.score > state.best) state.best = state.score;
  playGameOver();
  spawnBurst(particles, ship.x, ship.y, '#5ee6ff', 42, 260);
}

function damageShip() {
  if (ship.shield > 0 || state.mode !== 'playing') return;
  state.lives -= 1;
  state.combo = 1;
  state.comboTimer = 0;
  ship.shield = SHIP.shieldSeconds;
  playHit();
  spawnBurst(particles, ship.x, ship.y, '#ff6b60', 30, 240);
  if (state.lives <= 0) endRun();
}

function collectPod(pod) {
  pod.taken = true;
  state.podsCollected += 1;
  if (state.comboTimer > 0) {
    state.combo = Math.min(PODS.comboCap, state.combo + 1);
  } else {
    state.combo = 1;
  }
  state.comboTimer = PODS.comboWindow;
  const gained = PODS.baseValue * state.combo;
  state.score += gained;
  floaters.push({ x: pod.x, y: pod.y - 10, text: '+' + gained, life: 0.9, colour: '#ffd166' });
  playPickup(state.combo);
  spawnBurst(particles, pod.x, pod.y, '#ffb703', 10, 120);
  const nextWave = waveOf(state.podsCollected);
  if (nextWave > state.wave) {
    state.wave = nextWave;
    state.score += RULES.waveClearBonus;
    floaters.push({ x: VIEW.width / 2, y: 150, text: 'WAVE ' + state.wave + '  +' + RULES.waveClearBonus, life: 1.4, colour: '#3ee6a8' });
    playWave();
  }
}

function firePulse() {
  if (state.energy < SHIP.pulseCost || ship.pulseTimer > 0) return;
  state.energy -= SHIP.pulseCost;
  ship.pulseTimer = SHIP.pulseCooldown;
  playPulse();
  for (const pod of pods) {
    const dx = ship.x - pod.x;
    const dy = ship.y - pod.y;
    const dist = Math.hypot(dx, dy);
    if (dist < SHIP.pulseRadius && dist > 1) {
      pod.vx += (dx / dist) * 420;
      pod.vy += (dy / dist) * 420;
    }
  }
}

function steerShip(dt) {
  const stick = steerVector();
  let ax = stick.x * SHIP.accel;
  let ay = stick.y * SHIP.accel;
  if (stick.x === 0 && stick.y === 0 && pointer.active) {
    const dx = pointer.x - ship.x;
    const dy = pointer.y - ship.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 14) {
      ax = (dx / dist) * SHIP.accel * Math.min(1, dist / 120);
      ay = (dy / dist) * SHIP.accel * Math.min(1, dist / 120);
    }
  }
  ship.vx += ax * dt;
  ship.vy += ay * dt;
  const dragFactor = Math.max(0, 1 - SHIP.drag * dt);
  ship.vx *= dragFactor;
  ship.vy *= dragFactor;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > SHIP.maxSpeed) {
    ship.vx = (ship.vx / speed) * SHIP.maxSpeed;
    ship.vy = (ship.vy / speed) * SHIP.maxSpeed;
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  ship.x = Math.max(ship.radius, Math.min(VIEW.width - ship.radius, ship.x));
  ship.y = Math.max(VIEW.hudHeight + ship.radius, Math.min(VIEW.height - ship.radius, ship.y));
  ship.thrust = Math.hypot(ax, ay) / SHIP.accel;
  if (speed > 40) ship.angle = Math.atan2(ship.vy, ship.vx);
  if (ship.shield > 0) ship.shield -= dt;
  if (ship.pulseTimer > 0) ship.pulseTimer -= dt;
  state.energy = Math.min(SHIP.energyMax, state.energy + SHIP.energyRegen * dt);
}

function moveDrifters(list, dt) {
  for (const item of list) {
    item.x += item.vx * dt;
    item.y += item.vy * dt;
    if (item.spinSpeed !== undefined) item.spin += item.spinSpeed * dt;
    if (item.pulse !== undefined) item.pulse += dt;
    if (item.bob !== undefined) item.bob += dt;
  }
}

function offScreen(item, margin) {
  return item.x < -margin || item.x > VIEW.width + margin
    || item.y < VIEW.hudHeight - margin || item.y > VIEW.height + margin;
}

function checkCollisions() {
  for (const pod of pods) {
    if (pod.taken) continue;
    const dist = Math.hypot(pod.x - ship.x, pod.y - ship.y);
    if (dist < pod.radius + ship.radius - 4) collectPod(pod);
  }
  for (const rock of rocks) {
    const dist = Math.hypot(rock.x - ship.x, rock.y - ship.y);
    if (dist < rock.radius + ship.radius - 4) {
      damageShip();
      rock.x += (rock.x - ship.x) * 0.6;
      rock.y += (rock.y - ship.y) * 0.6;
    } else if (!rock.grazed && dist < rock.radius + ship.radius + RULES.nearMissRange) {
      rock.grazed = true;
      state.nearMisses += 1;
      state.score += RULES.nearMissBonus;
      floaters.push({ x: ship.x, y: ship.y - 26, text: 'CLOSE! +' + RULES.nearMissBonus, life: 0.8, colour: '#5ee6ff' });
      playNearMiss();
    }
  }
  for (const mine of mines) {
    const dist = Math.hypot(mine.x - ship.x, mine.y - ship.y);
    if (dist < mine.radius + ship.radius - 4) {
      damageShip();
      mine.x += (mine.x - ship.x) * 0.8;
      mine.y += (mine.y - ship.y) * 0.8;
    } else if (!mine.grazed && dist < mine.radius + ship.radius + RULES.nearMissRange) {
      mine.grazed = true;
      state.nearMisses += 1;
      state.score += RULES.nearMissBonus;
      playNearMiss();
    }
  }
}

function update(dt) {
  if (state.comboTimer > 0) {
    state.comboTimer -= dt;
    if (state.comboTimer <= 0) state.combo = 1;
  }

  podTimer -= dt;
  if (podTimer <= 0 && pods.length < PODS.maxOnScreen) {
    pods.push(spawnPod());
    podTimer = PODS.spawnEvery * (0.7 + Math.random() * 0.6);
  }
  rockTimer -= dt;
  if (rockTimer <= 0 && rocks.length < rockCap(state.wave)) {
    rocks.push(spawnRock(state.wave));
    rockTimer = ROCKS.spawnEvery * (0.75 + Math.random() * 0.5);
  }
  mineTimer -= dt;
  if (mineTimer <= 0 && mines.length < mineCap(state.wave)) {
    mines.push(spawnMine(state.wave));
    mineTimer = MINES.spawnEvery * (0.8 + Math.random() * 0.4);
  }

  steerShip(dt);
  moveDrifters(pods, dt);
  moveDrifters(rocks, dt);
  moveDrifters(mines, dt);
  pods = pods.filter((p) => !p.taken && !offScreen(p, 60));
  rocks = rocks.filter((r) => !offScreen(r, 80));
  mines = mines.filter((m) => !offScreen(m, 80));
  checkCollisions();

  for (const p of particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.98;
    p.vy *= 0.98;
  }
  particles = particles.filter((p) => p.life > 0);
  for (const f of floaters) {
    f.y -= 34 * dt;
    f.life -= dt;
  }
  floaters = floaters.filter((f) => f.life > 0);
}

function render(time) {
  drawBackground(ctx, stars, time);
  if (state.mode === 'title') {
    for (const pod of pods) drawPod(ctx, pod, time);
    for (const rock of rocks) drawRock(ctx, rock);
    drawShip(ctx, ship, time);
    drawTitle(ctx, state.best);
    return;
  }
  for (const pod of pods) drawPod(ctx, pod, time);
  for (const rock of rocks) drawRock(ctx, rock);
  for (const mine of mines) drawMine(ctx, mine, time);
  drawParticles(ctx, particles, 1 / 60);
  drawPulseRing(ctx, ship);
  if (state.mode !== 'gameover') drawShip(ctx, ship, time);
  drawHud(ctx, { score: state.score, lives: state.lives, wave: state.wave, podsCollected: state.podsCollected, combo: state.combo, energy: state.energy });
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const f of floaters) {
    ctx.globalAlpha = Math.max(0, f.life);
    ctx.fillStyle = f.colour;
    ctx.font = 'bold 15px monospace';
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.restore();
  if (state.mode === 'gameover') drawGameOver(ctx, state);
  if (state.paused) drawPaused(ctx);
}

function frame(now) {
  const time = now / 1000;
  const dt = Math.min(0.033, (now - (frame.last || now)) / 1000 || 0.016);
  frame.last = now;

  const pausePressed = wantsPause();
  if (pausePressed && !pauseHeld && state.mode === 'playing') {
    state.paused = !state.paused;
  }
  pauseHeld = pausePressed;
  const mutePressed = wantsMute();
  if (mutePressed && !muteHeld) toggleMute();
  muteHeld = mutePressed;

  if (consumeStart()) {
    unlockAudio();
    if (state.mode === 'title' || state.mode === 'gameover') startRun();
  }
  if (state.mode === 'playing' && !state.paused) {
    if (consumePulse() || pointer.pressed) firePulse();
    update(dt);
  } else {
    consumePulse();
  }

  // The title screen idles with a few drifters so it already looks alive.
  if (state.mode === 'title') {
    moveDrifters(pods, dt);
    moveDrifters(rocks, dt);
    pods = pods.filter((p) => !offScreen(p, 60));
    rocks = rocks.filter((r) => !offScreen(r, 80));
    if (pods.length < 4) pods.push(spawnPod());
    if (rocks.length < 3) rocks.push(spawnRock(1));
    ship.angle += dt * 0.4;
  }

  render(time);
  requestAnimationFrame(frame);
}

armInput(canvas);
resetRun();
state.mode = 'title';
requestAnimationFrame(frame);
