# The climb

There is no door. The eggnog rises from below, and he climbs until it catches him.

## Sub-features

- **Endless Climb.** Floors are made up as he goes. They look like the Cell Block, the Mess Hall, the Yard and the Roof, five floors at a time.
- **Eggnog.** It never stops for long. Eating ducks pushes it down.
- **Bell ropes.** A rope pulls him up as many floors as its sign says. There is one about every ten floors.
- **The board.** The highest climbs, with three letters for a name.

## How to get to it

Pick Endless Climb on the menu.

## Driving it

```bash
.claude/skills/verify-game/bin/verify endless-climb
```

It works if the bottom line says how far down the eggnog is, and the number changes. `npm test -- climb` makes twenty thousand floors and looks for one he can't get out of. It also has robots climb with slow and quick reactions.

## Gotchas

- The floors are different every time. A strange one is easier to find with `npm test -- climb` than by playing.
- A pulled plug stops the eggnog too, for as long as the lights are out.
- The climb has its own board, under `croak-climb`. The other scores are not on it.
