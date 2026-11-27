// Turkey Run — the world: distance, score, lives, spawning and hits.
// The world owns the run's state machine data: how far Tilly has run,
// what is on the field, and what happens when things collide. The main
// loop only calls updateWorld and reads the result.
import {
  CORN_SCORE, ESCAPE_DISTANCE_M, GAP_CORN_GAIN, GAP_HIT_LOSS,
  GAP_MAX, GAP_RECOVER_PER_SEC, METER_SCORE, METERS_PER_PIXEL,
  START_LIVES, speedFor, stageFor,
} from './config.js';
import { chance, range } from './random.js';
import {
  boxesOverlap, drawCorn, drawHazard, hazardBox, pickHazardKind,
  spawnCorn, spawnHazard, updateHazards,
} from './hazards.js';
import { turkeyBox } from './turkey.js';

export function createWorld(rng) {
  return {
    rng,
    distanceM: 0,
    score: 0,
    scoreAcc: 0, // fractional distance points, banked until they make 1
    corn: 0,
    lives: START_LIVES,
    gap: 0.62,
    hazards: [],
    corns: [],
    particles: [],
    spawnTimer: 0.9,
    time: 0,
    dodged: 0,
    shouts: ['Come back here!', 'Thanksgiving needs you!', 'My dinner!'],
    shoutIdx: 0,
  };
}

export function worldSpeed(world) {
  return speedFor(world.distanceM);
}

export function worldStage(world) {
  return stageFor(world.distanceM);
}

export function addParticles(world, x, y, color, n, spread) {
  for (let i = 0; i < n; i++) {
    world.particles.push({
      x, y,
      vx: (world.rng() - 0.5) * (spread || 260),
      vy: -world.rng() * 260 - 40,
      life: 0.5 + world.rng() * 0.5,
      maxLife: 1,
      color,
      size: 2 + world.rng() * 4,
    });
  }
}

function spawnPattern(world) {
  const stage = worldStage(world);
  const rng = world.rng;
  const x = 1000 + range(rng, 0, 120);
  const kind = pickHazardKind(rng, stage);
  world.hazards.push(spawnHazard(rng, x, kind, stage));
  // Corn trails reward the jump arc over a fence or hay bale.
  if (kind === 'fence' || kind === 'hay') {
    const baseY = 380 - range(rng, 0, 40);
    for (let i = 0; i < 3; i++) {
      world.corns.push(spawnCorn(rng, x - 30 + i * 34, baseY - Math.abs(i - 1) * 26));
    }
  } else if (chance(rng, 0.55)) {
    // A low corn line on open ground, or a high one for a jump.
    const high = chance(rng, 0.4);
    const y = high ? 330 : 430;
    for (let i = 0; i < 4; i++) world.corns.push(spawnCorn(rng, x + i * 36, y));
  }
  const [lo, hi] = stage.spawnEvery;
  world.spawnTimer = range(rng, lo, hi);
}

export function updateWorld(world, turkey, dt) {
  world.time += dt;
  const speed = worldSpeed(world);
  const before = world.distanceM;
  world.distanceM += speed * dt * METERS_PER_PIXEL;
  // Bank fractional points: flooring per frame would drop ~0.5 pts
  // every frame and the distance score would never grow.
  world.scoreAcc += (world.distanceM - before) * METER_SCORE;
  const whole = Math.floor(world.scoreAcc);
  world.score += whole;
  world.scoreAcc -= whole;
  world.gap = Math.min(GAP_MAX, world.gap + GAP_RECOVER_PER_SEC * dt);

  world.spawnTimer -= dt;
  if (world.spawnTimer <= 0) spawnPattern(world);

  world.hazards = updateHazards(world.hazards, dt, speed);
  for (const c of world.corns) c.x -= speed * dt;
  world.corns = world.corns.filter((c) => c.x > -30 && !c.taken);

  // Particles.
  for (const p of world.particles) {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 700 * dt;
  }
  world.particles = world.particles.filter((p) => p.life > 0);

  // Corn pickups.
  const box = turkeyBox(turkey);
  for (const c of world.corns) {
    if (!c.taken && boxesOverlap(box, { x: c.x - 12, y: c.y - 16, w: 24, h: 32 })) {
      c.taken = true;
      world.corn += 1;
      world.score += CORN_SCORE;
      world.gap = Math.min(GAP_MAX, world.gap + GAP_CORN_GAIN);
      addParticles(world, c.x, c.y, '#f2c531', 8, 160);
      world.lastCornAt = world.time;
    }
  }

  // Clean dodges: a hazard fully behind the turkey counts as dodged.
  for (const h of world.hazards) {
    if (!h.passed && !h.hit && h.x + 40 < turkey.x - 30) {
      h.passed = true;
      world.dodged += 1;
      world.score += 10;
    }
  }

  return { speed, stage: worldStage(world) };
}

// Returns 'hit' | 'caught' | null. A hit costs a life, knocks the
// farmer closer and throws feathers; the third hit ends the run.
export function checkHits(world, turkey) {
  if (turkey.blinkTimer > 0) return null;
  const box = turkeyBox(turkey);
  for (const h of world.hazards) {
    if (h.hit) continue;
    const hb = hazardBox(h);
    if (!hb) continue;
    if (boxesOverlap(box, hb)) {
      h.hit = true;
      world.lives -= 1;
      world.gap = Math.max(0, world.gap - GAP_HIT_LOSS);
      addParticles(world, turkey.x, turkey.y - 30, '#a06830', 16, 320);
      addParticles(world, turkey.x, turkey.y - 30, '#ffffff', 8, 200);
      if (world.lives <= 0 || world.gap <= 0) return 'caught';
      return 'hit';
    }
  }
  if (world.gap <= 0) return 'caught';
  return null;
}

export function worldEscaped(world) {
  return world.distanceM >= ESCAPE_DISTANCE_M;
}

export function drawWorldField(ctx, world) {
  for (const h of world.hazards) drawHazard(ctx, h, world.time);
  for (const c of world.corns) drawCorn(ctx, c, world.time);
  for (const p of world.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
