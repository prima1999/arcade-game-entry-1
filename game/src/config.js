// Tuning table for Starlight Salvage. One place holds every number that
// shapes how the run feels, so balancing is a matter of editing here.

export const VIEW = {
  width: 960,
  height: 600,
  hudHeight: 54,
};

export const SHIP = {
  radius: 16,
  accel: 2600,
  maxSpeed: 340,
  drag: 3.2,
  startX: 480,
  startY: 420,
  shieldSeconds: 2.0,
  pulseRadius: 170,
  pulseCost: 34,
  pulseCooldown: 0.45,
  energyMax: 100,
  energyRegen: 16,
};

export const PODS = {
  radius: 13,
  baseValue: 10,
  spawnEvery: 0.85,
  driftMin: 26,
  driftMax: 60,
  maxOnScreen: 14,
  comboWindow: 3.0,
  comboCap: 5,
};

export const ROCKS = {
  spawnEvery: 1.5,
  speedMin: 55,
  speedMax: 130,
  speedPerWave: 16,
  radiusMin: 14,
  radiusMax: 32,
  maxOnScreen: 26,
};

export const MINES = {
  fromWave: 2,
  spawnEvery: 3.4,
  radius: 15,
  drift: 34,
  maxOnScreen: 6,
};

export const WAVES = {
  podsPerWave: 12,
  rockBonusPerWave: 1,
};

export const RULES = {
  startLives: 3,
  nearMissRange: 46,
  nearMissBonus: 5,
  waveClearBonus: 50,
};
