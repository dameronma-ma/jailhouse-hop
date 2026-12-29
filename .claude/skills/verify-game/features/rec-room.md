# The Rec Room

Ten little games on shelves. Each one goes on in rounds until he runs out of lives, and every round is harder.

## Sub-features

- **The shelves.** Each shows two of the characters and up to three stars.
- **Stars.** One for getting past round 3, two for round 6 and three for round 10.
- **How hard.** Easy, Medium and Hard change the speed, and each keeps its own best.
- **Carry on.** A run is saved after every round, and the page before the game offers to go on from there.

## How to get to it

Pick The Rec Room on the menu. Arrows move along the shelves, and Back is at the bottom.

## Driving it

```bash
.claude/skills/verify-game/bin/verify
```

That opens all ten. To see a saved run, clear a round, leave, and open the same game again. `npm test -- "arcade.js rules"` checks rounds, stars, bests and saved runs.

## Gotchas

- Bests and runs are saved under the game's short name and How hard, for example `cross:1`. Ball Run adds the landscape.
- The first round starts with no card, because the page before it has the instructions. A Ball Run in a random landscape is the exception.
- The Pillow Riot has rounds, a best and saved runs too. It has no shelf, because it is on the main menu.
