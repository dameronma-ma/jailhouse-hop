# The machine

Everything around the games: the keys, the buttons, the sound, and the copy that people keep on their devices.

## Sub-features

- **Keys.** Arrows or WASD move, Space jumps, X licks, Enter pauses, and M turns the sound off.
- **Buttons.** An arrow pad on the left, Jump and Lick on the right, and Start, Exit and Sound between them. The pink button changes its word and picture with the game.
- **Pausing.** The game pauses by itself when the player looks at something else.
- **Leaving.** In a game, Exit pauses first, and a second press goes back to the title screen and keeps the score. Closing the app in the middle of a game keeps the score too.
- **No internet.** After one visit, the whole game is on the device.
- **The icon.** Added to a Home Screen, it opens without the browser around it.

## How to get to it

It is there on every page. A phone or tablet shows the same buttons, and a wide screen also has a page of instructions on each side.

## Driving it

```bash
.claude/skills/verify-game/bin/verify no-internet
```

That stops the server and opens the game again. `npm test -- screens` presses the real buttons, with one finger and with two, and closes the app in the middle of games.

To try the buttons by hand, run `npm run preview` and make the window the size of an iPad, once upright and once sideways.

## Gotchas

- A device shows an update the second time the game is opened, not the first. When a change is missing, reload once more before looking for a bug.
- No sound can start before the first touch. Browsers do not allow it.
- A hidden tab is a paused game. If nothing moves, bring the tab to the front.
- An iPad has not been part of any check. The real thing has to be tried by hand.
