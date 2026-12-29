---
name: change-art-or-music
description: Change how a character or object looks, or change a carol or a sound effect. Both are written as text.
---

# Change the art or the music

## A drawing

1. Find it in [`sprites.js`](../../../src/engine/sprites.js). A drawing that only one game uses is in that game's folder.
2. Each letter is a color from the list at the top of `sprites.js`, and a dot is see-through. Draw everyone facing right. The game flips them.
3. Look at it in a real browser with `.claude/skills/verify-game/bin/verify`, and the name of a game it is in.

The characters are finished, and people like them as they are. Change one only when that is the task.

## A carol or a sound

1. The carols are at the top of [`audio.js`](../../../src/engine/audio.js). Each note is followed by its length in eighth notes, so `G4:3` is a G that lasts three of them, and `-:2` is a rest that lasts two.
2. The sound effects are further down in the same file.
3. Run `npm test -- sounds`. It plays every one of them on a pretend synthesizer.
4. Listen to it with `npm start`. No check can tell if it sounds good.

A carol has to be old enough to belong to everybody.
