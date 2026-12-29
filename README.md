<div align="center">

<img src="docs/images/marquee.png" width="864" alt="Jailhouse Hop" />

**It is Christmas Eve. You are a frog. You are in jail. Hop.**

<a href="https://dameronma-ma.github.io/jailhouse-hop/"><img src="docs/images/gameplay.gif" width="864" alt="Six of the games playing: the Cell Block, a boss fight, the Candy Land ball run, the Endless Climb, Hop the Road and the Sky Shooter" /></a>

### [▶ Play it now](https://dameronma-ma.github.io/jailhouse-hop/)

Free, in the browser, nothing to install. Works on a computer, a phone or a tablet.

[![Checks](https://github.com/dameronma-ma/jailhouse-hop/actions/workflows/checks.yml/badge.svg)](https://github.com/dameronma-ma/jailhouse-hop/actions/workflows/checks.yml)

</div>

## The situation

Croak is a frog in a Santa hat and a striped jumpsuit. The jail is run by Warden Honk and guarded by ducks. The keys are on the ducks. The sleigh is on the roof. Croak has a very long tongue and until midnight.

## Four ways out

|                       |                                                                                                                                                                                               |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **The Nice List**     | The full jail break: six levels, from the Cell Block to the roof to flying the sleigh home. Five lives.                                                                                       |
| **The Naughty List**  | A pillow riot. Clear the street, beat the boss, hop the road to the sleigh, then do it all again, faster.                                                                                     |
| **The Endless Climb** | The eggnog is rising. Go up. The floors are different every time.                                                                                                                             |
| **The Rec Room**      | Ten little games that go round after round, with 30 stars to win: Sky Shooter, Ball Run, Hop the Road, Boss Fights, Monster Hunt, Food Fight, Lights Out, Guard Duty, Snowball and Coal Drop. |

Every one of them can be played on easy, medium or hard. Your best rounds, your stars and the run you are in the middle of are kept on your own device.

<div align="center">
<img src="docs/images/title.png" width="205" alt="The title screen, with Croak asleep in his cell" />
<img src="docs/images/map.png" width="205" alt="The map of the way out" />
<img src="docs/images/rec-room.png" width="205" alt="The Rec Room and its ten games" />
<img src="docs/images/landscapes.png" width="205" alt="Picking a landscape for the Ball Run" />
</div>

## How to play

|                  | Keyboard              | Touch        |
| ---------------- | --------------------- | ------------ |
| Move and climb   | Arrow keys            | Arrow pad    |
| Jump             | `Space` or `Z`        | Green button |
| Lick             | `X`                   | Pink button  |
| Start and pause  | `Enter`, `P` or `Esc` | Start        |
| Sound on and off | `M`                   | Sound        |

Four things worth knowing:

1. **You are a frog, so use your tongue.** Small ducks are a snack. Guards only get dizzy.
2. **Keys open every door,** and the top of the screen says how many you still need.
3. **Lick a fruitcake to pick it up, lick again to throw it.** It flies straight and knocks over everyone in its way. This is the best use anyone has found for fruitcake.
4. **Drink the floating bottles.** Each lasts ten seconds, except the last one, which is for life.

| Bottle         | What it does                                           |
| -------------- | ------------------------------------------------------ |
| Ho-Ho-HGH      | You are big. Run into anyone to eat them.              |
| Tinselmorelin  | Your tongue reaches across the whole floor.            |
| Mistletropin   | Everyone falls in love and stands still. You are safe. |
| Reta-Tree-Tide | You are tiny, fast, and too small to catch.            |
| BPC-1225       | One extra life.                                        |

Please do not take medical advice from a frog.

## Most wanted

| Name         | Wanted for                   | Reward |
| ------------ | ---------------------------- | -----: |
| Pipsqueak    | Jaywaddling                  |    100 |
| Snowbill     | Snowballed a mall Santa      |    200 |
| Cookie Crook | Ate Santa's cookies          |    250 |
| Eggnog Eddie | Disorderly in a manger       |    400 |
| The Bookie   | Rigged the reindeer games    |    500 |
| Card Shark   | Counting Christmas cards     |    600 |
| Big Bill     | Kneecapped a gingerbread man |   1000 |
| The Guards   | None. They just love rules.  |   1500 |

## Take it with you

**On an iPad or iPhone:** open [the game](https://dameronma-ma.github.io/jailhouse-hop/) in Safari, tap Share, then **Add to Home Screen**. It gets its own icon, fills the screen, and plays with no internet.

**As one file:** download [`jailhouse-hop.html`](https://github.com/dameronma-ma/jailhouse-hop/releases/latest/download/jailhouse-hop.html) and double-click it. That is the whole game, music and all.

## Under the hood

Plain JavaScript on one canvas. No framework, no libraries, and not one picture or sound file in the game itself.

- **The drawings are text.** Croak is a few lines of letters in [`game/sprites.js`](game/sprites.js), and each letter is a color:

  ```
  ....rRRRR
  ...RRRRRRR
  ..RRRRRRRRR
  .WWRWWWWWWWWW
  .WW.GWWGGGWWG
  ...GWWKGGWWKG
  ...GGWWGGGWWGG
  ...GGGGGGGGGGG
  ...GGKKKKKKKKK
  ...gGLLLLLLLL
  ```

- **The music is played live.** The carols are written out as notes in [`game/audio.js`](game/audio.js) and played by a tiny chip-style synthesizer.
- **Robots test it.** Every change is played by robot players with slow reactions and clumsy thumbs, who check that every level can be won and nobody gets stuck. Nothing goes online until they are done.

There is a longer tour in [docs/how-it-works.md](docs/how-it-works.md).

### Run it yourself

You need [Node](https://nodejs.org) 20 or newer. There is nothing to install.

```bash
git clone https://github.com/dameronma-ma/jailhouse-hop.git
cd jailhouse-hop
npm start
```

| Command            | What it does                                                               |
| ------------------ | -------------------------------------------------------------------------- |
| `npm start`        | Plays the game from `game/`. Reload the page to see an edit.               |
| `npm test`         | The quick checks. A few seconds.                                           |
| `npm run test:all` | The quick checks, plus robots playing the whole game. About half a minute. |
| `npm run build`    | Makes the finished website and the one-file version in `dist/`.            |
| `npm run preview`  | Builds it, then plays the finished website.                                |
| `npm run format`   | Tidies the code with Prettier.                                             |

Found a bug, or a duck behaving suspiciously? [Open an issue](https://github.com/dameronma-ma/jailhouse-hop/issues). There are a few notes in [CONTRIBUTING.md](CONTRIBUTING.md), and what changed when is in [CHANGELOG.md](CHANGELOG.md).

## Credits

- The characters, levels and jokes are original.
- The carols are all in the public domain.
- The lettering is [Press Start 2P](https://fonts.google.com/specimen/Press+Start+2P) by CodeMan38, used under the [SIL Open Font License](docs/licenses/press-start-2p-OFL.txt).

No real ducks were eaten in the making of this game.

## License

[MIT](LICENSE). Play it, share it, take it apart, build your own jail. Reuse the code and the drawings however you like, as long as the credit in the license comes along.
