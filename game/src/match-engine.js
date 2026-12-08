// The match itself: ball physics with a rising shot, seven-a-side shape,
// passing lanes, pressing traps, keeper dives, stamina, morale, restarts,
// half time, golden goal in the cup and a clock that always reaches full time.
import { teamById, RIVAL_SQUADS, WEATHERS, PLAYER_CLUB_ID } from './data-teams.js';
import { SQUAD, STARTERS, FORMATIONS, DIFFICULTIES } from './data-squad.js';
import { chooseCoachState, stateProfile } from './rival-brain.js';
import { commentaryLine, COACH_STATE_LINES } from './commentary.js';
import * as sfx from './audio-synth.js';

export const PITCH = { x: 34, y: 98, w: 846, h: 528 };
export const GOAL_HALF = 56;
export const MATCH_SECONDS = 150;

let rnd = Math.random;
export function seedRandom(seed) {
  let a = seed >>> 0 || 1;
  rnd = () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function rand() { return rnd(); }
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const centreY = () => PITCH.y + PITCH.h / 2;

export const M = {
  active: false, phase: 'idle', phaseT: 0, kind: 'league',
  us: null, them: null, players: [], ball: null,
  scoreUs: 0, scoreThem: 0, clock: 0, half: 1, goldenGoal: false,
  controlled: null, charge: 0, coachState: 'dropping', coachTimer: 0,
  staminaUs: 1, staminaThem: 1, morale: 0, excitement: 0.2, momentum: 0,
  banner: null, commentary: [], particles: [], trail: [],
  stats: null, scorerNames: [], trailedByTwo: false, finished: false,
  weather: WEATHERS[0], difficulty: DIFFICULTIES[1], training: {},
  formation: FORMATIONS[0], label: '', restartNote: '', shotClock: 0,
};

export function dirOf(side) {
  const usDir = M.half === 1 ? 1 : -1;
  return side === 'us' ? usDir : -usDir;
}
export function attackGoalX(side) {
  return dirOf(side) > 0 ? PITCH.x + PITCH.w : PITCH.x;
}
export function ownGoalX(side) {
  return dirOf(side) > 0 ? PITCH.x : PITCH.x + PITCH.w;
}
export function clockMinute() {
  return Math.min(120, Math.floor((M.clock / MATCH_SECONDS) * 90));
}
export function clockText() {
  const mins = clockMinute();
  const secs = Math.floor(((M.clock / MATCH_SECONDS) * 90 - mins) * 60);
  return `${mins}'${String(secs).padStart(2, '0')}"`;
}

function homeSpot(player) {
  const dir = dirOf(player.side);
  let fx = player.homeFx;
  let fy = player.homeFy;
  const ballFx = (M.ball.x - PITCH.x) / PITCH.w;
  const ownBallFx = dir > 0 ? ballFx : 1 - ballFx;
  // The whole block slides toward the ball; the rival line also obeys its coach.
  fx += (ownBallFx - 0.5) * 0.3;
  if (player.side === 'them') fx += stateProfile(M.coachState).lineShift * 0.55;
  fy += ((M.ball.y - PITCH.y) / PITCH.h - 0.5) * 0.16;
  const hasBall = M.ball.owner && M.ball.owner.side === player.side;
  if (hasBall && player.role === 'FW') fx += 0.13;
  if (hasBall && player.role === 'MF') fx += 0.07;
  if (!hasBall && player.role === 'FW') fx -= 0.04;
  fx = clamp(fx, 0.03, 0.97);
  fy = clamp(fy, 0.06, 0.94);
  return {
    x: dir > 0 ? PITCH.x + fx * PITCH.w : PITCH.x + (1 - fx) * PITCH.w,
    y: PITCH.y + fy * PITCH.h,
  };
}

function makePlayers(opponent) {
  const players = [];
  const formation = M.formation;
  STARTERS.forEach((squadIndex, slot) => {
    const s = SQUAD[squadIndex];
    players.push({
      id: `us-${slot}`, side: 'us', name: s.name, short: s.short, role: s.role,
      shirt: s.shirt, pace: s.pace, pass: s.pass, finish: s.finish, tackle: s.tackle,
      hair: s.hair, skin: s.skin, x: 0, y: 0, vx: 0, vy: 0, faceX: 1, faceY: 0,
      homeFx: formation.spots[slot][0], homeFy: formation.spots[slot][1],
      phase: rnd() * 6.28, cooldown: 0, windup: 0, dive: 0, decideT: rnd() * 0.4,
    });
  });
  const names = RIVAL_SQUADS[opponent.id] || RIVAL_SQUADS.lanterns;
  const roles = ['GK', 'DF', 'DF', 'MF', 'MF', 'MF', 'FW'];
  formation.spots.forEach((spot, slot) => {
    const base = slot === 0 ? opponent.keeper : slot < 3 ? opponent.defence
      : slot < 6 ? (opponent.attack + opponent.defence) / 2 : opponent.attack;
    players.push({
      id: `them-${slot}`, side: 'them', name: names[slot], short: names[slot].split('. ')[1] || names[slot],
      role: roles[slot], shirt: slot + 1,
      pace: clamp(opponent.pace + (rnd() * 10 - 5), 55, 97),
      pass: clamp(base + (rnd() * 10 - 5), 50, 96),
      finish: clamp(opponent.attack + (rnd() * 10 - 5), 45, 97),
      tackle: clamp(opponent.press + (rnd() * 10 - 5), 45, 97),
      hair: ['#141414', '#4a2f1a', '#7a5a2e', '#22222a'][slot % 4],
      skin: ['#e8b48c', '#8a5a3b', '#f0c8a0', '#c98a5e'][slot % 4],
      x: 0, y: 0, vx: 0, vy: 0, faceX: -1, faceY: 0,
      homeFx: spot[0], homeFy: spot[1],
      phase: rnd() * 6.28, cooldown: 0, windup: 0, dive: 0, decideT: rnd() * 0.4,
    });
  });
  return players;
}

export function startMatch(options) {
  seedRandom(options.seed || (Date.now() % 100000));
  M.kind = options.kind;
  M.us = teamById(PLAYER_CLUB_ID);
  M.them = teamById(options.opponentId);
  M.formation = FORMATIONS.find((f) => f.id === options.formation) || FORMATIONS[0];
  M.difficulty = DIFFICULTIES.find((d) => d.id === options.difficulty) || DIFFICULTIES[1];
  M.training = options.training || {};
  M.weather = options.weather || WEATHERS[Math.floor(rnd() * WEATHERS.length)];
  M.label = options.label || 'Lantern League';
  M.players = makePlayers(M.them);
  M.ball = { x: PITCH.x + PITCH.w / 2, y: centreY(), z: 0, vx: 0, vy: 0, vz: 0,
    owner: null, receiver: null, lastTouch: null, shotBy: null, spin: 0, passFrom: null };
  M.scoreUs = 0; M.scoreThem = 0; M.clock = 0; M.half = 1;
  M.goldenGoal = false; M.finished = false; M.active = true;
  M.staminaUs = 1; M.staminaThem = 1; M.morale = 0; M.excitement = 0.35;
  M.momentum = 0; M.charge = 0; M.particles = []; M.trail = [];
  M.scorerNames = []; M.trailedByTwo = false; M.commentary = [];
  M.stats = { possUs: 0, possThem: 0, shotsUs: 0, shotsThem: 0, onTargetUs: 0,
    onTargetThem: 0, passes: 0, passesDone: 0, tackles: 0, keeperSaves: 0, fouls: 0 };
  M.coachState = chooseCoachState(M.them, coachContext());
  M.coachTimer = 3;
  kickoff('us');
  M.phase = 'countdown';
  M.phaseT = 1.6;
  setBanner(M.label.toUpperCase(), `${M.us.name} v ${M.them.name} · ${M.weather.name}`, 1.6);
  addCommentary(commentaryLine('kickoff', {}, rnd));
  sfx.ensureAudio();
}

function coachContext() {
  return {
    goalsFor: M.scoreThem, goalsAgainst: M.scoreUs, clockMinute: clockMinute(),
    rivalHasBall: !!(M.ball && M.ball.owner && M.ball.owner.side === 'them'),
    stamina: M.staminaThem,
  };
}

export function setBanner(title, sub, seconds) {
  M.banner = { title, sub: sub || '', until: performance.now() + seconds * 1000 };
}

export function addCommentary(text) {
  M.commentary.unshift({ minute: clockMinute(), text });
  M.commentary = M.commentary.slice(0, 5);
}

export function kickoff(side) {
  for (const p of M.players) {
    const home = homeSpotForKickoff(p);
    p.x = home.x; p.y = home.y; p.vx = 0; p.vy = 0; p.cooldown = 0; p.windup = 0;
    p.faceX = dirOf(p.side); p.faceY = 0;
  }
  const taker = M.players.filter((p) => p.side === side && p.role === 'MF')[1]
    || M.players.find((p) => p.side === side && p.role !== 'GK');
  taker.x = PITCH.x + PITCH.w / 2 - dirOf(side) * 14;
  taker.y = centreY();
  M.ball.x = PITCH.x + PITCH.w / 2;
  M.ball.y = centreY();
  M.ball.z = 0; M.ball.vx = 0; M.ball.vy = 0; M.ball.vz = 0;
  M.ball.owner = taker; M.ball.receiver = null; M.ball.shotBy = null;
  M.ball.lastTouch = taker;
  pickControlled(true);
}

function homeSpotForKickoff(p) {
  const dir = dirOf(p.side);
  const fx = Math.min(p.homeFx, 0.48);
  return {
    x: dir > 0 ? PITCH.x + fx * PITCH.w : PITCH.x + (1 - fx) * PITCH.w,
    y: PITCH.y + p.homeFy * PITCH.h,
  };
}

function pickControlled(force) {
  const owner = M.ball.owner;
  if (owner && owner.side === 'us' && owner.role !== 'GK') { M.controlled = owner; return; }
  if (M.ball.receiver && M.ball.receiver.side === 'us') { M.controlled = M.ball.receiver; return; }
  const outfield = M.players.filter((p) => p.side === 'us' && p.role !== 'GK');
  outfield.sort((a, b) => dist(a, M.ball) - dist(b, M.ball));
  if (force || !M.controlled || dist(outfield[0], M.ball) < dist(M.controlled, M.ball) - 46) {
    M.controlled = outfield[0];
  }
}

function teamSpeedFactor(side) {
  const stamina = side === 'us' ? M.staminaUs : M.staminaThem;
  let factor = 0.84 + 0.16 * stamina;
  if (side === 'us') factor *= 1 + (M.training.pace || 0) * 0.012 + M.morale * 0.02;
  else factor *= M.difficulty.speed * stateProfile(M.coachState).tempo ** 0.35;
  return factor;
}

function moveToward(p, target, dt, speedScale) {
  const dx = target.x - p.x;
  const dy = target.y - p.y;
  const d = Math.hypot(dx, dy);
  const maxSpeed = (118 + p.pace * 1.55) * teamSpeedFactor(p.side) * (speedScale || 1);
  if (d < 4) { p.vx *= 0.8; p.vy *= 0.8; return; }
  const speed = Math.min(maxSpeed, d * 4.2);
  p.vx += ((dx / d) * speed - p.vx) * Math.min(1, dt * 7);
  p.vy += ((dy / d) * speed - p.vy) * Math.min(1, dt * 7);
  p.faceX = dx / d; p.faceY = dy / d;
}

function nearestOpponent(p, maxDist) {
  let best = null;
  let bestD = maxDist || Infinity;
  for (const q of M.players) {
    if (q.side === p.side || q.role === 'GK') continue;
    const d = dist(p, q);
    if (d < bestD) { bestD = d; best = q; }
  }
  return best ? { player: best, distance: bestD } : null;
}

function passBall(passer, receiver, point, through) {
  const trainingBoost = passer.side === 'us' ? (M.training.passing || 0) * 14 : 0;
  const target = point || {
    x: receiver.x + receiver.vx * 0.35 + (through ? dirOf(passer.side) * 64 : 0),
    y: receiver.y + receiver.vy * 0.35,
  };
  const d = Math.hypot(target.x - M.ball.x, target.y - M.ball.y);
  const speed = clamp(300 + passer.pass * 2.6 + trainingBoost + d * 0.55, 330, 760)
    * M.weather.grip ** 0.4;
  const angle = Math.atan2(target.y - M.ball.y, target.x - M.ball.x);
  const wobble = (rnd() - 0.5) * (100 - passer.pass) * 0.0016;
  M.ball.vx = Math.cos(angle + wobble) * speed;
  M.ball.vy = Math.sin(angle + wobble) * speed;
  M.ball.vz = d > 300 ? 120 : 0;
  M.ball.z = Math.max(M.ball.z, 1);
  M.ball.owner = null;
  M.ball.receiver = receiver;
  M.ball.passFrom = passer;
  M.ball.shotBy = null;
  M.ball.lastTouch = passer;
  if (passer.side === 'us') M.stats.passes++;
  sfx.passSound();
  if (through && passer.side === 'us') {
    addCommentary(commentaryLine('through', { name: receiver ? receiver.short : 'the runner' }, rnd));
  }
}

function shootBall(shooter, power, aimOffsetY) {
  const goalX = attackGoalX(shooter.side);
  const pressure = nearestOpponent(shooter, 90);
  const finishBoost = shooter.side === 'us' ? (M.training.finishing || 0) * 2.2 : 0;
  const skill = shooter.finish + finishBoost;
  const spread = (100 - skill) * 0.9 + (pressure ? 26 : 0) + power * power * 30;
  const targetY = centreY() + clamp(aimOffsetY, -GOAL_HALF + 6, GOAL_HALF - 6)
    + (rnd() - 0.5) * spread;
  const dx = goalX - M.ball.x;
  const dy = targetY - M.ball.y;
  const d = Math.hypot(dx, dy) || 1;
  const speed = (540 + power * 560) * (shooter.side === 'them' ? M.difficulty.finish : 1);
  M.ball.vx = (dx / d) * speed;
  M.ball.vy = (dy / d) * speed;
  M.ball.vz = 60 + power * power * 300;
  M.ball.z = Math.max(M.ball.z, 2);
  M.ball.owner = null;
  M.ball.receiver = null;
  M.ball.shotBy = shooter.side;
  M.ball.lastTouch = shooter;
  M.ball.saveChecked = false;
  M.shotClock = 0;
  if (shooter.side === 'us') M.stats.shotsUs++; else M.stats.shotsThem++;
  M.excitement = Math.min(1, M.excitement + 0.45);
  sfx.kickSound(power);
  grassPuff(shooter.x, shooter.y, 7);
}

function grassPuff(x, y, count) {
  for (let i = 0; i < count; i++) {
    M.particles.push({ kind: 'grass', x, y, vx: (rnd() - 0.5) * 90, vy: (rnd() - 0.5) * 90 - 30,
      life: 0.45 + rnd() * 0.3, colour: '#7ec850' });
  }
}

export function confettiBurst(x, y, colours) {
  for (let i = 0; i < 130; i++) {
    M.particles.push({ kind: 'confetti', x: x + (rnd() - 0.5) * 260, y: y - rnd() * 60,
      vx: (rnd() - 0.5) * 190, vy: -60 - rnd() * 190, life: 1.6 + rnd() * 1.4,
      colour: colours[i % colours.length], rot: rnd() * 6.28 });
  }
}

function goalScored(side) {
  if (M.phase !== 'play') return;
  const scorer = M.ball.lastTouch;
  if (side === 'us') {
    M.scoreUs++;
    if (scorer && scorer.side === 'us') M.scorerNames.push(scorer.short);
    M.morale = clamp(M.morale + 0.45, -1, 1);
    addCommentary(commentaryLine('goal', { name: scorer ? scorer.short : 'Lanterns' }, rnd));
    setBanner('GOAL!', `${scorer ? scorer.name : ''} · ${M.us.short} ${M.scoreUs}–${M.scoreThem} ${M.them.short}`, 3);
    sfx.goalHorn();
  } else {
    M.scoreThem++;
    if (M.scoreThem - M.scoreUs >= 2) M.trailedByTwo = true;
    M.morale = clamp(M.morale - 0.4, -1, 1);
    addCommentary(commentaryLine('conceded', { name: scorer ? scorer.short : 'They', team: M.them.name }, rnd));
    setBanner(`${M.them.short} SCORE`, `${scorer ? scorer.name : ''} · ${M.us.short} ${M.scoreUs}–${M.scoreThem} ${M.them.short}`, 3);
    sfx.crowdSwell(0.35);
  }
  M.excitement = 1;
  confettiBurst(M.ball.x, M.ball.y, [M.us.kit2, '#ffffff', side === 'us' ? M.us.kit : M.them.kit]);
  sfx.whistleSound(false);
  M.phase = 'goal';
  M.phaseT = 3.1;
  M.ball.owner = null;
  M.ball.vx *= 0.25; M.ball.vy *= 0.25;
}

function restartBall(side, x, y, note) {
  const taker = M.players.filter((p) => p.side === side && p.role !== 'GK')
    .sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
  for (const p of M.players) {
    if (p === taker) continue;
    const home = homeSpot(p);
    p.x += (home.x - p.x) * 0.55;
    p.y += (home.y - p.y) * 0.55;
  }
  taker.x = clamp(x, PITCH.x + 16, PITCH.x + PITCH.w - 16);
  taker.y = clamp(y, PITCH.y + 16, PITCH.y + PITCH.h - 16);
  M.ball.x = taker.x + dirOf(side) * 16;
  M.ball.y = taker.y;
  M.ball.z = 0; M.ball.vx = 0; M.ball.vy = 0; M.ball.vz = 0;
  M.ball.owner = taker; M.ball.receiver = null; M.ball.shotBy = null;
  M.ball.lastTouch = taker;
  M.restartNote = note;
  setBanner(note, side === 'us' ? 'Lanterns ball' : `${M.them.name} ball`, 1.15);
  sfx.whistleSound(false);
  pickControlled(true);
}

function foulBy(offender, victim) {
  M.stats.fouls++;
  addCommentary(commentaryLine('foul', { name: offender.short }, rnd));
  restartBall(victim.side, M.ball.x, M.ball.y, 'FREE KICK');
  M.morale = clamp(M.morale + (offender.side === 'them' ? 0.12 : -0.12), -1, 1);
}

function attemptTackle(tackler, carrier) {
  const reach = 36 + (tackler.side === 'us' ? (M.training.pressing || 0) * 2.4 : 0);
  const d = dist(tackler, carrier);
  tackler.cooldown = 0.85;
  sfx.tackleSound();
  grassPuff(tackler.x, tackler.y, 5);
  if (d > reach) return 'miss';
  const edge = (tackler.tackle - carrier.pace) / 130
    + (tackler.side === 'them' ? (M.difficulty.react - 1) * 0.14 : 0);
  const roll = rnd();
  if (roll < 0.16 - edge * 0.3) { foulBy(tackler, carrier); return 'foul'; }
  if (roll < 0.62 + edge) {
    M.ball.owner = tackler;
    M.ball.receiver = null;
    M.ball.lastTouch = tackler;
    carrier.cooldown = 0.5;
    if (tackler.side === 'us') {
      M.stats.tackles++;
      addCommentary(commentaryLine('tackle', { name: tackler.short }, rnd));
      if (rnd() < 0.5) addCommentary(commentaryLine('counter', {}, rnd));
    }
    M.excitement = Math.min(1, M.excitement + 0.25);
    pickControlled(true);
    return 'won';
  }
  carrier.vx += dirOf(carrier.side) * 130;
  return 'shrugged';
}

function choosePassTarget(passer, aimX, aimY, through) {
  const mates = M.players.filter((p) => p.side === passer.side && p !== passer && p.role !== 'GK');
  let best = null;
  let bestScore = -Infinity;
  for (const mate of mates) {
    const dx = mate.x - passer.x;
    const dy = mate.y - passer.y;
    const d = Math.hypot(dx, dy) || 1;
    const alignment = (dx / d) * aimX + (dy / d) * aimY;
    const forward = ((mate.x - passer.x) * dirOf(passer.side)) / PITCH.w;
    const openness = Math.min(140, (nearestOpponent(mate, 200)?.distance ?? 200)) / 140;
    const score = alignment * 2.1 + forward * (through ? 1.6 : 0.7) + openness * 0.8 - d / 900;
    if (score > bestScore) { bestScore = score; best = mate; }
  }
  return best;
}

function aiCarrier(p, dt) {
  p.decideT -= dt;
  const goalX = attackGoalX(p.side);
  const goalDist = Math.hypot(goalX - p.x, centreY() - p.y);
  const pressure = nearestOpponent(p, 120);
  if (p.role === 'GK') {
    if (p.decideT <= 0) {
      const mate = choosePassTarget(p, dirOf(p.side), 0, false);
      if (mate) passBall(p, mate, null, false);
      p.decideT = 1;
    }
    return { x: p.x, y: p.y };
  }
  if (p.decideT <= 0) {
    p.decideT = 0.32 + rnd() * 0.25;
    const shootRange = p.side === 'them' ? 315 : 300;
    if (goalDist < shootRange && Math.abs(p.y - centreY()) < 240) {
      const eagerness = p.side === 'them'
        ? 0.34 + (M.them.attack - 72) / 90 + (M.coachState === 'attacking' ? 0.16 : 0)
        : 0.3;
      if (rnd() < eagerness) {
        const corner = (rnd() < 0.5 ? -1 : 1) * (22 + rnd() * 26);
        shootBall(p, 0.5 + rnd() * 0.42, p.side === 'them' ? corner : (rnd() - 0.5) * GOAL_HALF * 1.5);
        return { x: p.x, y: p.y };
      }
    }
    if (pressure && pressure.distance < 78 && rnd() < 0.72) {
      const mate = choosePassTarget(p, dirOf(p.side), (centreY() - p.y) / 300, rnd() < 0.3);
      if (mate) { passBall(p, mate, null, false); return { x: p.x, y: p.y }; }
    }
    if (!pressure && rnd() < 0.16) {
      const mate = choosePassTarget(p, dirOf(p.side), 0, true);
      if (mate && (mate.x - p.x) * dirOf(p.side) > 40) {
        passBall(p, mate, null, true);
        return { x: p.x, y: p.y };
      }
    }
  }
  // Dribble at goal, veering away from the nearest shirt.
  let tx = goalX;
  let ty = centreY() + clamp((p.y - centreY()) * 0.45, -150, 150);
  if (pressure && pressure.distance < 110) {
    tx += (p.x - pressure.player.x) * 0.7;
    ty += (p.y - pressure.player.y) * 1.15;
  }
  return { x: tx, y: ty, sprint: !pressure || pressure.distance > 130 };
}

function playerTarget(p, dt, input) {
  const ball = M.ball;
  const owner = ball.owner;
  if (owner === p) {
    if (p.side === 'us' && p.role !== 'GK') return null; // human steers
    return aiCarrier(p, dt);
  }
  if (ball.receiver === p) {
    return { x: ball.x + ball.vx * 0.16, y: ball.y + ball.vy * 0.16, sprint: true };
  }
  if (p.role === 'GK') {
    const gx = ownGoalX(p.side) + dirOf(p.side) * 30;
    const threat = ball.shotBy && ball.shotBy !== p.side;
    const looseClose = !owner && Math.hypot(ball.x - gx, ball.y - centreY()) < 150
      && Math.hypot(ball.vx, ball.vy) < 260;
    if (looseClose) return { x: ball.x, y: ball.y, sprint: true };
    let ty = centreY() + (ball.y - centreY()) * 0.62;
    if (threat && Math.abs(ball.vx) > 60) {
      const t = (gx - ball.x) / ball.vx;
      if (t > 0 && t < 1.4) ty = ball.y + ball.vy * t;
      p.dive = Math.sign(ty - p.y) || 1;
    }
    return { x: gx + clamp((ball.x - gx) * dirOf(p.side) * 0.05, 0, 46),
      y: clamp(ty, centreY() - GOAL_HALF - 26, centreY() + GOAL_HALF + 26),
      sprint: threat };
  }
  const myTeamHasBall = owner && owner.side === p.side;
  const theirCarrier = owner && owner.side !== p.side;
  if (!owner && !ball.shotBy) {
    const chasers = M.players.filter((q) => q.side === p.side && q.role !== 'GK')
      .sort((a, b) => dist(a, ball) - dist(b, ball));
    if (chasers[0] === p || (chasers[1] === p && dist(p, ball) < 190)) {
      return { x: ball.x + ball.vx * 0.14, y: ball.y + ball.vy * 0.14, sprint: true };
    }
  }
  if (theirCarrier) {
    const pressersWanted = p.side === 'them'
      ? stateProfile(M.coachState).pressers
      : (input.pressCommand ? 2 : 1);
    const hunters = M.players.filter((q) => q.side === p.side && q.role !== 'GK'
      && !(p.side === 'us' && q === M.controlled))
      .sort((a, b) => dist(a, owner) - dist(b, owner));
    const rank = hunters.indexOf(p);
    if (rank >= 0 && rank < pressersWanted) {
      // Hunt the carrier; wind up visibly before lunging so it can be read.
      const d = dist(p, owner);
      if (d < 52 && p.cooldown <= 0) {
        p.windup += dt;
        const windupNeeded = p.side === 'them' ? 0.34 / M.difficulty.react : 0.3;
        if (p.windup >= windupNeeded) {
          p.windup = 0;
          attemptTackle(p, owner);
        }
      } else {
        p.windup = Math.max(0, p.windup - dt * 2);
      }
      return { x: owner.x + owner.vx * 0.22, y: owner.y + owner.vy * 0.22, sprint: true };
    }
    // Goal-side marking for the rest.
    const home = homeSpot(p);
    return { x: home.x - dirOf(p.side) * 18, y: home.y };
  }
  if (myTeamHasBall && p.role === 'FW') {
    const home = homeSpot(p);
    const runY = centreY() + (p.homeFy < 0.5 ? -1 : 1) * (120 + Math.sin(M.clock * 0.7 + p.phase) * 46);
    return { x: Math.max(home.x, home.x + dirOf(p.side) * 60), y: runY, sprint: true };
  }
  return homeSpot(p);
}

function updateBall(dt) {
  const ball = M.ball;
  if (ball.owner) {
    const o = ball.owner;
    const speed = Math.hypot(o.vx, o.vy);
    const ahead = 17 + clamp(speed * 0.045, 0, 15);
    const fx = speed > 12 ? o.vx / speed : o.faceX;
    const fy = speed > 12 ? o.vy / speed : o.faceY;
    ball.x += (o.x + fx * ahead - ball.x) * Math.min(1, dt * 16);
    ball.y += (o.y + fy * ahead - ball.y) * Math.min(1, dt * 16);
    ball.z = Math.max(0, ball.z - dt * 160);
    ball.spin += speed * dt * 0.05;
    if (o.side === 'us') M.stats.possUs += dt; else M.stats.possThem += dt;
    return;
  }
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.z += ball.vz * dt;
  ball.vz -= 620 * dt;
  if (ball.z <= 0) {
    ball.z = 0;
    ball.vz = Math.abs(ball.vz) > 130 ? -ball.vz * 0.42 : 0;
  }
  const friction = Math.pow(ball.z > 4 ? 0.55 : 0.24, dt * M.weather.grip);
  ball.vx *= friction;
  ball.vy *= friction;
  if (M.weather.id === 'wind' && ball.z > 6) ball.vy += 26 * dt;
  ball.spin += Math.hypot(ball.vx, ball.vy) * dt * 0.04;
  M.trail.unshift({ x: ball.x, y: ball.y, z: ball.z });
  M.trail = M.trail.slice(0, 12);
  const speed = Math.hypot(ball.vx, ball.vy);
  if (M.phase !== 'play') return; // celebration physics only; no second whistle

  // Woodwork.
  for (const gx of [PITCH.x, PITCH.x + PITCH.w]) {
    for (const py of [centreY() - GOAL_HALF, centreY() + GOAL_HALF]) {
      if (Math.hypot(ball.x - gx, ball.y - py) < 10 && ball.z < 58 && speed > 180) {
        ball.vx = -ball.vx * 0.55;
        ball.vy += (ball.y - py) * 4;
        ball.shotBy = null;
        sfx.postSound();
        addCommentary(commentaryLine('post', {}, rnd));
        M.excitement = 1;
      }
    }
  }

  // Keeper saves and blocks.
  if (ball.shotBy) {
    M.shotClock += dt;
    for (const p of M.players) {
      if (p.side === ball.shotBy) continue;
      const keeperReach = p.side === 'us'
        ? 35 + (M.training.keeper || 0) * 2.6
        : (32 + (M.them.keeper - 70) * 0.5) * M.difficulty.react;
      const reach = p.role === 'GK' ? keeperReach : 17;
      if (dist(p, ball) < reach && ball.z < (p.role === 'GK' ? 56 : 30) && speed > 200) {
        if (p.role === 'GK' && !ball.saveChecked) {
          // One honest dive per shot: placement beats reach sometimes.
          ball.saveChecked = true;
          const saveChance = p.side === 'us'
            ? 0.72 + (M.training.keeper || 0) * 0.03
            : clamp(0.58 + (M.them.keeper - 70) * 0.012, 0.5, 0.86) * M.difficulty.react;
          if (rnd() > saveChance) continue;
        }
        const away = dirOf(p.side);
        ball.vx = away * (190 + rnd() * 190);
        ball.vy = (ball.y - centreY()) * 2.4 + (rnd() - 0.5) * 260;
        ball.vz = 130 + rnd() * 130;
        ball.lastTouch = p;
        if (p.role === 'GK') {
          if (p.side === 'us') M.stats.keeperSaves++;
          addCommentary(commentaryLine('save', { name: p.short }, rnd));
          sfx.crowdSwell(0.55);
        }
        ball.shotBy = null;
        M.excitement = 1;
        return;
      }
    }
    if (speed < 130) ball.shotBy = null;
  }

  // Goals and goal-line restarts.
  const crossedLeft = ball.x < PITCH.x - 6;
  const crossedRight = ball.x > PITCH.x + PITCH.w + 6;
  if (crossedLeft || crossedRight) {
    const inMouth = Math.abs(ball.y - centreY()) < GOAL_HALF;
    if (inMouth && ball.z < 54) {
      goalScored(crossedRight ? (dirOf('us') > 0 ? 'us' : 'them') : (dirOf('us') > 0 ? 'them' : 'us'));
      return;
    }
    const defendingSide = crossedRight
      ? (dirOf('us') > 0 ? 'them' : 'us') : (dirOf('us') > 0 ? 'us' : 'them');
    const attackingSide = defendingSide === 'us' ? 'them' : 'us';
    if (ball.lastTouch && ball.lastTouch.side === defendingSide) {
      const cornerY = ball.y < centreY() ? PITCH.y + 22 : PITCH.y + PITCH.h - 22;
      const cornerX = crossedRight ? PITCH.x + PITCH.w - 22 : PITCH.x + 22;
      restartBall(attackingSide, cornerX, cornerY, 'CORNER');
    } else {
      const gx = crossedRight ? PITCH.x + PITCH.w - 70 : PITCH.x + 70;
      restartBall(defendingSide, gx, centreY(), ball.z >= 54 && inMouth ? 'OVER THE BAR' : 'GOAL KICK');
    }
    return;
  }
  if (ball.y < PITCH.y - 6 || ball.y > PITCH.y + PITCH.h + 6) {
    const side = ball.lastTouch && ball.lastTouch.side === 'us' ? 'them' : 'us';
    restartBall(side, clamp(ball.x, PITCH.x + 30, PITCH.x + PITCH.w - 30),
      ball.y < centreY() ? PITCH.y + 24 : PITCH.y + PITCH.h - 24, 'THROW-IN');
    return;
  }

  // Interceptions and first touches.
  for (const p of M.players) {
    if (p.cooldown > 0.25) continue;
    const d = dist(p, ball);
    const isReceiver = ball.receiver === p;
    if (d < (isReceiver ? 24 : 17) && ball.z < 34) {
      if (ball.passFrom && ball.passFrom.side !== p.side && !isReceiver) {
        const stealChance = 0.34 + (p.tackle - 70) / 160;
        if (rnd() > stealChance) continue;
        addCommentary(`Cut out by ${p.short}!`);
      }
      if (speed > 620 && !isReceiver && p.role !== 'GK') continue;
      if (ball.passFrom && ball.passFrom.side === p.side && p.side === 'us') M.stats.passesDone++;
      ball.owner = p;
      ball.receiver = null;
      ball.passFrom = null;
      ball.shotBy = null;
      ball.lastTouch = p;
      ball.vx = 0; ball.vy = 0; ball.vz = 0; ball.z = 0;
      p.decideT = Math.max(p.decideT, 0.22);
      pickControlled(true);
      return;
    }
  }
  if (speed < 26 && !ball.receiver) {
    // A dead ball still belongs to whoever reaches it first; nudge the chase.
    ball.vx *= 0.9; ball.vy *= 0.9;
  }
}

function updateHuman(dt, input) {
  const p = M.controlled;
  if (!p) return;
  const owner = M.ball.owner;
  const hasBall = owner === p;
  const sprinting = input.sprint && (hasBall || dist(p, M.ball) < 260);
  if (sprinting && (input.mx || input.my)) {
    M.staminaUs = clamp(M.staminaUs - dt * 0.055 * (1 - (M.training.stamina || 0) * 0.09), 0.08, 1);
  }
  const baseSpeed = (126 + p.pace * 1.62) * teamSpeedFactor('us')
    * (sprinting ? 1.34 : 1) * (hasBall ? 0.94 : 1);
  const mag = Math.hypot(input.mx, input.my) || 1;
  const wantX = (input.mx / mag) * baseSpeed * (input.mx || input.my ? 1 : 0);
  const wantY = (input.my / mag) * baseSpeed * (input.mx || input.my ? 1 : 0);
  p.vx += (wantX - p.vx) * Math.min(1, dt * 9);
  p.vy += (wantY - p.vy) * Math.min(1, dt * 9);
  if (input.mx || input.my) { p.faceX = input.mx / mag; p.faceY = input.my / mag; }

  if (input.switchPressed && !hasBall) {
    const options = M.players.filter((q) => q.side === 'us' && q.role !== 'GK')
      .sort((a, b) => dist(a, M.ball) - dist(b, M.ball));
    const idx = options.indexOf(p);
    M.controlled = options[(idx + 1) % Math.min(4, options.length)];
    return;
  }
  if (!hasBall) {
    if (input.tacklePressed && owner && owner.side === 'them' && p.cooldown <= 0) {
      p.vx += p.faceX * 240;
      p.vy += p.faceY * 240;
      attemptTackle(p, owner);
    }
    M.charge = 0;
    return;
  }
  const aimX = input.mx || p.faceX;
  const aimY = input.my || p.faceY;
  if (input.mousePass) {
    const mates = M.players.filter((q) => q.side === 'us' && q !== p && q.role !== 'GK')
      .sort((a, b) => Math.hypot(a.x - input.mousePass.x, a.y - input.mousePass.y)
        - Math.hypot(b.x - input.mousePass.x, b.y - input.mousePass.y));
    if (mates[0] && Math.hypot(mates[0].x - input.mousePass.x, mates[0].y - input.mousePass.y) < 90) {
      passBall(p, mates[0], null, false);
    } else {
      const runner = mates.sort((a, b) => (b.x - a.x) * dirOf('us'))[0];
      passBall(p, runner, input.mousePass, true);
    }
    pickControlled(true);
    return;
  }
  if (input.passPressed) {
    const mate = choosePassTarget(p, aimX, aimY, false);
    if (mate) { passBall(p, mate, null, false); pickControlled(true); }
    return;
  }
  if (input.throughPressed) {
    const mate = choosePassTarget(p, aimX, aimY, true);
    if (mate) { passBall(p, mate, null, true); pickControlled(true); }
    return;
  }
  if (input.shootHeld) {
    M.charge = clamp(M.charge + dt / 0.8, 0, 1);
  }
  if (input.shootReleased && M.charge > 0.04) {
    const aim = input.mouseY != null
      ? clamp((input.mouseY - centreY()) * 0.55, -GOAL_HALF, GOAL_HALF)
      : aimY * GOAL_HALF * 0.92;
    shootBall(p, 0.3 + M.charge * 0.7, aim);
    M.charge = 0;
  }
}

export function updateMatch(dt, input) {
  if (!M.active) return;
  dt = Math.min(dt, 0.05);
  M.excitement = Math.max(0.14, M.excitement - dt * 0.16);
  for (const particle of M.particles) {
    particle.life -= dt;
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vy += (particle.kind === 'confetti' ? 240 : 320) * dt;
    if (particle.kind === 'confetti') particle.vx *= 0.985;
    particle.rot = (particle.rot || 0) + dt * 5;
  }
  M.particles = M.particles.filter((p) => p.life > 0);

  if (M.phase === 'countdown' || M.phase === 'goal' || M.phase === 'halftime') {
    M.phaseT -= dt;
    if (M.phase === 'goal') updateBall(dt);
    if (M.phaseT <= 0) {
      if (M.phase === 'goal') {
        if (M.goldenGoal) { finishMatch(); return; }
        kickoff(M.ball.lastTouch && M.ball.lastTouch.side === 'us' ? 'them' : 'us');
      }
      if (M.phase === 'halftime') {
        M.half = 2;
        kickoff('them');
        setBanner('SECOND HALF', 'Ends swapped. The harbour end roars you home.', 1.4);
      }
      M.phase = 'play';
      sfx.whistleSound(false);
    }
    return;
  }
  if (M.phase !== 'play') return;

  M.clock += dt;
  const halfSeconds = MATCH_SECONDS / 2;
  if (M.half === 1 && M.clock >= halfSeconds) {
    M.phase = 'halftime';
    M.phaseT = 3;
    setBanner('HALF TIME', `${M.us.short} ${M.scoreUs}–${M.scoreThem} ${M.them.short}`, 3);
    addCommentary(commentaryLine('halftime', {}, rnd));
    sfx.whistleSound(true);
    M.staminaUs = clamp(M.staminaUs + 0.22, 0, 1);
    M.staminaThem = clamp(M.staminaThem + 0.22, 0, 1);
    return;
  }
  if (M.clock >= MATCH_SECONDS && !M.goldenGoal) {
    if (M.kind === 'cup' && M.scoreUs === M.scoreThem) {
      M.goldenGoal = true;
      setBanner('GOLDEN GOAL', 'Next goal lifts the tie. No hiding now.', 2.6);
      addCommentary('Golden goal! One strike settles the cup tie.');
      sfx.whistleSound(false);
    } else {
      finishMatch();
      return;
    }
  }

  // The rival coach re-reads the game every few seconds, out loud.
  M.coachTimer -= dt;
  if (M.coachTimer <= 0) {
    M.coachTimer = 3.2;
    const next = chooseCoachState(M.them, coachContext());
    if (next !== M.coachState) {
      M.coachState = next;
      addCommentary(`${M.them.coach}: ${COACH_STATE_LINES[next]}`);
    }
  }

  // Stamina: pressing and sprinting spend it, shape restores it.
  const rivalPressing = M.coachState === 'pressing' || M.coachState === 'attacking';
  M.staminaThem = clamp(M.staminaThem + dt * (rivalPressing ? -0.016 : 0.011), 0.12, 1);
  if (!input.sprint) {
    M.staminaUs = clamp(M.staminaUs + dt * 0.014 * (1 + (M.training.stamina || 0) * 0.12), 0.08, 1);
  }
  const territory = (M.ball.x - PITCH.x) / PITCH.w;
  const usTerritory = dirOf('us') > 0 ? territory : 1 - territory;
  M.momentum += ((usTerritory - 0.5) * 2 - M.momentum) * dt * 0.35;

  pickControlled(false);
  updateHuman(dt, input);
  for (const p of M.players) {
    p.cooldown = Math.max(0, p.cooldown - dt);
    p.dive = Math.max(0, Math.abs(p.dive) - dt * 2) * Math.sign(p.dive);
    if (p === M.controlled && !(M.ball.owner && M.ball.owner.side === 'them' && p.role === 'GK')) {
      if (p.side === 'us') continue;
    }
    const target = playerTarget(p, dt, input);
    if (target) moveToward(p, target, dt, target.sprint ? 1.16 : 0.92);
  }
  for (const p of M.players) {
    p.x = clamp(p.x + p.vx * dt, PITCH.x - 8, PITCH.x + PITCH.w + 8);
    p.y = clamp(p.y + p.vy * dt, PITCH.y - 8, PITCH.y + PITCH.h + 8);
    p.phase += Math.hypot(p.vx, p.vy) * dt * 0.055;
  }
  // Gentle separation so shirts never stack into one blob.
  for (let i = 0; i < M.players.length; i++) {
    for (let j = i + 1; j < M.players.length; j++) {
      const a = M.players[i];
      const b = M.players[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.hypot(dx, dy);
      if (d > 0.01 && d < 24) {
        const push = (24 - d) * 0.32;
        a.x -= (dx / d) * push; a.y -= (dy / d) * push;
        b.x += (dx / d) * push; b.y += (dy / d) * push;
      }
    }
  }
  updateBall(dt);
  if (M.phase === 'play') pickControlled(false);
}

function finishMatch() {
  M.phase = 'fulltime';
  M.finished = true;
  const won = M.scoreUs > M.scoreThem;
  const drew = M.scoreUs === M.scoreThem;
  setBanner('FULL TIME', `${M.us.name} ${M.scoreUs}–${M.scoreThem} ${M.them.name}`, 4);
  addCommentary(commentaryLine(
    won ? 'fulltimeWin' : drew ? 'fulltimeDraw' : 'fulltimeLose',
    { team: M.them.name }, rnd));
  sfx.whistleSound(true);
  sfx.crowdSwell(won ? 1 : 0.3);
  if (won) confettiBurst(PITCH.x + PITCH.w / 2, centreY(), [M.us.kit2, '#ffffff', M.us.kit]);
}

export function matchDetail() {
  return {
    label: M.label,
    scorerNames: [...M.scorerNames],
    trailedByTwo: M.trailedByTwo,
    passes: M.stats.passesDone,
    keeperSaves: M.stats.keeperSaves,
    stats: { ...M.stats },
  };
}
