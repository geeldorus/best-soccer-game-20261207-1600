// The clubhouse screens: league table and fixtures, squad and training, the
// Ember Cup bracket, honours and history, plus the full-time report. Every
// button drawn here registers itself so mouse and keyboard share one map.
import { G, sortedTable, nextOpponentId, leaguePosition } from './state.js';
import { TEAMS, teamById, overallOf, PLAYER_CLUB_ID } from './data-teams.js';
import { SQUAD, FORMATIONS, TRAINING, trainingCost, ACHIEVEMENTS, DIFFICULTIES } from './data-squad.js';
import { panel, text, roundRect, drawCrest, drawStands } from './render-pitch.js';
import { wrapText } from './render-hud.js';

export const BUTTONS = [];
export const uiState = { quickIndex: 3 };

function button(ctx, id, x, y, w, h, label, options) {
  const o = options || {};
  BUTTONS.push({ id, x, y, w, h });
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.4)';
  ctx.shadowBlur = o.primary ? 16 : 6;
  ctx.shadowOffsetY = 3;
  roundRect(ctx, x, y, w, h, 12);
  ctx.fillStyle = o.disabled ? 'rgba(71,85,105,0.75)'
    : o.primary ? '#f4c542' : o.active ? '#0e7c86' : 'rgba(255,255,255,0.09)';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = o.primary ? '#ffe9a8' : 'rgba(244,197,66,0.4)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, o.size || 16,
    o.primary ? '#0b2e3d' : o.disabled ? '#94a3b8' : '#ffffff', 'center', 900);
  ctx.restore();
}

export function drawHub(ctx, time) {
  BUTTONS.length = 0;
  const us = teamById(PLAYER_CLUB_ID);
  drawStands(ctx, time, 0.28, us.kit2, null);
  panel(ctx, 16, 12, 1248, 696, 'rgba(7,20,34,0.94)');
  drawCrest(ctx, us, 66, 62, 62);
  text(ctx, 'LANTERN LEAGUE', 112, 48, 40, '#ffffff', 'left', 900);
  text(ctx, 'Harbour Lanterns · Emberwick · seven-a-side under the floodlights',
    114, 80, 15, '#94a3b8', 'left', 600);
  text(ctx, `SEASON ${G.season}`, 820, 40, 15, '#f4c542', 'right', 900);
  text(ctx, `${G.points} Lantern Points`, 820, 64, 15, '#ffffff', 'right', 800);
  text(ctx, `${leaguePosition(PLAYER_CLUB_ID)}${ordinal(leaguePosition(PLAYER_CLUB_ID))} in the league`,
    820, 86, 13, '#94a3b8', 'right', 600);
  DIFFICULTIES.forEach((d, i) => {
    button(ctx, `diff-${d.id}`, 846 + i * 128, 30, 118, 38, d.name.toUpperCase(),
      { active: G.difficulty === d.id, size: 14 });
  });
  button(ctx, 'mute', 846, 76, 118, 32, 'SOUND ON/OFF', { size: 12 });
  button(ctx, 'reset', 974, 76, 118, 32, 'NEW SAVE', { size: 12 });
  button(ctx, 'help', 1102, 76, 128, 32, 'HOW TO PLAY', { size: 12 });

  drawNextMatchCard(ctx);
  drawCupCard(ctx);
  drawQuickCard(ctx);
  drawTabs(ctx);
  if (G.tab === 'league') drawLeagueTab(ctx);
  else if (G.tab === 'squad') drawSquadTab(ctx);
  else if (G.tab === 'cup') drawCupTab(ctx);
  else drawHonoursTab(ctx);

  text(ctx, 'Mouse clicks every button · 1–4 switch tabs · Enter plays the next league match',
    640, 692, 13, '#64748b', 'center', 600);
  if (G.toast && performance.now() < G.toastUntil) {
    roundRect(ctx, 390, 646, 500, 36, 18);
    ctx.fillStyle = '#f4c542';
    ctx.fill();
    text(ctx, G.toast, 640, 665, 16, '#0b2e3d', 'center', 900);
  }
}

