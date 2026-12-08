// The broadcast layer: scoreboard and clock up top, the rival coach's named
// state, momentum, match stats, a live mini table and harbour radio lines in
// the side panel, stamina and morale along the bottom.
import { M, clockText, clockMinute } from './match-engine.js';
import { panel, text, roundRect, drawCrest } from './render-pitch.js';
import { stateProfile } from './rival-brain.js';
import { sortedTable } from './state.js';
import { PLAYER_CLUB_ID } from './data-teams.js';

export function drawScoreboard(ctx) {
  panel(ctx, 14, 8, 888, 46, 'rgba(6,18,30,0.94)');
  drawCrest(ctx, M.us, 46, 31, 34);
  text(ctx, M.us.name.toUpperCase(), 72, 31, 19, '#ffffff', 'left', 900);
  const score = `${M.scoreUs} – ${M.scoreThem}`;
  roundRect(ctx, 372, 13, 118, 36, 9);
  ctx.fillStyle = '#f4c542';
  ctx.fill();
  text(ctx, score, 431, 32, 27, '#0b2e3d', 'center', 900);
  text(ctx, M.them.name.toUpperCase(), 790, 31, 19, '#ffffff', 'right', 900);
  drawCrest(ctx, M.them, 824, 31, 34);
  // Clock chip.
  roundRect(ctx, 852, 14, 44, 34, 8);
  ctx.fillStyle = M.goldenGoal ? '#ef4444' : '#0e7c86';
  ctx.fill();
  text(ctx, M.goldenGoal ? 'GG' : clockText(), 874, 32, 15, '#ffffff', 'center', 900);
}

function bar(ctx, x, y, w, h, fraction, colour, back) {
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = back || 'rgba(255,255,255,0.14)';
  ctx.fill();
  if (fraction > 0.01) {
    roundRect(ctx, x, y, Math.max(h, w * Math.min(1, fraction)), h, h / 2);
    ctx.fillStyle = colour;
    ctx.fill();
  }
}

export function drawSidePanel(ctx) {
  const x = 914;
  const w = 352;
  panel(ctx, x, 8, w, 656);
  text(ctx, M.label.toUpperCase(), x + 18, 30, 13.5, '#f4c542', 'left', 900);
  text(ctx, `${M.half === 1 ? '1ST' : '2ND'} HALF · ${clockMinute()}' · ${M.weather.name}`,
    x + 18, 52, 13, '#94a3b8', 'left', 600);

  // The rival coach, named, with the state you must play against.
  const profile = stateProfile(M.coachState);
  roundRect(ctx, x + 14, 70, w - 28, 86, 12);
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fill();
  ctx.strokeStyle = profile.colour;
  ctx.lineWidth = 2;
  ctx.stroke();
  drawCrest(ctx, M.them, x + 48, 106, 44);
  text(ctx, `COACH ${M.them.coach.toUpperCase()}`, x + 82, 92, 14, '#e2e8f0', 'left', 800);
  roundRect(ctx, x + 82, 104, 196, 28, 14);
  ctx.fillStyle = profile.colour;
  ctx.fill();
  text(ctx, profile.label, x + 180, 119, 16, '#0b1220', 'center', 900);
  text(ctx, `“${M.them.coachLine}”`, x + 18, 146, 12.5, '#94a3b8', 'left', 600);

  // Momentum: which end the game is being played in.
  text(ctx, 'MOMENTUM', x + 18, 178, 12, '#94a3b8', 'left', 800);
  const mid = x + w / 2;
  roundRect(ctx, x + 18, 190, w - 36, 12, 6);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fill();
  const mom = Math.max(-1, Math.min(1, M.momentum));
  ctx.fillStyle = mom >= 0 ? '#0e7c86' : M.them.kit;
  if (mom >= 0) ctx.fillRect(mid, 190, mom * (w / 2 - 18), 12);
  else ctx.fillRect(mid + mom * (w / 2 - 18), 190, -mom * (w / 2 - 18), 12);
  ctx.fillStyle = '#f4c542';
  ctx.fillRect(mid - 1.5, 187, 3, 18);
  text(ctx, M.us.short, x + 18, 216, 12, '#5eead4', 'left', 900);
  text(ctx, M.them.short, x + w - 18, 216, 12, '#fda4af', 'right', 900);

  // Match stats.
  const s = M.stats;
  const possTotal = Math.max(0.001, s.possUs + s.possThem);
  const possUs = Math.round((s.possUs / possTotal) * 100);
  const rows = [
    ['Possession', `${possUs}%`, `${100 - possUs}%`],
    ['Shots', String(s.shotsUs), String(s.shotsThem)],
    ['Passes done', String(s.passesDone), '—'],
    ['Tackles won', String(s.tackles), '—'],
    ['Keeper saves', String(s.keeperSaves), '—'],
  ];
  text(ctx, 'MATCH STATS', x + 18, 242, 12, '#94a3b8', 'left', 800);
  rows.forEach((row, i) => {
    const ry = 264 + i * 24;
    if (i % 2 === 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.045)';
      ctx.fillRect(x + 12, ry - 11, w - 24, 22);
    }
    text(ctx, row[0], x + 18, ry, 14, '#cbd5e1', 'left', 600);
    text(ctx, row[1], x + w - 86, ry, 15, '#ffffff', 'center', 900);
    text(ctx, row[2], x + w - 34, ry, 15, '#cbd5e1', 'center', 800);
  });

  // Live mini table: the top of the league as it stands right now.
  const tableTop = 398;
  text(ctx, 'LANTERN LEAGUE · LIVE', x + 18, tableTop, 12, '#94a3b8', 'left', 800);
  const table = sortedTable();
  const shown = table.slice(0, 6);
  if (!shown.some((e) => e.team.id === PLAYER_CLUB_ID)) {
    shown[5] = table.find((e) => e.team.id === PLAYER_CLUB_ID);
  }
  shown.forEach((entry, i) => {
    const ry = tableTop + 22 + i * 23;
    const isUs = entry.team.id === PLAYER_CLUB_ID;
    const place = table.indexOf(entry) + 1;
    if (isUs) {
      roundRect(ctx, x + 10, ry - 11, w - 20, 22, 6);
      ctx.fillStyle = 'rgba(14,124,134,0.55)';
      ctx.fill();
    }
    text(ctx, String(place), x + 22, ry, 14, isUs ? '#f4c542' : '#94a3b8', 'left', 900);
    text(ctx, entry.team.name, x + 48, ry, 14, isUs ? '#ffffff' : '#cbd5e1', 'left', isUs ? 900 : 600);
    text(ctx, `${entry.row.pts} pts`, x + w - 20, ry, 14, '#ffffff', 'right', 900);
  });

  // Harbour radio.
  const radioTop = 566;
  text(ctx, 'HARBOUR RADIO', x + 18, radioTop, 12, '#94a3b8', 'left', 800);
  M.commentary.slice(0, 3).forEach((line, i) => {
    const ry = radioTop + 22 + i * 30;
    text(ctx, `${line.minute}'`, x + 18, ry, 13, '#f4c542', 'left', 900);
    wrapText(ctx, line.text, x + 52, ry - 6, w - 70, 13.5, '#e2e8f0');
  });
}

