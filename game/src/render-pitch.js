// Drawing the ground: floodlit stands that bounce with the noise, striped
// grass with every marking, ad boards, nets, fourteen named footballers with
// swinging legs and readable kits, and a ball that rises off the turf.
import { M, PITCH, GOAL_HALF, dirOf } from './match-engine.js';

export const VIEW = { w: 1280, h: 720 };

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function panel(ctx, x, y, w, h, fill) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 4;
  roundRect(ctx, x, y, w, h, 14);
  ctx.fillStyle = fill || 'rgba(10,24,38,0.92)';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(244,197,66,0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

export function text(ctx, value, x, y, size, colour, align, weight) {
  ctx.font = `${weight || 700} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.fillStyle = colour;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

// Deterministic crowd so the stands never shimmer between frames.
function crowdDot(i) {
  let a = (i * 2654435761) >>> 0;
  a ^= a >> 13; a = Math.imul(a, 1274126177); a ^= a >> 16;
  return (a >>> 0) / 4294967296;
}
const CROWD_COLOURS = ['#f4c542', '#0e7c86', '#e8e3d8', '#b91c1c', '#3b82f6', '#f59e0b', '#e5e7eb', '#134e4a'];

export function drawStands(ctx, time, excitement, homeKit, awayKit) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  grad.addColorStop(0, '#071422');
  grad.addColorStop(0.5, '#0a1f33');
  grad.addColorStop(1, '#050d18');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  // Floodlight glow in the corners.
  for (const [lx, ly] of [[60, 40], [1220, 40], [60, 690], [1220, 690]]) {
    const glow = ctx.createRadialGradient(lx, ly, 4, lx, ly, 340);
    glow.addColorStop(0, 'rgba(255,244,200,0.34)');
    glow.addColorStop(1, 'rgba(255,244,200,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lx - 340, ly - 340, 680, 680);
    ctx.fillStyle = '#fff7d6';
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
      ctx.beginPath();
      ctx.arc(lx - 18 + c * 12, ly - 8 + r * 14, 3.4, 0, 6.29);
      ctx.fill();
    }
  }
  drawCrowdBand(ctx, 0, 56, 902, 40, time, excitement, 0);
  drawCrowdBand(ctx, 0, 630, 902, 34, time, excitement, 4000);
  drawCrowdBand(ctx, 0, 96, 30, 534, time, excitement, 8000);
  drawCrowdBand(ctx, 884, 96, 18, 534, time, excitement, 9000);
  // Banners the harbour end hangs every week.
  bannerStrip(ctx, 120, 58, 'COME ON YOU LANTERNS', homeKit);
  bannerStrip(ctx, 560, 58, 'EMBERWICK HARBOUR', '#f4c542');
  void awayKit;
}

function bannerStrip(ctx, x, y, label, colour) {
  ctx.save();
  ctx.fillStyle = 'rgba(5,14,24,0.88)';
  roundRect(ctx, x, y, ctx.measureText(label).width + 150, 22, 5);
  ctx.fill();
  text(ctx, label, x + 12, y + 11.5, 14, colour, 'left', 800);
  ctx.restore();
}

function drawCrowdBand(ctx, x, y, w, h, time, excitement, seedOffset) {
  ctx.fillStyle = '#0d2438';
  ctx.fillRect(x, y, w, h);
  const cols = Math.floor(w / 11);
  const rows = Math.floor(h / 11);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = seedOffset + r * 977 + c * 31;
      const bounce = Math.abs(Math.sin(time * (2.2 + excitement * 5) + crowdDot(i) * 6.28))
        * (1 + excitement * 4.5);
      ctx.fillStyle = CROWD_COLOURS[Math.floor(crowdDot(i + 7) * CROWD_COLOURS.length)];
      ctx.beginPath();
      ctx.arc(x + 6 + c * 11 + crowdDot(i + 3) * 3, y + 7 + r * 11 - bounce, 3.1, 0, 6.29);
      ctx.fill();
    }
  }
}

const BOARDS = ['LANTERN LEAGUE', 'EMBER CUP', 'HARBOUR TEA CO.', 'WREN & SONS BOATS',
  'GULLWING FERRIES', 'LIGHT THE HARBOUR', 'COBALT PRINTING', 'MARSHLIGHT BAKERY'];

export function drawPitch(ctx) {
  const { x, y, w, h } = PITCH;
  // Ad boards hugging the grass.
  ctx.save();
  const boardW = w / 4;
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 ? '#0b2e3d' : '#f4c542';
    ctx.fillRect(x + i * boardW, y - 17, boardW, 16);
    text(ctx, BOARDS[i], x + i * boardW + boardW / 2, y - 8.5, 11,
      i % 2 ? '#f4c542' : '#0b2e3d', 'center', 800);
    ctx.fillStyle = i % 2 ? '#f4c542' : '#0b2e3d';
    ctx.fillRect(x + i * boardW, y + h + 2, boardW, 16);
    text(ctx, BOARDS[i + 4], x + i * boardW + boardW / 2, y + h + 10, 11,
      i % 2 ? '#0b2e3d' : '#f4c542', 'center', 800);
  }
  ctx.restore();
  // Mown stripes.
  const stripes = 12;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 ? '#2f9e44' : '#37b24d';
    ctx.fillRect(x + (w / stripes) * i, y, w / stripes + 1, h);
  }
  // Worn centre and a soft vignette so the middle reads as the stage.
  const wear = ctx.createRadialGradient(x + w / 2, y + h / 2, 30, x + w / 2, y + h / 2, 330);
  wear.addColorStop(0, 'rgba(255,255,220,0.10)');
  wear.addColorStop(1, 'rgba(0,40,0,0.16)');
  ctx.fillStyle = wear;
  ctx.fillRect(x, y, w, h);
  if (M.weather.id === 'rain') {
    ctx.fillStyle = 'rgba(30,60,90,0.18)';
    ctx.fillRect(x, y, w, h);
  }
  if (M.weather.id === 'frost') {
    ctx.fillStyle = 'rgba(230,245,255,0.13)';
    ctx.fillRect(x, y, w, 60);
    ctx.fillRect(x, y + h - 60, w, 60);
  }
  // Markings.
  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h / 2, 74, 0, 6.29);
  ctx.stroke();
  spot(ctx, x + w / 2, y + h / 2);
  for (const side of [0, 1]) {
    const gx = side === 0 ? x : x + w;
    const inward = side === 0 ? 1 : -1;
    ctx.strokeRect(side === 0 ? gx : gx - 132, y + h / 2 - 150, 132, 300);
    ctx.strokeRect(side === 0 ? gx : gx - 52, y + h / 2 - 84, 52, 168);
    spot(ctx, gx + inward * 92, y + h / 2);
    ctx.beginPath();
    ctx.arc(gx + inward * 92, y + h / 2, 58,
      side === 0 ? -0.93 : Math.PI - 0.93, side === 0 ? 0.93 : Math.PI + 0.93, side === 1);
    ctx.stroke();
    for (const cy of [y, y + h]) {
      const startAngle = side === 0 ? (cy === y ? 0 : -Math.PI / 2)
        : (cy === y ? Math.PI / 2 : Math.PI);
      ctx.beginPath();
      ctx.arc(gx, cy, 16, startAngle, startAngle + Math.PI / 2);
      ctx.stroke();
    }
    drawGoal(ctx, gx, y + h / 2, inward);
  }
}

function spot(ctx, x, y) {
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.beginPath();
  ctx.arc(x, y, 4, 0, 6.29);
  ctx.fill();
}

function drawGoal(ctx, gx, cy, inward) {
  const depth = 26;
  const backX = gx - inward * depth;
  ctx.save();
  ctx.fillStyle = 'rgba(240,248,255,0.20)';
  ctx.fillRect(Math.min(gx, backX), cy - GOAL_HALF, depth, GOAL_HALF * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const nx = gx - inward * (depth / 4) * i;
    ctx.beginPath();
    ctx.moveTo(nx, cy - GOAL_HALF);
    ctx.lineTo(nx, cy + GOAL_HALF);
    ctx.stroke();
  }
  for (let i = 0; i <= 8; i++) {
    const ny = cy - GOAL_HALF + (GOAL_HALF * 2 / 8) * i;
    ctx.beginPath();
    ctx.moveTo(gx, ny);
    ctx.lineTo(backX, ny);
    ctx.stroke();
  }
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(gx, cy - GOAL_HALF);
  ctx.lineTo(gx, cy + GOAL_HALF);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  for (const py of [cy - GOAL_HALF, cy + GOAL_HALF]) {
    ctx.beginPath();
    ctx.arc(gx, py, 4.5, 0, 6.29);
    ctx.fill();
  }
  ctx.restore();
}

export function drawCrest(ctx, team, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  const s = size;
  ctx.beginPath();
  ctx.moveTo(-s * 0.5, -s * 0.55);
  ctx.lineTo(s * 0.5, -s * 0.55);
  ctx.lineTo(s * 0.5, s * 0.05);
  ctx.quadraticCurveTo(s * 0.5, s * 0.45, 0, s * 0.62);
  ctx.quadraticCurveTo(-s * 0.5, s * 0.45, -s * 0.5, s * 0.05);
  ctx.closePath();
  ctx.fillStyle = team.kit;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = team.kit2;
  ctx.stroke();
  ctx.clip();
  ctx.fillStyle = team.kit2;
  ctx.fillRect(-s * 0.5, -s * 0.18, s, s * 0.2);
  ctx.restore();
  text(ctx, team.short, x, y - size * 0.34, size * 0.34, '#ffffff', 'center', 900);
  // A tiny lantern flame on every crest.
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.ellipse(x, y + size * 0.24, size * 0.09, size * 0.15, 0, 0, 6.29);
  ctx.fill();
}

function drawKitPattern(ctx, team, w, h) {
  ctx.save();
  ctx.beginPath();
  roundRect(ctx, -w / 2, -h / 2, w, h, 6);
  ctx.clip();
  ctx.fillStyle = team.kit;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = team.kit2;
  if (team.pattern === 'stripe') ctx.fillRect(-3, -h / 2, 6, h);
  else if (team.pattern === 'sash') {
    ctx.rotate(0.7);
    ctx.fillRect(-w, -3.5, w * 2, 7);
  } else if (team.pattern === 'hoops') {
    ctx.fillRect(-w / 2, -h / 4, w, 5);
    ctx.fillRect(-w / 2, h / 8, w, 5);
  } else if (team.pattern === 'band') {
    ctx.fillRect(-w / 2, -4, w, 8);
  }
  ctx.restore();
}

export function drawPlayer(ctx, p, team, time) {
  const speed = Math.hypot(p.vx, p.vy);
  const running = clamp01(speed / 260);
  const swing = Math.sin(p.phase * 2.4) * (3 + running * 7);
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(1.18, 1.18);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.30)';
  ctx.beginPath();
  ctx.ellipse(2, 15, 13, 5, 0, 0, 6.29);
  ctx.fill();
  const diveTilt = p.role === 'GK' ? p.dive * 0.5 : 0;
  ctx.rotate(diveTilt);
  const bob = Math.abs(Math.sin(p.phase * 2.4)) * running * 2.2;
  ctx.translate(0, -bob);
  // Legs and boots.
  ctx.strokeStyle = p.skin;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, 6);
  ctx.lineTo(-4 + swing * 0.7, 15);
  ctx.moveTo(4, 6);
  ctx.lineTo(4 - swing * 0.7, 15);
  ctx.stroke();
  ctx.fillStyle = '#14181f';
  ctx.beginPath();
  ctx.ellipse(-4 + swing * 0.7 + p.faceX * 2, 16, 4.6, 2.6, 0, 0, 6.29);
  ctx.ellipse(4 - swing * 0.7 + p.faceX * 2, 16, 4.6, 2.6, 0, 0, 6.29);
  ctx.fill();
  // Shorts.
  ctx.fillStyle = team.shorts;
  roundRect(ctx, -8, 1, 16, 9, 3);
  ctx.fill();
  // Arms swinging opposite the legs.
  ctx.strokeStyle = team.kit;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-9, -8);
  ctx.lineTo(-12, 2 - swing * 0.45);
  ctx.moveTo(9, -8);
  ctx.lineTo(12, 2 + swing * 0.45);
  ctx.stroke();
  ctx.strokeStyle = p.skin;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-12, 2 - swing * 0.45);
  ctx.lineTo(-13, 6 - swing * 0.45);
  ctx.moveTo(12, 2 + swing * 0.45);
  ctx.lineTo(13, 6 + swing * 0.45);
  ctx.stroke();
  // Torso with the club pattern and shirt number.
  ctx.save();
  ctx.translate(0, -7);
  drawKitPattern(ctx, team, 19, 17);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 1.2;
  roundRect(ctx, -9.5, -15.5, 19, 17, 6);
  ctx.stroke();
  ctx.restore();
  text(ctx, String(p.shirt), 0, -6, 10, '#ffffff', 'center', 900);
  // Head and hair.
  ctx.fillStyle = p.skin;
  ctx.beginPath();
  ctx.arc(p.faceX * 1.6, -20, 6.4, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = p.hair;
  ctx.beginPath();
  ctx.arc(p.faceX * 1.6, -22.2, 6.2, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();
  ctx.restore();
  // Wind-up tell: a rival about to lunge flashes a ring.
  if (p.windup > 0.05) {
    ctx.save();
    ctx.strokeStyle = `rgba(239,68,68,${0.45 + p.windup})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(p.x, p.y + 4, 19 + Math.sin(time * 18) * 2, 0, 6.29);
    ctx.stroke();
    ctx.restore();
  }
}