function ordinal(n) {
  return n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th';
}

function fixtureCard(ctx, x, y, w, title, opponent, sub) {
  panel(ctx, x, y, w, 118, 'rgba(255,255,255,0.05)');
  text(ctx, title, x + 18, y + 24, 13, '#f4c542', 'left', 900);
  if (opponent) {
    drawCrest(ctx, opponent, x + 44, y + 68, 48);
    text(ctx, opponent.name, x + 80, y + 56, 21, '#ffffff', 'left', 900);
    text(ctx, `${opponent.town} · rated ${overallOf(opponent)} · coach ${opponent.coach}`,
      x + 80, y + 80, 13, '#94a3b8', 'left', 600);
    text(ctx, sub, x + 18, y + 104, 12.5, '#cbd5e1', 'left', 600);
  } else {
    text(ctx, sub, x + 18, y + 62, 16, '#ffffff', 'left', 800);
  }
}

function drawNextMatchCard(ctx) {
  const opponentId = nextOpponentId();
  if (opponentId) {
    const opponent = teamById(opponentId);
    fixtureCard(ctx, 28, 122, 424, `NEXT LEAGUE MATCH · ROUND ${G.round + 1} OF 11`,
      opponent, `Style: ${opponent.style} · “${opponent.coachLine}”`);
    button(ctx, 'play-league', 28, 250, 424, 54, '▶  PLAY LEAGUE MATCH', { primary: true, size: 20 });
  } else {
    const place = leaguePosition(PLAYER_CLUB_ID);
    fixtureCard(ctx, 28, 122, 424, 'SEASON COMPLETE', null,
      `You finished ${place}${ordinal(place)}${place === 1 ? ' — Lantern Champions!' : ''}`);
    button(ctx, 'new-season', 28, 250, 424, 54, 'START NEXT SEASON', { primary: true, size: 20 });
  }
}

function drawCupCard(ctx) {
  const stages = ['EMBER CUP · QUARTER-FINAL', 'EMBER CUP · SEMI-FINAL', 'EMBER CUP · THE FINAL'];
  if (G.cupStage >= 3) {
    fixtureCard(ctx, 28, 318, 424, 'EMBER CUP', null, 'The cup sits in the harbour trophy cabinet.');
    button(ctx, 'play-cup', 28, 446, 424, 46, 'DEFEND THE CUP', { size: 17 });
  } else {
    const opponent = teamById(G.cupOpponents[G.cupStage]);
    fixtureCard(ctx, 28, 318, 424, stages[G.cupStage], opponent,
      'Golden goal if level at full time. No hiding.');
    button(ctx, 'play-cup', 28, 446, 424, 46, 'PLAY CUP TIE', { size: 17 });
  }
}

function drawQuickCard(ctx) {
  const rivals = TEAMS.filter((t) => t.id !== PLAYER_CLUB_ID);
  const opponent = rivals[uiState.quickIndex % rivals.length];
  fixtureCard(ctx, 28, 506, 424, 'QUICK MATCH · FREE PLAY', opponent,
    'No table, no pressure. Points still earned.');
  button(ctx, 'quick-prev', 28, 632, 62, 42, '◀', { size: 18 });
  button(ctx, 'play-quick', 98, 632, 288, 42, 'PLAY QUICK MATCH', { size: 16 });
  button(ctx, 'quick-next', 394, 632, 58, 42, '▶', { size: 18 });
}

function drawTabs(ctx) {
  const tabs = [['league', 'LEAGUE'], ['squad', 'SQUAD & TRAINING'], ['cup', 'EMBER CUP'], ['honours', 'HONOURS']];
  tabs.forEach(([id, label], i) => {
    button(ctx, `tab-${id}`, 472 + i * 196, 122, 186, 42, label,
      { active: G.tab === id, size: 14 });
  });
}