export function wrapText(ctx, value, x, y, maxWidth, size, colour) {
  ctx.font = `600 ${size}px "Trebuchet MS", Verdana, sans-serif`;
  const words = value.split(' ');
  let line = '';
  let ly = y;
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      text(ctx, line, x, ly, size, colour, 'left', 600);
      line = word;
      ly += size + 3;
      if (ly > y + size * 2.2) return;
    } else {
      line = trial;
    }
  }
  if (line) text(ctx, line, x, ly, size, colour, 'left', 600);
}

export function drawBottomStrip(ctx) {
  panel(ctx, 14, 668, 888, 44, 'rgba(6,18,30,0.94)');
  text(ctx, 'STAMINA', 30, 690, 12, '#94a3b8', 'left', 800);
  bar(ctx, 104, 683, 170, 13, M.staminaUs, M.staminaUs > 0.35 ? '#22c55e' : '#ef4444');
  text(ctx, 'MORALE', 296, 690, 12, '#94a3b8', 'left', 800);
  bar(ctx, 360, 683, 130, 13, (M.morale + 1) / 2, '#f4c542');
  const who = M.controlled ? `${M.controlled.name} · ${M.controlled.role}` : '';
  text(ctx, who, 512, 690, 13.5, '#ffffff', 'left', 800);
  text(ctx, 'J pass · K shoot/tackle · L through',
    886, 690, 12.5, '#94a3b8', 'right', 600);
  panel(ctx, 914, 668, 352, 44, 'rgba(6,18,30,0.94)');
  text(ctx, `${M.formation.name} · ${M.difficulty.name}`, 1090, 690, 14, '#cbd5e1', 'center', 800);
}

export function drawBanner(ctx) {
  if (!M.banner || performance.now() > M.banner.until) return;
  const remaining = M.banner.until - performance.now();
  const alpha = Math.min(1, remaining / 350);
  ctx.save();
  ctx.globalAlpha = alpha;
  const cx = 458;
  const cy = 300;
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 26;
  roundRect(ctx, cx - 300, cy - 62, 600, 124, 18);
  ctx.fillStyle = 'rgba(6,18,30,0.88)';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#f4c542';
  ctx.lineWidth = 3;
  ctx.stroke();
  const size = M.banner.title.length > 14 ? 44 : 58;
  text(ctx, M.banner.title, cx, cy - 16, size, '#f4c542', 'center', 900);
  text(ctx, M.banner.sub, cx, cy + 32, 19, '#ffffff', 'center', 700);
  ctx.restore();
}

export function drawChargeMeter(ctx) {
  if (M.charge <= 0.02 || !M.controlled) return;
  const p = M.controlled;
  const x = p.x - 34;
  const y = p.y - 52;
  roundRect(ctx, x, y, 68, 11, 5);
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fill();
  roundRect(ctx, x + 2, y + 2, 64 * M.charge, 7, 3);
  ctx.fillStyle = M.charge > 0.82 ? '#ef4444' : M.charge > 0.5 ? '#f59e0b' : '#22c55e';
  ctx.fill();
}

export function drawControlledRing(ctx, time) {
  const p = M.controlled;
  if (!p || M.phase !== 'play') return;
  ctx.save();
  ctx.strokeStyle = '#f4c542';
  ctx.lineWidth = 3;
  ctx.setLineDash([7, 5]);
  ctx.lineDashOffset = -time * 26;
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + 13, 20, 8, 0, 0, 6.29);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#f4c542';
  ctx.beginPath();
  const bob = Math.sin(time * 6) * 2.5;
  ctx.moveTo(p.x, p.y - 40 + bob);
  ctx.lineTo(p.x - 7, p.y - 52 + bob);
  ctx.lineTo(p.x + 7, p.y - 52 + bob);
  ctx.closePath();
  ctx.fill();
  text(ctx, p.short.toUpperCase(), p.x, p.y - 64 + bob, 12, '#ffffff', 'center', 900);
  ctx.restore();
}
