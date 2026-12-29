# The road

Five lanes of traffic, a strip of snow in the middle, and five rows of ice floating on a river.

## Sub-features

- **Hop the Road.** He brings presents home from the far side. It is two in the first round, and never more than four.
- **The getaway.** The last part of a Pillow Riot round. One trip across is enough, with nothing to carry.

## How to get to it

Hop the Road is on the second row of shelves in the Rec Room. The getaway comes after the boss in the Pillow Riot.

## Driving it

```bash
.claude/skills/verify-game/bin/verify hop-the-road
```

It works if one press is one hop, Jump hops two rows, and the bottom line counts the presents. `npm test -- cross` mashes the buttons there for a long time, and `npm test -- riot` has robots make the getaway.

## Gotchas

- The strip of snow is a safe place. After an accident he starts again from the last bank he reached.
- From the second round on, some of the ice is thin.
- The cars and the ice are laid out the same way every time for the same round.
