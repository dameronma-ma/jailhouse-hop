# The ball run

He rolls along inside a glass ornament. Holding Jump goes higher, and Lick grabs a hook to swing on.

## Sub-features

- **The Big Hill.** The third level of the Nice List. A giant snowball chases him, and the letters H, O and P are hidden on the way.
- **Ball Run.** The same rolling through five landscapes: Snow Hill, Ice Cave, Candy Land, Toy Factory and Giant Tree. Every round is a different mix.
- **Where.** A page of pictures to choose a landscape, all of them in turn, or a random one.
- **Snowball.** He is the snowball. Ducks make him bigger, and he melts all the time.
- **Coal Drop.** The sleigh flies over the roofs and drops coal down chimneys. Dots show where it will land.

## How to get to it

The Big Hill is the third stop on the map. The other three are in the Rec Room. Where is a row on the page before Ball Run, and on the card for the Big Hill.

## Driving it

```bash
.claude/skills/verify-game/bin/verify the-big-hill ball-run snowball coal-drop
```

It works if the ball rolls right and the flags at the top light up as he passes them. `npm test -- hills` rolls through every landscape, `npm test -- ball` plays the Big Hill with good and bad timing, and `npm test -- rounds` wins Snowball and Coal Drop.

## Gotchas

- Every flag makes it faster, and a crash puts him back at the last one.
- A cannon never fires by itself, and the snowball waits while he aims.
- Choosing a landscape for the Big Hill does not change the choice for Ball Run. Each remembers its own.
- Bests are kept for each landscape, so a new choice of Where can show no best at all.
