---
name: how-it-works
description: How the code of Jailhouse Hop fits together. Read it before changing src/engine/ or tools/, and when a name like G, st, bw or FY needs explaining. Also covers how a game joins the others, saves, playing with no internet, and putting a change online.
---

# How it works

The folders and the rules for them are in [`CLAUDE.md`](../../../CLAUDE.md). What each game is, and how to get to it, is in the [map of the games](../verify-game/features/README.md).

## Steps and drawing

The screen is 224 by 288 dots, tall like the old arcade cabinets, and the game moves in steps, 60 a second. Moving and drawing are separate:

- `step()` moves everything and draws nothing.
- `draw()` paints the screen and changes nothing in the game.

Most of the checks only call `step()`, as fast as the computer can, so a robot finishes a long game in seconds.

## Names you will meet

These short names are used all over the code.

| Name            | What it is                                                                                      |
| --------------- | ----------------------------------------------------------------------------------------------- |
| `G`             | How the game is going: `G.state` (which page is on), `G.score`, `G.lives`, `G.stage`, `G.round` |
| `f`             | The frog                                                                                        |
| `ducks`         | Everybody he can meet, guards included                                                          |
| `st`            | The level being played, from `STAGES` or made up by a Rec Room game                             |
| `FY`            | How high each floor is                                                                          |
| `ride`          | The Big Hill, the ball games and the coal run, while one is on                                  |
| `bw`            | The pillow fights, the road or the sleigh flight, while one is on                               |
| `key` and `hit` | The buttons held down now, and the ones pressed since the last step                             |
| `T8()`          | Writes words on the screen                                                                      |
| `Snd`           | Plays a sound (`Snd.sfx('pop')`) or a carol (`Snd.play('deck')`)                                |

## The files

[`src/index.html`](../../../src/index.html) loads them in this order, and they share one scope. `draw.js` is last because it starts the clock.

| File                        | What is in it                                                                      |
| --------------------------- | ---------------------------------------------------------------------------------- |
| `engine/font.js`            | The lettering, as dots                                                             |
| `engine/sprites.js`         | Every character and object, drawn in text                                          |
| `engine/audio.js`           | The carols, the sound effects, and the synthesizer that plays them                 |
| `engine/world.js`           | The size of the screen, the ducks, the bottles, How hard, and the lists games fill |
| `engine/scenery.js`         | Walls, floors and night skies                                                      |
| `engine/game.js`            | The rules: walking, climbing, the tongue, guards, keys, lives                      |
| `engine/arcade.js`          | The Rec Room, and everything about rounds: stars, bests and saved runs             |
| `games/jail/stages.js`      | Five of the six levels, with their swapped jobs                                    |
| `games/jail/naughty.js`     | How the swapped jobs work, and the four Rec Room games made from them              |
| `games/climb/climb.js`      | The Endless Climb, which makes up its floors as you go                             |
| `games/ball-run/ride.js`    | How anything rolls or flies along: the Big Hill, every ball game and the coal run  |
| `games/ball-run/places.js`  | The Big Hill's card, Ball Run, and the page that asks where to roll                |
| `games/ball-run/lands.js`   | What the five landscapes look like                                                 |
| `games/ball-run/course.js`  | What the five landscapes do                                                        |
| `games/ball-run/swapped.js` | Snowball and Coal Drop                                                             |
| `games/riot/brawl.js`       | The Pillow Riot and Boss Fights                                                    |
| `games/road/cross.js`       | Hop the Road                                                                       |
| `games/flight/sky.js`       | Silent Flight and Sky Shooter, the sleigh seen from behind                         |
| `engine/draw.js`            | Drawing, buttons, touch, and the clock that runs it all                            |

## How a game joins the others

`world.js` starts these lists empty, and each game fills in its own part from its own folder. The engine only reads them, so it never needs to know which games there are.

| List      | What a game puts in it                                                                         |
| --------- | ---------------------------------------------------------------------------------------------- |
| `DOORS`   | A choice on the main menu                                                                      |
| `STAGES`  | A level of the Nice List. `level(5, {...})` adds to level 6, since they are counted from 0     |
| `GAMES`   | A game with rounds: its title, instructions and picture                                        |
| `REC`     | Its place on the Rec Room shelves                                                              |
| `SCENES`  | A game with its own rules, for example `SCENES.cross`. It takes over from walking and climbing |
| `LESSONS` | A card that explains something the first time he meets it                                      |
| `PAGES`   | A whole page of its own, like Where to roll                                                    |
| `ROWS`    | A choice to change on a card or before a game, like Where                                      |
| `ICONS`   | The picture on the pink button, under the word on it                                           |
| `KEPT`    | A choice to remember for next time                                                             |

The engine knows two games by name, the jail and the Endless Climb. Both walk, climb and lick by the rules in `game.js`. Those rules ask the jail whether the jobs are swapped, and look at `G.climb` to see if the eggnog is rising.

## Saves

The browser keeps scores, stars and half-finished runs in `localStorage`, under names that start with `croak-`. None of it leaves the device. If those names or the address of the website change, people lose their saves. The same goes for the short names in `GAMES`, such as `cross`, because a best is saved under them.

If the app closes in the middle of a game, the score waits under `croak-left`. The next time the game opens, it puts that score where Exit would have.

## Playing with no internet

`npm run build` copies every file in `src/` to `dist/`, without the folders so that no address on the website ever changes. Two files can't have the same name. It also writes `sw.js`, a service worker that keeps every file on the device. Its version number is worked out from the contents of the files, so any change makes a new version. A device opens the copy it already has and fetches the new one in the background. An update therefore shows up the second time someone opens the game.

`dist/` is never edited by hand and is not in the repository.

## Putting it online

A push to `main` runs every check on GitHub, and plays every game in a real browser. If all of it passes, GitHub Pages gets the new site. If anything fails, the website stays as it was.
