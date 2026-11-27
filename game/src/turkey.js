// Turkey Run — the player: a plucky brown turkey named Tilly.
// Physics: gravity + jump, a low slide, squash-and-stretch on landing,
// a run cycle that bobs the body, and a feather burst when hurt.
// Drawing is all canvas paths — no image files, so the game stays offline.
import { GROUND_Y, GRAVITY, JUMP_SPEED, SLIDE_TIME, TURKEY_X } from './config.js';

export function createTurkey() {
  return {
    x: TURKEY_X,
    y: GROUND_Y,
    vy: 0,
    grounded: true,
    sliding: false,
    slideTimer: 0,
    runTime: 0,
    squash: 0,
    hurtTimer: 0,
    blinkTimer: 0,
    // Collision box is smaller than the drawing on purpose: forgiving hits.
    width: 52,
    height: 56,
  };
}

export function turkeyJump(turkey) {
  if (!turkey.grounded) return false;
  turkey.vy = -JUMP_SPEED;
  turkey.grounded = false;
  turkey.sliding = false;
  turkey.slideTimer = 0;
  return true;
}

export function turkeySlide(turkey, held) {
  if (!turkey.grounded) return;
  if (held && !turkey.sliding) {
    turkey.sliding = true;
    turkey.slideTimer = SLIDE_TIME;
  }
}

export function turkeyHurt(turkey) {
  turkey.hurtTimer = 0.9;
  turkey.blinkTimer = 0.9;
}

export function updateTurkey(turkey, dt, slideHeld) {
  turkey.runTime += dt;
  if (turkey.hurtTimer > 0) turkey.hurtTimer -= dt;
  if (turkey.blinkTimer > 0) turkey.blinkTimer -= dt;
  if (turkey.squash > 0) turkey.squash = Math.max(0, turkey.squash - dt * 3);

  if (turkey.sliding) {
    turkey.slideTimer -= dt;
    if (turkey.slideTimer <= 0 || !slideHeld) turkey.sliding = false;
  }

  if (!turkey.grounded) {
    turkey.vy += GRAVITY * dt;
    turkey.y += turkey.vy * dt;
    if (turkey.y >= GROUND_Y) {
      turkey.y = GROUND_Y;
      turkey.vy = 0;
      turkey.grounded = true;
      turkey.squash = 0.35;
    }
  }
}

export function turkeyBox(t) {
  if (t.sliding) return { x: t.x - 30, y: t.y - 26, w: 64, h: 26 };
  return { x: t.x - 24, y: t.y - 54, w: 48, h: 54 };
}

export function drawTurkey(ctx, t) {
  const bob = t.grounded && !t.sliding ? Math.sin(t.runTime * 16) * 3 : 0;
  const squashY = 1 - t.squash * 0.25;
  const squashX = 1 + t.squash * 0.2;
  const blink = t.blinkTimer > 0 && Math.floor(t.blinkTimer * 14) % 2 === 0;

  ctx.save();
  ctx.translate(t.x, t.y + bob);
  ctx.scale(squashX, squashY);
  if (blink) ctx.globalAlpha = 0.35;

  const slide = t.sliding;
  const bodyY = slide ? -16 : -30;

  // Tail feathers: a fanned trio behind the body.
  ctx.fillStyle = '#8a5a2b';
  for (let i = -1; i <= 1; i++) {
    ctx.save();
    ctx.translate(-22, bodyY - 6);
    ctx.rotate(i * 0.5 - 0.4);
    ctx.beginPath();
    ctx.ellipse(-12, -8, 16, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#c98a3d';
  for (let i = -1; i <= 1; i++) {
    ctx.save();
    ctx.translate(-20, bodyY - 4);
    ctx.rotate(i * 0.5 - 0.4);
    ctx.beginPath();
    ctx.ellipse(-10, -6, 11, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Legs: two scrambling orange legs, tucked when sliding.
  ctx.strokeStyle = '#e8862e';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  const legSwing = t.grounded && !slide ? Math.sin(t.runTime * 16) * 8 : 0;
  ctx.beginPath();
  ctx.moveTo(-6, bodyY + 16);
  ctx.lineTo(-6 + legSwing, slide ? -2 : 0);
  ctx.moveTo(8, bodyY + 16);
  ctx.lineTo(8 - legSwing, slide ? -2 : 0);
  ctx.stroke();

  // Body: a plump brown oval.
  ctx.fillStyle = '#a06830';
  ctx.beginPath();
  ctx.ellipse(0, bodyY, slide ? 34 : 26, slide ? 15 : 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c98a3d';
  ctx.beginPath();
  ctx.ellipse(2, bodyY + 3, slide ? 26 : 19, slide ? 11 : 17, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wing.
  ctx.fillStyle = '#7a4a1e';
  ctx.beginPath();
  ctx.ellipse(-4, bodyY - 2, 14, 9, -0.4, 0, Math.PI * 2);
  ctx.fill();

  // Neck and head, stretched forward when sliding.
  const headX = slide ? 34 : 24;
  const headY = slide ? bodyY - 4 : bodyY - 30;
  ctx.strokeStyle = '#a06830';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(12, bodyY - 12);
  ctx.quadraticCurveTo(22, headY + 10, headX - 2, headY + 4);
  ctx.stroke();

  // Head.
  ctx.fillStyle = '#d97b6c';
  ctx.beginPath();
  ctx.arc(headX, headY, 10, 0, Math.PI * 2);
  ctx.fill();
  // Beak.
  ctx.fillStyle = '#f2a71b';
  ctx.beginPath();
  ctx.moveTo(headX + 6, headY - 2);
  ctx.lineTo(headX + 18, headY + 3);
  ctx.lineTo(headX + 6, headY + 7);
  ctx.closePath();
  ctx.fill();
  // Wattle.
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.ellipse(headX + 8, headY + 10, 4, 6, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // Eye: wide and worried.
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(headX + 3, headY - 3, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(headX + 5, headY - 3, 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
