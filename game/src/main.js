// Boot and the frame loop: routes between clubhouse, match and full-time
// report, turns button clicks into season actions, and hands finished
// matches to the season ledger exactly once.
import { G, loadGame, resetSeason, saveGame, recordMatch, nextOpponentId, showToast } from './state.js';
import { TEAMS, teamById, PLAYER_CLUB_ID } from './data-teams.js';
import { TRAINING, trainingCost } from './data-squad.js';
import { M, startMatch, updateMatch, matchDetail, rand } from './match-engine.js';
import { VIEW, drawStands, drawPitch, drawPlayer, drawBall, drawParticles, drawRain, attackArrow } from './render-pitch.js';
import { drawScoreboard, drawSidePanel, drawBottomStrip, drawBanner, drawChargeMeter, drawControlledRing } from './render-hud.js';
import { drawHub, drawHelp, drawFullTime, BUTTONS, uiState } from './render-screens.js';
import { attachInput, takeClicks, buildMatchInput, clearPressed, wasPressed, keys } from './input-controls.js';
import { stageShot } from './shot-scenes.js';
import * as sfx from './audio-synth.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.w;
canvas.height = VIEW.h;

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
let paused = false;
let recordedThisMatch = false;
let framesRendered = 0;

if (shotName) {
  stageShot(shotName);
} else if (!loadGame()) {
  resetSeason(false);
  saveGame();
}

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.w, window.innerHeight / VIEW.h);
  canvas.style.width = `${Math.floor(VIEW.w * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.h * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function beginMatch(kind, opponentId, label) {
  sfx.ensureAudio();
  sfx.uiClick();
  startMatch({
    kind, opponentId, label,
    formation: G.formation, difficulty: G.difficulty, training: G.training,
  });
  G.screen = 'match';
  paused = false;
  recordedThisMatch = false;
}

function cupLabel() {
  return ['Ember Cup QF', 'Ember Cup SF', 'Ember Cup Final'][Math.min(2, G.cupStage)];
}

function handleButton(id) {
  sfx.ensureAudio();
  if (id.startsWith('tab-')) { G.tab = id.slice(4); sfx.uiClick(); return; }
  if (id.startsWith('diff-')) { G.difficulty = id.slice(5); saveGame(); sfx.uiClick(); return; }
  if (id.startsWith('formation-')) { G.formation = id.slice(10); saveGame(); sfx.uiClick(); return; }
  if (id.startsWith('train-')) {
    const track = TRAINING.find((t) => t.id === id.slice(6));
    if (!track) return;
    const level = G.training[track.id];
    const cost = trainingCost(level);
    if (level < track.max && G.points >= cost) {
      G.points -= cost;
      G.training[track.id]++;
      showToast(`${track.name} level ${G.training[track.id]} — ${track.note}`);
      saveGame();
      sfx.goalHorn();
    } else {
      showToast('Not enough Lantern Points yet — win matches to earn more.');
    }
    return;
  }
  switch (id) {
    case 'play-league': {
      const opponentId = nextOpponentId();
      if (opponentId) beginMatch('league', opponentId, `Lantern League · Round ${G.round + 1}`);
      break;
    }
    case 'new-season':
      G.season++;
      resetSeason(true);
      saveGame();
      showToast(`Season ${G.season} begins. Training kept, table wiped.`);
      break;
    case 'play-cup':
      if (G.cupStage >= 3) G.cupStage = 0;
      beginMatch('cup', G.cupOpponents[G.cupStage], cupLabel());
      break;
    case 'play-quick': {
      const rivals = TEAMS.filter((t) => t.id !== PLAYER_CLUB_ID);
      beginMatch('quick', rivals[uiState.quickIndex % rivals.length].id, 'Quick Match');
      break;
    }
    case 'quick-prev':
      uiState.quickIndex = (uiState.quickIndex + 10) % 11;
      sfx.uiClick();
      break;
    case 'quick-next':
      uiState.quickIndex = (uiState.quickIndex + 1) % 11;
      sfx.uiClick();
      break;
    case 'mute': {
      const muted = sfx.toggleMute();
      showToast(muted ? 'Sound off.' : 'Sound on — hear the harbour.');
      break;
    }
    case 'reset':
      G.season = 1;
      G.honours = {};
      G.history = [];
      resetSeason(false);
      saveGame();
      showToast('Fresh save. Season 1, sixty Lantern Points.');
      break;
    case 'help':
      G.screen = 'help';
      break;
    case 'help-close':
    case 'continue':
      G.screen = 'hub';
      saveGame();
      break;
    default:
      break;
  }
}

attachInput(canvas, (key) => {
  if (shotName) return;
  if (key === 'm') { sfx.ensureAudio(); sfx.toggleMute(); }
  if (G.screen === 'match' && (key === 'p' || key === 'escape')) paused = !paused;
  if (G.screen === 'hub') {
    const tabs = ['league', 'squad', 'cup', 'honours'];
    if (['1', '2', '3', '4'].includes(key)) G.tab = tabs[Number(key) - 1];
    if (key === 'enter') handleButton('play-league');
  }
  if (G.screen === 'fulltime' && (key === 'enter' || key === ' ')) G.screen = 'hub';
  if (G.screen === 'help' && key === 'escape') G.screen = 'hub';
});

function processClicks() {
  const clicks = takeClicks();
  if (shotName) return;
  for (const click of clicks) {
    sfx.ensureAudio();
    if (G.screen === 'match' && M.phase === 'play' && !paused) {
      pendingMousePass = click;
      continue;
    }
    const hit = [...BUTTONS].reverse().find((b) =>
      click.x >= b.x && click.x <= b.x + b.w && click.y >= b.y && click.y <= b.y + b.h);
    if (hit) handleButton(hit.id);
  }
}

let pendingMousePass = null;

function drawMatch(time) {
  drawStands(ctx, time, M.excitement, M.us.kit2, M.them.kit);
  drawPitch(ctx);
  attackArrow(ctx);
  drawControlledRing(ctx, time);
  const sorted = [...M.players].sort((a, b) => a.y - b.y);
  for (const p of sorted) {
    drawPlayer(ctx, p, p.side === 'us' ? M.us : M.them, time);
  }
  drawBall(ctx);
  drawParticles(ctx);
  drawRain(ctx, time);
  drawScoreboard(ctx);
  drawSidePanel(ctx);
  drawBottomStrip(ctx);
  drawChargeMeter(ctx);
  drawBanner(ctx);
  if (paused) {
    ctx.fillStyle = 'rgba(4,10,18,0.62)';
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    ctx.font = '900 52px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', VIEW.w / 2, 330);
    ctx.font = '700 19px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText('P or Esc to resume · the harbour waits', VIEW.w / 2, 372);
  }
}

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  const time = now / 1000;
  processClicks();
  if (G.screen === 'match') {
    if (!shotName && !paused) {
      const input = buildMatchInput();
      if (pendingMousePass) {
        input.mousePass = pendingMousePass;
        pendingMousePass = null;
      }
      updateMatch(dt, input);
      if (M.finished && !recordedThisMatch) {
        recordedThisMatch = true;
        recordMatch(M.kind, M.them.id, M.scoreUs, M.scoreThem, matchDetail(), rand);
      }
      if (M.phase === 'fulltime' && (wasPressed('enter') || pendingMousePass)) {
        G.screen = 'fulltime';
        pendingMousePass = null;
      }
    } else {
      clearPressed();
      // Showcase scenes still breathe: crowd, confetti and rings animate.
      for (const particle of M.particles) {
        particle.life -= dt * 0.07;
        particle.x += particle.vx * dt * 0.4;
        particle.y += particle.vy * dt * 0.4;
        particle.vy += 90 * dt;
        particle.rot = (particle.rot || 0) + dt * 3;
      }
      M.particles = M.particles.filter((p) => p.life > 0);
    }
    drawMatch(time);
    if (M.phase === 'fulltime' && !shotName) {
      // Let the banner breathe, then show the report on any click or Enter;
      // the button row appears after four seconds regardless.
      if (now - fullTimeAt > 4200) G.screen = 'fulltime';
    }
    if (M.phase === 'fulltime' && fullTimeAt === 0) fullTimeAt = now;
    if (M.phase !== 'fulltime') fullTimeAt = 0;
  } else if (G.screen === 'help') {
    drawHelp(ctx, time);
    clearPressed();
  } else if (G.screen === 'fulltime') {
    drawFullTime(ctx, time);
    clearPressed();
  } else {
    drawHub(ctx, time);
    clearPressed();
  }
  framesRendered++;
  if (framesRendered >= 3) window.__shotReady = true;
  requestAnimationFrame(frame);
}

let fullTimeAt = 0;
void keys;
void teamById;
requestAnimationFrame(frame);

// Hooks the play-test drives: real state, real update, no shortcuts.
window.__lantern = {
  G, M, startMatch, updateMatch, beginMatch, handleButton,
  state: () => ({
    screen: G.screen, phase: M.phase, scoreUs: M.scoreUs, scoreThem: M.scoreThem,
    clock: M.clock, finished: M.finished, coachState: M.coachState,
    owner: M.ball && M.ball.owner ? M.ball.owner.id : null,
    controlled: M.controlled ? M.controlled.id : null,
  }),
};
