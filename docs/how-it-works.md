# How it works

How the code is laid out, how to change it, and how it gets checked and put online.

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
| `st`            | The level being played, from the list in `stages.js` or made up by `arcade.js`                  |
| `FY`            | How high each floor is                                                                          |
| `ride`          | The Big Hill, the ball games and the coal run, while one is on                                  |
| `bw`            | The pillow fights, the road or the sleigh flight, while one is on                               |
| `key` and `hit` | The buttons held down now, and the ones pressed since the last step                             |
| `T8()`          | Writes words on the screen                                                                      |
| `Snd`           | Plays a sound (`Snd.sfx('pop')`) or a carol (`Snd.play('deck')`)                                |

## The folders

```
src/            The game. Everything a player gets is in here.
  engine/       What every game shares: the rules, the drawing, the sound, the buttons
  games/        One folder for each game
    jail/       The six levels, and the same levels with the jobs swapped
    climb/      The Endless Climb
    ball-run/   The Big Hill, the ball games and their landscapes
    riot/       The Pillow Riot, the bosses and the road
    flight/     Silent Flight
    rec-room/   The Rec Room
  images/       The icons, and the picture that comes with a shared link
tools/          What builds the game, and the server for trying it out
  tests/        The checks
docs/           This guide, and how to help
```

A new game gets its own folder in `src/games/`, and its files stay together there. `src/engine/` is for what is not part of any one game.

`npm run build` makes a `dist/` folder with the finished website. It is never edited by hand and is not in the repository.

## The files

[`src/index.html`](../src/index.html) loads them in this order, and they share one scope.

| File                       | What is in it                                                                  |
| -------------------------- | ------------------------------------------------------------------------------ |
| `engine/font.js`           | The lettering, as dots                                                         |
| `engine/sprites.js`        | Every character and object, drawn in text                                      |
| `engine/audio.js`          | The carols, the sound effects, and the synthesizer that plays them             |
| `games/jail/stages.js`     | The six levels, the ducks and what they are wanted for, the bottles, the hints |
| `engine/game.js`           | The rules: walking, climbing, the tongue, guards, keys, lives                  |
| `games/climb/climb.js`     | The Endless Climb, which makes up its floors as you go                         |
| `games/ball-run/ride.js`   | The Big Hill and every other ball game, and the coal run                       |
| `games/jail/naughty.js`    | The levels with the jobs swapped, for the Rec Room and the second night        |
| `games/riot/brawl.js`      | The Pillow Riot street and the boss fights                                     |
| `games/riot/cross.js`      | Hop the Road                                                                   |
| `games/flight/sky.js`      | Silent Flight, the sleigh seen from behind                                     |
| `games/ball-run/lands.js`  | What the five ball landscapes look like                                        |
| `games/ball-run/course.js` | What the five ball landscapes do                                               |
| `games/rec-room/arcade.js` | The Rec Room: rounds, stars, bests and saved runs                              |
| `engine/draw.js`           | Drawing, buttons, touch, and the clock that runs it all                        |

## Changing things

### A drawing

The drawings are text in `sprites.js`. Each letter is a color from the list at the top of the file, and a dot is see-through. Draw everyone facing right. The game flips them.

### A carol

The carols are text in `audio.js`. Each note is followed by its length in eighth notes, so `G4:3` is a G that lasts three of them, and `-:2` is a rest that lasts two.

### A level

The levels are the entries of `STAGES` in `stages.js`. The jail has six floors, numbered from 0 at the bottom, and positions across run from 8 to 216. In a `tip`, `#` stands for the number of keys or hits he needs.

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

### The hill and the ball games

The Big Hill is a list of pieces of ground, from left to right, in `ride.js`. The other landscapes use the pieces in `course.js`, and every round is a different mix of them.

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

In `course.js` each piece starts with a number from 1 to 3 for how tough it is. The pieces under `high` have a letter on a hard way round. Every piece has to start and end on solid ground, with room to get going.

### A game in the Rec Room

The Rec Room holds ten games, so a new one takes the place of an old one.

1. In `arcade.js`, add an entry to `GAMES`. `cast` is the two characters on its shelf, and `make` returns a level for each round. A game with its own rules has a `scene` instead of `make`. A scene has `start`, `spot` (put him back after he loses a life), `step`, `draw`, `status` (the bottom line), `verb` (the word on the Lick button) and `tense` (whether the music speeds up). `cross.js` is the shortest example.
2. Put its name in `REC`.
3. Draw its picture in `castOf()`.
4. Put its name in the lists in `tools/tests/run.js`, so the robots play it.

After any change, run `npm run test:all`.

## Saves

The browser keeps scores, stars and half-finished runs in `localStorage`, under names that start with `croak-`. None of it leaves the device. If those names or the address of the website change, people lose their saves.

If the app closes in the middle of a game, the score waits under `croak-left`. The next time the game opens, it puts that score where Exit would have.

## Playing with no internet

`npm run build` copies every file in `src/` to `dist/`, without the folders so that no address on the website ever changes. Two files can't have the same name. It also writes `sw.js`, a service worker that keeps every file on the device. Its version number is worked out from the contents of the files, so any change makes a new version. A device opens the copy it already has and fetches the new one in the background. An update therefore shows up the second time someone opens the game.

## The checks

The files in [`tools/tests/`](../tools/tests) run the real game in Node, with a pretend browser around it.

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

The robots press the same buttons a person has, and see everything a little late. The random numbers are the same on every run, so a failed check can be repeated. `SEED=7 npm test` uses different ones.

## Putting it online

A push to `main` runs every check on GitHub. If they all pass, GitHub Pages gets the new site. If one fails, the website stays as it was.
