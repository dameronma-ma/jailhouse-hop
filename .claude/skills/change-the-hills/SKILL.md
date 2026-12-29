---
name: change-the-hills
description: Change the ground in the Big Hill or in the five Ball Run landscapes, such as hills, gaps, ice, hooks, cannons, flags and stampers.
---

# Change the hills

The Big Hill is one list of pieces of ground, from left to right, in [`ride.js`](../../../src/games/ball-run/ride.js). The other landscapes use the pieces in [`course.js`](../../../src/games/ball-run/course.js), and every round is a different mix of them.

1. Change or add a piece, using the tables below. Every piece has to start and end on solid ground, with room to get going.
2. In `course.js` each piece starts with a number from 1 to 3 for how tough it is. The pieces under `high` have a letter on a hard way round.
3. Run `npm test -- hills` and `npm test -- ball`. They roll through every landscape and say where the robot falls. If it falls on the same stretch more than twice, the stretch is too hard.
4. Run `npm run test:all`, then look at it with `.claude/skills/verify-game/bin/verify the-big-hill ball-run`.

A piece is `[shape, width, drop, things...]`. A minus drop goes up. The shapes are `flat`, `hill`, `step`, `gap`, `ice` and `thin`. Thin ground is solid until the third flag, and after that it is ice that breaks behind him.

A thing is `[what, how far along, how high above the ground, more]`.

| What    | What it is                                                           | More                                           |
| ------- | -------------------------------------------------------------------- | ---------------------------------------------- |
| `d`     | A duck                                                               |                                                |
| `g`     | A guard                                                              |                                                |
| `m`     | Mints                                                                | How many                                       |
| `p`     | A present                                                            |                                                |
| `b`     | A gumdrop, which bounces him                                         |                                                |
| `l`     | One of the letters H, O and P                                        | Which one                                      |
| `h`     | A hook for his tongue                                                |                                                |
| `c`     | A cannon                                                             | Where it points until he aims it               |
| `w`     | An ice wall                                                          |                                                |
| `top`   | A ledge                                                              | Its width                                      |
| `i`     | Crumbling ice                                                        | How many pieces                                |
| `f`     | A flag, where he starts again after a crash                          |                                                |
| `snow`  | The giant snowball starts here                                       |                                                |
| `stop`  | The snowball ends here                                               |                                                |
| `end`   | The way out                                                          |                                                |
| `jelly` | This piece of ground bounces him                                     |                                                |
| `belt`  | This piece of ground moves. The number after it is how hard it pulls |                                                |
| `goo`   | Sticky chocolate                                                     | Its width                                      |
| `ici`   | An icicle                                                            | How high it hangs                              |
| `press` | A stamper                                                            | How far into its beat it starts                |
| `lift`  | A leaf that goes up and down                                         | Its width, how far it moves, how long it takes |
