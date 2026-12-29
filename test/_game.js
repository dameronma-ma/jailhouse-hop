// Runs the real game files in Node, with a pretend browser around them. Every check starts here.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const GAME = path.join(__dirname, '../game');
const read = name => fs.readFileSync(path.join(GAME, name), 'utf8');

// The files of the game and their order come from index.html, so there is only one list.
const FILES = [...read('index.html').matchAll(/<script src="([\w.]+)"><\/script>/g)].map(m => m[1]);

// Hints the game shows once. Marked as seen, so they do not pop up in the middle of a check.
const SEEN = Object.fromEntries(
  'gift door bars combo cake pots boss orn lights rope gum wall aim hook hgh tinsel mistle reta'
    .split(' ')
    .map(k => [k, 1]),
);

// The random numbers are the same every run, so a failed check can be repeated. SEED=7 npm test uses
// different ones.
const SEED = Number(process.env.SEED || 1);
function dice(seed) {
  let a = seed * 0x9e3779b9;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// Random numbers for a check that presses the buttons itself.
const random = dice(SEED + 1000);
const seededMath = () => Object.assign(Object.create(Math), { random: dice(SEED) });

// A drawing surface that accepts everything and draws nothing.
function blankContext() {
  const pixels = (a, b, w = a, h = b) => ({ data: new Uint8ClampedArray(4 * w * h), width: w, height: h });
  const answer = k => {
    if (k === 'canvas') return {};
    if (k === 'getImageData' || k === 'createImageData') return pixels;
    if (String(k).startsWith('create')) return () => ({ addColorStop() {} });
    return () => {};
  };
  return new Proxy({}, { get: (t, k) => (k in t ? t[k] : answer(k)), set: (t, k, v) => ((t[k] = v), true) });
}

// Loads the game and hands back the window it lives in.
//   helpers  robot players from this folder to load next to it
//   saved    what is already in the browser's storage
//   window   anything the pretend browser should do differently
//   screen   load draw.js too, which needs a stricter pretend browser than this one
//   patch    change a file's code on the way in
function load({ helpers = [], saved = {}, window = {}, screen = false, patch = (name, code) => code } = {}) {
  const ctx = blankContext();
  const box = {
    console,
    Math: seededMath(),
    Uint8ClampedArray,
    setTimeout: () => 0,
    setInterval: () => 0,
    matchMedia: () => ({ matches: false }),
    addEventListener() {},
    localStorage: { getItem: k => saved[k] ?? null, setItem: (k, v) => void (saved[k] = v) },
    document: {
      hidden: false,
      createElement: () => ({ width: 0, height: 0, getContext: () => ctx }),
      addEventListener() {},
    },
    ...window,
  };
  box.window = box;
  vm.createContext(box);
  for (const name of FILES.filter(n => screen || n !== 'draw.js'))
    vm.runInContext(patch(name, read(name)), box, { filename: path.join(GAME, name) });
  for (const name of helpers)
    vm.runInContext(fs.readFileSync(path.join(__dirname, name), 'utf8'), box, { filename: name });
  // Runs a function inside the game, where it can see everything the game can see.
  box.inside = (fn, ...args) => vm.runInContext(`(${fn})(${args.map(a => JSON.stringify(a)).join()})`, box);
  return box;
}

module.exports = {
  FILES,
  GAME,
  SEEN,
  load,
  random,
  read,
  saved: () => ({ 'croak-learned': JSON.stringify(SEEN) }),
};
