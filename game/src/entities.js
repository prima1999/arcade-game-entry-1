// The moving pieces: the salvage skiff, drifting pods, tumbling rocks,
// drifting mines and the spark bursts they leave behind.

import { VIEW, SHIP, PODS, ROCKS, MINES, WAVES } from './config.js';

export function makeShip() {
  return {
    x: SHIP.startX,
    y: SHIP.startY,
    vx: 0,
    vy: 0,
    angle: -Math.PI / 2,
    radius: SHIP.radius,
    shield: 0,
    energy: SHIP.energyMax,
    pulseTimer: 0,
    thrust: 0,
  };
}

export function makeStars(count) {
  const stars = [];
  for (let i = 0; i < count; i++) {
    stars.push({
      x: Math.random() * VIEW.width,
      y: Math.random() * VIEW.height,
      size: 0.6 + Math.random() * 1.8,
      depth: 0.25 + Math.random() * 0.75,
      twinkle: Math.random() * Math.PI * 2,
    });
  }
  return stars;
}

function edgeSpawn(radius) {
  const side = Math.floor(Math.random() * 4);
  if (side === 0) return { x: -radius, y: VIEW.hudHeight + Math.random() * (VIEW.height - VIEW.hudHeight) };
  if (side === 1) return { x: VIEW.width + radius, y: VIEW.hudHeight + Math.random() * (VIEW.height - VIEW.hudHeight) };
  if (side === 2) return { x: Math.random() * VIEW.width, y: VIEW.hudHeight - radius };
  return { x: Math.random() * VIEW.width, y: VIEW.height + radius };
}

function driftTowardCentre(x, y, speed) {
  const cx = VIEW.width / 2 + (Math.random() - 0.5) * 640;
  const cy = VIEW.height / 2 + (Math.random() - 0.5) * 380;
  const dx = cx - x;
  const dy = cy - y;
  const len = Math.hypot(dx, dy) || 1;
  return { vx: (dx / len) * speed, vy: (dy / len) * speed };
}

export function spawnPod() {
  const speed = PODS.driftMin + Math.random() * (PODS.driftMax - PODS.driftMin);
  const pos = edgeSpawn(PODS.radius + 6);
  const vel = driftTowardCentre(pos.x, pos.y, speed);
  return {
    kind: 'pod',
    x: pos.x,
    y: pos.y,
    vx: vel.vx,
    vy: vel.vy,
    radius: PODS.radius,
    spin: Math.random() * Math.PI * 2,
    spinSpeed: (Math.random() - 0.5) * 1.6,
    bob: Math.random() * Math.PI * 2,
    taken: false,
  };
}

export function spawnRock(wave) {
  const speed = ROCKS.speedMin + Math.random() * (ROCKS.speedMax - ROCKS.speedMin)
    + (wave - 1) * ROCKS.speedPerWave;
  const radius = ROCKS.radiusMin + Math.random() * (ROCKS.radiusMax - ROCKS.radiusMin);
  const pos = edgeSpawn(radius + 4);
  const vel = driftTowardCentre(pos.x, pos.y, speed);
  const points = 7 + Math.floor(Math.random() * 3);
  const bumps = [];
  for (let i = 0; i < points; i++) bumps.push(0.72 + Math.random() * 0.42);
  return {
    kind: 'rock',
    x: pos.x,
    y: pos.y,
    vx: vel.vx,
    vy: vel.vy,
    radius,
    spin: Math.random() * Math.PI * 2,
    spinSpeed: (Math.random() - 0.5) * 2.2,
    bumps,
    grazed: false,
  };
}

export function spawnMine(wave) {
  const pos = edgeSpawn(MINES.radius + 6);
  const vel = driftTowardCentre(pos.x, pos.y, MINES.drift + wave * 3);
  return {
    kind: 'mine',
    x: pos.x,
    y: pos.y,
    vx: vel.vx,
    vy: vel.vy,
    radius: MINES.radius,
    pulse: Math.random() * Math.PI * 2,
    grazed: false,
  };
}

export function spawnBurst(particles, x, y, colour, count, speed) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const v = speed * (0.3 + Math.random() * 0.9);
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * v,
      vy: Math.sin(angle) * v,
      life: 0.45 + Math.random() * 0.4,
      maxLife: 0.85,
      size: 1.5 + Math.random() * 2.5,
      colour,
    });
  }
}

export function waveOf(podsCollected) {
  return Math.floor(podsCollected / WAVES.podsPerWave) + 1;
}

export function rockCap(wave) {
  return Math.min(ROCKS.maxOnScreen, 8 + wave * WAVES.rockBonusPerWave);
}

export function mineCap(wave) {
  if (wave < MINES.fromWave) return 0;
  return Math.min(MINES.maxOnScreen, wave - 1);
}
