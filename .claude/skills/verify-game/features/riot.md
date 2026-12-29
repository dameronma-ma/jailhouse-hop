# The riot

A street full of ducks with pillows, then a boss, then a getaway over the road.

## Sub-features

- **Naughty List**, or **Pillow Riot**. A round is a street, a boss and [a road](road.md), and then it starts again, faster.
- **The street.** He swings until somebody is dizzy, licks him up and throws him at the others. There are four streets.
- **Boss Fights.** Only the bosses: Eggnog Eddie, the Card Shark, Big Bill and Warden Honk. Each has a trick to learn. After the fourth round each one learns a second.

## How to get to it

Pick Naughty List on the menu, or Boss Fights in the Rec Room.

## Driving it

```bash
.claude/skills/verify-game/bin/verify naughty-list boss-fights
```

It works if the pink button says Swing, the hearts are at the top, and he can walk up and down the street as well as along it. `npm test -- riot` has robots play whole runs.

## Gotchas

- He loses a life when his hearts run out, not at the first hit.
- Guards hide behind their pillows. It takes a jump and a swing, or three quick swings.
- The third part of every round belongs to the road, so a change there shows up here too.
- They fight with pillows, and nobody gets hurt. A beaten boss falls asleep.
