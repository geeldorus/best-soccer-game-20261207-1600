// Deterministic showcase scenes for the screenshots: real game states staged
// through the same engine and screens a player reaches, frozen at the moment
// that shows the game best. ?shot=cover|league|goal|squad
import { G, resetSeason } from './state.js';
import { M, startMatch, PITCH, confettiBurst, setBanner, addCommentary } from './match-engine.js';
import { TEAMS, WEATHERS } from './data-teams.js';

export function seedShowcaseSeason() {
  G.season = 1;
  resetSeason(false);
  const rows = {
    lanterns: [6, 4, 1, 1, 13, 7, 13], kingsport: [6, 4, 2, 0, 12, 5, 14],
    ironfield: [6, 3, 2, 1, 9, 6, 11], marsh: [6, 3, 1, 2, 10, 9, 10],
    cobalt: [6, 3, 1, 2, 11, 8, 10], velvet: [6, 2, 2, 2, 11, 11, 8],
    northgate: [6, 2, 2, 2, 6, 6, 8], larkspur: [6, 2, 1, 3, 8, 11, 7],
    ashford: [6, 1, 3, 2, 7, 9, 6], gullwing: [6, 1, 2, 3, 8, 12, 5],
    dockside: [6, 1, 1, 4, 5, 12, 4], stonebridge: [6, 0, 2, 4, 3, 13, 2],
  };
  for (const team of TEAMS) {
    const [p, w, d, l, gf, ga, pts] = rows[team.id];
    G.table[team.id] = { p, w, d, l, gf, ga, pts };
  }
  G.round = 6;
  G.fixtures = ['kingsport', 'ironfield', 'marsh', 'cobalt', 'velvet', 'larkspur',
    'northgate', 'ashford', 'gullwing', 'dockside', 'stonebridge'];
  G.points = 145;
  G.training = { pace: 2, passing: 3, finishing: 2, pressing: 1, stamina: 2, keeper: 1 };
  G.scorers = { Lantern: 5, 'A. Wren': 4, Tide: 3, Ember: 1 };
  G.seasonGoals = 13;
  G.honours = { 'first-win': 1, 'clean-sheet': 1, 'pass-master': 1 };
  G.history = [
    { kind: 'league', opponentId: 'velvet', goalsFor: 3, goalsAgainst: 2, label: 'Lantern League', pointsEarned: 58, season: 1 },
    { kind: 'league', opponentId: 'northgate', goalsFor: 1, goalsAgainst: 0, label: 'Lantern League', pointsEarned: 46, season: 1 },
    { kind: 'cup', opponentId: 'dockside', goalsFor: 2, goalsAgainst: 1, label: 'Ember Cup QF', pointsEarned: 67, season: 1 },
    { kind: 'league', opponentId: 'cobalt', goalsFor: 2, goalsAgainst: 2, label: 'Lantern League', pointsEarned: 27, season: 1 },
  ];
  G.cupStage = 1;
  G.cupOpponents = ['dockside', 'ironfield', 'kingsport'];
}

function place(player, x, y, vx, vy) {
  player.x = x; player.y = y; player.vx = vx || 0; player.vy = vy || 0;
  const speed = Math.hypot(player.vx, player.vy);
  if (speed > 1) { player.faceX = player.vx / speed; player.faceY = player.vy / speed; }
}

function stageAttack() {
  const us = M.players.filter((p) => p.side === 'us');
  const them = M.players.filter((p) => p.side === 'them');
  // Lanterns breaking into the box, Northgate shirts converging.
  place(us[0], 74, 362, 12, 30);            // Wren, keeper
  place(us[1], 300, 250, 90, 20);           // Harbor
  place(us[2], 286, 478, 95, -14);          // Quill
  place(us[3], 520, 212, 150, 36);          // Ember
  place(us[4], 566, 430, 165, -30);         // Tide
  place(us[5], 742, 196, 190, 44);          // A. Wren, far-post run
  place(us[6], 688, 348, 205, 18);          // Lantern on the ball
  place(them[0], 842, 372, -8, 42);         // their keeper, set
  place(them[1], 744, 268, -120, 52);
  place(them[2], 724, 438, -110, -58);
  place(them[3], 612, 300, -150, 26);
  place(them[4], 640, 486, -140, -40);
  place(them[5], 486, 372, -120, 8);
  place(them[6], 392, 330, -80, 30);
  M.ball.owner = us[6];
  M.ball.x = 714; M.ball.y = 356; M.ball.z = 0;
  M.ball.lastTouch = us[6];
  M.controlled = us[6];
}

