# The jail

He climbs from the bottom floor to the door at the top. The door needs keys, and somebody is carrying them.

## Sub-features

- **Cell Block.** Two ducks carry the keys over their heads.
- **Mess Hall.** Key ducks wear pots. The first lick takes the pot off and the second one eats him. Two floors are conveyor belts.
- **The Yard.** Three guards carry the keys. A lick on a plug turns the lights out, and then nobody can see him. Some floors move.
- **The Roof.** Warden Honk has the only key. Three of his own ornaments thrown back at him make him drop it.
- **The swapped jobs.** On the second night, after the sleigh gets away, every level has the jobs the other way round. The Rec Room has the same four as Monster Hunt, Food Fight, Lights Out and Guard Duty.

The third and the sixth level of the Nice List are [the Big Hill](ball-run.md) and [Silent Flight](flight.md).

## How to get to it

Pick Nice List, then a level on the map. The four swapped games are on the lower shelves of the Rec Room.

## Driving it

```bash
.claude/skills/verify-game/bin/verify cell-block mess-hall the-yard the-roof
.claude/skills/verify-game/bin/verify monster-hunt food-fight lights-out guard-duty
```

It works if the card names the right job, and he walks, jumps and licks on the bottom floor. For the rules, run `npm test -- rules`, `npm test -- bumps`, `npm test -- ledges` and `npm test -- thumbs`. `npm test -- rounds` has a robot win the four swapped games.

## Gotchas

- The Nice List gives 5 lives. Every other game gives 3.
- Small ducks only bump him. Eggnog Eddie, the Card Shark, Big Bill and the guards cost a life. The Bookie takes points.
- Each key makes everybody faster, so the end of a level is not the speed of its start.
- The rules live in `src/engine/game.js`, and the Endless Climb uses them too. Check both after changing them.
