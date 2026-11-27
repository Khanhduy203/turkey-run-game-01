// Turkey Run — all the painting: parallax farm scenery per stage,
// the HUD (score, distance, lives, farmer meter), and the title and
// end screens. The game logic never draws; this file never decides.
import { GROUND_Y, VIEW_H, VIEW_W, ESCAPE_DISTANCE_M } from './config.js';

function sky(ctx, stage) {
  const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  g.addColorStop(0, stage.skyTop);
  g.addColorStop(1, stage.skyBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
  // Sun / moon.
  ctx.fillStyle = stage.sun;
  ctx.beginPath();
  ctx.arc(820, 84, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.arc(820, 84, 48, 0, Math.PI * 2);
  ctx.fill();
}

function hills(ctx, stage, offset, color, baseY, amp) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW_W; x += 20) {
    const y = baseY + Math.sin((x + offset) * 0.008) * amp;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(VIEW_W, GROUND_Y);
  ctx.closePath();
  ctx.fill();
}

function clouds(ctx, offset, color) {
  ctx.fillStyle = color;
  for (let i = 0; i < 4; i++) {
    const x = ((i * 280 + offset) % 1100) - 80;
    const y = 60 + (i % 2) * 46;
    ctx.beginPath();
    ctx.ellipse(x, y, 44, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 30, y + 6, 34, 13, 0, 0, Math.PI * 2);
    ctx.ellipse(x - 32, y + 7, 30, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function farmhouse(ctx, x, stage) {
  // A little red barn that drifts past in the farmyard and barn lane.
  ctx.fillStyle = '#a83c2a';
  ctx.fillRect(x, GROUND_Y - 120, 130, 120);
  ctx.fillStyle = '#7e2a1c';
  ctx.beginPath();
  ctx.moveTo(x - 10, GROUND_Y - 118);
  ctx.lineTo(x + 65, GROUND_Y - 165);
  ctx.lineTo(x + 140, GROUND_Y - 118);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 65, GROUND_Y - 118);
  ctx.lineTo(x + 65, GROUND_Y - 30);
  ctx.moveTo(x + 22, GROUND_Y - 75);
  ctx.lineTo(x + 108, GROUND_Y - 75);
  ctx.stroke();
  ctx.fillStyle = '#5a2d12';
  ctx.beginPath();
  ctx.roundRect(x + 48, GROUND_Y - 58, 34, 58, 4);
  ctx.fill();
}

function kitchenWindow(ctx, x) {
  // A warm farmhouse window for the kitchen stage.
  ctx.fillStyle = '#2c1e33';
  ctx.fillRect(x, GROUND_Y - 150, 150, 150);
  ctx.fillStyle = '#ffca6a';
  ctx.beginPath();
  ctx.roundRect(x + 20, GROUND_Y - 130, 110, 90, 8);
  ctx.fill();
  ctx.strokeStyle = '#2c1e33';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 75, GROUND_Y - 130);
  ctx.lineTo(x + 75, GROUND_Y - 40);
  ctx.moveTo(x + 20, GROUND_Y - 85);
  ctx.lineTo(x + 130, GROUND_Y - 85);
  ctx.stroke();
}

function ground(ctx, stage, offset) {
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = stage.groundDark;
  ctx.fillRect(0, GROUND_Y, VIEW_W, 6);
  // Scrolling tufts and pebbles.
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let i = 0; i < 14; i++) {
    const x = ((i * 97 + offset) % 1050) - 40;
    const y = GROUND_Y + 18 + ((i * 53) % 44);
    ctx.beginPath();
    ctx.ellipse(x, y, 10, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawBackground(ctx, stage, distanceM, time) {
  sky(ctx, stage);
  clouds(ctx, -distanceM * 4, 'rgba(255,255,255,0.85)');
  hills(ctx, stage, -distanceM * 10, stage.hillFar, GROUND_Y - 70, 22);
  hills(ctx, stage, -distanceM * 22, stage.hillNear, GROUND_Y - 34, 16);
  if (stage.id === 'kitchen') {
    kitchenWindow(ctx, 700 - ((distanceM * 60) % 1100), stage);
    kitchenWindow(ctx, 180 - ((distanceM * 60 + 500) % 1100), stage);
  } else {
    farmhouse(ctx, 640 - ((distanceM * 30) % 1300), stage);
    farmhouse(ctx, 120 - ((distanceM * 30 + 700) % 1300), stage);
  }
  ground(ctx, stage, -distanceM * 60);
  // Running dust puffs near the turkey's feet.
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  for (let i = 0; i < 3; i++) {
    const px = 176 + Math.sin(time * 9 + i * 2) * 6 - i * 8;
    ctx.beginPath();
    ctx.arc(px, GROUND_Y + 2 - i * 2, 4 + i, 0, Math.PI * 2);
    ctx.fill();
  }
}

function hearts(ctx, lives) {
  for (let i = 0; i < 3; i++) {
    const x = 24 + i * 34;
    const y = 30;
    ctx.fillStyle = i < lives ? '#e63946' : 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.moveTo(x, y + 8);
    ctx.bezierCurveTo(x - 12, y - 4, x - 6, y - 12, x, y - 4);
    ctx.bezierCurveTo(x + 6, y - 12, x + 12, y - 4, x, y + 8);
    ctx.fill();
  }
}

export function drawHud(ctx, world, stage) {
  // Top bar.
  ctx.fillStyle = 'rgba(20,16,12,0.55)';
  ctx.beginPath();
  ctx.roundRect(10, 8, VIEW_W - 20, 52, 12);
  ctx.fill();

  hearts(ctx, world.lives);

  ctx.fillStyle = '#fff';
  ctx.font = 'bold 22px Trebuchet MS, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE ${world.score}`, 130, 36);
  ctx.font = 'bold 17px Trebuchet MS, sans-serif';
  ctx.fillStyle = '#ffd94d';
  ctx.fillText(`CORN ${world.corn}  •  ${Math.floor(world.distanceM)} m / ${ESCAPE_DISTANCE_M} m`, 130, 54);

  // Stage name, right side.
  ctx.textAlign = 'right';
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 18px Trebuchet MS, sans-serif';
  ctx.fillText(stage.name, VIEW_W - 24, 34);
  // Escape progress bar.
  const barW = 220;
  const bx = VIEW_W - 24 - barW;
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  ctx.beginPath();
  ctx.roundRect(bx, 42, barW, 9, 5);
  ctx.fill();
  ctx.fillStyle = '#7ed957';
  ctx.beginPath();
  ctx.roundRect(bx, 42, barW * Math.min(1, world.distanceM / ESCAPE_DISTANCE_M), 9, 5);
  ctx.fill();

  // Farmer meter: how close the farmer is. Red = danger.
  const fx = 24;
  const fy = VIEW_H - 34;
  ctx.fillStyle = 'rgba(20,16,12,0.55)';
  ctx.beginPath();
  ctx.roundRect(fx - 8, fy - 8, 250, 26, 9);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px Trebuchet MS, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('FARMER', fx, fy + 9);
  const mw = 150;
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  ctx.beginPath();
  ctx.roundRect(fx + 66, fy - 2, mw, 10, 5);
  ctx.fill();
  const danger = 1 - world.gap;
  ctx.fillStyle = danger > 0.66 ? '#e63946' : danger > 0.4 ? '#f2a71b' : '#7ed957';
  ctx.beginPath();
  ctx.roundRect(fx + 66, fy - 2, mw * Math.max(0.04, world.gap), 10, 5);
  ctx.fill();
  if (danger > 0.66) {
    ctx.fillStyle = '#ff6b6b';
    ctx.font = 'bold 14px Trebuchet MS, sans-serif';
    ctx.fillText('HE IS RIGHT BEHIND YOU!', fx + 66, fy - 10);
  }
  ctx.textAlign = 'left';
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(24,16,10,0.72)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,77,0.8)';
  ctx.lineWidth = 3;
  ctx.stroke();
}

export function drawTitle(ctx, time, best) {
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  // Big title with a warm shadow.
  ctx.font = 'bold 64px Trebuchet MS, sans-serif';
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillText('TURKEY RUN', VIEW_W / 2 + 4, 128);
  ctx.fillStyle = '#ffcf3d';
  ctx.fillText('TURKEY RUN', VIEW_W / 2, 124);
  ctx.font = 'bold 26px Trebuchet MS, sans-serif';
  ctx.fillStyle = '#fff';
  ctx.fillText('The Great Thanksgiving Escape', VIEW_W / 2, 164);

  panel(ctx, VIEW_W / 2 - 330, 196, 660, 190);
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 20px Trebuchet MS, sans-serif';
  ctx.fillText('Farmer Gus wants you for dinner. Run, Tilly, run!', VIEW_W / 2, 232);
  ctx.fillStyle = '#fff';
  ctx.font = '18px Trebuchet MS, sans-serif';
  ctx.fillText('SPACE / ↑ / CLICK — jump over fences, hay and ovens', VIEW_W / 2, 268);
  ctx.fillText('↓ / S — slide low   •   dodge the falling carving knives', VIEW_W / 2, 296);
  ctx.fillText('Grab corn for points — reach 1500 m and you are FREE', VIEW_W / 2, 324);
  ctx.fillStyle = '#ff9d5c';
  ctx.font = 'bold 17px Trebuchet MS, sans-serif';
  ctx.fillText('One stumble lets the farmer close in. Three hits and you are dinner.', VIEW_W / 2, 356);

  // Blinking start prompt.
  if (Math.floor(time * 2) % 2 === 0) {
    ctx.fillStyle = '#ffcf3d';
    ctx.font = 'bold 24px Trebuchet MS, sans-serif';
    ctx.fillText('▶  PRESS SPACE OR CLICK TO START  ◀', VIEW_W / 2, 436);
  }
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = '15px Trebuchet MS, sans-serif';
  ctx.fillText('M — mute   •   P — pause', VIEW_W / 2, 470);
  if (best > 0) {
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 16px Trebuchet MS, sans-serif';
    ctx.fillText(`Best escape so far: ${best} points`, VIEW_W / 2, 500);
  }
  ctx.textAlign = 'left';
}

export function drawEnd(ctx, world, escaped, best) {
  panel(ctx, VIEW_W / 2 - 340, 96, 680, 330);
  ctx.textAlign = 'center';
  if (escaped) {
    ctx.fillStyle = '#7ed957';
    ctx.font = 'bold 56px Trebuchet MS, sans-serif';
    ctx.fillText('YOU ESCAPED!', VIEW_W / 2, 172);
    ctx.fillStyle = '#fff';
    ctx.font = '20px Trebuchet MS, sans-serif';
    ctx.fillText('Tilly outran Farmer Gus, the oven and every knife —', VIEW_W / 2, 212);
    ctx.fillText('no Thanksgiving dinner this year. Gobble gobble!', VIEW_W / 2, 240);
  } else {
    ctx.fillStyle = '#ff6b6b';
    ctx.font = 'bold 56px Trebuchet MS, sans-serif';
    ctx.fillText('CAUGHT!', VIEW_W / 2, 172);
    ctx.fillStyle = '#fff';
    ctx.font = '20px Trebuchet MS, sans-serif';
    ctx.fillText('Farmer Gus got you. The oven was already warm…', VIEW_W / 2, 212);
    ctx.fillText('But turkeys never give up. Run again!', VIEW_W / 2, 240);
  }
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 24px Trebuchet MS, sans-serif';
  ctx.fillText(`SCORE ${world.score}   •   ${Math.floor(world.distanceM)} m   •   corn ${world.corn}   •   dodged ${world.dodged}`, VIEW_W / 2, 296);
  if (world.score >= best && world.score > 0) {
    ctx.fillStyle = '#7ed957';
    ctx.font = 'bold 19px Trebuchet MS, sans-serif';
    ctx.fillText('★ NEW BEST SCORE! ★', VIEW_W / 2, 330);
  }
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 22px Trebuchet MS, sans-serif';
  ctx.fillText('Press R or CLICK to run again', VIEW_W / 2, 386);
  ctx.textAlign = 'left';
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.font = 'bold 44px Trebuchet MS, sans-serif';
  ctx.fillText('PAUSED', VIEW_W / 2, VIEW_H / 2);
  ctx.font = '18px Trebuchet MS, sans-serif';
  ctx.fillText('Press P to keep running', VIEW_W / 2, VIEW_H / 2 + 36);
  ctx.textAlign = 'left';
}
