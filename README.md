# Lantern League

[![make.fun bounty](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/geeldorus/best-soccer-game-20261207-1600/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/geeldorus/best-soccer-game-20261207-1600/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)

Lead the **Harbour Lanterns** through an eleven-round, twelve-club seven-a-side
league and the three-tie **Ember Cup**, under the Emberwick floodlights. Every
club, coach, player and chant is invented for this game.

## The game

- **A full season**: 12 named clubs with kits, crests, coaches and styles
  (pressing, countering, possession, parking the bus), a live league table,
  simulated fixtures elsewhere, top scorers and match history.
- **Readable rival coaches**: the side panel names the state you are playing
  against — ATTACKING, PRESSING, COUNTERING, DROPPING OFF or PARKING THE BUS —
  and the line, pressers and tempo really change with it.
- **Fifteen named Lanterns**, three formations (2-3-1, 3-2-1, 2-2-2) and six
  training tracks bought with Lantern Points: pace, passing, finishing,
  pressing, stamina and keeper drills. Training gates the stronger clubs.
- **Real match feel**: passes that travel and can be cut out, through balls,
  charged shots that rise (and fly over if overcharged), keeper dives, the
  woodwork, tackles with a visible wind-up, fouls, corners, throw-ins, half
  time with ends swapped, stamina and morale that bite late on, weather that
  changes the surface, harbour-radio commentary, a bouncing crowd and
  synthesised WebAudio whistles, kicks and goal horns.
- **Honours**: twelve achievements and a trophy cabinet, from First Light to
  Lantern Champions. Progress saves on your device.

## Controls

| Action | Keys |
| --- | --- |
| Move | WASD / arrow keys |
| Sprint | SHIFT (drains stamina) |
| Pass | J — or click a team-mate |
| Through ball / send a presser | L — or click open grass |
| Shoot (hold to charge) / tackle | K |
| Switch player | SPACE |
| Pause · mute | P / Esc · M |

Menus are fully mouse-driven; 1–4 switch clubhouse tabs and Enter kicks off
the next league match.

## Run it

Serve `game/` with any static file server and open `index.html` — it plays
offline with no network request. `node serve.ts` serves it on port 8080.
`MAKEFUN_OUTPUT_DIR=out node main.ts` writes the hand-in dossier.

Built for the [make.fun best soccer game bounty](https://make.fun/bounty/best-soccer-game-20261207-1600).
New here? Join via https://make.fun/r/wrkfr1gn

MIT licensed; see `LICENSE`.
