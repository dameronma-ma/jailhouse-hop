# The flight

The sleigh is seen from behind, and the toys have got loose. He steers, and the sleigh does the shooting.

## Sub-features

- **Silent Flight.** The last level of the Nice List. It flies through several skies and ends with a boss.
- **Sky Shooter.** The same flying in rounds, in the Rec Room.
- **Big shot.** Every toy he hits fills the pink bar. When it is full, the pink button hits everything in sight.

## How to get to it

Silent Flight is the sixth stop on the map. Sky Shooter is on the first shelf of the Rec Room.

## Driving it

```bash
.claude/skills/verify-game/bin/verify silent-flight sky-shooter
```

It works if the green box turns up around a toy, the sleigh fires at it, and the pink button says Big shot. `npm test -- sky` mashes the buttons in Sky Shooter, and `node tools/tests/runs.js sky` has robots fly whole runs.

## Gotchas

- Red corners mean something is about to hit that spot. That is the only warning, so they must always show.
- He flies up and down as well as sideways, and the arrows take him all the way round the screen.
- It is drawn finer than the other games. Look at the pictures after a change to the drawing.
- With the jobs swapped, the sixth level is a coal run instead, with the same rules as [Coal Drop](ball-run.md).
