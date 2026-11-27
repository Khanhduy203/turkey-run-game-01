// Turkey Run — hazards and pickups: the oven, the carving knife,
// the fence, the hay bale, and the corn that keeps the turkey going.
// Every hazard carries its own collision box and a `passed` flag so a
// clean dodge can be rewarded. Knives are telegraphed: a shadow and a
// glint appear on the ground before the blade drops.
import { GROUND_Y } from './config.js';
import { chance, range } from './random.js';

export function spawnHazard(rng, x, kind, stage) {
  if (kind === 'oven') {
    return { kind, x, y: GROUND_Y, w: 64, h: 92, passed: false, hit: false };
  }
  if (kind === 'knife') {
    return {
      kind, x, y: -40, w: 26, h: 64, vy: 0, state: 'falling',
      groundY: GROUND_Y, passed: false, hit: false, stuck: 0,
    };
  }
  if (kind === 'fence') {
    return { kind, x, y: GROUND_Y, w: 46, h: 58, passed: false, hit: false };
  }
  // hay bale
  return { kind, x, y: GROUND_Y, w: 58, h: 50, passed: false, hit: false };
}

export function pickHazardKind(rng, stage) {
  const roll = rng();
  if (roll < stage.ovenChance) return 'oven';
  if (roll < stage.ovenChance + stage.knifeChance) return 'knife';
  return chance(rng, 0.5) ? 'fence' : 'hay';
}

export function spawnCorn(rng, x, y) {
  return { x, y, taken: false, bob: range(rng, 0, Math.PI * 2) };
}

export function updateHazards(hazards, dt, speed) {
  for (const h of hazards) {
    h.x -= speed * dt;
    if (h.kind === 'knife' && h.state === 'falling') {
      h.vy += 2600 * dt;
      h.y += h.vy * dt;
      if (h.y + h.h >= h.groundY) {
        h.y = h.groundY - h.h;
        h.state = 'stuck';
        h.stuck = 0.9;
      }
    } else if (h.kind === 'knife' && h.state === 'stuck') {
      h.stuck -= dt;
      if (h.stuck <= 0) h.state = 'gone';
    }
  }
  return hazards.filter((h) => h.x > -120 && h.state !== 'gone');
}

export function hazardBox(h) {
  if (h.kind === 'oven') return { x: h.x - 26, y: h.y - 88, w: 52, h: 88 };
  if (h.kind === 'knife') {
    if (h.state !== 'stuck' && h.state !== 'falling') return null;
    return { x: h.x - 8, y: h.y, w: 16, h: h.h };
  }
  if (h.kind === 'fence') return { x: h.x - 19, y: h.y - 52, w: 38, h: 52 };
  return { x: h.x - 25, y: h.y - 44, w: 50, h: 44 }; // hay
}

export function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function drawHazard(ctx, h, time) {
  if (h.kind === 'oven') drawOven(ctx, h);
  else if (h.kind === 'knife') drawKnife(ctx, h, time);
  else if (h.kind === 'fence') drawFence(ctx, h);
  else drawHay(ctx, h);
}

function drawOven(ctx, h) {
  const x = h.x;
  const y = h.y;
  // Body: a squat black stove with a glowing door and a chimney.
  ctx.fillStyle = '#2b2b30';
  ctx.beginPath();
  ctx.roundRect(x - 32, y - 88, 64, 88, 6);
  ctx.fill();
  ctx.fillStyle = '#44444c';
  ctx.beginPath();
  ctx.roundRect(x - 32, y - 88, 64, 14, 6);
  ctx.fill();
  // Chimney.
  ctx.fillStyle = '#1e1e22';
  ctx.fillRect(x + 14, y - 108, 14, 22);
  // Glowing door: the turkey's worst nightmare.
  const glow = 0.55 + Math.sin(Date.now() / 300) * 0.15;
  ctx.fillStyle = `rgba(255, ${Math.floor(120 + glow * 60)}, 30, ${glow})`;
  ctx.beginPath();
  ctx.roundRect(x - 22, y - 62, 44, 40, 5);
  ctx.fill();
  ctx.strokeStyle = '#111';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x - 22, y - 62, 44, 40, 5);
  ctx.stroke();
  // Door handle + knobs.
  ctx.strokeStyle = '#bbb';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 18, y - 44);
  ctx.lineTo(x + 18, y - 44);
  ctx.stroke();
  ctx.fillStyle = '#e33';
  ctx.beginPath();
  ctx.arc(x - 14, y - 74, 4, 0, Math.PI * 2);
  ctx.arc(x + 14, y - 74, 4, 0, Math.PI * 2);
  ctx.fill();
  // Heat shimmer lines above the oven.
  ctx.strokeStyle = 'rgba(255,120,40,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const sx = x - 16 + i * 16;
    ctx.beginPath();
    ctx.moveTo(sx, y - 112);
    ctx.quadraticCurveTo(sx + 5, y - 122, sx, y - 132);
    ctx.stroke();
  }
}

