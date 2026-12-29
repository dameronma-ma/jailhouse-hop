# How it works

A short tour for anyone who opens the hood.

## The shape of it

The screen is 224 by 288 dots, tall like the old arcade cabinets, and the game moves in steps, 60 a second. Every step does two things that are kept strictly apart:

- `step()` moves the world. It never draws.
- `draw()` paints the world. It never changes it.

That split is why the checks can play for hours in a few seconds: they load the same files, call `step()` as fast as the computer can, and skip the drawing.

## Names you will meet

The names that turn up on every page of the code are short. These are the ones to know.

| Name            | What it is                                                                                      |
| --------------- | ----------------------------------------------------------------------------------------------- |
| `G`             | How the game is going: `G.state` (which page is on), `G.score`, `G.lives`, `G.stage`, `G.round` |
| `f`             | The frog                                                                                        |
| `ducks`         | Everybody he can meet, guards included                                                          |
| `st`            | The level being played, from the list in `stages.js` or made up by `arcade.js`                  |
| `FY`            | How high each floor is                                                                          |
| `ride`          | The Big Hill, the ball games and the coal run, while one is on                                  |
| `bw`            | The pillow fights, the road or the sleigh flight, while one is on                               |
| `key` and `hit` | The buttons held down now, and the ones pressed since the last step                             |
| `T8()`          | Writes words on the screen                                                                      |
| `Snd`           | Plays a sound (`Snd.sfx('pop')`) or a carol (`Snd.play('deck')`)                                |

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
| `ride.js`    | The Big Hill and every other ball game, and the coal run                       |
| `naughty.js` | The levels with the jobs swapped, for the Rec Room and the second night        |
| `brawl.js`   | The Pillow Riot street and the boss fights                                     |
| `cross.js`   | Hop the Road                                                                   |
| `sky.js`     | Silent Flight, the sleigh seen from behind                                     |
| `lands.js`   | What the five ball landscapes look like                                        |
| `course.js`  | What the five ball landscapes do                                               |
| `arcade.js`  | The Rec Room: rounds, stars, bests and saved runs                              |
| `draw.js`    | Drawing, buttons, touch, and the clock that runs it all                        |

## Changing things

**A drawing** is text in `sprites.js`. Each letter is a color from the list at the top of the file, and a dot is see-through. Everyone is drawn facing right, and the game flips them.

**A carol** is text in `audio.js`: the note, then how long it lasts, so `G4:3` is a G for three eighth notes and `-:2` is a rest.

**A level** is an entry in `STAGES` in `stages.js`. The jail is six floors, numbered from 0 at the bottom, and across goes from 8 to 216.

| Part                      | What it says                                                         |
| ------------------------- | -------------------------------------------------------------------- |
| `segs`                    | The floors: `[floor, from, to]`. Leave a space between two for a gap |
| `lad`                     | The ladders: `[floor it stands on, across]`                          |
| `movers`                  | Moving platforms: `[floor, from, to, width, speed]`                  |
| `conv`                    | Floors that are conveyor belts, and how hard they pull               |
| `bells`, `gifts`, `plugs` | Where those are: `[floor, across]`                                   |
| `exit`                    | Where the door is                                                    |
| `need`                    | How many keys open it, normally and with the jobs swapped            |
| `nice`                    | Who is there besides the guards                                      |
| `geese`                   | How many guards, normally and with the jobs swapped                  |
| `sec`, `tip`, `grow`      | The words on the card before it. A line of `tip` fits 25 letters     |
| `bad`                     | What changes when the jobs are swapped. `flip` names the swap        |

**The hill** is a list of pieces of ground from left to right, in `ride.js`. The letters are explained above it. The other landscapes are made of the pieces in `course.js`.

**A game in the Rec Room** needs three things in `arcade.js`: an entry in `GAMES`, its name in `REC`, and a picture in `castOf()`. In `GAMES`, `cast` is the two characters on its shelf, and `make` returns a level for each round. A game that works in its own way has a `scene` instead of `make`, with its own `step` and `draw`. `cross.js` is the shortest example. The shelf holds ten, so a new game takes the place of an old one. Put its name in the lists in `test/run.js` too, so the robots play it.

After any of these, `npm run test:all` has robots play it.

## Saves

Scores, stars and half-finished runs are kept in the browser's `localStorage`, under names that start with `croak-`. Nothing is ever sent anywhere. Those names, and the address of the website, must not change, or people lose their saves.

## Playing with no internet

`npm run build` copies `game/` to `dist/` and writes `sw.js`, a service worker that keeps every file on the device. Its version is a fingerprint of the files, so any change makes a new version. A device shows the copy it has right away and fetches the new one behind the scenes, so **an update shows up the second time the game is opened**.

## The checks

Everything in [`test/`](../test) runs the real game files in Node with a pretend browser around them. There is nothing to install.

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

The robots press the same buttons a person has, and see everything a little late. The dice are the same on every run, so a red check can be repeated. `SEED=7 npm test` rolls different ones.

## Putting it online

Pushing to `main` runs every check on GitHub. If they pass, the finished site goes to GitHub Pages. If one fails, the website stays as it was.