function drawLeagueTab(ctx) {
  const x = 472;
  const y = 178;
  panel(ctx, x, y, 780, 430, 'rgba(255,255,255,0.04)');
  text(ctx, 'LANTERN LEAGUE TABLE', x + 20, y + 26, 16, '#f4c542', 'left', 900);
  const heads = [['#', 24], ['CLUB', 58], ['P', 430], ['W', 468], ['D', 506], ['L', 544],
    ['GF', 588], ['GA', 632], ['GD', 676], ['PTS', 726]];
  for (const [label, dx] of heads) {
    text(ctx, label, x + dx, y + 52, 12, '#94a3b8', dx < 100 ? 'left' : 'center', 800);
  }
  sortedTable().forEach((entry, i) => {
    const ry = y + 78 + i * 29;
    const isUs = entry.team.id === PLAYER_CLUB_ID;
    if (isUs) {
      roundRect(ctx, x + 10, ry - 13, 760, 27, 7);
      ctx.fillStyle = 'rgba(14,124,134,0.6)';
      ctx.fill();
    } else if (i === 0) {
      roundRect(ctx, x + 10, ry - 13, 760, 27, 7);
      ctx.fillStyle = 'rgba(244,197,66,0.16)';
      ctx.fill();
    }
    const r = entry.row;
    text(ctx, String(i + 1), x + 24, ry, 15, isUs ? '#f4c542' : '#94a3b8', 'left', 900);
    drawCrest(ctx, entry.team, x + 58, ry, 22);
    text(ctx, entry.team.name, x + 78, ry, 15.5, isUs ? '#ffffff' : '#e2e8f0', 'left', isUs ? 900 : 700);
    const cells = [r.p, r.w, r.d, r.l, r.gf, r.ga, r.gf - r.ga, r.pts];
    cells.forEach((value, ci) => {
      text(ctx, String(value), x + heads[ci + 2][1], ry, 15,
        ci === 7 ? '#ffffff' : '#cbd5e1', 'center', ci === 7 ? 900 : 600);
    });
  });
  // Remaining fixtures and top Lantern scorers under the table.
  const fy = y + 452;
  text(ctx, 'STILL TO PLAY', x + 4, fy, 12, '#94a3b8', 'left', 800);
  const remaining = G.fixtures.slice(G.round).map((id) => teamById(id).short).join('  ·  ');
  text(ctx, remaining || 'Season done — start the next one!', x + 4, fy + 24, 14.5, '#e2e8f0', 'left', 700);
  const scorers = Object.entries(G.scorers).sort((a, b) => b[1] - a[1]).slice(0, 4);
  text(ctx, 'TOP LANTERN SCORERS', x + 470, fy, 12, '#94a3b8', 'left', 800);
  text(ctx, scorers.length ? scorers.map(([n, g]) => `${n} ${g}`).join('  ·  ') : 'No goals yet. Lantern, Tide and Wren await.',
    x + 470, fy + 24, 14.5, '#f4c542', 'left', 700);
}

