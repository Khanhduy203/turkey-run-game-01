// Turkey Run — deterministic staging for screenshots.
// ?shot=start  -> the title screen, turkey and farmer posed on the field.
// ?shot=play   -> a mid-run moment: Tilly mid-jump over a fence, corn in
//                 the air, a knife falling, the farmer closing in behind.
// ?shot=end    -> the caught end screen with a finished run's numbers.
// ?seed=N      -> fixes the random stream behind the staged scene.
// Staged frames are frozen (no game loop advance) so every screenshot
// of the same URL is pixel-identical.
import { GROUND_Y } from './config.js';
import { drawCorn, drawHazard, spawnCorn, spawnHazard } from './hazards.js';

export function stagePlayScene(world, turkey, farmer) {
  // A believable mid-run: 640 m in, barn lane, some score on the board.
  world.distanceM = 640;
  world.score = 2840;
  world.corn = 9;
  world.lives = 2;
  world.gap = 0.45;
  world.dodged = 17;
  world.time = 12.4;

  turkey.y = GROUND_Y - 118;
  turkey.vy = -260;
  turkey.grounded = false;
  turkey.runTime = 12.4;

  const rng = world.rng;
  world.hazards = [
    spawnHazard(rng, 430, 'fence'),
    spawnHazard(rng, 700, 'oven'),
    spawnHazard(rng, 880, 'hay'),
  ];
  const knife = spawnHazard(rng, 560, 'knife');
  knife.y = 240;
  knife.vy = 500;
  world.hazards.push(knife);
  world.corns = [
    spawnCorn(rng, 380, 330),
    spawnCorn(rng, 414, 300),
    spawnCorn(rng, 448, 300),
    spawnCorn(rng, 482, 330),
    spawnCorn(rng, 760, 430),
    spawnCorn(rng, 796, 430),
  ];
  farmer.runTime = 12.4;
}

export function stageEndScene(world, turkey, farmer) {
  // A finished run: caught at 812 m with a respectable score.
  world.distanceM = 812;
  world.score = 3120;
  world.corn = 11;
  world.lives = 0;
  world.gap = 0.02;
  world.dodged = 23;
  world.time = 31.7;
  turkey.y = GROUND_Y;
  turkey.grounded = true;
  farmer.runTime = 31.7;
}

export function drawStagedField(ctx, world) {
  for (const h of world.hazards) drawHazard(ctx, h, world.time);
  for (const c of world.corns) drawCorn(ctx, c, world.time);
}
