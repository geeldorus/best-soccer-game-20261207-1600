// Season state: the league table, fixtures, Ember Cup run, Lantern Points,
// training levels, honours and match history, saved between visits.
import { TEAMS, PLAYER_CLUB_ID, teamById, overallOf } from './data-teams.js';
import { ACHIEVEMENTS } from './data-squad.js';

const SAVE_KEY = 'lantern-league-save-v1';

export const G = {
  screen: 'hub',          // hub | match | fulltime
  tab: 'league',          // league | squad | cup | honours
  season: 1,
  round: 0,               // next league round to play, 0..10
  table: {},              // teamId -> row
  fixtures: [],           // player fixture opponent ids in order
  cupStage: 0,            // 0 QF, 1 SF, 2 Final, 3 lifted
  cupOpponents: [],
  points: 60,             // Lantern Points to spend on training
  training: { pace: 0, passing: 0, finishing: 0, pressing: 0, stamina: 0, keeper: 0 },
  formation: '231',
  difficulty: 'pro',
  honours: {},            // achievement id -> season earned
  history: [],            // finished matches, newest first
  scorers: {},            // Lantern short name -> season goals
  unbeatenRun: 0,
  seasonGoals: 0,
  lastResult: null,
  toast: '',
  toastUntil: 0,
};

function blankRow() {
  return { p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 };
}

export function resetSeason(keepTraining) {
  G.table = {};
  for (const t of TEAMS) G.table[t.id] = blankRow();
  const others = TEAMS.filter((t) => t.id !== PLAYER_CLUB_ID).map((t) => t.id);
  // A fixed shuffled order per season so every campaign feels different.
  let seed = G.season * 7919 + 13;
  const rnd = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
  for (let i = others.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [others[i], others[j]] = [others[j], others[i]];
  }
  G.fixtures = others;
  G.round = 0;
  G.cupStage = 0;
  G.cupOpponents = pickCupOpponents(rnd);
  G.scorers = {};
  G.seasonGoals = 0;
  G.unbeatenRun = 0;
  if (!keepTraining) {
    G.training = { pace: 0, passing: 0, finishing: 0, pressing: 0, stamina: 0, keeper: 0 };
    G.points = 60;
  }
}

function pickCupOpponents(rnd) {
  const pool = TEAMS.filter((t) => t.id !== PLAYER_CLUB_ID)
    .sort((a, b) => overallOf(a) - overallOf(b));
  const qf = pool[Math.floor(rnd() * 4)];
  const sf = pool[4 + Math.floor(rnd() * 4)];
  const fin = pool[8 + Math.floor(rnd() * 3)];
  return [qf.id, sf.id, fin.id];
}

export function sortedTable() {
  return TEAMS.map((t) => ({ team: t, row: G.table[t.id] }))
    .sort((a, b) =>
      b.row.pts - a.row.pts ||
      (b.row.gf - b.row.ga) - (a.row.gf - a.row.ga) ||
      b.row.gf - a.row.gf ||
      a.team.name.localeCompare(b.team.name));
}

export function leaguePosition(teamId) {
  return sortedTable().findIndex((e) => e.team.id === teamId) + 1;
}

export function nextOpponentId() {
  return G.round < G.fixtures.length ? G.fixtures[G.round] : null;
}

function applyResult(homeId, awayId, homeGoals, awayGoals) {
  const h = G.table[homeId];
  const a = G.table[awayId];
  h.p++; a.p++;
  h.gf += homeGoals; h.ga += awayGoals;
  a.gf += awayGoals; a.ga += homeGoals;
  if (homeGoals > awayGoals) { h.w++; a.l++; h.pts += 3; }
  else if (homeGoals < awayGoals) { a.w++; h.l++; a.pts += 3; }
  else { h.d++; a.d++; h.pts++; a.pts++; }
}

// Goals for a simulated club: rating-led, with enough swing for upsets.
function simGoals(team, foe, rnd) {
  const edge = (team.attack - foe.defence) / 14;
  const mean = Math.max(0.25, 1.25 + edge);
  let goals = 0;
  let p = Math.exp(-mean);
  let cumulative = p;
  const roll = rnd();
  while (roll > cumulative && goals < 6) {
    goals++;
    p *= mean / goals;
    cumulative += p;
  }
  return goals;
}