function drawSquadTab(ctx) {
  const x = 472;
  const y = 178;
  panel(ctx, x, y, 780, 178, 'rgba(255,255,255,0.04)');
  text(ctx, 'FORMATION', x + 20, y + 24, 14, '#f4c542', 'left', 900);
  FORMATIONS.forEach((f, i) => {
    button(ctx, `formation-${f.id}`, x + 20 + i * 252, y + 42, 240, 40, f.name,
      { active: G.formation === f.id, size: 14 });
    wrapText(ctx, f.note, x + 24 + i * 252, y + 98, 232, 12.5, '#94a3b8');
  });
  text(ctx, 'THE FIFTEEN LANTERNS', x + 20, y + 140, 13, '#f4c542', 'left', 900);
  panel(ctx, x, y + 188, 780, 150, 'rgba(255,255,255,0.04)');
  SQUAD.forEach((s, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const sx = x + 20 + col * 258;
    const sy = y + 212 + row * 26;
    text(ctx, `${s.shirt}`, sx, sy, 13, '#f4c542', 'left', 900);
    text(ctx, `${s.name}`, sx + 30, sy, 13.5, '#ffffff', 'left', 700);
    text(ctx, `${s.role} ${s.pace}/${s.pass}/${s.finish}`, sx + 164, sy, 11, '#5eead4', 'left', 800);
  });
  // Training tracks: points in, permanent edges out.
  const ty = y + 348;
  panel(ctx, x, ty, 780, 150, 'rgba(255,255,255,0.04)');
  text(ctx, `TRAINING GROUND · ${G.points} LANTERN POINTS`, x + 20, ty + 24, 14, '#f4c542', 'left', 900);
  TRAINING.forEach((track, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const sx = x + 20 + col * 258;
    const sy = ty + 52 + row * 52;
    const level = G.training[track.id];
    text(ctx, `${track.icon} ${track.name}`, sx, sy, 13.5, '#ffffff', 'left', 800);
    for (let pip = 0; pip < track.max; pip++) {
      ctx.fillStyle = pip < level ? '#f4c542' : 'rgba(255,255,255,0.18)';
      ctx.beginPath();
      ctx.arc(sx + 8 + pip * 16, sy + 18, 5, 0, 6.29);
      ctx.fill();
    }
    if (level >= track.max) {
      text(ctx, 'MAX', sx + 190, sy + 10, 13, '#5eead4', 'left', 900);
    } else {
      const cost = trainingCost(level);
      button(ctx, `train-${track.id}`, sx + 150, sy - 4, 92, 34, `+ ${cost} PTS`,
        { disabled: G.points < cost, size: 12.5 });
    }
  });
}

function drawCupTab(ctx) {
  const x = 472;
  const y = 178;
  panel(ctx, x, y, 780, 300, 'rgba(255,255,255,0.04)');
  text(ctx, 'THE EMBER CUP', x + 20, y + 28, 18, '#f4c542', 'left', 900);
  text(ctx, 'Three ties. Golden goal settles a draw. The harbour keeps the cup or waves it goodbye.',
    x + 20, y + 54, 13.5, '#94a3b8', 'left', 600);
  const stages = ['QUARTER-FINAL', 'SEMI-FINAL', 'THE FINAL'];
  stages.forEach((stage, i) => {
    const cx = x + 24 + i * 256;
    const opponent = teamById(G.cupOpponents[i]);
    const state = G.cupStage > i ? 'WON' : G.cupStage === i ? 'NEXT' : 'AWAITS';
    roundRect(ctx, cx, y + 84, 240, 168, 14);
    ctx.fillStyle = state === 'NEXT' ? 'rgba(244,197,66,0.14)' : 'rgba(255,255,255,0.05)';
    ctx.fill();
    ctx.strokeStyle = state === 'NEXT' ? '#f4c542' : 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, stage, cx + 120, y + 108, 13, '#94a3b8', 'center', 900);
    drawCrest(ctx, opponent, cx + 120, y + 150, 52);
    text(ctx, opponent.name, cx + 120, y + 196, 16, '#ffffff', 'center', 900);
    text(ctx, `rated ${overallOf(opponent)} · ${opponent.style}`, cx + 120, y + 218, 12.5, '#94a3b8', 'center', 600);
    text(ctx, state, cx + 120, y + 240, 14, state === 'WON' ? '#22c55e' : '#f4c542', 'center', 900);
    if (i < 2) text(ctx, '›', cx + 248, y + 168, 30, '#64748b', 'center', 900);
  });
  panel(ctx, x, y + 316, 780, 182, 'rgba(255,255,255,0.04)');
  text(ctx, 'RECENT RESULTS', x + 20, y + 342, 14, '#f4c542', 'left', 900);
  drawHistory(ctx, x + 20, y + 368, 740, 5);
}

