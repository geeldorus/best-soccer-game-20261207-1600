// The twelve clubs of the Lantern League: kits, crests, coaches and styles.
// Every name here is invented for this game; ratings drive the simulated
// fixtures, the rival brain and how hard each club presses and finishes.

export const PLAYER_CLUB_ID = 'lanterns';

export const TEAMS = [
  { id: 'lanterns', name: 'Harbour Lanterns', short: 'LAN', town: 'Emberwick Harbour',
    kit: '#12a5b4', kit2: '#f4c542', shorts: '#0b2e3d', pattern: 'sash',
    coach: 'Mara Voss', coachLine: 'Shape first, then the spark.',
    style: 'balanced', attack: 74, defence: 72, pace: 75, press: 70, keeper: 73 },
  { id: 'kingsport', name: 'Kingsport Royals', short: 'KIN', town: 'Kingsport',
    kit: '#7b1e3b', kit2: '#f7e7c3', shorts: '#2a0e18', pattern: 'stripe',
    coach: 'Reginald Hart', coachLine: 'We do not chase. We arrive.',
    style: 'possession', attack: 84, defence: 82, pace: 76, press: 66, keeper: 85 },
  { id: 'ironfield', name: 'Ironfield United', short: 'IRO', town: 'Ironfield',
    kit: '#3a3f4a', kit2: '#e4572e', shorts: '#191c22', pattern: 'band',
    coach: 'Bram Kessler', coachLine: 'Win the second ball. Win the day.',
    style: 'pressing', attack: 78, defence: 80, pace: 79, press: 90, keeper: 78 },
  { id: 'marsh', name: 'Marshlight Rovers', short: 'MAR', town: 'Marshlight',
    kit: '#2e7d32', kit2: '#e8f5c8', shorts: '#173d1a', pattern: 'hoops',
    coach: 'Ines Delacroix', coachLine: 'Patience, then one clean cut.',
    style: 'counter', attack: 79, defence: 74, pace: 88, press: 62, keeper: 74 },
  { id: 'cobalt', name: 'Cobalt City', short: 'COB', town: 'Cobalt City',
    kit: '#1d4ed8', kit2: '#93c5fd', shorts: '#0b1e4b', pattern: 'stripe',
    coach: 'Yusuf Adeyemi', coachLine: 'The ball moves faster than legs.',
    style: 'possession', attack: 82, defence: 76, pace: 80, press: 78, keeper: 79 },
  { id: 'ashford', name: 'Ashford Athletic', short: 'ASH', town: 'Ashford',
    kit: '#e8e3d8', kit2: '#b91c1c', shorts: '#7f1d1d', pattern: 'sash',
    coach: 'Tom Ellery', coachLine: 'Honest running beats clever standing.',
    style: 'balanced', attack: 73, defence: 73, pace: 74, press: 72, keeper: 72 },
  { id: 'northgate', name: 'Northgate', short: 'NOR', town: 'Northgate',
    kit: '#111827', kit2: '#facc15', shorts: '#000000', pattern: 'band',
    coach: 'Sigrun Halvorsen', coachLine: 'A wall first. A door when we choose.',
    style: 'bus', attack: 70, defence: 86, pace: 68, press: 55, keeper: 87 },
  { id: 'velvet', name: 'Velvet Town', short: 'VEL', town: 'Velvet Town',
    kit: '#6d28d9', kit2: '#f5d0fe', shorts: '#2e1065', pattern: 'hoops',
    coach: 'Caspian Mire', coachLine: 'Make them dizzy, then make them pay.',
    style: 'attacking', attack: 85, defence: 68, pace: 84, press: 74, keeper: 70 },
  { id: 'dockside', name: 'Dockside Wanderers', short: 'DOC', town: 'the Docks',
    kit: '#b45309', kit2: '#111827', shorts: '#111827', pattern: 'stripe',
    coach: 'Paddy Rourke', coachLine: 'Every tackle is a love letter.',
    style: 'pressing', attack: 72, defence: 75, pace: 77, press: 85, keeper: 73 },
  { id: 'larkspur', name: 'Larkspur', short: 'LAR', town: 'Larkspur Vale',
    kit: '#db2777', kit2: '#ffffff', shorts: '#500724', pattern: 'sash',
    coach: 'June Okafor', coachLine: 'Young legs, old heads, brave hearts.',
    style: 'counter', attack: 76, defence: 70, pace: 90, press: 68, keeper: 71 },
  { id: 'stonebridge', name: 'Stonebridge', short: 'STO', town: 'Stonebridge',
    kit: '#57534e', kit2: '#d6d3d1', shorts: '#1c1917', pattern: 'band',
    coach: 'Walter Grimm', coachLine: 'Nothing fancy survives November.',
    style: 'bus', attack: 69, defence: 81, pace: 66, press: 58, keeper: 82 },
  { id: 'gullwing', name: 'Gullwing Athletic', short: 'GUL', town: 'Gullwing Bay',
    kit: '#f8fafc', kit2: '#0284c7', shorts: '#0c4a6e', pattern: 'hoops',
    coach: 'Felix Mariner', coachLine: 'Ride the wind, never fight it.',
    style: 'attacking', attack: 77, defence: 71, pace: 83, press: 70, keeper: 72 },
];

