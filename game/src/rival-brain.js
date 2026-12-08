// The rival coach's readable mind. Five states the HUD names out loud, each
// changing how deep the line sits, how many shirts hunt the ball and how
// eagerly the forwards break — so the player can plan against a person.

export const COACH_STATES = {
  attacking: { label: 'ATTACKING', colour: '#f97316', lineShift: 0.16, pressers: 2, tempo: 1.12 },
  pressing: { label: 'PRESSING', colour: '#ef4444', lineShift: 0.1, pressers: 3, tempo: 1.08 },
  countering: { label: 'COUNTERING', colour: '#eab308', lineShift: -0.06, pressers: 1, tempo: 1.18 },
  dropping: { label: 'DROPPING OFF', colour: '#38bdf8', lineShift: -0.1, pressers: 1, tempo: 0.94 },
  bus: { label: 'PARKING THE BUS', colour: '#a78bfa', lineShift: -0.2, pressers: 1, tempo: 0.85 },
};

// Decide the state from the club's style, the score, the clock and who has
// the ball. Called every few seconds; the HUD announces every change.
export function chooseCoachState(team, ctx) {
  const { goalsFor, goalsAgainst, clockMinute, rivalHasBall, stamina } = ctx;
  const diff = goalsFor - goalsAgainst;
  const late = clockMinute >= 68;
  if (diff >= 1 && late && (team.style === 'bus' || diff >= 2)) return 'bus';
  if (diff <= -1 && late) return 'attacking';
  if (rivalHasBall) {
    if (team.style === 'counter' && diff >= 0) return 'countering';
    return 'attacking';
  }
  if (team.style === 'pressing' && stamina > 0.32) return 'pressing';
  if (team.style === 'bus') return diff >= 0 ? 'bus' : 'dropping';
  if (team.style === 'counter') return 'countering';
  if (team.style === 'possession' && diff < 0) return 'pressing';
  if (team.style === 'attacking') return diff <= -1 ? 'attacking' : 'pressing';
  return diff >= 1 ? 'dropping' : 'pressing';
}

export function stateProfile(state) {
  return COACH_STATES[state] || COACH_STATES.dropping;
}