function clamp01(v) { return Math.max(0, Math.min(1, v)); }

export function drawBall(ctx) {
  const ball = M.ball;
  if (!ball) return;
  // Trail on a struck ball.
  if (ball.shotBy) {
    M.trail.forEach((t, i) => {
      ctx.fillStyle = `rgba(255,255,255,${0.20 - i * 0.016})`;
      ctx.beginPath();
      ctx.arc(t.x, t.y - t.z * 0.55, 6 - i * 0.35, 0, 6.29);
      ctx.fill();
    });
  }
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(ball.x + ball.z * 0.22, ball.y + 6, 7 + ball.z * 0.03, 3.2, 0, 0, 6.29);
  ctx.fill();
  const by = ball.y - ball.z * 0.55;
  const r = 7.5 + ball.z * 0.022;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(ball.x, by, r, 0, 6.29);
  ctx.fill();
  ctx.strokeStyle = 'rgba(15,23,42,0.55)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = '#14181f';
  for (let i = 0; i < 5; i++) {
    const a = ball.spin + (i / 5) * 6.28;
    ctx.beginPath();
    ctx.arc(ball.x + Math.cos(a) * r * 0.55, by + Math.sin(a) * r * 0.55, r * 0.24, 0, 6.29);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(ball.x, by, r * 0.3, 0, 6.29);
  ctx.fill();
}

export function drawParticles(ctx) {
  for (const particle of M.particles) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, particle.life);
    ctx.fillStyle = particle.colour;
    if (particle.kind === 'confetti') {
      ctx.translate(particle.x, particle.y);
      ctx.rotate(particle.rot || 0);
      ctx.fillRect(-4, -2, 8, 4);
    } else {
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, 2.6, 0, 6.29);
      ctx.fill();
    }
    ctx.restore();
  }
}

export function drawRain(ctx, time) {
  if (M.weather.id !== 'rain') return;
  ctx.save();
  ctx.strokeStyle = 'rgba(190,225,255,0.4)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let i = 0; i < 90; i++) {
    const rx = PITCH.x + ((crowdDot(i * 3) * PITCH.w + time * 130) % PITCH.w);
    const ry = PITCH.y + ((crowdDot(i * 7) * PITCH.h + time * 420) % PITCH.h);
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 4, ry + 13);
  }
  ctx.stroke();
  ctx.restore();
}

export function attackArrow(ctx) {
  // A small gold chevron showing which way the Lanterns attack this half.
  const dir = dirOf('us');
  const cx = PITCH.x + PITCH.w / 2;
  ctx.save();
  ctx.fillStyle = 'rgba(244,197,66,0.9)';
  ctx.beginPath();
  ctx.moveTo(cx + dir * 16, PITCH.y - 26);
  ctx.lineTo(cx - dir * 8, PITCH.y - 34);
  ctx.lineTo(cx - dir * 8, PITCH.y - 18);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
