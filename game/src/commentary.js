// The harbour radio voice: short lines that name the players involved, so a
// goal, a save or a coach changing shape always reads as a story beat.

const LINES = {
  goal: [
    'GOAL! {name} buries it and the harbour end erupts!',
    '{name} finds the corner — the net is still rippling!',
    'It is in! {name} wheels away toward the lanterns!',
  ],
  conceded: [
    '{name} scores for {team}. The away end bounces.',
    'Beaten at last — {name} finishes for {team}.',
  ],
  save: [
    'What a stop! {name} gets a strong hand to it!',
    '{name} reads it all the way. Superb goalkeeping.',
  ],
  post: [
    'Off the woodwork! Inches from glory!',
    'The post is still singing. So close!',
  ],
  tackle: [
    'Crunching challenge from {name} — ball won cleanly!',
    '{name} steps in and takes it. Textbook defending.',
  ],
  foul: [
    'The whistle goes. {name} was late there.',
    'Free kick. The referee had no choice.',
  ],
  through: [
    'Threaded through for {name} — the crowd rises!',
    'A pass with eyes. {name} is in behind!',
  ],
  counter: [
    'Turned over! The counter is on!',
    'Numbers flooding forward on the break!',
  ],
  kickoff: [
    'We are under way under the harbour floodlights.',
    'The lanterns are lit. Kick-off at Emberwick.',
  ],
  halftime: [
    'Half time. Both coaches earn their money now.',
    'The whistle sends them in. Time to redraw the plan.',
  ],
  fulltimeWin: [
    'Full time — the Lanterns take the points home!',
    'It ends in song. A harbour night to remember.',
  ],
  fulltimeLose: [
    'Full time. The points sail away with {team}.',
    'Beaten tonight. The lanterns dim, briefly.',
  ],
  fulltimeDraw: [
    'Honours even. Neither side would yield.',
    'A point apiece, and both ends applaud.',
  ],
};

export function commentaryLine(kind, vars, rnd) {
  const pool = LINES[kind] || LINES.kickoff;
  let line = pool[Math.floor(rnd() * pool.length)];
  for (const [key, value] of Object.entries(vars || {})) {
    line = line.replaceAll(`{${key}}`, value);
  }
  return line;
}

export const COACH_STATE_LINES = {
  attacking: 'Throwing bodies forward — space behind them!',
  pressing: 'Hunting in packs. Play through the first wave.',
  countering: 'Sitting off, coiled for the break.',
  dropping: 'Dropping into shape. Patience will be tested.',
  bus: 'Every shirt behind the ball. Crosses or magic needed.',
};
