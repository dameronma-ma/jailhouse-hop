const fs = require('fs');
const path = require('path');
const vm = require('vm');

const GAME = path.join(__dirname, '../../../src');
const read = name => fs.readFileSync(path.join(GAME, name), 'utf8');

const FILES = [...read('index.html').matchAll(/<script src="([\w./-]+)"><\/script>/g)].map(m => m[1]);

const SEEN = Object.fromEntries(
  'gift door bars combo cake pots orn lights rope gum wall aim hook hgh tinsel mistle reta'
    .split(' ')
    .map(k => [k, 1]),
);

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
const random = dice(SEED + 1000);
const seededMath = () => Object.assign(Object.create(Math), { random: dice(SEED) });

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

function load({
  helpers = [],
  saved = {},
  window = {},
  screen = false,
  patch = (name, code) => code,
  after = () => {},
} = {}) {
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
  box.inside = (fn, ...args) => vm.runInContext(`(${fn})(${args.map(a => JSON.stringify(a)).join()})`, box);
  for (const name of FILES.filter(n => screen || n !== 'engine/draw.js')) {
    vm.runInContext(patch(name, read(name)), box, { filename: path.join(GAME, name) });
    after(name, box);
  }
  for (const name of helpers)
    vm.runInContext(fs.readFileSync(path.join(__dirname, name), 'utf8'), box, { filename: name });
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
