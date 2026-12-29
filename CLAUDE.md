# Jailhouse Hop

A finished arcade game that people have on their devices. Keep it playing the same unless the task is to change it.

@docs/CONTRIBUTING.md
@docs/how-it-works.md

## Working here

- Nothing needs installing. Run `npm run test:all` before you say a change works, and `npm run format` before you commit.
- What a player gets goes in `src/`. Everything else goes in `tools/`. Do not add folders at the top.
- Each game keeps its files together in its own folder in `src/games/`. `src/engine/` is for what is not part of any one game.
- Never rename a save that starts with `croak-`, and never change an address on the website. People would lose their scores.
- Pushing to `main` updates the live game once the checks pass, so work on a branch unless the owner says otherwise.
- The code has no comments, on purpose, apart from the line at the top of a check that says how to run it. Use clear names, and explain the rest in `docs/how-it-works.md`.
- `README.md` is written by hand in the frog's voice. Fix a broken link or a wrong fact, and leave the rest alone.
- There is no changelog. The commits and the releases say what changed.
