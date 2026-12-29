---
name: change-a-level
description: Change a level of the Nice List, such as its floors, ladders, keys, ducks or the words on its card, or the swapped job on the same level.
---

# Change a level

1. Find it. Cell Block, Mess Hall, the Yard and the Roof are in [`stages.js`](../../../src/games/jail/stages.js). The Big Hill is in [`places.js`](../../../src/games/ball-run/places.js) and has [its own how-to](../change-the-hills/SKILL.md). Silent Flight is at the end of [`sky.js`](../../../src/games/flight/sky.js).
2. Change the part you need, using the table below.
3. Run `npm run test:all`. `thumbs.js` climbs every ladder, `ledges.js` makes sure a guard on the next platform always leaves a moment to jump, and `rules.js` makes sure the keys can be reached.
4. Look at it: `.claude/skills/verify-game/bin/verify cell-block`, or the name of the level you changed.

The jail has six floors, numbered from 0 at the bottom, and positions across run from 8 to 216.

| Part                      | What it says                                                                                |
| ------------------------- | ------------------------------------------------------------------------------------------- |
| `segs`                    | The floors: `[floor, from, to]`. Leave a space between two for a gap                        |
| `lad`                     | The ladders: `[floor it stands on, across]`                                                 |
| `movers`                  | Moving platforms: `[floor, from, to, width, speed]`                                         |
| `conv`                    | Floors that are conveyor belts, and how hard they pull                                      |
| `bells`, `gifts`, `plugs` | Where those are: `[floor, across]`                                                          |
| `exit`                    | Where the door is                                                                           |
| `need`                    | How many keys open it, normally and with the jobs swapped                                   |
| `nice`                    | Who is there besides the guards                                                             |
| `geese`                   | How many guards, normally and with the jobs swapped                                         |
| `sec`, `tip`, `grow`      | The words on the card before it. A line of `tip` fits 25 letters, and `#` stands for `need` |
| `pic`                     | The picture on the card                                                                     |
| `bad`                     | What changes when the jobs are swapped. `flip` names the swap                               |

## Watch out for

- A harder level is faster or smarter. It does not get more obstacles.
- The swapped job plays on the same floors, so a change to `segs` or `lad` changes both.
- There are six levels, and each one has a stop drawn on the map (`STOPS` in `draw.js`). A seventh would need a stop too, and the page beside the game says six.
