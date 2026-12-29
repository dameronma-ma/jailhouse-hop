---
name: verify-game
description: Prove that Jailhouse Hop works by playing it in a real browser with real keys, or with the robots. Use it after any change a player could notice, and to find out what each game is and how to get to it.
---

# Verify the game

There are two ways to prove a change, and most changes need both. `bin/verify` opens the real page in Chrome, presses the keys a player would, and takes pictures. The robots in `tools/tests/` play thousands of rounds without a screen.

The [map of the games](features/README.md) says what every game is, how to get to it and which checks play it.

## Launch

```bash
npm run preview
```

It builds the website and serves it at http://localhost:8080. It is ready when it prints the address. `Ctrl+C` stops it. `npm start` serves `src/` as it is, so an edit shows up when you reload.

`bin/verify` needs neither. It builds the website, serves it on a free port, and stops everything when it is done.

## Doctor

```bash
.claude/skills/verify-game/bin/verify doctor
```

It changes nothing. It says whether Node is new enough, where Chrome is, and whether every script the page asks for is there. If Chrome is somewhere unusual, set `CHROME` to it.

## Drive

```bash
.claude/skills/verify-game/bin/verify
```

That walks from the title screen to all six levels and every other game, plays each one for a few seconds, and opens the game again with the server gone. It takes about 40 seconds. To do fewer, name them by their titles:

```bash
.claude/skills/verify-game/bin/verify hop-the-road the-yard
```

Part of a title is enough, and `no-internet` is the one with no server. It finds the games by itself, so a new game needs nothing added here.

It fails if it can't get to a game through the menus, if the keys move nothing, or if the page has an error. It can't tell whether a game is fair or can be won. The robots do that:

```bash
npm run test:all
```

`npm test -- rules` runs only the checks with that name, and prints everything they say. `SEED=7 npm test` uses different random numbers. They are the same on every other run, so a failed check can be repeated.

| Check        | What it is for                                                                                         |
| ------------ | ------------------------------------------------------------------------------------------------------ |
| `rules.js`   | About a hundred rules a player relies on, then a long stretch of random button mashing                 |
| `screens.js` | Draws every screen, looks for words that run off the edge, and presses the real buttons                |
| `sounds.js`  | Plays every sound and every carol on a pretend synthesizer                                             |
| `arcade.js`  | The Rec Room: rounds, saves and menus, and more mashing                                                |
| `rounds.js`  | A robot has to win each floor game and ride, round after round                                         |
| `runs.js`    | Robots play whole runs of the Pillow Riot and the Ball Run                                             |
| `hills.js`   | Rolls through all five landscapes and says where the robot falls                                       |
| `ball.js`    | The Big Hill, with good and bad timing                                                                 |
| `climb.js`   | Twenty thousand made-up floors with no dead ends allowed                                               |
| `ledges.js`  | A guard on the next platform must always leave a moment to jump over                                   |
| `bumps.js`   | Running into a guard always costs a life, unless something protects you, and then the screen says what |
| `thumbs.js`  | Climbs every ladder with the unsteady thumbs of an adult and of a child                                |
| `fixed.js`   | Bugs found by playing, so they stay fixed                                                              |
| `folders.js` | Everything about a game stays in its own folder                                                        |
| `guides.js`  | These pages name every game and every file, and their links work                                       |

The robots press the same buttons a person has, and see everything a little late.

## Evidence

`bin/verify` prints the folder its pictures are in. Each game has its card or its setup page, then the game being played upright and sideways, at the size of an iPad. Look at them. A game can pass and still look wrong.

A fair proof goes through the menus and presses keys. Calling `newRun('cross')` in the console is a quick way to look at something, and it proves nothing about the way there.

## Cleanup

`bin/verify` closes its own Chrome and its own server, and leaves the pictures. Your own Chrome is never touched. Delete the pictures when you are done with them.