function drawHistory(ctx, x, y, w, count) {
  if (!G.history.length) {
    text(ctx, 'No matches yet. The first whistle is yours to blow.', x, y + 12, 14, '#94a3b8', 'left', 600);
    return;
  }
  G.history.slice(0, count).forEach((entry, i) => {
    const ry = y + i * 26;
    const opponent = teamById(entry.opponentId);
    const result = entry.goalsFor > entry.goalsAgainst ? 'W'
      : entry.goalsFor === entry.goalsAgainst ? 'D' : 'L';
    ctx.fillStyle = result === 'W' ? '#22c55e' : result === 'D' ? '#eab308' : '#ef4444';
    ctx.beginPath();
    ctx.arc(x + 11, ry, 10, 0, 6.29);
    ctx.fill();
    text(ctx, result, x + 11, ry + 1, 12, '#0b1220', 'center', 900);
    text(ctx, `${entry.label} · Lanterns ${entry.goalsFor}–${entry.goalsAgainst} ${opponent.name}`,
      x + 34, ry, 14.5, '#e2e8f0', 'left', 700);
    text(ctx, `+${entry.pointsEarned} pts`, x + w, ry, 13.5, '#f4c542', 'right', 800);
  });
}

function drawHonoursTab(ctx) {
  const x = 472;
  const y = 178;
  panel(ctx, x, y, 780, 300, 'rgba(255,255,255,0.04)');
  text(ctx, 'TROPHY CABINET & HONOURS', x + 20, y + 28, 16, '#f4c542', 'left', 900);
  ACHIEVEMENTS.forEach((honour, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const hx = x + 20 + col * 256;
    const hy = y + 56 + row * 58;
    const earned = G.honours[honour.id];
    roundRect(ctx, hx, hy, 242, 50, 10);
    ctx.fillStyle = earned ? 'rgba(244,197,66,0.16)' : 'rgba(255,255,255,0.04)';
    ctx.fill();
    ctx.strokeStyle = earned ? '#f4c542' : 'rgba(255,255,255,0.12)';
    ctx.stroke();
    text(ctx, earned ? '★' : '☆', hx + 20, hy + 25, 20, earned ? '#f4c542' : '#64748b', 'center', 900);
    text(ctx, honour.name, hx + 42, hy + 17, 13.5, earned ? '#ffffff' : '#94a3b8', 'left', 900);
    text(ctx, earned ? `Season ${earned}` : honour.note, hx + 42, hy + 36, 11.5, '#94a3b8', 'left', 600);
  });
  panel(ctx, x, y + 316, 780, 182, 'rgba(255,255,255,0.04)');
  text(ctx, 'MATCH HISTORY', x + 20, y + 342, 14, '#f4c542', 'left', 900);
  drawHistory(ctx, x + 20, y + 368, 740, 5);
}

export function drawHelp(ctx, time) {
  BUTTONS.length = 0;
  const us = teamById(PLAYER_CLUB_ID);
  drawStands(ctx, time, 0.25, us.kit2, null);
  panel(ctx, 240, 70, 800, 580);
  text(ctx, 'HOW TO PLAY', 640, 116, 36, '#ffffff', 'center', 900);
  const lines = [
    ['Move', 'WASD or arrow keys. The gold ring is your shirt; it follows the ball.'],
    ['Sprint', 'Hold SHIFT. Fast legs drain the stamina bar — spend it late wisely.'],
    ['Pass', 'J passes to the best shirt in the direction you hold. Click a team-mate to pick them.'],
    ['Through ball', 'L slides it into space for a runner. Click open grass to place it yourself.'],
    ['Shoot', 'Hold K to charge, release to strike. Aim with W/S or the mouse. Overcharge flies over.'],
    ['Tackle / press', 'K lunges when defending. L sends a second shirt to hunt. Red ring = rival about to lunge.'],
    ['Switch', 'SPACE cycles the shirt you control.'],
    ['Read the coach', 'The side panel names the rival state: pressing, countering, parking the bus…'],
    ['The season', '11 league rounds, a 3-tie Ember Cup, quick matches, training and honours.'],
    ['Pause / mute', 'P or Esc pauses a match. M mutes. Progress saves on this device.'],
  ];
  lines.forEach(([head, body], i) => {
    const ly = 162 + i * 42;
    text(ctx, head.toUpperCase(), 300, ly, 14, '#f4c542', 'left', 900);
    wrapText(ctx, body, 470, ly - 7, 510, 14.5, '#e2e8f0');
  });
  button(ctx, 'help-close', 520, 592, 240, 46, 'BACK TO THE CLUBHOUSE', { primary: true, size: 15 });
}

