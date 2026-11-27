// Turkey Run — tuning constants and stage definitions.
// One place holds every number the rest of the game balances against,
// so difficulty can be retuned without touching game logic.
export const VIEW_W = 960;
export const VIEW_H = 540;
export const GROUND_Y = 470;
export const TURKEY_X = 210;
export const GRAVITY = 2400;
export const JUMP_SPEED = 860;
export const SLIDE_TIME = 0.55;
export const BASE_SPEED = 300;
export const MAX_SPEED = 620;
export const ESCAPE_DISTANCE_M = 1500;
export const METERS_PER_PIXEL = 0.055;
export const START_LIVES = 3;
export const CORN_SCORE = 50;
export const METER_SCORE = 2;

// Farmer gap: the chase meter. 1.0 = turkey far ahead, 0 = caught.
export const GAP_START = 0.62;
export const GAP_HIT_LOSS = 0.22;
export const GAP_CORN_GAIN = 0.03;
export const GAP_RECOVER_PER_SEC = 0.012;
export const GAP_MAX = 1.0;

// Stages: the run travels farmyard -> barn lane -> farmhouse kitchen.
export const STAGES = [
  {
    id: 'farmyard',
    name: 'THE FARMYARD',
    fromM: 0,
    skyTop: '#7ec8ee',
    skyBottom: '#dff3c8',
    sun: '#ffd94d',
    hillFar: '#8fc97e',
    hillNear: '#6db35f',
    ground: '#c98f4e',
    groundDark: '#a96f35',
    spawnEvery: [1.05, 1.7],
    knifeChance: 0.16,
    ovenChance: 0.10,
  },
  {
    id: 'barnlane',
    name: 'THE BARN LANE',
    fromM: 500,
    skyTop: '#f2a35e',
    skyBottom: '#ffe3a1',
    sun: '#ff8c42',
    hillFar: '#b98a4e',
    hillNear: '#8a5f33',
    ground: '#b57a3e',
    groundDark: '#8f5c28',
    spawnEvery: [0.85, 1.45],
    knifeChance: 0.26,
    ovenChance: 0.16,
  },
  {
    id: 'kitchen',
    name: 'THE FARMHOUSE KITCHEN',
    fromM: 1000,
    skyTop: '#3d2b52',
    skyBottom: '#7a4a6b',
    sun: '#ffd9a0',
    hillFar: '#5a3a5e',
    hillNear: '#452a4a',
    ground: '#6e4a35',
    groundDark: '#54371f',
    spawnEvery: [0.7, 1.25],
    knifeChance: 0.34,
    ovenChance: 0.26,
  },
];

export function stageFor(distanceM) {
  let stage = STAGES[0];
  for (const s of STAGES) if (distanceM >= s.fromM) stage = s;
  return stage;
}

export function speedFor(distanceM) {
  const t = Math.min(1, distanceM / ESCAPE_DISTANCE_M);
  return BASE_SPEED + (MAX_SPEED - BASE_SPEED) * t;
}
