---
name: add-a-game
description: Add a game to the Rec Room, or swap one for another. Covers what a game has to bring and which file each part goes in.
---

# Add a game to the Rec Room

The Rec Room has ten shelves, so a new game takes the place of an old one. [`cross.js`](../../../src/games/road/cross.js) is the shortest example of a game with its own rules, and `GAMES.food` in [`naughty.js`](../../../src/games/jail/naughty.js) is the shortest that uses the jail's.

1. Make a folder for it in `src/games/`, and a file with a name nothing else in `src/` has. Everything about the game stays in that folder.
2. Load the file in [`src/index.html`](../../../src/index.html), after `engine/arcade.js` and before `engine/draw.js`.
3. Put it on its shelf with `REC[2] = 'cross'`. Shelves are counted from 0, left to right and then down. Take the old game's own `REC` line out.
4. Describe it with `GAMES.cross = {...}`:

   | Part                  | What it says                                                                   |
   | --------------------- | ------------------------------------------------------------------------------ |
   | `name`, `says`, `tip` | Its title, a line about it, and the instructions. A `tip` line fits 25 letters |
   | `cast`                | The two characters on its shelf                                                |
   | `pic`                 | Draws its picture                                                              |
   | `scene`               | The name of its scene, if it has its own rules                                 |
   | `make`                | Gives back a level for a round, if it uses the jail's or the hill's rules      |
   | `row`                 | A choice of its own from `ROWS`, like Where                                    |

5. If it has its own rules, add `SCENES.cross = {...}`:

   | Part                   | What it does                                                                  |
   | ---------------------- | ----------------------------------------------------------------------------- |
   | `card`                 | The words and the carol for a round                                           |
   | `start`                | Sets up a round                                                               |
   | `step`, `draw`         | Moves it, and paints it                                                       |
   | `spot`                 | Puts him back after he loses a life                                           |
   | `status`               | The line along the bottom                                                     |
   | `tense`                | Whether the music speeds up                                                   |
   | `verb`                 | The word on the pink button, if it is not Lick. Its picture goes in `ICONS`   |
   | `hud`, `hush`, `flies` | The top line, whether the music stops, and whether he flies in all directions |

6. Give it a page in the [map of the games](../verify-game/features/README.md), with the same name as its folder.
7. Run `npm run test:all`. The robots find a new game by themselves. `folders.js` says so if part of it is missing or in the wrong place.
8. Play it in a real browser: `.claude/skills/verify-game/bin/verify` and its title, such as `hop-the-road`.

## Watch out for

- The short name, such as `cross`, is part of a save. Never give an old short name to a new game, or people's old bests turn up in it.
- Every file shares one scope, so each name can be used once in the whole game.
- It is a family game. They fight with pillows, and nobody gets hurt.