// The other five fixtures of the round, played while you were on the pitch.
export function simulateOtherFixtures(rnd) {
  const playing = new Set([PLAYER_CLUB_ID, nextOpponentId()]);
  const rest = TEAMS.filter((t) => !playing.has(t.id)).map((t) => t.id);
  const lines = [];
  for (let i = 0; i + 1 < rest.length; i += 2) {
    const home = teamById(rest[i]);
    const away = teamById(rest[i + 1]);
    const hg = simGoals(home, away, rnd);
    const ag = simGoals(away, home, rnd);
    applyResult(home.id, away.id, hg, ag);
    lines.push(`${home.short} ${hg}–${ag} ${away.short}`);
  }
  return lines;
}

export function earnHonour(id) {
  if (G.honours[id]) return false;
  G.honours[id] = G.season;
  const found = ACHIEVEMENTS.find((a) => a.id === id);
  if (found) showToast(`Honour earned: ${found.name}`);
  return true;
}

export function showToast(text) {
  G.toast = text;
  G.toastUntil = performance.now() + 3600;
}

// Fold a finished match into the season. kind: league | cup | quick.
export function recordMatch(kind, opponentId, goalsFor, goalsAgainst, detail, rnd) {
  const won = goalsFor > goalsAgainst;
  const drew = goalsFor === goalsAgainst;
  let pointsEarned = goalsFor * 6 + (won ? 40 : drew ? 15 : 5);
  if (kind === 'league') {
    applyResult(PLAYER_CLUB_ID, opponentId, goalsFor, goalsAgainst);
    detail.otherScores = simulateOtherFixtures(rnd);
    G.round++;
    G.seasonGoals += goalsFor;
    G.unbeatenRun = won || drew ? G.unbeatenRun + 1 : 0;
    if (leaguePosition(PLAYER_CLUB_ID) === 1 && G.round >= 2) earnHonour('top-table');
    if (G.seasonGoals >= 10) earnHonour('ten-goals');
    if (G.unbeatenRun >= 5) earnHonour('unbeaten');
    if (G.round >= G.fixtures.length && leaguePosition(PLAYER_CLUB_ID) === 1) {
      earnHonour('league-title');
      pointsEarned += 150;
    }
  } else if (kind === 'cup') {
    if (won) {
      G.cupStage++;
      pointsEarned += 30 + G.cupStage * 25;
      if (G.cupStage >= 3) earnHonour('cup-winner');
    } else {
      G.cupStage = 0;
      G.cupOpponents = pickCupOpponents(rnd);
    }
  }
  if (won) earnHonour('first-win');
  if (won && goalsAgainst === 0) earnHonour('clean-sheet');
  if (won && detail.trailedByTwo) earnHonour('comeback');
  if (won && overallOf(teamById(opponentId)) >= 80) earnHonour('giant-killer');
  if (detail.passes >= 25) earnHonour('pass-master');
  if (detail.keeperSaves >= 5) earnHonour('wall');
  for (const name of detail.scorerNames) {
    G.scorers[name] = (G.scorers[name] || 0) + 1;
  }
  const counts = {};
  for (const name of detail.scorerNames) counts[name] = (counts[name] || 0) + 1;
  if (Object.values(counts).some((c) => c >= 3)) earnHonour('hat-trick');
  G.points += pointsEarned;
  const entry = {
    kind, opponentId, goalsFor, goalsAgainst,
    label: detail.label, pointsEarned, season: G.season,
  };
  G.history.unshift(entry);
  G.history = G.history.slice(0, 14);
  G.lastResult = { ...entry, detail };
  saveGame();
  return pointsEarned;
}

export function saveGame() {
  try {
    const { screen, tab, toast, toastUntil, lastResult, ...keep } = G;
    localStorage.setItem(SAVE_KEY, JSON.stringify(keep));
  } catch { /* private mode: the season simply will not persist */ }
}

export function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);
    if (!data.table || !Array.isArray(data.fixtures)) return false;
    Object.assign(G, data);
    G.screen = 'hub';
    return true;
  } catch {
    return false;
  }
}
