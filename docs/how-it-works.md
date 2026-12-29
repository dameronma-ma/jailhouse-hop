# How it works

A short tour for anyone who opens the hood.

## The shape of it

The screen is 224 by 288 dots, tall like the old arcade cabinets, and the game moves in steps, 60 a second. Every step does two things that are kept strictly apart:

- `step()` moves the world. It never draws.
- `draw()` paints the world. It never changes it.

That split is why the checks can play for hours in a few seconds: they load the same files, call `step()` as fast as the computer can, and skip the drawing.

There is one object, `G`, that knows how the game is going (`G.state`, `G.score`, `G.lives`), one frog, `f`, and a list of everybody else, `ducks`. `G.state` says which page is on: the title, the map, a card, playing, and so on.

## The files

They are loaded in this order by [`game/index.html`](../game/index.html), and share one scope.

| File         | What is in it                                                                  |
| ------------ | ------------------------------------------------------------------------------ |
| `font.js`    | The lettering, as dots                                                         |
| `sprites.js` | Every character and object, drawn in text                                      |
| `audio.js`   | The carols, the sound effects, and the synthesizer that plays them             |
| `stages.js`  | The six levels, the ducks and what they are wanted for, the bottles, the hints |
| `game.js`    | The rules: walking, climbing, the tongue, guards, keys, lives                  |
| `climb.js`   | The Endless Climb, which makes up its floors as you go                         |
| `ride.js`    | The Big Hill and every other rolling game                                      |
| `naughty.js` | The levels with the jobs swapped, used by the Rec Room                         |
| `brawl.js`   | The Pillow Riot street and the boss fights                                     |
| `cross.js`   | Hop the Road                                                                   |
| `sky.js`     | The sleigh flight, seen from behind                                            |
| `lands.js`   | What the five ball landscapes look like                                        |
| `course.js`  | What the five ball landscapes do                                               |
| `arcade.js`  | The Rec Room: rounds, stars, bests and saved runs                              |
| `draw.js`    | Drawing, buttons, touch, and the clock that runs it all                        |

## Saves

Scores, stars and half-finished runs are kept in the browser's `localStorage`, under names that start with `croak-`. Nothing is ever sent anywhere. Those names, and the address of the website, must not change, or people lose their saves.

## Playing with no internet

`npm run build` copies `game/` to `dist/` and writes `sw.js`, a service worker that keeps every file on the device. Its version is a fingerprint of the files, so any change makes a new version. A device shows the copy it has right away and fetches the new one behind the scenes, so **an update shows up the second time the game is opened**.

## The checks

Everything in [`test/`](../test) runs the real game files in Node with a pretend browser around them. There is nothing to install.

| Check        | What it is for                                                                                         |
| ------------ | ------------------------------------------------------------------------------------------------------ |
| `rules.js`   | About a hundred rules a player relies on, then a long stretch of random button mashing                 |
| `screens.js` | Draws every screen, looks for words that run off the edge, and taps the real buttons                   |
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

The robots press the same buttons a person has, and see everything a little late. The dice are the same on every run, so a red check can be repeated. `SEED=7 npm test` rolls different ones.

## Putting it online

Pushing to `main` runs every check on GitHub. If they pass, the finished site goes to GitHub Pages. If one fails, the website stays as it was.
