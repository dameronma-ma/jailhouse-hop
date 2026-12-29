# Contributing

Thank you for looking. This is a small game made for fun, so keep it small and keep it fun.

## Reporting a bug

[Open an issue](https://github.com/dameronma-ma/jailhouse-hop/issues) and say:

- which game and which level or round you were in
- what happened, and what you thought would happen
- what you were playing on, for example "iPad, sideways, from the Home Screen"

## Changing something

1. `npm start`, then open the address it prints. Edits to `game/` show up when you reload the page.
2. `npm run test:all` before you send it. If a check fails, `npm test -- rules` runs just the ones with that name and prints everything they say.
3. `npm run format`.

## House rules

- **One rule per thing.** An item always does the same thing, and the screen says why something happened.
- **Harder means faster or smarter, never more clutter.**
- **Every file shares one scope,** like the old days, so a name can only be used once. A check looks for doubles.
- **No libraries.** The game has none, and neither do the checks.
- **It is a family game.** Pillows, not punches.
