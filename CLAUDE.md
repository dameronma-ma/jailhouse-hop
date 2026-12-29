# Jailhouse Hop

A finished arcade game that people have on their devices. Keep it playing the same unless the task is to change it.

@.github/CONTRIBUTING.md

## Where things go

```
src/engine/       What the games share: the rules, the drawing, the sound, the buttons
src/games/        One folder for each game, with everything about it
  jail/           Four levels of the Nice List, and four Rec Room games made from them
  climb/          The Endless Climb
  ball-run/       The Big Hill, Ball Run, Snowball and Coal Drop
  riot/           The Pillow Riot and Boss Fights
  road/           Hop the Road
  flight/         Silent Flight and Sky Shooter
src/images/       The icons, and the picture that comes with a shared link
tools/            What builds the game, and the server for trying it out
tools/tests/      The checks
.claude/skills/   The map of the games, and how to do each job
.github/          The checks on GitHub, how to help, and the pictures in the README
```

- A game's title, rounds, instructions, picture and lessons are all in its own folder. A game uses nothing from another game's folder. The engine uses nothing from any of them except the jail, which shares its rules. `folders.js` checks this.
- What a player gets goes in `src/`. Everything else goes in `tools/`. Do not add folders at the top.
- There is no `docs/` folder. How to do something goes in a skill, and what a game is goes in its page on the map. Each fact is written down once.

## Skills

- [`verify-game`](.claude/skills/verify-game/SKILL.md) proves the game works, and has the [map of every game](.claude/skills/verify-game/features/README.md).
- [`how-it-works`](.claude/skills/how-it-works/SKILL.md) explains the code: the short names, the files, saves, and putting a change online.
- [`change-a-level`](.claude/skills/change-a-level/SKILL.md) is for the levels of the jail.
- [`change-the-hills`](.claude/skills/change-the-hills/SKILL.md) is for the Big Hill and the Ball Run landscapes.
- [`add-a-game`](.claude/skills/add-a-game/SKILL.md) puts a new game in the Rec Room.
- [`change-art-or-music`](.claude/skills/change-art-or-music/SKILL.md) is for the drawings, the carols and the sounds.

## Working here

- Nothing needs installing. Before you say a change works, run `npm run test:all` and `.claude/skills/verify-game/bin/verify`. Run `npm run format` before you commit.
- Never rename a save that starts with `croak-` or a game's short name in `GAMES`, and never change an address on the website. People would lose their scores.
- Pushing to `main` updates the live game once the checks pass, so work on a branch unless the owner says otherwise.
- The code has no comments, on purpose, apart from the line at the top of a check that says how to run it. Use clear names, and explain the rest in the skill it belongs to.
- `README.md` is written by hand in the frog's voice. Fix a broken link or a wrong fact, and leave the rest alone.
- There is no changelog. The commits and the releases say what changed.