export function teamById(id) {
  return TEAMS.find((t) => t.id === id) || TEAMS[0];
}

export function overallOf(team) {
  return Math.round((team.attack + team.defence + team.pace + team.press + team.keeper) / 5);
}

// Outfield shirts each rival club fields, so scorers and commentary can name
// them. Seven-a-side: a keeper plus six, listed back to front.
export const RIVAL_SQUADS = {
  kingsport: ['A. Crown', 'D. Mercer', 'L. Ashworth', 'R. Vale', 'T. Quinn', 'H. Sterling', 'E. Crown'],
  ironfield: ['K. Brandt', 'M. Vogel', 'J. Stahl', 'P. Rurik', 'S. Dorn', 'F. Kessler', 'O. Brandt'],
  marsh: ['C. Fenwick', 'B. Sorrel', 'N. Heron', 'W. Marsh', 'A. Reed', 'L. Fenwick', 'T. Sorrel'],
  cobalt: ['I. Mensah', 'D. Osei', 'K. Adeyemi', 'R. Fontaine', 'M. Iversen', 'J. Cobalt', 'S. Mensah'],
  ashford: ['G. Hartley', 'P. Nugent', 'C. Ellery', 'D. Moss', 'R. Tanner', 'B. Hartley', 'W. Nugent'],
  northgate: ['E. Halvorsen', 'S. Brandt', 'A. Vik', 'M. Solberg', 'H. Fjell', 'K. Vik', 'R. Solberg'],
  velvet: ['L. Mire', 'V. Sable', 'C. Nocturne', 'A. Velvet', 'R. Sable', 'D. Mire', 'F. Nocturne'],
  dockside: ['M. Rourke', 'S. Doyle', 'T. Brennan', 'J. Keane', 'P. Doyle', 'C. Rourke', 'D. Brennan'],
  larkspur: ['A. Okafor', 'Z. Lark', 'M. Vale', 'T. Osei', 'J. Lark', 'K. Vale', 'R. Okafor'],
  stonebridge: ['H. Grimm', 'W. Stone', 'E. Bridge', 'M. Grimm', 'T. Stone', 'A. Bridge', 'J. Grimm'],
  gullwing: ['F. Mariner', 'S. Gull', 'R. Wing', 'C. Bay', 'L. Mariner', 'N. Gull', 'P. Wing'],
  lanterns: ['T. Wren', 'J. Harbor', 'M. Quill', 'S. Ember', 'R. Tide', 'K. Lantern', 'A. Wren'],
};

export const WEATHERS = [
  { id: 'clear', name: 'Clear floodlit night', grip: 1.0, note: 'A true surface. Passes zip.' },
  { id: 'rain', name: 'Harbour rain', grip: 0.82, note: 'Skiddy ball, heavy legs late on.' },
  { id: 'wind', name: 'Gullwing wind', grip: 0.94, note: 'Long shots drift. Keep them low.' },
  { id: 'frost', name: 'Frost on the wings', grip: 0.9, note: 'First touches bounce away.' },
];