export function stageShot(name) {
  seedShowcaseSeason();
  if (name === 'league') {
    G.screen = 'hub';
    G.tab = 'league';
    return;
  }
  if (name === 'squad') {
    G.screen = 'hub';
    G.tab = 'squad';
    return;
  }
  if (name === 'goal') {
    startMatch({ kind: 'league', opponentId: 'northgate', formation: G.formation,
      difficulty: 'pro', training: G.training, label: 'Lantern League · Round 7', seed: 4242,
      weather: WEATHERS[0] });
    G.screen = 'match';
    M.scoreUs = 3; M.scoreThem = 2;
    M.clock = (87 / 90) * 150;
    M.half = 2;
    M.coachState = 'attacking';
    M.staminaUs = 0.42; M.morale = 0.9; M.momentum = 0.7; M.excitement = 1;
    // Second half: Lanterns attack left, ball already in the net.
    const us = M.players.filter((p) => p.side === 'us');
    const them = M.players.filter((p) => p.side === 'them');
    place(us[0], 820, 362, 0, 0);
    place(us[1], 560, 250, -60, 10);
    place(us[2], 590, 470, -55, -8);
    place(us[3], 330, 240, -120, 30);
    place(us[4], 300, 420, -110, -26);
    place(us[5], 150, 300, -90, 60);
    place(us[6], 118, 392, -40, 80);
    place(them[0], 92, 330, 0, 30);
    place(them[1], 240, 300, 30, 10);
    place(them[2], 260, 450, 24, -12);
    place(them[3], 420, 330, 40, 0);
    place(them[4], 470, 470, 36, -16);
    place(them[5], 640, 300, 30, 12);
    place(them[6], 700, 420, 26, -10);
    M.ball.owner = null;
    M.ball.x = PITCH.x - 12; M.ball.y = 392; M.ball.z = 6;
    M.ball.lastTouch = us[6];
    M.controlled = us[6];
    M.phase = 'goal';
    M.phaseT = 999;
    setBanner('GOAL!', 'Kofi Lantern · LAN 3–2 NOR · 87\'', 999);
    M.commentary = [];
    addCommentary('Threaded through for Lantern — the crowd rises!');
    addCommentary('Sigrun Halvorsen: Throwing bodies forward — space behind them!');
    addCommentary('GOAL! Lantern buries it and the harbour end erupts!');
    M.stats.possUs = 62; M.stats.possThem = 38;
    M.stats.shotsUs = 11; M.stats.shotsThem = 7;
    M.stats.passesDone = 31; M.stats.tackles = 8; M.stats.keeperSaves = 4;
    confettiBurst(180, 360, ['#f4c542', '#ffffff', '#0e7c86']);
    confettiBurst(458, 300, ['#f4c542', '#ffffff', '#0e7c86']);
    return;
  }
  // Cover: the attack at its best, everything readable at a glance.
  startMatch({ kind: 'league', opponentId: 'northgate', formation: G.formation,
    difficulty: 'pro', training: G.training, label: 'Lantern League · Round 7', seed: 777,
    weather: WEATHERS[0] });
  G.screen = 'match';
  M.scoreUs = 2; M.scoreThem = 1;
  M.clock = (41 / 90) * 150;
  M.half = 1;
  M.coachState = 'bus';
  M.staminaUs = 0.78; M.staminaThem = 0.66;
  M.morale = 0.5; M.momentum = 0.58; M.excitement = 0.92;
  M.phase = 'play';
  M.banner = null;
  stageAttack();
  M.commentary = [];
  addCommentary('What a stop! Wren gets a strong hand to it!');
  addCommentary('Ember threads it through — Lantern is in behind!');
  addCommentary('Sigrun Halvorsen: Every shirt behind the ball. Crosses or magic needed.');
  M.stats.possUs = 58; M.stats.possThem = 42;
  M.stats.shotsUs = 8; M.stats.shotsThem = 5;
  M.stats.passesDone = 24; M.stats.tackles = 6; M.stats.keeperSaves = 3;
}