export function drawFullTime(ctx, time) {
  BUTTONS.length = 0;
  const result = G.lastResult;
  const us = teamById(PLAYER_CLUB_ID);
  drawStands(ctx, time, 0.8, us.kit2, null);
  panel(ctx, 290, 60, 700, 600);
  if (!result) {
    text(ctx, 'FULL TIME', 640, 200, 44, '#ffffff', 'center', 900);
    button(ctx, 'continue', 500, 520, 280, 54, 'CONTINUE', { primary: true, size: 19 });
    return;
  }
  const opponent = teamById(result.opponentId);
  const won = result.goalsFor > result.goalsAgainst;
  const drew = result.goalsFor === result.goalsAgainst;
  text(ctx, result.label.toUpperCase(), 640, 104, 15, '#f4c542', 'center', 900);
  text(ctx, won ? 'VICTORY AT THE HARBOUR' : drew ? 'HONOURS EVEN' : 'BEATEN TONIGHT',
    640, 142, 34, '#ffffff', 'center', 900);
  drawCrest(ctx, us, 430, 216, 74);
  drawCrest(ctx, opponent, 850, 216, 74);
  text(ctx, `${result.goalsFor} – ${result.goalsAgainst}`, 640, 218, 64, '#f4c542', 'center', 900);
  text(ctx, us.name, 430, 272, 16, '#ffffff', 'center', 900);
  text(ctx, opponent.name, 850, 272, 16, '#ffffff', 'center', 900);
  const detail = result.detail || {};
  const scorers = detail.scorerNames && detail.scorerNames.length
    ? `Lantern scorers: ${detail.scorerNames.join(', ')}` : 'No Lantern goals tonight.';
  text(ctx, scorers, 640, 310, 15, '#cbd5e1', 'center', 700);
  const s = detail.stats || {};
  const possTotal = Math.max(0.001, (s.possUs || 0) + (s.possThem || 0));
  const stats = [
    ['Possession', `${Math.round(((s.possUs || 0) / possTotal) * 100)}%`],
    ['Shots', `${s.shotsUs || 0} – ${s.shotsThem || 0}`],
    ['Passes completed', String(s.passesDone || 0)],
    ['Tackles won', String(s.tackles || 0)],
    ['Keeper saves', String(s.keeperSaves || 0)],
  ];
  stats.forEach(([label, value], i) => {
    const ry = 348 + i * 30;
    if (i % 2 === 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      ctx.fillRect(400, ry - 14, 480, 28);
    }
    text(ctx, label, 420, ry, 15, '#94a3b8', 'left', 700);
    text(ctx, value, 860, ry, 16, '#ffffff', 'right', 900);
  });
  if (detail.otherScores && detail.otherScores.length) {
    text(ctx, `Elsewhere: ${detail.otherScores.join('   ')}`, 640, 512, 14, '#94a3b8', 'center', 700);
  }
  text(ctx, `+${result.pointsEarned} Lantern Points earned`, 640, 542, 17, '#f4c542', 'center', 900);
  button(ctx, 'continue', 480, 572, 320, 56, 'BACK TO THE CLUBHOUSE', { primary: true, size: 18 });
}
