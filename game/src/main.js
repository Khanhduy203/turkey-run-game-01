// Turkey Run — the game loop and state machine.
// States: 'title' -> 'playing' -> 'end' (caught or escaped), with a
// pause overlay on top of playing. Staging (?shot=...) renders one
// frozen frame for screenshots and never starts the loop.
// A debug handle (window.TURKEY_RUN) exposes the live state so the
// game can be play-tested from the browser console.
import {
  GROUND_Y, VIEW_H, VIEW_W,
} from './config.js';
import { makeRng, hashSeed } from './random.js';
import { createInput } from './input.js';
import {
  createTurkey, drawTurkey, turkeyHurt, turkeyJump, turkeySlide,
  updateTurkey,
} from './turkey.js';
import {
  createFarmer, drawFarmer, drawFarmerBubble, farmerLunge, farmerShout, farmerX, updateFarmer,
} from './farmer.js';
import {
  checkHits, createWorld, drawWorldField, updateWorld, worldEscaped, worldStage,
} from './world.js';
import {
  drawBackground, drawEnd, drawHud, drawPaused, drawTitle,
} from './render.js';
import { stageEndScene, stagePlayScene } from './shots.js';
import { ensureAudio, isMuted, sfx, startMusic, stopMusic, toggleMute } from './audio.js';

const params = new URLSearchParams(window.location.search);
const shotMode = params.get('shot');
const seedParam = params.get('seed');
const seed = seedParam ? parseInt(seedParam, 10) || 7 : hashSeed('turkey-run-' + new Date().toDateString());

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = createInput(canvas);

let state = 'title';
let paused = false;
let escaped = false;
let best = 0;
let turkey = createTurkey();
let farmer = createFarmer();
let world = createWorld(makeRng(seed));
let lastTime = performance.now();
let shoutCooldown = 0;

function resetRun() {
  turkey = createTurkey();
  farmer = createFarmer();
  world = createWorld(makeRng(seed + Math.floor(Math.random() * 100000)));
  state = 'playing';
  paused = false;
  escaped = false;
  shoutCooldown = 0;
  ensureAudio();
  sfx.gobble();
  startMusic();
}

function endRun(won) {
  escaped = won;
  state = 'end';
  stopMusic();
  if (world.score > best) best = world.score;
  if (won) sfx.escape();
  else sfx.caught();
}

function maybeShout(dt) {
  shoutCooldown -= dt;
  if (shoutCooldown > 0) return;
  if (world.gap < 0.3) {
    farmerShout(farmer, world.shouts[world.shoutIdx % world.shouts.length]);
    world.shoutIdx += 1;
    sfx.farmerShout();
    shoutCooldown = 4;
  } else if (world.gap < 0.55) {
    farmerShout(farmer, 'Get back here!');
    shoutCooldown = 6;
  }
}

function update(dt) {
  if (state !== 'playing' || paused) return;

  if (input.consumeJump()) {
    if (turkeyJump(turkey)) sfx.jump();
  }
  turkeySlide(turkey, input.slideHeld);

  const { speed } = updateWorld(world, turkey, dt);
  updateTurkey(turkey, dt, input.slideHeld);
  updateFarmer(farmer, dt, world.gap);
  maybeShout(dt);

  const result = checkHits(world, turkey);
  if (result === 'hit') {
    turkeyHurt(turkey);
    farmerLunge(farmer);
    sfx.hit();
    if (world.gap < 0.35) farmerShout(farmer, 'Almost got you!');
  } else if (result === 'caught') {
    farmerLunge(farmer);
    endRun(false);
    return;
  }
  if (world.lastCornAt && world.time - world.lastCornAt < 0.05) sfx.corn();
  if (worldEscaped(world)) {
    endRun(true);
  }
}

function render() {
  const stage = worldStage(world);
  drawBackground(ctx, stage, world.distanceM, world.time);
  const fx = farmerX(world.gap, turkey.x);
  // Farmer is drawn behind the turkey when far, in front when grabbing.
  if (world.gap > 0.08) drawFarmer(ctx, farmer, fx);
  drawWorldField(ctx, world);
  drawTurkey(ctx, turkey);
  drawFarmerBubble(ctx, farmer, fx);
  if (world.gap <= 0.08 && state !== 'title') drawFarmer(ctx, farmer, fx);
  if (state === 'playing') {
    drawHud(ctx, world, stage);
    if (paused) drawPaused(ctx);
  } else if (state === 'title') {
    drawTitle(ctx, world.time, best);
  } else if (state === 'end') {
    drawEnd(ctx, world, escaped, best);
  }
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (!shotMode) {
    // Space / Up / click also starts the run from the menus — the title
    // screen promises exactly that.
    if ((state === 'title' || state === 'end') && input.consumeJump()) resetRun();
    update(dt);
    // Title screen clock keeps the blink and clouds moving.
    if (state === 'title' || state === 'end') world.time += dt;
    render();
    requestAnimationFrame(frame);
  }
}

// Clicks and keys on menus.
input.on('enter', () => {
  if (state === 'title' || state === 'end') resetRun();
});
input.on('restart', () => {
  if (state === 'end' || state === 'playing') resetRun();
});
input.on('mute', () => {
  toggleMute();
});
input.on('pause', () => {
  if (state === 'playing') paused = !paused;
});

canvas.addEventListener('pointerdown', () => {
  ensureAudio();
  if (state === 'title' || state === 'end') resetRun();
});

// A click anywhere also counts as a jump while playing (input.js queues
// it), and the pointerdown handler above starts the run from menus.

// ---- Staged screenshot modes: render one frozen frame and stop. ----
function renderShot(kind) {
  if (kind === 'play' || kind === 'action') {
    state = 'playing';
    stagePlayScene(world, turkey, farmer);
    if (kind === 'action') {
      // Same mid-run grammar, later and tenser: the kitchen at night,
      // one life left, the farmer almost on Tilly's tail feathers.
      world.distanceM = 1150;
      world.score = 5210;
      world.corn = 14;
      world.lives = 1;
      world.gap = 0.22;
      world.dodged = 31;
      farmerShout(farmer, 'My dinner!');
      farmer.shoutTimer = 1.1;
    }
  } else if (kind === 'end') {
    state = 'end';
    escaped = false;
    stageEndScene(world, turkey, farmer);
    best = 3120;
  } else {
    state = 'title';
    world.time = 3.2;
    world.gap = 1; // Farmer waits off-screen until the run starts.
    turkey.runTime = 3.2;
    farmer.runTime = 3.2;
    best = 2840;
  }
  render();
}

window.TURKEY_RUN = {
  get state() { return state; },
  get paused() { return paused; },
  get escaped() { return escaped; },
  get world() { return world; },
  get turkey() { return turkey; },
  get best() { return best; },
  get muted() { return isMuted(); },
  reset: resetRun,
};

if (shotMode) {
  renderShot(shotMode);
} else {
  requestAnimationFrame(frame);
}

// Keep the page title honest about the game.
document.title = 'Turkey Run — The Great Thanksgiving Escape';
