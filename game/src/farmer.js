// Turkey Run — the farmer: tall, red-cheeked, and always closing in.
// He runs behind the turkey at a distance set by the chase gap:
// the gap shrinks on every stumble and grows on clean running, so the
// player can SEE the danger coming instead of being caught by surprise.
// When the gap is low he lunges; when it is high he lags and shouts.
import { GROUND_Y } from './config.js';

export function createFarmer() {
  return {
    runTime: 0,
    lunge: 0,
    shoutTimer: 0,
    shoutText: '',
  };
}

export function updateFarmer(farmer, dt, gap) {
  farmer.runTime += dt;
  if (farmer.lunge > 0) farmer.lunge = Math.max(0, farmer.lunge - dt * 2.5);
  if (farmer.shoutTimer > 0) farmer.shoutTimer -= dt;
}

// gap 0..1 maps to a screen position: gap 1 = far behind, off-screen
// left; gap 0 = right on top of the turkey, about to grab it.
export function farmerX(gap, turkeyX) {
  return turkeyX - 40 - gap * 330;
}

export function farmerLunge(farmer) {
  farmer.lunge = 1;
}

export function farmerShout(farmer, text) {
  farmer.shoutText = text;
  farmer.shoutTimer = 1.1;
}

export function drawFarmer(ctx, farmer, x) {
  const bob = Math.sin(farmer.runTime * 13) * 3;
  const lunge = farmer.lunge * 26;
  ctx.save();
  ctx.translate(x + lunge, GROUND_Y + bob);

  // Legs: denim, mid-stride.
  const swing = Math.sin(farmer.runTime * 13) * 12;
  ctx.strokeStyle = '#3a5a8c';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -52);
  ctx.lineTo(-4 + swing, 0);
  ctx.moveTo(6, -52);
  ctx.lineTo(6 - swing, 0);
  ctx.stroke();

  // Body: red plaid shirt.
  ctx.fillStyle = '#b8322a';
  ctx.beginPath();
  ctx.roundRect(-16, -96, 34, 48, 8);
  ctx.fill();
  ctx.strokeStyle = '#7e1f18';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-16, -80);
  ctx.lineTo(18, -80);
  ctx.moveTo(-16, -64);
  ctx.lineTo(18, -64);
  ctx.moveTo(1, -96);
  ctx.lineTo(1, -48);
  ctx.stroke();

  // Overalls straps.
  ctx.strokeStyle = '#3a5a8c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-8, -96);
  ctx.lineTo(-8, -48);
  ctx.moveTo(10, -96);
  ctx.lineTo(10, -48);
  ctx.stroke();

  // Arms reaching forward, grabbing for the turkey.
  const reach = Math.sin(farmer.runTime * 13) * 6;
  ctx.strokeStyle = '#e8b88a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(14, -88);
  ctx.lineTo(38, -72 + reach);
  ctx.moveTo(14, -78);
  ctx.lineTo(36, -58 - reach);
  ctx.stroke();
  // Hands.
  ctx.fillStyle = '#e8b88a';
  ctx.beginPath();
  ctx.arc(40, -72 + reach, 6, 0, Math.PI * 2);
  ctx.arc(38, -58 - reach, 6, 0, Math.PI * 2);
  ctx.fill();

  // Head with straw hat.
  ctx.fillStyle = '#e8b88a';
  ctx.beginPath();
  ctx.arc(2, -108, 13, 0, Math.PI * 2);
  ctx.fill();
  // Moustache and angry brows.
  ctx.fillStyle = '#5a3a1a';
  ctx.beginPath();
  ctx.ellipse(2, -101, 8, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5a3a1a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-6, -114);
  ctx.lineTo(0, -112);
  ctx.moveTo(10, -114);
  ctx.lineTo(4, -112);
  ctx.stroke();
  // Eyes.
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(-3, -110, 2, 0, Math.PI * 2);
  ctx.arc(7, -110, 2, 0, Math.PI * 2);
  ctx.fill();
  // Straw hat.
  ctx.fillStyle = '#e8c85a';
  ctx.beginPath();
  ctx.ellipse(2, -118, 24, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(2, -122, 13, 8, 0, Math.PI, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

// The shout bubble is drawn separately, after the turkey, so the
// turkey never covers the farmer's words when he is right behind it.
export function drawFarmerBubble(ctx, farmer, x) {
  if (farmer.shoutTimer <= 0) return;
  ctx.save();
  ctx.font = 'bold 17px Trebuchet MS, sans-serif';
  const w = ctx.measureText(farmer.shoutText).width + 18;
  const bx = x - 10;
  const by = GROUND_Y - 168;
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.strokeStyle = '#7e1f18';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(bx, by, w, 28, 9);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx + 14, by + 28);
  ctx.lineTo(bx + 22, by + 40);
  ctx.lineTo(bx + 28, by + 28);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7e1f18';
  ctx.fillText(farmer.shoutText, bx + 9, by + 20);
  ctx.restore();
}