function drawKnife(ctx, h, time) {
  // Warning shadow on the ground while it falls.
  if (h.state === 'falling') {
    ctx.fillStyle = 'rgba(200,30,30,0.35)';
    ctx.beginPath();
    ctx.ellipse(h.x, h.groundY + 4, 18, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c0392b';
    ctx.font = 'bold 20px Trebuchet MS, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', h.x, h.groundY - 8);
    ctx.textAlign = 'left';
  }
  const x = h.x;
  const y = h.y;
  const wobble = h.state === 'falling' ? Math.sin(time * 20 + x) * 2 : 0;
  ctx.save();
  ctx.translate(x + wobble, y);
  // Blade: a long silver triangle with a glint.
  const grad = ctx.createLinearGradient(-8, 0, 8, 0);
  grad.addColorStop(0, '#dfe6ee');
  grad.addColorStop(0.5, '#ffffff');
  grad.addColorStop(1, '#9aa5b1');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-9, 18);
  ctx.lineTo(0, 64);
  ctx.lineTo(9, 18);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7d8894';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Handle.
  ctx.fillStyle = '#5a2d12';
  ctx.beginPath();
  ctx.roundRect(-7, 0, 14, 20, 4);
  ctx.fill();
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(-7, 17, 14, 3);
  ctx.restore();
}

function drawFence(ctx, h) {
  const x = h.x;
  const y = h.y;
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(x - 22, y - 52, 6, 52);
  ctx.fillRect(x + 16, y - 52, 6, 52);
  ctx.fillStyle = '#a06830';
  ctx.fillRect(x - 26, y - 50, 52, 8);
  ctx.fillRect(x - 26, y - 30, 52, 8);
  ctx.fillStyle = '#c98a3d';
  ctx.beginPath();
  ctx.moveTo(x - 22, y - 52);
  ctx.lineTo(x - 19, y - 60);
  ctx.lineTo(x - 16, y - 52);
  ctx.moveTo(x + 16, y - 52);
  ctx.lineTo(x + 19, y - 60);
  ctx.lineTo(x + 22, y - 52);
  ctx.fill();
}

function drawHay(ctx, h) {
  const x = h.x;
  const y = h.y;
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(x, y - 24, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a67c1e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y - 24, 18, 0, Math.PI * 2);
  ctx.arc(x, y - 24, 10, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#b98a2e';
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * 18, y - 24 + Math.sin(a) * 18);
    ctx.lineTo(x + Math.cos(a) * 25, y - 24 + Math.sin(a) * 25);
    ctx.stroke();
  }
}

export function drawCorn(ctx, c, time) {
  const bobY = Math.sin(time * 4 + c.bob) * 4;
  const x = c.x;
  const y = c.y + bobY;
  // Husk leaves.
  ctx.fillStyle = '#5da24a';
  ctx.beginPath();
  ctx.ellipse(x - 8, y + 8, 7, 4, -0.6, 0, Math.PI * 2);
  ctx.ellipse(x + 8, y + 8, 7, 4, 0.6, 0, Math.PI * 2);
  ctx.fill();
  // Golden cob.
  ctx.fillStyle = '#f2c531';
  ctx.beginPath();
  ctx.ellipse(x, y, 9, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a41e';
  for (let r = -1; r <= 1; r++) {
    for (let col = -1; col <= 1; col++) {
      ctx.beginPath();
      ctx.arc(x + col * 5, y + r * 7, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
