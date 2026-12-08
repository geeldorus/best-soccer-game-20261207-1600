// Your fifteen Harbour Lanterns, the three formations they can line up in,
// the six training tracks Lantern Points buy, and the honours board.

export const SQUAD = [
  { name: 'Tomas Wren', short: 'Wren', role: 'GK', shirt: 1, pace: 58, pass: 66, finish: 20, tackle: 40, stamina: 70, hair: '#2b2118', skin: '#e8b48c' },
  { name: 'Jude Harbor', short: 'Harbor', role: 'DF', shirt: 4, pace: 72, pass: 70, finish: 45, tackle: 84, stamina: 82, hair: '#111111', skin: '#8a5a3b' },
  { name: 'Milo Quill', short: 'Quill', role: 'DF', shirt: 5, pace: 76, pass: 74, finish: 42, tackle: 80, stamina: 79, hair: '#6b4423', skin: '#f0c8a0' },
  { name: 'Sana Ember', short: 'Ember', role: 'MF', shirt: 8, pace: 80, pass: 88, finish: 68, tackle: 66, stamina: 86, hair: '#1c1c22', skin: '#c98a5e' },
  { name: 'Rhea Tide', short: 'Tide', role: 'MF', shirt: 10, pace: 84, pass: 85, finish: 76, tackle: 60, stamina: 80, hair: '#8a2f1b', skin: '#f3d0b0' },
  { name: 'Kofi Lantern', short: 'Lantern', role: 'FW', shirt: 9, pace: 90, pass: 72, finish: 86, tackle: 52, stamina: 78, hair: '#0d0d0d', skin: '#6e4426' },
  { name: 'Ada Wren', short: 'A. Wren', role: 'FW', shirt: 11, pace: 88, pass: 78, finish: 82, tackle: 55, stamina: 83, hair: '#d9a441', skin: '#eec39b' },
  { name: 'Piotr Vale', short: 'Vale', role: 'DF', shirt: 3, pace: 68, pass: 64, finish: 38, tackle: 86, stamina: 84, hair: '#3a3a3a', skin: '#e8b48c' },
  { name: 'Nia Sorrel', short: 'Sorrel', role: 'MF', shirt: 6, pace: 78, pass: 82, finish: 60, tackle: 74, stamina: 88, hair: '#241a12', skin: '#a06a42' },
  { name: 'Leo Fenwick', short: 'Fenwick', role: 'FW', shirt: 7, pace: 92, pass: 70, finish: 78, tackle: 48, stamina: 74, hair: '#54331a', skin: '#f0c8a0' },
  { name: 'Iris Nocturne', short: 'Nocturne', role: 'MF', shirt: 14, pace: 82, pass: 90, finish: 70, tackle: 58, stamina: 76, hair: '#101018', skin: '#d9a077' },
  { name: 'Owen Brandt', short: 'Brandt', role: 'DF', shirt: 2, pace: 74, pass: 68, finish: 50, tackle: 82, stamina: 81, hair: '#7a5a2e', skin: '#eec39b' },
  { name: 'Maya Gull', short: 'Gull', role: 'FW', shirt: 17, pace: 89, pass: 76, finish: 80, tackle: 50, stamina: 77, hair: '#2b2118', skin: '#c98a5e' },
  { name: 'Silas Reed', short: 'Reed', role: 'GK', shirt: 13, pace: 55, pass: 62, finish: 18, tackle: 38, stamina: 68, hair: '#111111', skin: '#8a5a3b' },
  { name: 'Cleo Marsh', short: 'Marsh', role: 'MF', shirt: 16, pace: 81, pass: 84, finish: 72, tackle: 64, stamina: 85, hair: '#6b4423', skin: '#f3d0b0' },
];

// Seven-a-side shapes. Coordinates run from your own goal (x 0) to theirs
// (x 1); the engine mirrors them when ends swap at half time.
export const FORMATIONS = [
  { id: '231', name: '2-3-1 Lantern', note: 'Balanced. Ember and Tide run the middle.',
    spots: [[0.04, 0.5], [0.22, 0.3], [0.22, 0.7], [0.42, 0.22], [0.46, 0.5], [0.42, 0.78], [0.68, 0.5]] },
  { id: '321', name: '3-2-1 Harbour Wall', note: 'Three at the back. Hard to break, slower to break out.',
    spots: [[0.04, 0.5], [0.2, 0.2], [0.18, 0.5], [0.2, 0.8], [0.45, 0.35], [0.45, 0.65], [0.66, 0.5]] },
  { id: '222', name: '2-2-2 Twin Flames', note: 'Two strikers. Goals at both ends, probably.',
    spots: [[0.04, 0.5], [0.22, 0.32], [0.22, 0.68], [0.44, 0.32], [0.44, 0.68], [0.66, 0.36], [0.66, 0.64]] },
];

// Which squad members start in each formation slot, keeper first.
export const STARTERS = [0, 1, 2, 3, 4, 6, 5];

export const TRAINING = [
  { id: 'pace', name: 'Sprint Ladders', icon: '»', note: '+ team pace, sharper counters', max: 5 },
  { id: 'passing', name: 'One-Touch Rondo', icon: '◎', note: '+ pass speed and first touch', max: 5 },
  { id: 'finishing', name: 'Top-Bin Fridays', icon: '✦', note: '+ shot power and placement', max: 5 },
  { id: 'pressing', name: 'Trap & Swarm', icon: '✕', note: '+ tackle reach, faster press', max: 5 },
  { id: 'stamina', name: 'Harbour Hill Runs', icon: '♥', note: '+ stamina pool and recovery', max: 5 },
  { id: 'keeper', name: 'Wren Wall Drills', icon: '▣', note: '+ keeper reactions and dives', max: 5 },
];

export function trainingCost(level) {
  return 30 + level * 35;
}

export const ACHIEVEMENTS = [
  { id: 'first-win', name: 'First Light', note: 'Win any match' },
  { id: 'clean-sheet', name: 'Shutters Down', note: 'Win without conceding' },
  { id: 'hat-trick', name: 'Three Candles', note: 'One Lantern scores three in a match' },
  { id: 'comeback', name: 'Ember Revival', note: 'Win after trailing by two' },
  { id: 'top-table', name: 'Top of the Harbour', note: 'Sit first in the Lantern League' },
  { id: 'cup-winner', name: 'Ember Cup Lifted', note: 'Win the Ember Cup final' },
  { id: 'league-title', name: 'Lantern Champions', note: 'Finish a season first' },
  { id: 'ten-goals', name: 'Ten Lanterns Lit', note: 'Score ten league goals in a season' },
  { id: 'giant-killer', name: 'Giant Killer', note: 'Beat a club rated 80 or higher' },
  { id: 'pass-master', name: 'Rondo Royalty', note: 'Complete 25 passes in one match' },
  { id: 'wall', name: 'The Wren Wall', note: 'Your keeper saves five shots in a match' },
  { id: 'unbeaten', name: 'Harbour Fortress', note: 'Five league matches unbeaten' },
];

export const DIFFICULTIES = [
  { id: 'amateur', name: 'Amateur', speed: 0.92, react: 0.8, finish: 0.85 },
  { id: 'pro', name: 'Pro', speed: 1.0, react: 1.0, finish: 1.0 },
  { id: 'legend', name: 'Legend', speed: 1.07, react: 1.2, finish: 1.14 },
];
